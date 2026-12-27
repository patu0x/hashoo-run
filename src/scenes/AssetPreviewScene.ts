import Phaser from 'phaser';
import candidate from '../../assets/review/hashoo-run-candidate.png?url';

export class AssetPreviewScene extends Phaser.Scene {
  private samples: Phaser.GameObjects.Sprite[] = [];
  private background!: Phaser.GameObjects.Graphics;
  private frameIndex = 0;
  private fps = 12;
  private playing = true;
  private elapsed = 0;
  private loadFailed = false;

  constructor() { super('asset-preview'); }

  preload() {
    this.loadFailed = false;
    this.load.once('loaderror', () => { this.loadFailed = true; });
    this.load.spritesheet('run-candidate', candidate, { frameWidth: 64, frameHeight: 64, endFrame: 7 });
  }

  create() {
    if (this.loadFailed || !this.textures.exists('run-candidate')) {
      const error = document.querySelector<HTMLElement>('#load-error')!;
      error.hidden = false;
      error.textContent = 'Không tải được sheet. Chạy npm run prepare:run, rồi tải lại trang.';
      document.querySelector('#frame-info')!.textContent = 'Preview chưa sẵn sàng.';
      return;
    }
    this.frameIndex = 0; this.elapsed = 0; this.playing = true; this.samples = [];
    this.background = this.add.graphics();
    this.drawBackground('checker');
    this.add.text(36, 24, 'HASHOO / RUN CANDIDATE v1', { fontFamily: 'Tahoma', fontSize: '21px', color: '#ffffff', backgroundColor: '#241a3e' }).setPadding(6);
    this.add.text(680, 28, 'CHƯA DUYỆT ART', { fontFamily: 'Tahoma', fontSize: '18px', color: '#ffd66b', backgroundColor: '#241a3e' }).setPadding(6);
    this.samples.push(this.add.sprite(110, 182, 'run-candidate', 0));
    this.samples.push(this.add.sprite(380, 182, 'run-candidate', 0).setScale(3));
    const labels = [[82, 238, '1× / 64 px'], [320, 294, '3× / nearest'], [36, 340, 'Frame 1–8 / baseline y=58']] as const;
    for (const [x, y, text] of labels) this.add.text(x, y, text, { fontFamily: 'Tahoma', fontSize: '18px', color: '#fff', backgroundColor: '#241a3e' }).setPadding(4);
    for (let i = 0; i < 8; i++) {
      const x = 74 + i * 112;
      this.add.sprite(x, 416, 'run-candidate', i);
      this.add.text(x - 5, 465, String(i + 1), { fontFamily: 'Tahoma', fontSize: '16px', color: '#fff', backgroundColor: '#241a3e' }).setPadding(3);
    }
    const guides = this.add.graphics().lineStyle(1, 0x58cbe8, .7);
    guides.lineBetween(65, 209, 155, 209);
    guides.lineBetween(270, 263, 490, 263);
    guides.lineBetween(36, 443, 924, 443);
    const controller = new AbortController();
    const listen = (id: string, event: string, fn: EventListener) => document.querySelector(id)!.addEventListener(event, fn, { signal: controller.signal });
    listen('#toggle', 'click', () => { this.playing = !this.playing; this.elapsed = 0; this.refresh(); });
    listen('#previous', 'click', () => this.step(-1));
    listen('#next', 'click', () => this.step(1));
    listen('#fps', 'input', event => { this.fps = Number((event.target as HTMLInputElement).value); document.querySelector('#fps-value')!.textContent = `${this.fps} fps`; });
    listen('#background', 'change', event => this.drawBackground((event.target as HTMLSelectElement).value));
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => controller.abort());
    this.refresh();
    document.body.dataset.ready = 'true';
  }

  private drawBackground(mode: string) {
    const g = this.background.clear();
    g.fillStyle(mode === 'light' ? 0xe7dfef : 0x241a3e).fillRect(0, 0, 960, 540);
    if (mode === 'checker') {
      g.fillStyle(0x352b48);
      for (let y = 0; y < 540; y += 16) for (let x = 0; x < 960; x += 16) {
        if ((x / 16 + y / 16) % 2 === 0) g.fillRect(x, y, 16, 16);
      }
    }
  }

  private step(direction: number) {
    this.playing = false; this.elapsed = 0;
    this.frameIndex = (this.frameIndex + direction + 8) % 8;
    this.refresh();
  }

  private refresh() {
    for (const sample of this.samples) sample.setFrame(this.frameIndex);
    document.querySelector('#toggle')!.textContent = this.playing ? 'Tạm dừng animation' : 'Chạy animation';
    document.querySelector('#frame-info')!.textContent = `Frame ${this.frameIndex + 1} / 8 · ${this.playing ? 'đang chạy' : 'tạm dừng'} · 64×64 · baseline 58 · CHƯA DUYỆT`;
  }

  update(_time: number, delta: number) {
    if (!this.playing || this.samples.length === 0) return;
    this.elapsed += Math.min(delta, 250);
    const steps = Math.floor(this.elapsed / (1000 / this.fps));
    if (steps > 0) {
      this.elapsed %= 1000 / this.fps;
      this.frameIndex = (this.frameIndex + steps) % 8;
      this.refresh();
    }
  }
}
