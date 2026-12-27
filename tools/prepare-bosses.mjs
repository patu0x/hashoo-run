import sharp from 'sharp';

const side = 128;
for (const name of ['forge-warden', 'astral-sentinel']) {
  const { data, info: { width, height } } = await sharp(`assets/source/${name}-poses-generated-v1.png`)
    .ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const labels = new Int32Array(width * height);
  const queue = new Int32Array(width * height);
  const blobs = [];
  let label = 0;
  for (let p = 0; p < labels.length; p++) {
    if (labels[p] || data[p * 4 + 3] < 220) continue;
    label++;
    let left = width, right = 0, top = height, bottom = 0, size = 1;
    labels[p] = label;
    queue[0] = p;
    for (let head = 0; head < size; head++) {
      const pixel = queue[head];
      const x = pixel % width, y = Math.floor(pixel / width);
      left = Math.min(left, x); right = Math.max(right, x);
      top = Math.min(top, y); bottom = Math.max(bottom, y);
      for (const next of [x ? pixel - 1 : -1, x + 1 < width ? pixel + 1 : -1, pixel - width, pixel + width]) {
        if (next < 0 || next >= labels.length || labels[next] || data[next * 4 + 3] < 220) continue;
        labels[next] = label;
        queue[size++] = next;
      }
    }
    if (size > 5000) blobs.push({ label, left, right, top, bottom, size });
  }
  if (blobs.length !== 6) throw new Error(`${name}: expected six isolated poses; found ${blobs.length}`);
  blobs.sort((a, b) => a.left - b.left);
  const scale = Math.min(116 / Math.max(...blobs.map(b => b.right - b.left + 1)), 109 / Math.max(...blobs.map(b => b.bottom - b.top + 1)));
  const frames = [];
  for (const [index, blob] of blobs.entries()) {
    const w = blob.right - blob.left + 1;
    const h = blob.bottom - blob.top + 1;
    const rgba = Buffer.alloc(w * h * 4);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const p = (y + blob.top) * width + x + blob.left;
      if (labels[p] !== blob.label) continue;
      const dst = (y * w + x) * 4;
      rgba[dst] = data[p * 4]; rgba[dst + 1] = data[p * 4 + 1]; rgba[dst + 2] = data[p * 4 + 2]; rgba[dst + 3] = 255;
    }
    const fw = Math.round(w * scale), fh = Math.round(h * scale);
    const input = await sharp(rgba, { raw: { width: w, height: h, channels: 4 } }).resize(fw, fh, { kernel: 'nearest' }).png().toBuffer();
    frames.push({ input, left: index * side + Math.floor((side - fw) / 2), top: 121 - fh });
  }
  await sharp({ create: { width: side * 6, height: side, channels: 4, background: '#00000000' } })
    .composite(frames).png({ palette: true, colours: 96, dither: 0 }).toFile(`assets/bosses/${name}-poses.png`);
  console.log(`${name}: 6 poses, 128×128 cells, foot baseline y=120`);
}
