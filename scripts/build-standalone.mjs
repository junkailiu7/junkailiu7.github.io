import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// An offline review copy. The editable source and the Pages build stay separate.
const root = fileURLToPath(new URL('../', import.meta.url));
const dist = path.join(root, 'dist');
const types = { '.svg': 'image/svg+xml', '.jpg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.woff2': 'font/woff2', '.pdf': 'application/pdf' };
const dataUrl = file => `data:${types[path.extname(file)] || 'application/octet-stream'};base64,${fs.readFileSync(file).toString('base64')}`;
let html = fs.readFileSync(path.join(dist, 'index.html'), 'utf8');
const script = html.match(/<script type="module" crossorigin src="([^"]+)"><\/script>/);
const style = html.match(/<link rel="stylesheet" crossorigin href="([^"]+)">/);
if (!script || !style) throw new Error('Expected one Vite entry script and stylesheet. Build the site first.');
let js = fs.readFileSync(path.join(dist, script[1]), 'utf8');
let css = fs.readFileSync(path.join(dist, style[1]), 'utf8');
js = js.replace(/new URL\("([^"\n]+)",import\.meta\.url\)\.href/g, (match, name) => {
  const file = path.resolve(path.dirname(path.join(dist, script[1])), name);
  if (!file.startsWith(dist + path.sep) || !fs.existsSync(file)) throw new Error(`Unresolved script asset: ${name}`);
  if (path.extname(file) === '.pdf') {
    return `URL.createObjectURL(new Blob([Uint8Array.from(atob(${JSON.stringify(fs.readFileSync(file).toString('base64'))}),c=>c.charCodeAt(0))],{type:"application/pdf"}))`;
  }
  return JSON.stringify(dataUrl(file));
});
css = css.replace(/url\(([^)]+)\)/g, (match, raw) => {
  const name = raw.replace(/^["']|["']$/g, '');
  if (name.startsWith('data:') || name.startsWith('#')) return match;
  const file = path.resolve(path.dirname(path.join(dist, style[1])), name);
  if (!file.startsWith(dist + path.sep) || !fs.existsSync(file)) throw new Error(`Unresolved CSS asset: ${name}`);
  return `url("${dataUrl(file)}")`;
});
html = html.replace(script[0], () => `<script type="module">${js.replaceAll('</script', '<\\/script')}</script>`)
  .replace(style[0], () => `<style>${css}</style>`)
  .replace('href="./favicon.svg"', () => `href="${dataUrl(path.join(dist, 'favicon.svg'))}"`);
const output = path.join(root, 'Homepage-preview.html');
fs.writeFileSync(output, html);
console.log(`Offline preview saved: ${output} (${Math.round(Buffer.byteLength(html) / 1024)} KB)`);
