import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const root = fileURLToPath(new URL('../', import.meta.url));
const inputDirectory = path.join(root, 'src/assets/publications');
const outputDirectory = path.join(root, 'src/assets/publication-slides');
await fs.mkdir(outputDirectory, { recursive: true });
const filenames = (await fs.readdir(inputDirectory)).filter(name => /\.(png|jpe?g)$/i.test(name));
let originalBytes = 0;
let outputBytes = 0;
for (const filename of filenames) {
  const input = path.join(inputDirectory, filename);
  const output = path.join(outputDirectory, `${path.parse(filename).name}.webp`);
  const metadata = await sharp(input).metadata();
  await sharp(input).rotate().resize({ width: 1400, height: 1000, fit: 'inside', withoutEnlargement: true })
    .webp({ quality: 90, effort: 5 }).toFile(output);
  originalBytes += (await fs.stat(input)).size;
  outputBytes += (await fs.stat(output)).size;
  console.log(`${filename}: ${metadata.width} × ${metadata.height}`);
}
console.log(`Prepared ${filenames.length} slides: ${(originalBytes / 1048576).toFixed(1)} MB → ${(outputBytes / 1048576).toFixed(1)} MB. Originals preserved.`);
