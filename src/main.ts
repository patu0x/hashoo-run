import Phaser from 'phaser';
import './runner.css';
import { BALANCE } from './game/balance';
import { RunnerScene } from './scenes/RunnerScene';

new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'game',
  width: BALANCE.width,
  height: BALANCE.height,
  backgroundColor: '#241a3e',
  pixelArt: true,
  antialias: false,
  roundPixels: true,
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
  scene: [RunnerScene],
  audio: { noAudio: true },
});
