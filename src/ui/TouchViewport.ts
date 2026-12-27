import { assetUrl } from '../game/assets';

export function bindTouchViewport(stage: HTMLElement, signal: AbortSignal, resize: () => void, orient: (blocked: boolean) => void) {
  const runner = stage.parentElement!;
  const rotate = document.getElementById('rotate')!;
  const avatar = document.getElementById('rotate-avatar') as HTMLImageElement;
  const fullscreen = document.getElementById('fullscreen')!;
  const rotateFullscreen = document.getElementById('rotate-fullscreen')!;
  const status = document.getElementById('fullscreen-status')!;
  const touch = window.matchMedia('(pointer: coarse)');
  const portrait = window.matchMedia('(orientation: portrait)');
  avatar.src = assetUrl('avatar');

  const update = () => {
    const blocked = touch.matches && portrait.matches;
    stage.inert = blocked;
    rotate.hidden = !blocked;
    orient(blocked);
    fullscreen.hidden = !touch.matches || !document.fullscreenEnabled;
    rotateFullscreen.hidden = !document.fullscreenEnabled || !!document.fullscreenElement;
    fullscreen.setAttribute('aria-label', document.fullscreenElement ? 'Thoát toàn màn hình' : 'Toàn màn hình');
    resize();
  };

  const toggleFullscreen = async () => {
    status.textContent = '';
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
        return;
      }
      await runner.requestFullscreen();
      const orientation = screen.orientation as ScreenOrientation & { lock?: (mode: 'landscape') => Promise<void> };
      await orientation?.lock?.('landscape').catch(() => {});
    } catch {
      status.textContent = 'Trình duyệt không mở được toàn màn hình.';
    }
  };

  fullscreen.addEventListener('click', toggleFullscreen, { signal });
  rotateFullscreen.addEventListener('click', toggleFullscreen, { signal });
  touch.addEventListener('change', update, { signal });
  portrait.addEventListener('change', update, { signal });
  document.addEventListener('fullscreenchange', update, { signal });
  const observer = new ResizeObserver(resize);
  observer.observe(stage);
  signal.addEventListener('abort', () => observer.disconnect(), { once: true });
  update();
}
