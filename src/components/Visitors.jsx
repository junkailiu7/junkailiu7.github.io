import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Eye } from 'lucide-react';
import config from '../../config/visitors.json';
import snapshot from '../data/visitorStats.json';
import landRows from '../data/landRows.json';
import countryCenters from '../data/countryCenters.json';
import { loadVisitorStats } from '../utils/visitorStats';
import '../css/Visitors.css';

const radians = Math.PI / 180;
const land = landRows.flatMap(([lat, runs]) => {
  const row = [];
  // Thin the longitude grid near the poles to retain visibly separate dots.
  const stride = Math.max(1, Math.round(1 / Math.max(.08, Math.cos(lat * radians))));
  for (let run = 0; run < runs.length; run += 2) {
    for (let index = 0; index < runs[run + 1]; index++) {
      const lon = runs[run] + index;
      if (Math.round(lon + 179.5) % stride === 0) row.push([lon, lat]);
    }
  }
  return row;
});
const flag = code => /^[A-Z]{2}$/.test(code) ? String.fromCodePoint(...[...code].map(c => 127397 + c.charCodeAt(0))) : '';

export default function Visitors() {
  const canvasRef = useRef(null);
  const dragRef = useRef(null);
  const [stats, setStats] = useState({ ...snapshot, status: 'disabled' });
  const [selection, setSelection] = useState(0);
  const [view, setView] = useState({ lon: 25, lat: 12 });
  const countries = stats.countries;
  const selected = countries[selection];
  const hasStats = stats.updatedAt !== null || stats.status === 'ready';

  useEffect(() => {
    let alive = true;
    loadVisitorStats(config, snapshot, countryCenters).then(data => { if (alive) setStats(data); });
    return () => { alive = false; };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!ctx) return;
    function draw() {
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      if (!width || !height) return;
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      const radius = Math.min(width * .49, height * 1.18);
      const cx = width * .52;
      const cy = radius + 20;
      const tilt = view.lat * radians;
      const project = (lon, lat) => {
        const longitude = (lon - view.lon) * radians;
        const latitude = lat * radians;
        const x = Math.cos(latitude) * Math.sin(longitude);
        const y = Math.sin(latitude);
        const z = Math.cos(latitude) * Math.cos(longitude);
        return { x: cx + radius * x, y: cy - radius * (y * Math.cos(tilt) - z * Math.sin(tilt)), depth: y * Math.sin(tilt) + z * Math.cos(tilt) };
      };
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.strokeStyle = '#e3e9ee';
      ctx.lineWidth = 1;
      ctx.stroke();
      for (const [lon, lat] of land) {
        const p = project(lon, lat);
        if (p.depth <= 0 || p.y > height + 3) continue;
        ctx.beginPath();
        ctx.arc(p.x, p.y, Math.max(.6, width / 900) * (.55 + p.depth), 0, Math.PI * 2);
        ctx.fillStyle = `rgba(94, 113, 138, ${.15 + p.depth * .55})`;
        ctx.fill();
      }
      countries.forEach(country => {
        const p = project(country.lon, country.lat);
        if (p.depth <= 0) return;
        const active = country.code === selected?.code;
        ctx.beginPath();
        ctx.arc(p.x, p.y, active ? 10 : 5, 0, Math.PI * 2);
        ctx.fillStyle = active ? '#9b8be340' : '#78b7b750';
        ctx.fill();
        ctx.beginPath();
        ctx.arc(p.x, p.y, active ? 4 : 2.5, 0, Math.PI * 2);
        ctx.fillStyle = active ? '#7963bd' : '#4c8c8b';
        ctx.fill();
        if (active) {
          ctx.font = '25px "Segoe UI Emoji", sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(flag(country.code), p.x, p.y - 18);
        }
      });
    }
    draw();
    const observer = new ResizeObserver(draw);
    observer.observe(canvas);
    return () => observer.disconnect();
  }, [view, countries, selected]);

  function choose(index) {
    const next = (index + countries.length) % countries.length;
    setSelection(next);
    const country = countries[next];
    setView({ lon: country.lon, lat: Math.max(-40, Math.min(45, country.lat - 35)) });
  }
  function step(direction) {
    if (countries.length) choose(selection + direction);
    else setView(current => ({ ...current, lon: current.lon + direction * 35 }));
  }

  return <section className="visitor-section" aria-labelledby="visitors-heading">
    <div className="visitor-info">
      <h2 className="visitor-heading" id="visitors-heading"><span aria-hidden="true">🌍</span> Visitors</h2>
      <div className="visitor-pill"><Eye size={17} aria-hidden="true" /><strong>{hasStats && stats.total !== null ? stats.total.toLocaleString('en-US') : '—'}</strong><span>visits</span></div>
      <p className="visitor-origin">{countries.length ? `from ${countries.length} countries and regions` : 'From around the world'}</p>
      {selected ? <div className="visitor-country" aria-live="polite">
        <h3><span aria-hidden="true">{flag(selected.code)}</span> {selected.name}</h3>
        <p>{selected.count.toLocaleString('en-US')} visits{stats.total > 0 ? ` · ${Math.round(selected.count / stats.total * 100)}% of visits` : ''}</p>
      </div> : <p className="visitor-empty">{stats.status === 'unavailable' ? 'Visitor statistics are temporarily unavailable.' : hasStats ? 'The map will grow with each visit.' : 'Visitor statistics are not available yet.'}</p>}
      <div className="visitor-controls">
        <div className="visitor-ticks" aria-label="Countries and regions">{countries.slice(0, 5).map((country, index) => <button key={country.code} className={selection === index ? 'is-selected' : ''} type="button" onClick={() => choose(index)} aria-label={`Show ${country.name}`} aria-pressed={selection === index} />)}</div>
        <button type="button" onClick={() => step(-1)} aria-label={countries.length ? 'Previous country or region' : 'Rotate globe left'}><ChevronLeft size={18} /></button>
        <button type="button" onClick={() => step(1)} aria-label={countries.length ? 'Next country or region' : 'Rotate globe right'}><ChevronRight size={18} /></button>
      </div>
    </div>
    <canvas ref={canvasRef} className="visitor-canvas" tabIndex={0} role="img" aria-label="Interactive dotted globe. Drag, or use arrow keys, to rotate. Colored markers represent recorded visits by country."
      onPointerDown={event => { dragRef.current = { x: event.clientX, y: event.clientY, ...view }; event.currentTarget.setPointerCapture(event.pointerId); }}
      onPointerMove={event => { const drag = dragRef.current; if (drag) setView({ lon: drag.lon - (event.clientX - drag.x) * .35, lat: Math.max(-55, Math.min(55, drag.lat + (event.clientY - drag.y) * .2)) }); }}
      onPointerUp={() => { dragRef.current = null; }} onPointerCancel={() => { dragRef.current = null; }}
      onKeyDown={event => { if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(event.key)) { event.preventDefault(); setView(current => ({ lon: current.lon + (event.key === 'ArrowRight' ? 15 : event.key === 'ArrowLeft' ? -15 : 0), lat: Math.max(-55, Math.min(55, current.lat + (event.key === 'ArrowUp' ? 10 : event.key === 'ArrowDown' ? -10 : 0))) })); } }} />
  </section>;
}
