// Each scene uses the same 100 × 72 coordinate system and a normalized playback clock.
const tau = 2 * Math.PI;

function trace(ctx, points, ink, weight = 1, fill) {
  ctx.beginPath();
  for (const [x, y] of points) ctx.lineTo(x, y);
  if (fill) {
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
  }
  ctx.strokeStyle = ink;
  ctx.lineWidth = weight;
  ctx.stroke();
}

function glow(ctx, x, y, radius, color) {
  const light = ctx.createRadialGradient(x, y, 0, x, y, radius);
  light.addColorStop(0, color + '52');
  light.addColorStop(1, color + '00');
  ctx.fillStyle = light;
  ctx.fillRect(x - radius, y - radius, 2 * radius, 2 * radius);
}

function cine(ctx, phase, { color, values, keyframes }) {
  const gap = 10 + Math.sin(phase * tau * 2);
  ctx.transform(1, -.09, 0, 1, 9, 29);
  for (let i = 2; i >= 0; i--) {
    ctx.save();
    ctx.translate(i * gap, -i * gap * .82);
    ctx.beginPath();
    ctx.roundRect(0, 0, 60, 38, 4);
    ctx.fillStyle = '#fff';
    ctx.fill();
    const wash = ctx.createLinearGradient(0, 38, 45, 0);
    wash.addColorStop(0, '#f5fffc');
    wash.addColorStop(1, '#b5f0e2');
    ctx.fillStyle = wash;
    ctx.fill();
    ctx.strokeStyle = color + ['db', '95', '55'][i];
    ctx.lineWidth = 1.1;
    ctx.stroke();
    ctx.fillStyle = color + '72';
    for (let x = 4; x < 58; x += 6) {
      for (const y of [3, 34]) ctx.fillRect(x, y, 2.8, 1.2);
    }
    ctx.restore();
  }
  const path = values.map((height, i) => [6 + i * 48 / (values.length - 1), 29 - 20 * height]);
  const frame = Math.round(phase * (values.length - 1));
  trace(ctx, path, color + '50', 1);
  trace(ctx, path.slice(0, frame + 1), color, 1.3);
  for (const i of keyframes) {
    if (i > frame) break;
    const [x, y] = path[i];
    ctx.beginPath();
    ctx.arc(x, y, 2.2, 0, tau);
    ctx.fillStyle = '#fff';
    ctx.fill();
    ctx.stroke();
  }
  for (let i = Math.max(0, frame - 3); i <= frame; i++) {
    const [x, y] = path[i];
    if (i === frame) glow(ctx, x, y, 10, color);
    ctx.fillStyle = color + ['ff', '90', '58', '30'][frame - i];
    ctx.beginPath();
    ctx.arc(x, y, 3.4 - .55 * (frame - i), 0, tau);
    ctx.fill();
  }
}

// Stable particle positions keep replays identical.
const particles = Array.from({ length: 900 }, (_, i) => {
  const angle = i * 2.39996;
  const tube = i * tau / 900;
  const radius = 22 + 9 * Math.cos(tube);
  return { angle, radius, z: 9 * Math.sin(tube) };
});

function diffusion(ctx, phase, { color, values, variant }) {
  const missing = values[Math.round(phase * (values.length - 1))];
  glow(ctx, 62, 36, 33, '#72b6ff');
  ctx.translate(62, 36);
  ctx.rotate(-.54);
  ctx.fillStyle = color;
  for (const p of particles) {
    const angle = p.angle % tau;
    if (angle < missing * tau) continue;
    const a = angle + phase * 1.4 + variant * 2;
    const x = p.radius * Math.cos(a);
    const y = p.radius * Math.sin(a);
    const depth = (y * .75 + p.z * .66 + 31) / 62;
    ctx.globalAlpha = .17 + .83 * depth;
    const size = .6 + depth * .9;
    ctx.fillRect(x, y * .66 - p.z * .75, size, size);
  }
}

function tokens(ctx, phase, { color, values, variant }) {
  const cursor = Math.round(phase * (values.length - 1));
  ctx.transform(1, -.32, .56, 1, 8, 24);
  for (let i = 0; i < 20; i++) {
    const x = (variant === 1 ? 4 - i % 5 : i % 5) * 12.4;
    const y = (variant === 2 ? 3 - Math.floor(i / 5) : Math.floor(i / 5)) * 11.7;
    const visibility = Math.max(0, 1 - Math.abs(i - cursor));
    ctx.beginPath();
    ctx.roundRect(x, y, 10, 9.3, 1.4);
    ctx.fillStyle = color + (i <= cursor ? Math.round(50 + values[i] * 175).toString(16) : '0a');
    ctx.strokeStyle = color + (i <= cursor ? 'ef' : '65');
    ctx.lineWidth = .8 + .6 * visibility;
    ctx.fill();
    ctx.stroke();
    if (visibility > 0) {
      ctx.globalAlpha = visibility;
      ctx.strokeStyle = '#5c24b5';
      ctx.stroke();
      glow(ctx, x + 5, y + 4, 12, color);
      ctx.globalAlpha = 1;
    }
  }
}

function volume(ctx, phase, { color, values }) {
  const tilt = Math.sin(tau * phase) * .9;
  const project = ([x, y, z]) => [50 + (x - y) * 8 + (x + y - 4) * tilt, 5 + (x + y) * 3.8 + z * 7.8];
  // Back lattice, sampled region and front lattice in depth order.
  for (const side of [0, 4]) {
    for (let i = 0; i <= 4; i++) {
      for (let axis = 0; axis < 3; axis++) {
        const line = [[0,i,side], [4,i,side], [4,side,i], [0,side,i]];
        const turn = p => project([...p.slice(axis), ...p.slice(0, axis)]);
        const ink = color + (i === 0 || i === 4 ? '80' : '33');
        trace(ctx, line.slice(0, 2).map(turn), ink, .75);
        trace(ctx, line.slice(2).map(turn), ink, .75);
      }
    }
    if (side === 4) break;
    const offset = 1.1 - .9 * values[Math.round(phase * (values.length - 1))];
    const corner = (x,y,z) => project([offset + 1.8*x, 2.2 - offset + 1.8*y, 1 + 1.8*z]);
    const top = [corner(0,0,0), corner(1,0,0), corner(1,1,0), corner(0,1,0)];
    const bottom = [corner(0,0,1), corner(1,0,1), corner(1,1,1), corner(0,1,1)];
    glow(ctx, ...project([offset + .9, 3.1 - offset, 2]), 27, '#9e85f9');
    trace(ctx, top, color, 1, '#cec8ff');
    trace(ctx, [top[1], top[2], bottom[2], bottom[1]], color, 1, '#8561d5');
    trace(ctx, [top[2], top[3], bottom[3], bottom[2]], color, 1, '#939af2');
  }
}

const scenes = [cine, diffusion, tokens, volume];
export function drawResearchArt(ctx, index, phase, track) {
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  scenes[index](ctx, phase, track);
}
