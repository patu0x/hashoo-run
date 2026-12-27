const urls = import.meta.glob<string>('../../assets/audio/*.wav', { eager: true, query: '?url', import: 'default' });
const music = { menu: 'music-menu', run: 'music-run', boss: 'music-boss', intro: 'music-intro' } as const;
const sfx = ['swing', 'hit', 'pickup', 'jump', 'cast', 'ultimate', 'boss-warning', 'button', 'game-over'] as const;
type Track = keyof typeof music;
type Effect = typeof sfx[number];
type Mix = { music: number; effects: number; muted: boolean };
const storageKey = 'hashoo.audio.v1';
const defaults: Mix = { music: 0.55, effects: 0.76, muted: false };

function restoreMix(): Mix {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) ?? '{}') as Partial<Mix>;
    const volume = (value: unknown, fallback: number) => typeof value === 'number' && Number.isFinite(value) ? Math.max(0, Math.min(1, value)) : fallback;
    return { music: volume(saved.music, defaults.music), effects: volume(saved.effects, defaults.effects), muted: saved.muted === true };
  } catch { return { ...defaults }; }
}

export class GameAudio {
  readonly available = Object.keys(urls).length > 0;
  readonly mix = restoreMix();
  private context?: AudioContext;
  private master?: GainNode;
  private musicBus?: GainNode;
  private effectsBus?: GainNode;
  private readonly loading = new Map<string, Promise<AudioBuffer | undefined>>();
  private readonly buffers = new Map<string, AudioBuffer>();
  private readonly activeEffects = new Map<Effect, AudioBufferSourceNode>();
  private track: Track = 'menu';
  private playing?: AudioBufferSourceNode;
  private playingSince = 0;
  private position = 0;
  private revision = 0;
  private paused = false;
  private obscured = false;

  constructor(signal: AbortSignal) {
    if (!this.available) return;
    const activate = () => this.unlock();
    window.addEventListener('pointerdown', activate, { signal, capture: true });
    window.addEventListener('keydown', activate, { signal, capture: true });
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) this.stopEffects();
      this.refreshMusic();
    }, { signal });
    signal.addEventListener('abort', () => {
      this.stopMusic();
      this.stopEffects();
      void this.context?.close().catch(() => {});
    }, { once: true });
  }

  configure(change: Partial<Mix>) {
    Object.assign(this.mix, change);
    this.applyMix();
    try { localStorage.setItem(storageKey, JSON.stringify(this.mix)); } catch { /* Session only. */ }
  }

  setTrack(track: Track) {
    if (this.track === track) return;
    this.stopMusic();
    this.track = track;
    this.position = 0;
    this.refreshMusic();
  }

  setPaused(paused: boolean) {
    if (this.paused === paused) return;
    this.paused = paused;
    if (paused) this.stopEffects();
    this.refreshMusic();
  }

  setObscured(obscured: boolean) {
    if (this.obscured === obscured) return;
    this.obscured = obscured;
    if (obscured) this.stopEffects();
    this.refreshMusic();
  }

  play(effect: Effect) {
    const buffer = this.buffers.get('sfx-' + effect);
    const context = this.context;
    if (!buffer || !context || context.state !== 'running' || this.obscured || document.hidden || this.mix.muted ||
        (this.paused && effect !== 'button') || this.activeEffects.has(effect)) return;
    const source = context.createBufferSource();
    source.buffer = buffer;
    source.connect(this.effectsBus!);
    this.activeEffects.set(effect, source);
    source.onended = () => {
      if (this.activeEffects.get(effect) === source) this.activeEffects.delete(effect);
      source.disconnect();
    };
    source.start();
  }

  private unlock() {
    const AudioEngine = window.AudioContext ?? (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioEngine || this.context?.state === 'running') return;
    if (!this.context) {
      this.context = new AudioEngine();
      this.master = this.context.createGain();
      this.musicBus = this.context.createGain();
      this.effectsBus = this.context.createGain();
      this.musicBus.connect(this.master);
      this.effectsBus.connect(this.master);
      this.master.connect(this.context.destination);
      this.applyMix();
      for (const effect of sfx) void this.load('sfx-' + effect);
      for (const track of Object.values(music)) void this.load(track);
    }
    void this.context.resume().then(() => this.refreshMusic()).catch(() => {});
  }

  private applyMix() {
    if (!this.context) return;
    const now = this.context.currentTime;
    this.master!.gain.setTargetAtTime(this.mix.muted ? 0 : 0.8, now, 0.012);
    this.musicBus!.gain.setTargetAtTime(this.mix.music ** 2 * 0.7, now, 0.012);
    this.effectsBus!.gain.setTargetAtTime(this.mix.effects ** 2 * 0.72, now, 0.012);
  }

  private load(id: string) {
    const pending = this.loading.get(id);
    if (pending) return pending;
    const url = urls[`../../assets/audio/${id}.wav`];
    if (!url) return Promise.resolve(undefined);
    const result = fetch(url).then(async response => {
      if (!response.ok) return undefined;
      const buffer = await this.context!.decodeAudioData(await response.arrayBuffer());
      this.buffers.set(id, buffer);
      return buffer;
    }).catch(() => undefined);
    this.loading.set(id, result);
    return result;
  }

  private refreshMusic() {
    const token = ++this.revision;
    if (this.paused || this.obscured || document.hidden) {
      this.stopMusic();
      return;
    }
    const context = this.context;
    if (!context || context.state !== 'running' || this.playing) return;
    void this.load(music[this.track]).then(buffer => {
      if (!buffer || token !== this.revision || this.playing || context.state !== 'running') return;
      const source = context.createBufferSource();
      source.buffer = buffer;
      source.loop = this.track !== 'intro';
      if (!source.loop && this.position >= buffer.duration) return;
      source.connect(this.musicBus!);
      this.playing = source;
      this.playingSince = context.currentTime;
      source.onended = () => {
        if (this.playing === source) {
          this.playing = undefined;
          this.position = buffer.duration;
        }
        source.disconnect();
      };
      source.start(0, this.position % buffer.duration);
    });
  }

  private stopMusic() {
    const source = this.playing;
    if (!source) return;
    this.position += this.context!.currentTime - this.playingSince;
    this.playing = undefined;
    source.stop();
  }

  private stopEffects() {
    for (const source of this.activeEffects.values()) source.stop();
    this.activeEffects.clear();
  }
}
