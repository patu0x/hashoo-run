import type Phaser from 'phaser';
import manifest from '../../design/ASSET_MANIFEST.json';

const urls = import.meta.glob<string>('../../assets/{backgrounds,bosses,characters,collectibles,effects,enemies,intro,terrain,ui}/*.png', {
  eager: true,
  query: '?url',
  import: 'default',
});
const entries = new Map(manifest.assets.map(asset => [asset.id, asset]));

export function assetUrl(id: string) {
  const path = entries.get(id)?.path;
  const url = path && urls['../../' + path];
  if (!url) throw new Error('Thiếu tài nguyên: ' + id);
  return url;
}

export function loadAsset(scene: Phaser.Scene, id: string) {
  const entry = entries.get(id);
  const url = assetUrl(id);
  if (id.endsWith('-ground')) {
    scene.load.spritesheet(id, url, { frameWidth: 32, frameHeight: 32 });
  } else if (entry?.frame_width && entry.frame_height && entry.frame_count) {
    scene.load.spritesheet(id, url, {
      frameWidth: entry.frame_width, frameHeight: entry.frame_height, endFrame: entry.frame_count - 1,
    });
  } else {
    scene.load.image(id, url);
  }
}

export function registerAnimation(scene: Phaser.Scene, id: string, loop = false) {
  const entry = entries.get(id);
  if (!entry?.frame_count || scene.anims.exists(id)) return;
  scene.anims.create({
    key: id, frames: scene.anims.generateFrameNumbers(id, { end: entry.frame_count - 1 }),
    frameRate: entry.fps ?? 10, repeat: loop ? -1 : 0,
  });
}

