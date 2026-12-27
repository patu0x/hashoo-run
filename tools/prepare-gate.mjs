import sharp from 'sharp';

const source = 'assets/source/forest-gate-generated-v1.png';
const output = 'assets/backgrounds/forest-gate.png';
const { data, info } = await sharp(source).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
let minX = info.width, minY = info.height, maxX = -1, maxY = -1;
for (let y = 0; y < info.height; y++) {
  for (let x = 0; x < info.width; x++) {
    const alpha = (y * info.width + x) * 4 + 3;
    data[alpha] = data[alpha] >= 220 ? 255 : 0;
    if (!data[alpha]) continue;
    minX = Math.min(x, minX);
    minY = Math.min(y, minY);
    maxX = Math.max(x, maxX);
    maxY = Math.max(y, maxY);
  }
}
if (minX === 0 || minY === 0 || maxX === info.width - 1 || maxY === info.height - 1 || maxX < minX) {
  throw new Error('Gate needs a clean alpha contour and padding around the subject.');
}

const cutout = await sharp(data, { raw: { width: info.width, height: info.height, channels: 4 } })
  .extract({ left: minX, top: minY, width: maxX - minX + 1, height: maxY - minY + 1 })
  .resize(106, 118, { fit: 'inside', kernel: 'nearest' }).png().toBuffer({ resolveWithObject: true });

await sharp({ create: { width: 112, height: 120, channels: 4, background: '#00000000' } })
  .composite([{ input: cutout.data, left: Math.floor((112 - cutout.info.width) / 2), top: 119 - cutout.info.height }])
  .png({ palette: true, colours: 96, dither: 0 }).toFile(output);
console.log('Gate cropped to its alpha contour and registered at 112×120.');
