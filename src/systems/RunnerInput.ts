import type { Action } from '../game/Runner';

const keys: Record<string, Action | undefined> = {
  Space: 'jump', ArrowUp: 'jump', KeyW: 'jump', ArrowDown: 'duck', KeyS: 'duck',
  ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right',
  KeyZ: 'melee', KeyX: 'cast', KeyC: 'ultimate',
};

export class RunnerInput {
  private readonly heldBy = new Map<string, Action>();
  private readonly pressed = new Set<Action>();

  constructor(root: HTMLElement, signal: AbortSignal, private readonly active: () => boolean, pause: () => void) {
    window.addEventListener('keydown', event => {
      if (event.code === 'Escape') {
        if (!event.repeat) pause();
        return;
      }
      const action = keys[event.code];
      if (!action || !this.active() || event.altKey || event.ctrlKey || event.metaKey) return;
      event.preventDefault();
      if (!event.repeat) this.press(event.code, action);
    }, { signal });
    window.addEventListener('keyup', event => this.heldBy.delete(event.code), { signal });
    window.addEventListener('blur', () => { this.clear(); if (this.active()) pause(); }, { signal });
    document.addEventListener('visibilitychange', () => {
      if (document.hidden && this.active()) { this.clear(); pause(); }
    }, { signal });
    for (const button of root.querySelectorAll<HTMLButtonElement>('[data-action]')) {
      const action = button.dataset.action as Action;
      button.addEventListener('pointerdown', event => {
        if (!this.active() || event.button !== 0) return;
        event.preventDefault();
        button.setPointerCapture(event.pointerId);
        this.press('pointer:' + event.pointerId, action);
      }, { signal });
      for (const eventName of ['pointerup', 'pointercancel', 'lostpointercapture'] as const) {
        button.addEventListener(eventName, event => this.heldBy.delete('pointer:' + event.pointerId), { signal });
      }
      button.addEventListener('keydown', event => {
        if (event.code !== 'Enter' && event.code !== 'Space') return;
        event.preventDefault();
        event.stopPropagation();
        if (!event.repeat && this.active()) this.press('button:' + event.code, action);
      }, { signal });
      button.addEventListener('keyup', event => this.heldBy.delete('button:' + event.code), { signal });
    }
  }

  get held(): ReadonlySet<Action> { return new Set(this.heldBy.values()); }
  take(action: Action) { return this.pressed.delete(action); }
  clear() { this.heldBy.clear(); this.pressed.clear(); }

  private press(source: string, action: Action) {
    this.heldBy.set(source, action);
    this.pressed.add(action);
  }
}

