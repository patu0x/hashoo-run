import type { Action } from '../game/Runner';

const keys: Record<string, Action | undefined> = {
  Space: 'jump', ArrowUp: 'jump', KeyW: 'jump', ArrowDown: 'duck', KeyS: 'duck',
  ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right',
  KeyZ: 'melee', KeyX: 'cast', KeyC: 'ultimate',
};

export class RunnerInput {
  private readonly heldBy = new Map<string, Action>();
  private readonly pressed = new Set<Action>();
  private readonly touchButtons: NodeListOf<HTMLButtonElement>;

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
    this.touchButtons = root.querySelectorAll<HTMLButtonElement>('#touch [data-action]');
    for (const group of root.querySelectorAll<HTMLElement>('#touch > div')) {
      const actionAt = (element: Element | null) => {
        const button = element?.closest<HTMLButtonElement>('button[data-action]');
        return button && group.contains(button) ? button.dataset.action as Action : undefined;
      };
      group.addEventListener('pointerdown', event => {
        if (!this.active() || event.button !== 0) return;
        const action = actionAt(event.target as Element);
        if (!action) return;
        event.preventDefault();
        group.setPointerCapture(event.pointerId);
        this.press('pointer:' + event.pointerId, action);
        this.updateTouchButtons();
      }, { signal });
      group.addEventListener('pointermove', event => {
        const source = 'pointer:' + event.pointerId;
        const current = this.heldBy.get(source);
        if (!current || !this.active()) return;
        const action = actionAt(document.elementFromPoint(event.clientX, event.clientY));
        if (!action || action === current) return;
        this.press(source, action);
        this.updateTouchButtons();
      }, { signal });
      for (const eventName of ['pointerup', 'pointercancel', 'lostpointercapture'] as const) {
        group.addEventListener(eventName, event => {
          this.heldBy.delete('pointer:' + event.pointerId);
          this.updateTouchButtons();
        }, { signal });
      }
    }
    for (const button of this.touchButtons) {
      const action = button.dataset.action as Action;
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
  clear() {
    this.heldBy.clear();
    this.pressed.clear();
    this.updateTouchButtons();
  }

  private updateTouchButtons() {
    const held = new Set([...this.heldBy].filter(([source]) => source.startsWith('pointer:')).map(([, action]) => action));
    for (const button of this.touchButtons) button.classList.toggle('held', held.has(button.dataset.action as Action));
  }

  private press(source: string, action: Action) {
    this.heldBy.set(source, action);
    this.pressed.add(action);
  }
}

