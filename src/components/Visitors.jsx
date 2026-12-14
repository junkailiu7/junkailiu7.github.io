import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Eye } from 'lucide-react';
import config from '../../config/visitors.json';
import snapshot from '../data/visitorStats.json';
import countryCenters from '../data/countryCenters.json';
import { loadVisitorStats, normalizeVisitorStats } from '../utils/visitorStats';
import { createVisitorGlobe } from '../utils/visitorGlobe';
import '../css/Visitors.css';

// Emit regular SVG URLs so only the flags in view are requested, even on Windows.
const flags = import.meta.glob('/node_modules/flag-icons/flags/4x3/??.svg', {
  eager: true, query: '?no-inline', import: 'default',
});
function Flag({ code }) {
  const src = flags['/node_modules/flag-icons/flags/4x3/' + code.toLowerCase() + '.svg'];
  return src ? <img alt="" className="visitor-flag" src={src} /> : null;
}

function share(count, total) {
  const percent = count / total * 100;
  return (percent < 1 ? '<1' : Math.round(percent)) + '%';
}

export default function Visitors() {
  const canvas = useRef(null);
  const pin = useRef(null);
  const globe = useRef(null);
  const [stats, setStats] = useState(() => normalizeVisitorStats(snapshot, countryCenters));
  const [code, setCode] = useState(null);
  const { countries, total } = stats;
  const index = Math.max(0, countries.findIndex(country => country.code === code));
  const selected = countries[index];
  const first = Math.min(Math.floor(index / 5) * 5, Math.max(0, countries.length - 5));

  useEffect(() => {
    let alive = true;
    globe.current = createVisitorGlobe(canvas.current, pin.current, setCode);
    loadVisitorStats(config, snapshot, countryCenters).then(data => {
      if (alive) setStats(data);
    });
    return () => { alive = false; globe.current?.destroy(); };
  }, []);

  useEffect(() => {
    globe.current?.update(countries, selected);
  }, [countries, selected]);

  function choose(i) {
    if (!countries.length) return;
    const country = countries[(i + countries.length) % countries.length];
    setCode(country.code);
    globe.current?.focus(country);
  }

  function onKeyDown(event) {
    const steps = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -1, ArrowDown: 1 };
    if (Object.hasOwn(steps, event.key)) {
      event.preventDefault();
      choose(index + steps[event.key]);
    }
  }

  return <section className="visitor-section" aria-label="Visitors">
    <div className="visitor-info">
      <h2 className="visitor-pill"><Eye size={15} aria-hidden="true" />
        <span>{total !== null && (stats.updatedAt || total) ? total.toLocaleString('en-US') : '—'}</span>
        {total === 1 ? 'visit' : 'visits'}
      </h2>
      {selected ? <>
        <p className="visitor-origin">from {countries.length} {countries.length === 1 ? 'country or region' : 'countries and regions'}</p>
        <div className="visitor-country" aria-live="polite" aria-atomic="true">
          <h3><Flag code={selected.code} />{selected.name}</h3>
          <p>No. {index + 1}{total > 0 && <> · {share(selected.count, total)} of visits</>}</p>
          <p className="visitor-count">{selected.count.toLocaleString('en-US')} {selected.count === 1 ? 'visit' : 'visits'}</p>
        </div>
      </> : <p className="visitor-origin">Country data is temporarily unavailable.</p>}
      {countries.length > 1 && <div className="visitor-controls" onKeyDown={onKeyDown}>
        <div className="visitor-ticks" role="group" aria-label="Countries and regions">
          {countries.slice(first, first + 5).map((country, offset) =>
            <button key={country.code} type="button" onClick={() => choose(first + offset)}
              title={country.name} aria-label={'Show ' + country.name} aria-pressed={country.code === selected.code} />)}
        </div>
        <button type="button" onClick={() => choose(index - 1)} aria-label="Previous country or region"><ChevronLeft size={16} /></button>
        <button type="button" onClick={() => choose(index + 1)} aria-label="Next country or region"><ChevronRight size={16} /></button>
      </div>}
    </div>
    <div className="visitor-stage">
      <canvas ref={canvas} className="visitor-canvas" tabIndex={0} role="img"
        aria-label="Visitor globe. Drag to rotate or use arrow keys to browse countries and regions."
        onPointerDown={event => globe.current?.start(event)} onPointerMove={event => globe.current?.move(event)}
        onPointerUp={event => globe.current?.end(event)} onPointerCancel={event => globe.current?.end(event)}
        onLostPointerCapture={event => globe.current?.end(event)} onKeyDown={onKeyDown} />
      <div className="visitor-pin" ref={pin} aria-hidden="true">
        {selected && <Flag key={selected.code} code={selected.code} />}
      </div>
    </div>
  </section>;
}
