import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowUpRight, Check, CircleHelp, Pause, Play, RotateCcw, Shuffle } from 'lucide-react';
import { publications } from '../siteConfig';
import { DECODE_MS, FINISH_MS, draftMask, sampleRollouts } from '../utils/researchRollouts';
import { drawResearchArt } from '../utils/researchArt';
import '../css/ResearchMotion.css';

const reducedMotion = '(prefers-reduced-motion: reduce)';
const projects = new Map(publications.map(p => [p.id, p]));

function Wave({ progress }) {
  return <svg className="motion-wave" viewBox="0 0 320 68" preserveAspectRatio="none" aria-hidden="true">
    <defs>
      <linearGradient id="motion-spectrum">
        <stop stopColor="#00a785" stopOpacity="0" />
        <stop offset=".22" stopColor="#0b9c81" />
        <stop offset=".5" stopColor="#3775d0" />
        <stop offset=".77" stopColor="#8452d4" />
        <stop offset="1" stopColor="#c97425" stopOpacity="0" />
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

function Scene({ index, phase, color }) {
  const canvas = useRef(null);
  useEffect(() => {
    const ctx = canvas.current.getContext('2d');
    if (!ctx) return;
    ctx.save();
    ctx.scale(3, 3);
    ctx.clearRect(0, 0, 100, 72);
    drawResearchArt(ctx, index, phase, color);
    ctx.restore();
  }, [index, phase, color]);
  return <canvas ref={canvas} className="motion-art" width="300" height="216" aria-hidden="true" />;
}

function Trace({ track, elapsed, index, active, decoded, onInspect }) {
  const { tokens, name } = track;
  const token = tokens[active];
  const complete = elapsed >= FINISH_MS;
  const word = token.label;
  return <div className="motion-trace">
    <div className="motion-bars">
      {tokens.map((t, j) => <i key={j} className={j === active ? 'selected' : j < decoded ? 'known' : ''}
        style={{ height: (t.probability * 100) + '%' }} />)}
      {complete && <input type="range" min="0" max={tokens.length - 1} value={active}
        aria-label={`Explore ${name} tokens`}
        aria-valuetext={`${word}, log probability ${token.logp.toFixed(2)}, ${token.accepted ? 'accepted' : 'corrected'}`}
        onFocus={() => onInspect(active)}
        onChange={e => onInspect(Number(e.target.value))}
        onPointerMove={e => {
          if (e.pointerType !== 'mouse') return;
          const rect = e.currentTarget.getBoundingClientRect();
          const pos = Math.floor((e.clientX - rect.left) / rect.width * tokens.length);
          onInspect(Math.max(0, Math.min(tokens.length - 1, pos)));
        }} />}
    </div>
    <div className="motion-reading" aria-hidden="true">
      <span>{decoded ? word : '…'}</span>
      <span>log p {decoded ? token.logp.toFixed(2) : '—'}</span>
    </div>
    <span className="motion-sr">Rollout {index + 1} of 4</span>
  </div>;
}

function Rollout({ track, index, elapsed, inspection, setInspection }) {
  const { tokens, text, name, color, reward, kept, verifyAt } = track;
  const project = projects.get(track.project);
  const decoded = tokens.filter(token => token.time <= elapsed).length;
  const verified = elapsed >= verifyAt;
  const active = verified ? inspection?.position ?? track.focus : Math.max(0, decoded - 1);
  const inspect = position => {
    if (elapsed === FINISH_MS && inspection?.position !== position) {
      setInspection({ index, position, token: tokens[position] });
    }
  };
  const phase = Math.min(elapsed / DECODE_MS, 1);
  return <div className="motion-track" style={{ '--signal': color }}
    onPointerLeave={e => {
      if (e.pointerType === 'mouse' && !e.currentTarget.matches(':focus-within')) setInspection(null);
    }}
    onBlur={() => setInspection(null)}>
    <Scene index={index} phase={phase} color={color} />
    <div className="motion-story">
      <div className="motion-topic">
        <span>{name}</span>
        <a href={project.projectUrl || project.link} target="_blank" rel="noreferrer">
          {project.name}<ArrowUpRight size={13} aria-hidden="true" />
        </a>
      </div>
      <span className="motion-sr">{text}</span>
      <div className="motion-copy" aria-hidden="true">
        {tokens.map((token, j) => {
          const pending = j >= decoded;
          const selected = j === active && !pending;
          return <span key={j}><span
            className={pending ? 'motion-mask' : selected ? 'motion-word' : undefined}
            data-draft={pending ? draftMask(token, elapsed) : undefined}
            onPointerEnter={() => inspect(j)}
          >{token.word}</span>{' '}</span>;
        })}
      </div>
    </div>
    <Trace track={track} index={index} elapsed={elapsed} active={active} decoded={decoded} onInspect={inspect} />
    <div className={`motion-reward${verified ? ' scored' : ''}`}
      title={verified ? `${kept} of ${tokens.length} draft tokens accepted` : undefined}>
      <span>Reward</span>
      <span>{verified ? reward.toFixed(2) : '—'}</span>
    </div>
  </div>;
}

export default function ResearchMotion() {
  const panel = useRef(null);
  const [sample, setSample] = useState(0);
  const [reduced, setReduced] = useState(() => window.matchMedia(reducedMotion).matches);
  const [elapsed, setElapsed] = useState(reduced ? FINISH_MS : 0);
  const [paused, setPaused] = useState(false);
  const [info, setInfo] = useState(false);
  const [inspection, setInspection] = useState(null);
  const tracks = useMemo(() => sampleRollouts(sample), [sample]);
  const finished = elapsed >= FINISH_MS;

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
    observer.observe(panel.current);
    document.addEventListener('visibilitychange', sync);
    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', sync);
      cancelAnimationFrame(frame);
    };
  }, [finished, paused, reduced, sample]);

  const toggle = () => {
    if (finished) {
      setInspection(null);
      setElapsed(0);
      setPaused(false);
    } else setPaused(value => !value);
  };
  const resample = () => {
    setInspection(null);
    setSample(n => n + 1);
    setElapsed(reduced ? FINISH_MS : 0);
    setPaused(false);
  };
  const Action = finished ? RotateCcw : paused ? Play : Pause;
  const status = finished ? '4 rollouts verified' : paused ? 'Paused' : elapsed < DECODE_MS ? 'Decoding 4 rollouts' : 'Verifying drafts';

  return <section className="research-motion" id="research-motion" ref={panel} aria-labelledby="motion-title" data-finished={finished}>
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
    {tracks.map((track, i) => <Rollout key={i} track={track} index={i} elapsed={elapsed}
      inspection={inspection?.index === i ? inspection : null} setInspection={setInspection} />)}
    <div className="motion-foot">
      <span role="status" className={inspection ? 'motion-sr' : undefined}>
        {finished ? <Check size={14} aria-hidden="true" /> : <i />}
        {status}<span className="motion-run">Sample {String(sample + 1).padStart(2, '0')}</span>
      </span>
      {inspection ? <span className="motion-inspection" style={{ color: tracks[inspection.index].color }}>
        {inspection.token.label} · p {inspection.token.probability.toFixed(2)} · {inspection.token.accepted ? 'Accepted' : 'Corrected'}
      </span> : finished && <span className="motion-hint">Explore a word or bar</span>}
      <button type="button" aria-expanded={info} aria-controls="motion-info" onClick={() => setInfo(value => !value)}>
        Simulated decoding <CircleHelp size={14} aria-hidden="true" />
      </button>
    </div>
    <div id="motion-info" hidden={!info}>
      Four drafts of my research stories emerge from noise in parallel. A simulated verifier accepts
      or corrects each word from left to right. Taller bars mean higher probability, and log p is its
      natural logarithm. Reward is the fraction of words accepted. All scores are simulated locally.
      After playback, point to a word or use the arrow keys on a chart to explore the predictions.
    </div>
  </section>;
}
