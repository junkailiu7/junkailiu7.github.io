import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowUpRight, CircleHelp, Layers, Pause, Play, RotateCcw, Shuffle, Video } from 'lucide-react';
import { publications } from '../siteConfig';
import { closestKeyframe, duration, examples, frameAt, sequenceFiles, stepAt, stepTimes } from '../utils/researchSequences';
import '../css/ResearchMotion.css';

const reducedMotion = '(prefers-reduced-motion: reduce)';
const projects = new Map(publications.map(p => [p.id, p]));
const media = import.meta.glob('../assets/motion/*', { eager: true, query: '?url', import: 'default' });
const url = file => media['../assets/motion/' + file];

function Wave({ progress }) {
  return <svg className="motion-wave" viewBox="0 0 320 68" preserveAspectRatio="none" aria-hidden="true">
    <defs>
      <linearGradient id="motion-spectrum">
        <stop stopColor="#00a785" stopOpacity="0" />
        <stop offset=".22" stopColor="#0b9c81" />
        <stop offset=".5" stopColor="#3775d0" />
        <stop offset=".77" stopColor="#8452d4" />
        <stop offset="1" stopColor="#8754d5" stopOpacity="0" />
      </linearGradient>
    </defs>
    <g fill="none" stroke="url(#motion-spectrum)" strokeWidth=".95">
      {Array.from({ length: 11 }, (_, i) => {
        const v = i / 10;
        const swing = Math.sin(progress * 4 * Math.PI + v * 2) * 10;
        const a = (v - .5) * 45;
        return <path key={i} d={`M0 34 C46 34 59 ${32 + a - swing} ${93 + 24 * v} 34
          C151 ${36 - 1.6 * a + swing} 163 ${33 - 1.6 * a + swing} ${188 + 31 * v} 34
          C247 ${35 + a - swing} 269 34 320 34`} />;
      })}
    </g>
  </svg>;
}

function Noise() {
  const canvas = useRef(null);
  useEffect(() => {
    const ctx = canvas.current.getContext('2d');
    if (!ctx) return;
    const field = ctx.createImageData(128, 128);
    let seed = 407;
    for (let i = 0; i < field.data.length; i += 4) {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      const level = seed >>> 24;
      field.data.set([level, level, level, 255], i);
    }
    ctx.putImageData(field, 0, 0);
  }, []);
  return <canvas ref={canvas} width="128" height="128" aria-hidden="true" />;
}

function Story({ project, icon, title, children }) {
  const paper = projects.get(project);
  return <div className="motion-story">
    <h3>{icon}{title}</h3>
    <p>{children}</p>
    <a href={paper.projectUrl} target="_blank" rel="noreferrer">
      {paper.name}<ArrowUpRight size={14} aria-hidden="true" />
    </a>
  </div>;
}

function Strip({ label, reading, files, value, max, indices, kind, onSeek }) {
  const active = closestKeyframe(value, indices);
  return <div className="motion-strip">
    <div className="motion-caption"><span>{label}</span><span>{reading}</span></div>
    <div className="motion-stills">
      {indices.map((index, i) => {
        const name = kind === 'image' ? (index ? 'Refinement step ' + index : 'Starting noise') : 'Keyframe ' + (index + 1);
        return <button key={index} type="button" aria-label={name} title={name}
          aria-pressed={active === index} onClick={() => onSeek(index)}>
          {files[i] ? <img src={url(files[i])} alt="" /> : <Noise />}
        </button>;
      })}
    </div>
    <input type="range" aria-label={kind === 'image' ? 'MRI refinement step' : 'Cardiac video frame'}
      min={0} max={max} value={value} aria-valuetext={reading} onChange={e => onSeek(e.target.valueAsNumber)} />
  </div>;
}

function usePlayer(panel, video, example) {
  const clock = useRef(0);
  const [time, renderTime] = useState(0);
  const setTime = useCallback(ms => {
    clock.current = ms;
    renderTime(ms);
  }, []);
  const [frame, setFrame] = useState(0);
  const [paused, setPaused] = useState(() => window.matchMedia(reducedMotion).matches);
  const [visible, setVisible] = useState(false);
  const [fallback, setFallback] = useState(false);
  const [still, setStill] = useState(paused);
  const finished = time >= duration;
  const playing = visible && !paused && !finished;

  useEffect(() => {
    const query = window.matchMedia(reducedMotion);
    const reduce = () => { if (query.matches) setPaused(true); };
    let onScreen = false;
    const sync = () => setVisible(onScreen && !document.hidden);
    const observer = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting && entry.intersectionRatio >= .15;
      sync();
    }, { threshold: .15 });
    observer.observe(panel.current);
    query.addEventListener('change', reduce);
    document.addEventListener('visibilitychange', sync);
    return () => {
      observer.disconnect();
      query.removeEventListener('change', reduce);
      document.removeEventListener('visibilitychange', sync);
    };
  }, [panel]);

  useEffect(() => {
    if (!playing) return;
    const clip = video.current;
    let request, last = performance.now(), cancelled = false;
    if (!fallback) clip.play().catch(() => { if (!cancelled) setFallback(true); });
    const tick = now => {
      const delta = now - last;
      if (delta >= 1000 / 30) {
        last = now;
        if (fallback || clip.readyState >= 2) {
          const next = Math.min(duration, clock.current + delta);
          setTime(next);
          if (next === duration) {
            // A looping video may wrap before the last tick. Park inside the final frame.
            if (!fallback) clip.currentTime = (example.frames - .5) / example.fps;
            setFrame(example.frames - 1);
          } else if (fallback) {
            setFrame(index => (index + delta * example.fps / 1000) % example.frames);
          } else {
            setFrame(frameAt(clip.currentTime, example));
          }
        }
      }
      request = requestAnimationFrame(tick);
    };
    request = requestAnimationFrame(tick);
    return () => {
      cancelled = true;
      cancelAnimationFrame(request);
      clip.pause();
    };
  }, [example, fallback, playing, setTime, video]);

  const seekFrame = index => {
    setPaused(true);
    setFrame(index);
    if (!fallback) video.current.currentTime = (index + .5) / example.fps;
  };
  const seekStep = step => {
    setStill(false);
    setPaused(true);
    setTime(stepTimes[step]);
  };
  const reset = (newExample = false) => {
    const staticPreview = newExample && window.matchMedia(reducedMotion).matches;
    setStill(staticPreview);
    setTime(0);
    setFrame(0);
    setPaused(staticPreview);
    if (newExample) setFallback(false);
    else if (!fallback) video.current.currentTime = 0;
  };
  const toggle = () => {
    setStill(false);
    if (finished) reset();
    else setPaused(value => !value);
  };
  return {
    time, step: still ? 4 : stepAt(time), frame: fallback ? closestKeyframe(frame, example.keyframes) : frame,
    finished, paused, playing, fallback, seekStep, seekFrame, toggle, reset,
    onVideoError: () => setFallback(true),
  };
}

export default function ResearchMotion() {
  const panel = useRef(null);
  const video = useRef(null);
  const [sample, setSample] = useState(0);
  const [info, setInfo] = useState(false);
  const example = examples[sample];
  const files = sequenceFiles(example);
  const player = usePlayer(panel, video, example);
  const { step } = player;
  const Action = player.finished ? RotateCcw : player.paused ? Play : Pause;
  const resample = () => {
    setSample(index => (index + 1) % examples.length);
    player.reset(true);
  };
  const preview = example.keyframes.indexOf(player.frame);
  return <section className="research-motion" id="research-motion" ref={panel} aria-labelledby="motion-title"
    data-playing={player.playing}>
    <div className="motion-head">
      <h2 id="motion-title">Research in <em>motion</em></h2>
      <Wave progress={player.time / duration} />
      <div className="motion-actions">
        <button type="button" onClick={player.toggle}>
          <Action size={14} aria-hidden="true" />{player.finished ? 'Replay' : player.paused ? 'Play' : 'Pause'}
        </button>
        <button type="button" onClick={resample}><Shuffle size={14} aria-hidden="true" />Resample</button>
      </div>
    </div>
    <div className="motion-track motion-mri">
      <Story project="streamrefine" title="Image generation" icon={<Layers aria-hidden="true" size={19} />}>
        I train an autoregressive model to decide when to stop refining a 3D MRI scan.
      </Story>
      <Strip kind="image" label={example.plane + ' MRI · T1n → T2w'} files={[null, ...files.steps]}
        indices={[0, 1, 2, 3, 4]} value={step} max={4} reading={step ? 'Step ' + step + ' / 4' : 'Noise'}
        onSeek={player.seekStep} />
      <div className="motion-view" role="img" aria-label={step ? example.plane + ' MRI at refinement step ' + step : 'Starting noise'}>
        {step ? <img src={url(files.steps[step - 1])} alt="" /> : <Noise />}
      </div>
    </div>
    <div className="motion-track">
      <Story project="cardiofad" title="Video generation" icon={<Video aria-hidden="true" size={19} />}>
        I use keyframe diffusion to turn {example.clip === 'echo' ? 'one ultrasound frame' : 'one cardiac MRI volume'} into a video of a beating heart.
      </Story>
      <Strip kind="video" label={example.label} files={files.keyframes}
        indices={player.fallback ? example.keyframes.map((_, i) => i) : example.keyframes}
        value={player.fallback ? preview : player.frame} max={player.fallback ? files.keyframes.length - 1 : example.frames - 1}
        reading={player.fallback ? 'Keyframe ' + (preview + 1) + ' / 5' : 'Frame ' + (player.frame + 1) + ' / ' + example.frames}
        onSeek={index => player.seekFrame(player.fallback ? example.keyframes[index] : index)} />
      <div className="motion-view">
        <video key={example.clip} ref={video} muted loop playsInline preload="auto" hidden={player.fallback}
          poster={url(files.keyframes[0])} src={url(files.video)} onError={player.onVideoError}
          aria-label={'Generated ' + example.label + ' sequence'} />
        {player.fallback && <img src={url(files.keyframes[preview])} alt="Generated cardiac keyframe" />}
      </div>
    </div>
    <div className="motion-foot">
      <span role="status">Example 0{sample + 1} / 0{examples.length}</span>
      <span className="motion-hint">Select a thumbnail or drag a slider</span>
      <button type="button" aria-expanded={info} aria-controls="motion-info" onClick={() => setInfo(value => !value)}>
        About the visuals <CircleHelp size={14} aria-hidden="true" />
      </button>
    </div>
    <div id="motion-info" hidden={!info}>
      StreamRefine shows four refinement steps from a training example that translates T1n brain MRI to T2w.
      The noise pattern illustrates the starting point. CardioFAD shows five keyframes from a generated cardiac video.
      Resample switches between saved examples. The colors mark progression through each sequence.
    </div>
  </section>;
}
