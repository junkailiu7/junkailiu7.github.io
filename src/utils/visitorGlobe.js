import landRows from '../data/landRows.json';

const rad = Math.PI / 180;
const clamp = (v, min, max) => Math.max(min, Math.min(v, max));
const wrap = angle => angle - 360 * Math.floor((angle + 180) / 360);
const rise = 42;
const vector = (lon, lat) => {
  const r = Math.cos(lat * rad);
  return [r * Math.sin(lon * rad), Math.sin(lat * rad), r * Math.cos(lon * rad)];
};

// Each latitude has its own cell count so the dots stay evenly spaced near the poles.
const land = [];
for (const [lat, columns, runs] of landRows) {
  for (let i = 0; i < runs.length; i += 3) {
    const [start, length, code] = runs.slice(i, i + 3);
    for (let j = start; j < start + length; j++) {
      land.push([...vector((j + .5) * 360 / columns - 180, lat), code]);
    }
  }
}

export function createVisitorGlobe(canvas, pin, onSelect) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let width, height, radius, cx, cy;
  let lon = 15, lat = -8, frame = 0, transition, drag, drift;
  let countries = [], active, visible = false, entered = false;
  const bands = Array.from({length: 16}, () => []);

  function draw() {
    if (!width || !height) return;
    const sl = Math.sin(lon * rad), cl = Math.cos(lon * rad);
    const st = Math.sin(lat * rad), ct = Math.cos(lat * rad);
    const cutoff = (cy - height - 3) / radius;
    ctx.clearRect(0, 0, width, height);
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, 2 * Math.PI);
    ctx.fillStyle = '#fbfaf9';
    ctx.fill();
    ctx.strokeStyle = '#d9dce0';
    ctx.stroke();
    // Group dots by depth and country to keep the number of canvas fills bounded.
    for (const band of bands) band.length = 0;
    for (const [x, y, z, code] of land) {
      const front = x * sl + z * cl;
      const up = y * ct - front * st;
      const depth = y * st + front * ct;
      if (up < cutoff || depth < .04) continue;
      const band = Math.min(7, Math.floor(depth * 8)) + (code === active ? 8 : 0);
      bands[band].push(cx + radius * (x * cl - z * sl), cy - radius * up);
    }
    const size = clamp(radius * .00375, .65, 1.25);
    bands.forEach((points, i) => {
      if (!points.length) return;
      const depth = (i % 8 + .5) / 8;
      const r = size * (.55 + .45 * depth) * (i >= 8 ? 1.16 : 1);
      ctx.fillStyle = 'rgba(44,55,73,' + ((.12 + .88 * depth) * (i >= 8 ? 1 : .49)) + ')';
      ctx.beginPath();
      for (let k = 0; k < points.length; k += 2) {
        ctx.moveTo(points[k] + r, points[k + 1]);
        ctx.arc(points[k], points[k + 1], r, 0, 2 * Math.PI);
      }
      ctx.fill();
    });

    pin.hidden = true;
    for (const {unit: [x, y, z], code, count} of countries) {
      const front = x * sl + z * cl;
      const px = cx + radius * (x * cl - z * sl);
      const py = cy - radius * (y * ct - front * st);
      if (y * st + front * ct <= 0 || py > height + 5) continue;
      const selected = code === active;
      const r = 1.8 + Math.min(2.6, Math.log2(count + 1) * .55);
      ctx.beginPath();
      ctx.arc(px, py, r * 2.6, 0, 2 * Math.PI);
      ctx.fillStyle = selected ? '#ae653d3d' : '#a16c4c20';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(px, py, r, 0, 2 * Math.PI);
      ctx.fillStyle = selected ? '#975131' : '#aa8065a6';
      ctx.fill();
      if (selected && py >= 32 && py <= height) {
        pin.hidden = false;
        pin.style.transform = 'translate(' + px + 'px,' + py + 'px)';
      }
    }
  }

  function resize() {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    if (!width || !height) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    radius = Math.min((height - 10) / .78, width * .49);
    cx = width / 2;
    cy = radius + 10;
    draw();
  }

  function nearest() {
    const direction = vector(lon, lat + rise);
    let best = -Infinity;
    let next;
    for (const {unit, code} of countries) {
      const score = unit[0] * direction[0] + unit[1] * direction[1] + unit[2] * direction[2];
      if (score > best) { best = score; next = code; }
    }
    if (next && next !== active) { active = next; onSelect(next); }
  }

  function render(time) {
    frame = 0;
    if (transition) {
      const t = clamp((time - transition.start) / transition.duration, 0, 1);
      const k = motion.matches ? 1 : t * t * (3 - 2 * t);
      lon = transition.lon + transition.dx * k;
      lat = transition.lat + transition.dy * k;
      if (k === 1) transition = null;
    } else if (drift) {
      const dt = clamp(time - drift.time, 0, 48);
      lon += dt * drift.speed;
      drift.time = time;
      drift.speed *= Math.exp(-dt / 230);
      if (motion.matches || Math.abs(drift.speed) < .003) drift = null;
      nearest();
    }
    draw();
    if (transition || drift) schedule();
  }

  function schedule() {
    if (visible && !frame) frame = requestAnimationFrame(render);
  }

  function focus(country, intro = false) {
    if (!country) return;
    active = country.code;
    drift = drag = transition = null;
    const targetLat = clamp(country.lat - rise, -85, 45);
    if (intro) { lon = country.lon - 75; lat = targetLat; }
    if (motion.matches || !visible) {
      lon = country.lon;
      lat = targetLat;
      draw();
      return;
    }
    transition = {lon, lat, dx: wrap(country.lon - lon), dy: targetLat - lat,
      start: performance.now(), duration: intro ? 1500 : 900};
    schedule();
  }

  const resizeObserver = new ResizeObserver(resize);
  const visibility = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (!visible) {
      cancelAnimationFrame(frame);
      frame = 0;
      drift = null;
    } else if (!entered && active) {
      entered = true;
      focus(countries.find(c => c.code === active), true);
    } else schedule();
  });
  resizeObserver.observe(canvas);
  visibility.observe(canvas);
  resize();

  return {
    update(list, selected) {
      countries = list.map(c => ({ ...c, unit: vector(c.lon, c.lat) }));
      if (selected && active !== selected.code) focus(selected);
      else draw();
    },
    focus,
    start(event) {
      if (!event.isPrimary || event.button !== 0) return;
      canvas.setPointerCapture(event.pointerId);
      transition = drift = null;
      drag = {x: event.clientX, y: event.clientY, time: event.timeStamp, speed: 0};
    },
    move(event) {
      if (!drag || !event.isPrimary) return;
      const scale = 65 / radius;
      const dx = (drag.x - event.clientX) * scale;
      lon += dx;
      if (event.pointerType !== 'touch') lat = clamp(lat + (event.clientY - drag.y) * scale, -85, 45);
      drag.speed = clamp(dx / Math.max(8, event.timeStamp - drag.time), -.38, .38);
      drag.time = event.timeStamp;
      drag.x = event.clientX;
      drag.y = event.clientY;
      nearest();
      schedule();
    },
    end(event) {
      if (!drag || !event.isPrimary) return;
      if (event.type === 'pointerup' && !motion.matches && event.timeStamp - drag.time < 90) {
        drift = {speed: drag.speed, time: performance.now()};
        schedule();
      }
      drag = null;
    },
    destroy() {
      cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      visibility.disconnect();
    },
  };
}
