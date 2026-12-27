import Phaser from 'phaser';
import './style.css';
import { AssetPreviewScene } from './scenes/AssetPreviewScene';

new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'game',
  width: 960,
  height: 540,
  backgroundColor: '#241a3e',
  pixelArt: true,
  antialias: false,
  roundPixels: true,
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
  scene: [AssetPreviewScene],
  audio: { noAudio: true },
});
