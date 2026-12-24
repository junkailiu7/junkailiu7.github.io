import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowDown, ArrowUpRight, Check, CircleHelp, Pause, Play, RotateCcw, Shuffle } from 'lucide-react';
import { publications } from '../siteConfig';
import { FINISH_MS, readStep } from '../utils/researchRollouts';
import { drawResearchArt } from '../utils/researchArt';
import { watchResearchLinks } from '../utils/researchLinks';
import '../css/ResearchMotion.css';

const reducedMotion = '(prefers-reduced-motion: reduce)';
const projects = new Map(publications.map(p => [p.id, p]));
const REVEAL_MS = 4600;
const STAGGER_MS = 360;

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

function Scene({ phase, track }) {
  const canvas = useRef(null);
  useEffect(() => {
    const ctx = canvas.current.getContext('2d');
    if (!ctx) return;
    ctx.save();
    ctx.scale(3, 3);
    ctx.clearRect(0, 0, 100, 72);
    drawResearchArt(ctx, phase, track);
    ctx.restore();
  }, [phase, track]);
  return <canvas ref={canvas} className="motion-art" width="300" height="216" aria-hidden="true" />;
}

// Keep the complete text in place for wrapping, selection and screen readers.
function RevealRun({ text, cursor }) {
  const tokens = useMemo(() => [...text.matchAll(/\S+|\s+/g)], [text]);
  return tokens.map(({ 0: word, index }, i) => {
    if (!word.trim()) return word;
    // Hold the highlight across the space before the next word.
    const next = tokens[i + 2]?.index ?? text.length;
    const active = cursor > index && cursor < next && word !== '.';
    return <span key={index} className={active ? 'motion-current' : cursor <= index ? 'motion-pending' : undefined}
      style={active ? { '--age': cursor - index } : undefined}>{word}</span>;
  });
}

function MotionCopy({ track, elapsed }) {
  const { text, keyword } = track;
  const [before, after] = text.split(keyword);
  const cursor = elapsed / REVEAL_MS * text.length;
  const emphasis = Math.min(1, Math.max(0, (cursor - before.length) / keyword.length));
  return <div className="motion-copy">
    <RevealRun text={before} cursor={cursor} />
    <span className="motion-word" style={{ backgroundSize: emphasis * 100 + '% 100%' }}>
      <RevealRun text={keyword} cursor={cursor - before.length} />
    </span>
    <RevealRun text={after} cursor={cursor - before.length - keyword.length} />
  </div>;
}

function Rollout({ track, elapsed, interactive, delay }) {
  const { name, color, values, metric, unit } = track;
  const project = projects.get(track.project);
  const [position, setPosition] = useState(null);
  const last = values.length - 1;
  const phase = interactive && position !== null ? position / last : elapsed / FINISH_MS;
  const active = Math.round(phase * last);
  const reading = readStep(track, active);

  return <div className="motion-track" id={`motion-${track.project}`} tabIndex={-1}
    role="group" aria-label={`${project.name} · ${track.question}`} style={{ '--signal': color, '--beam': track.beam }}>
    <Scene phase={phase} track={track} />
    <div className="motion-story">
      <div className="motion-topic">
        <span>{name}</span>
        <div className="motion-links">
          <a href={project.projectUrl} target="_blank" rel="noreferrer">
            {project.name}<ArrowUpRight size={13} aria-hidden="true" />
          </a>
          <a href={`#${track.project}`} aria-label={`View ${project.name} paper in Publications`}>
            Paper<ArrowDown size={13} aria-hidden="true" />
          </a>
        </div>
      </div>
      <MotionCopy track={track} elapsed={elapsed - delay} />
    </div>
    <div className="motion-trace">
      <div className="motion-bars" style={{ '--span': values.length * 100 + '%' }}>
        {values.map((value, i) => <i key={i} className={i === active ? 'selected' : i < active ? 'known' : ''}
          data-pick={i <= active && track.picks.includes(i) || undefined}
          style={{ height: 8 + value * 92 + '%', '--pos': i / last * 100 + '%' }} />)}
        {interactive && <input type="range" min="0" max={last} value={active}
          aria-label={'Explore ' + name}
          aria-valuetext={unit + ' ' + (active + 1) + ', ' + metric + ' ' + reading}
          onChange={e => setPosition(e.target.valueAsNumber)}
          onPointerMove={e => {
            if (e.pointerType !== 'mouse') return;
            const rect = e.currentTarget.getBoundingClientRect();
            const pos = Math.floor((e.clientX - rect.left) / rect.width * values.length);
            setPosition(Math.max(0, Math.min(last, pos)));
          }}
          onPointerLeave={e => {
            if (e.pointerType === 'mouse' && !e.currentTarget.matches(':focus')) setPosition(null);
          }}
          onBlur={() => setPosition(null)} />}
      </div>
      <div className="motion-reading"><span>{metric}</span><span>{reading}</span></div>
    </div>
    <div className="motion-count">
      <span>{unit}</span>
      <span>{active + 1}/{values.length}</span>
    </div>
  </div>;
}

export default function ResearchMotion({ tracks, sample, onResample }) {
  const panel = useRef(null);
  const [solo, setSolo] = useState(null);
  const [reduced, setReduced] = useState(() => window.matchMedia(reducedMotion).matches);
  const [elapsed, setElapsed] = useState(reduced ? FINISH_MS : 0);
  const [paused, setPaused] = useState(false);
  const [info, setInfo] = useState(false);
  const finished = elapsed >= FINISH_MS;

  // A link from a paper replays its own example, keeping the other four still.
  useEffect(() => watchResearchLinks((id, initial) => {
    const target = document.getElementById(id);
    if (target !== panel.current && !target?.classList.contains('motion-track')) return;
    setSolo(target === panel.current ? null : id.slice('motion-'.length));
    setElapsed(window.matchMedia(reducedMotion).matches ? FINISH_MS : 0);
    setPaused(false);
    if (initial) target.focus({ preventScroll: true });
    if (panel.current.offsetHeight <= window.innerHeight - 110) {
      panel.current.scrollIntoView({ block: 'center', behavior: initial ? 'instant' : 'auto' });
    } else if (initial) target.scrollIntoView({ behavior: 'instant' });
  }), []);

  useEffect(() => {
    const query = window.matchMedia(reducedMotion);
    function change() {
      setReduced(query.matches);
      if (query.matches) setElapsed(FINISH_MS);
    }
    query.addEventListener('change', change);
    return () => query.removeEventListener('change', change);
  }, []);

  useEffect(() => {
    if (finished || paused || reduced) return;
    let frame, last, visible = false;
    const tick = now => {
      if (now - last >= 1000 / 24) {
        const delta = now - last;
        setElapsed(time => Math.min(FINISH_MS, time + delta));
        last = now;
      }
      frame = requestAnimationFrame(tick);
    };
    const sync = () => {
      cancelAnimationFrame(frame);
      if (visible && !document.hidden) {
        last = performance.now();
        frame = requestAnimationFrame(tick);
      }
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting && entry.intersectionRatio >= .15;
      sync();
    }, { threshold: .15 });
    observer.observe(document.getElementById(`motion-${solo}`) || panel.current);
    document.addEventListener('visibilitychange', sync);
    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', sync);
      cancelAnimationFrame(frame);
    };
  }, [finished, paused, reduced, sample, solo]);

  const toggle = () => {
    if (finished) {
      setSolo(null);
      setElapsed(0);
      setPaused(false);
    } else setPaused(value => !value);
  };
  const resample = () => {
    onResample();
    setSolo(null);
    setElapsed(reduced ? FINISH_MS : 0);
    setPaused(false);
  };
  const Action = finished ? RotateCcw : paused ? Play : Pause;
  const status = finished ? 'Complete' : paused ? 'Paused' : 'Generating';

  return <section className="research-motion" id="research-motion" ref={panel} aria-labelledby="motion-title">
    <div className="motion-head">
      <h2 id="motion-title">Research in <em>motion</em></h2>
      <Wave progress={elapsed / FINISH_MS} />
      <div className="motion-actions">
        {!reduced && <button type="button" onClick={toggle}>
          <Action size={14} aria-hidden="true" />{finished ? 'Replay' : paused ? 'Resume' : 'Pause'}
        </button>}
        <button type="button" onClick={resample}><Shuffle size={14} aria-hidden="true" />Resample</button>
      </div>
    </div>
    {tracks.map((track, index) => {
      const still = solo && track.project !== solo;
      return <Rollout key={sample + '-' + track.project} track={track} delay={solo ? 0 : index * STAGGER_MS}
        elapsed={still ? FINISH_MS : elapsed} interactive={still || finished || paused} />;
    })}
    <div className="motion-foot">
      <span role="status">
        {finished ? <Check size={14} aria-hidden="true" /> : <i />}
        {status}<span className="motion-run">Sample {String(sample + 1).padStart(2, '0')}</span>
      </span>
      {(finished || paused) && <span className="motion-hint">Explore the bars to revisit each step</span>}
      <button type="button" aria-expanded={info} aria-controls="motion-info" onClick={() => setInfo(value => !value)}>
        About the visuals <CircleHelp size={14} aria-hidden="true" />
      </button>
    </div>
    <div id="motion-info" hidden={!info}>
      The cube stops when another pass adds little. Dots mark keyframes, raised blocks mark crops selected
      before pretraining, and particles fill gaps in a partial image. Darker patches give earlier predictions
      more weight. The bars illustrate these choices using simulated values. Resample changes the examples.
    </div>
  </section>;
}
