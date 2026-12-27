import sharp from 'sharp';
import { mkdirSync, writeFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';

// Explicit source grid, never applied to the approved UI collage.
const melee = process.argv.includes('--melee');
const guardian = process.argv.includes('--guardian');
const sourcePath = guardian ? 'assets/source/guardian-poses-generated-v1.png' : melee ? 'assets/source/hashoo-melee-generated-v1.png' : 'assets/source/hashoo-run-generated-v1.png';
const source = resolve(sourcePath);
if (!existsSync(source)) throw new Error('Missing generated source; see assets/PROVENANCE.md');
const { data, info } = await sharp(source).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
const frames = melee || guardian ? 6 : 8, cell = guardian ? 128 : 64, baseline = guardian ? 120 : 58;
// Generated source is NOT an engine grid. Register isolated alpha islands first.
const spans = [];
let active = -1, last = -1;
for (let x = 0; x < info.width; x++) {
  let count = 0;
  for (let y = 0; y < info.height; y++) if (data[(y * info.width + x) * 4 + 3] >= 180) count++;
  if (count >= 8) {
    if (active === -1) active = x;
    last = x;
  } else if (active !== -1 && x - last > 8) {
    if (last - active > 40) spans.push({ left: active, right: last });
    active = -1;
  }
}
if (active !== -1 && last - active > 40) spans.push({ left: active, right: last });
console.log(`Source ${info.width}x${info.height}; detected ${spans.length} isolated poses`);
if (spans.length !== frames) throw new Error('Cannot confidently register ' + frames + ' poses; inspect source alpha manually');
const boundaries = [0, ...spans.slice(1).map((span, i) => Math.floor((spans[i].right + span.left) / 2)), info.width];
const boxes = [];
for (let f = 0; f < frames; f++) {
  let left = info.width, top = info.height, right = -1, bottom = -1;
  for (let y = 0; y < info.height; y++) for (let x = boundaries[f]; x < boundaries[f + 1]; x++) {
    const i = (y * info.width + x) * 4;
    if (data[i + 3] < 180) continue;
    left = Math.min(left, x); right = Math.max(right, x); top = Math.min(top, y); bottom = Math.max(bottom, y);
  }
  if (right < left) throw new Error(`Frame ${f} is empty`);
  boxes.push({ frame: f, left, top, width: right - left + 1, height: bottom - top + 1,
    touchesCellEdge: left <= boundaries[f] || right >= boundaries[f + 1] - 1 });
}
// One scale across all frames; do not normalize every pose to the same height.
const scale = Math.min((guardian ? 106 : 48) / Math.max(...boxes.map(b => b.height)),
  (guardian ? 116 : 54) / Math.max(...boxes.map(b => b.width)));
const composite = [];
const opaqueColors = new Set();
for (const box of boxes) {
  const width = Math.round(box.width * scale), height = Math.round(box.height * scale);
  const { data: pixels } = await sharp(source).extract({ left: box.left, top: box.top, width: box.width, height: box.height })
    .resize(width, height, { kernel: 'nearest' }).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  for (let p = 0; p < pixels.length; p += 4) pixels[p + 3] = pixels[p + 3] >= 180 ? 255 : 0;
  for (let p = 0; p < pixels.length; p += 4) if (pixels[p + 3]) opaqueColors.add(`${pixels[p]},${pixels[p + 1]},${pixels[p + 2]}`);
  const input = await sharp(pixels, { raw: { width, height, channels: 4 } }).png().toBuffer();
  const left = melee ? 8 : Math.floor((cell - width) / 2);
  composite.push({ input, left: box.frame * cell + left, top: baseline - height + 1 });
}
mkdirSync('assets/review', { recursive: true });
const path = guardian ? 'assets/bosses/guardian-poses.png' : melee ? 'assets/characters/hashoo-melee.png' : 'assets/review/hashoo-run-candidate.png';
const options = melee || guardian ? { palette: true, colours: 64, dither: 0 } : {};
await sharp({ create: { width: frames * cell, height: cell, channels: 4, background: '#00000000' } })
  .composite(composite).png(options).toFile(path);
writeFileSync(guardian ? 'assets/review/guardian-poses-report.json' : melee ? 'assets/review/hashoo-melee-report.json' : 'assets/review/hashoo-run-report.json', JSON.stringify({
  source: sourcePath, sourceSize: [info.width, info.height],
  candidate: path, productionPath: melee || guardian ? path : 'assets/characters/hashoo-run.png', approved: false,
  grid: [frames, 1], frameSize: [cell, cell], scale, baseline, preQuantizationOpaqueColorCount: opaqueColors.size, boxes,
  warning: 'Candidate sheet. Review movement, identity and anchor in the game before final approval.'
}, null, 2));
console.log(`Prepared ${path}; clipped source cells: ${boxes.filter(b => b.touchesCellEdge).map(b => b.frame).join(', ') || 'none'}. NOT APPROVED.`);
