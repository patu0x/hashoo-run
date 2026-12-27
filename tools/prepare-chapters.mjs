import sharp from 'sharp';

const themes = [
  { key: 'ruins', light: [245, 185, 119], dark: [43, 28, 48] },
  { key: 'crystal-cave', light: [112, 220, 244], dark: [22, 24, 61] },
  { key: 'swamp', light: [170, 215, 133], dark: [21, 48, 45] },
  { key: 'forge', light: [250, 155, 89], dark: [38, 26, 46] },
  { key: 'observatory', light: [156, 194, 251], dark: [39, 42, 81] },
];

for (const { key, light, dark } of themes) {
  const { data, info } = await sharp(`assets/source/${key}-far-generated-v1.png`)
    .resize(480, 270, { fit: 'cover', kernel: 'nearest' }).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  // Match the two boundary columns while keeping the interior artwork intact.
  const edgeWidth = 12;
  for (let y = 0; y < info.height; y++) {
    const row = y * info.width * info.channels;
    for (let c = 0; c < info.channels; c++) {
      const average = (data[row + c] + data[row + (info.width - 1) * info.channels + c]) / 2;
      for (let i = 0; i < edgeWidth; i++) {
        const strength = 1 - i / edgeWidth;
        const left = row + i * info.channels + c;
        const right = row + (info.width - 1 - i) * info.channels + c;
        data[left] = Math.round(data[left] * (1 - strength) + average * strength);
        data[right] = Math.round(data[right] * (1 - strength) + average * strength);
      }
    }
  }
  await sharp(data, { raw: info }).png().toFile(`assets/backgrounds/${key}-far.png`);

  const tile = await sharp('assets/terrain/forest-tiles.png').ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  for (let i = 0; i < tile.data.length; i += 4) {
    const level = Math.round((0.24 * tile.data[i] + 0.67 * tile.data[i + 1] + 0.09 * tile.data[i + 2]) / 255 * 16) / 16;
    for (let channel = 0; channel < 3; channel++) {
      tile.data[i + channel] = Math.round(dark[channel] + (light[channel] - dark[channel]) * level);
    }
  }
  await sharp(tile.data, { raw: tile.info }).png().toFile(`assets/terrain/${key}-tiles.png`);
}
