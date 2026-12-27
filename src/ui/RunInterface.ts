import { assetUrl } from '../game/assets';
import type { Runner } from '../game/Runner';
import type { RunRecord } from '../game/types';
import { cleanNickname } from '../game/types';
import { BALANCE } from '../game/balance';
import { bossProfiles } from '../game/Guardian';
import { chapterBoss, chapters, RANKED_VERSION } from '../game/Campaign';
import type { Mode } from '../game/Campaign';
import { nicknameKey, rankPlayers, rankRecords, RunStorage } from '../systems/Storage';
import type { Period } from '../systems/Storage';
import { playIntro } from './IntroSequence';
import type { GameAudio } from '../systems/GameAudio';

const query = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id)! as T;
const format = new Intl.NumberFormat('vi-VN');
const profileKey = 'hashoo.player-name.v1';
const introKey = 'hashoo.introSeen.v1';
const motionKey = 'hashoo.reducedMotion.v1';
export type Screen = 'start' | 'playing' | 'pause' | 'result' | 'ranking' | 'intro' | 'help' | 'settings' | 'collection';

export class RunInterface {
  mode: Screen = 'start';
  readonly storage: RunStorage;
  private readonly screen = query('screen');
  private readonly hud = query('hud');
  private readonly touch = query('touch');
  private displayed = { hsk: -1, distance: -1, health: -1, energy: -1 };
  private latest?: RunRecord;
  private best = false;
  private cleared = false;
  private modeOfRun: Mode = 'ranked';
  private freeSelection = 'campaign';
  private playerName = '';
  private introSeen = false;
  private reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  constructor(private readonly begin: (name: string, mode: Mode, selection: string) => void,
    private readonly resume: () => void, private readonly audio: GameAudio) {
    try { this.storage = new RunStorage(window.localStorage); } catch { this.storage = new RunStorage(); }
    try {
      this.playerName = cleanNickname(window.localStorage.getItem(profileKey) ?? '');
      this.introSeen = window.localStorage.getItem(introKey) === '1';
      const preference = window.localStorage.getItem(motionKey);
      if (preference !== null) this.reducedMotion = preference === '1';
    } catch { /* Session only. */ }
    query('runner').classList.toggle('reduced-motion', this.reducedMotion);
    query<HTMLImageElement>('avatar').src = assetUrl('avatar');
    query<HTMLImageElement>('pause-icon').src = assetUrl('icon-pause');
    document.querySelector<HTMLImageElement>('.hsk-icon')!.src = assetUrl('hud-hsk');
  }

  showStart() {
    this.audio.setTrack('menu');
    this.audio.setPaused(false);
    const panel = this.open('start', 'Hashoo Run');
    panel.prepend(this.image('logo', 'Hashoo Run', 'title-art'));
    panel.append(this.hero('menu-hero'));
    const profile = document.createElement('div');
    profile.className = 'menu-profile';
    profile.append(this.image('avatar', '', 'menu-avatar'));
    const profileText = document.createElement('div');
    this.line(profileText, this.playerName || 'Hashoo');
    const personalBest = rankRecords(this.rankedRecords()).find(record => nicknameKey(record.nickname) === nicknameKey(this.playerName));
    if (personalBest) this.line(profileText, `Kỷ lục ${format.format(personalBest.hskCollected)} HSK`, 'menu-best');
    profile.append(profileText);
    panel.append(profile);
    const settings = this.button(panel, 'Cài đặt', () => this.showSettings());
    settings.className = 'menu-settings';
    settings.prepend(this.image('icon-settings', '', 'button-icon'));

    const menu = document.createElement('div');
    menu.className = 'menu-actions';
    const form = document.createElement('form');
    form.className = 'start-form';
    const label = document.createElement('label');
    label.htmlFor = 'player-name';
    label.textContent = 'Tên người chơi';
    const input = document.createElement('input');
    input.id = 'player-name';
    input.name = 'nickname';
    input.required = true;
    input.maxLength = 48;
    input.value = this.playerName;
    input.placeholder = 'Nhập tên';
    input.setAttribute('autocomplete', 'nickname');
    const submit = document.createElement('button');
    submit.type = 'submit';
    submit.className = 'primary';
    submit.textContent = 'Xếp hạng';
    const free = document.createElement('button');
    free.type = 'submit';
    free.textContent = 'Chơi tự do';
    const choose = document.createElement('select');
    choose.setAttribute('aria-label', 'Màn chơi tự do');
    const choice = (value: string, text: string) => choose.add(new Option(text, value));
    choice('campaign', 'Tự do · Cả hành trình');
    chapters.forEach((chapter, i) => {
      choice('chapter:' + i, (i + 1) + ' · ' + chapter.title);
      const boss = chapterBoss(i);
      if (boss) choice('boss:' + i, 'Đấu riêng · ' + bossProfiles[boss].name);
    });
    choose.value = this.freeSelection;
    const profileField = document.createElement('div');
    profileField.className = 'menu-name';
    profileField.append(label, input);
    const practice = document.createElement('div');
    practice.className = 'menu-practice';
    practice.append(choose, free);
    form.append(profileField, submit, practice);
    form.addEventListener('submit', event => {
      event.preventDefault();
      const name = cleanNickname(input.value);
      if (!name) {
        input.setCustomValidity('Nhập tên để lưu kỷ lục.');
        input.reportValidity();
        return;
      }
      this.playerName = name;
      this.audio.play('button');
      try { window.localStorage.setItem(profileKey, name); } catch { /* Session only. */ }
      this.modeOfRun = event.submitter === free ? 'free' : 'ranked';
      this.freeSelection = choose.value;
      const play = () => this.begin(name, this.modeOfRun, this.freeSelection);
      if (this.modeOfRun === 'ranked' && !this.introSeen) this.showIntro(play);
      else play();
    });
    input.addEventListener('input', () => input.setCustomValidity(''));
    menu.append(form);
    const links = document.createElement('div');
    links.className = 'menu-links';
    this.button(links, 'Bảng xếp hạng HSK', () => this.showRanking('all', false));
    this.button(links, 'Hướng dẫn', () => this.showHelp());
    this.button(links, 'Xem lại câu chuyện', () => this.showIntro(() => this.showStart()));
    this.button(links, 'Bộ sưu tập', () => this.showCollection());
    menu.append(links);
    panel.append(menu);
  }

  private showIntro(next: () => void) {
    this.mode = 'intro';
    this.audio.setTrack('intro');
    this.screen.dataset.screen = 'intro';
    this.hud.hidden = this.touch.hidden = true;
    playIntro(this.screen, this.reducedMotion, () => {
      this.introSeen = true;
      try { window.localStorage.setItem(introKey, '1'); } catch { /* Session only. */ }
      next();
    });
  }

  private showHelp() {
    const panel = this.open('help', 'Hướng dẫn');
    const controls = document.createElement('dl');
    controls.className = 'guide';
    for (const [key, action] of [['← / →', 'Di chuyển'], ['Space', 'Nhảy'], ['↓', 'Cúi'],
      ['Z', 'Đánh gần'], ['X', 'Chưởng · 25 năng lượng'], ['C', 'Tuyệt chiêu · 100 năng lượng']]) {
      const label = document.createElement('dt');
      const button = document.createElement('kbd');
      const description = document.createElement('dd');
      button.textContent = key;
      description.textContent = action;
      label.append(button);
      controls.append(label, description);
    }
    panel.append(controls);
    this.line(panel, 'Nhặt HSK để ghi điểm. Né đòn boss rồi phản công khi hở giáp.');
    this.button(panel, 'Quay lại', () => this.showStart(), true);
  }

  private showSettings() {
    const panel = this.open('settings', 'Cài đặt');
    const label = document.createElement('label');
    label.className = 'motion-pref';
    const toggle = document.createElement('input');
    toggle.type = 'checkbox';
    toggle.checked = this.reducedMotion;
    label.append(toggle, ' Giảm chuyển động trong menu và intro');
    toggle.addEventListener('change', () => {
      this.reducedMotion = toggle.checked;
      query('runner').classList.toggle('reduced-motion', this.reducedMotion);
      try { window.localStorage.setItem(motionKey, toggle.checked ? '1' : '0'); } catch { /* Session only. */ }
    });
    panel.append(label);
    if (this.audio.available) {
      const mute = document.createElement('label');
      mute.className = 'motion-pref';
      const silence = document.createElement('input');
      silence.type = 'checkbox';
      silence.checked = this.audio.mix.muted;
      silence.addEventListener('change', () => this.audio.configure({ muted: silence.checked }));
      mute.append(silence, ' Tắt âm thanh');
      panel.append(mute);
      for (const [channel, title] of [['music', 'Nhạc nền'], ['effects', 'Hiệu ứng']] as const) {
        const volume = document.createElement('label');
        volume.className = 'audio-volume';
        const slider = document.createElement('input');
        slider.type = 'range';
        slider.min = '0';
        slider.max = '100';
        slider.value = String(Math.round(this.audio.mix[channel] * 100));
        slider.addEventListener('input', () => this.audio.configure({ [channel]: slider.valueAsNumber / 100 }));
        slider.addEventListener('change', () => { if (channel === 'effects') this.audio.play('button'); });
        volume.append(title, slider);
        panel.append(volume);
      }
    }
    this.button(panel, 'Quay lại', () => this.showStart(), true);
  }

  private showCollection() {
    const panel = this.open('collection', 'Bộ sưu tập');
    panel.append(this.hero('collection-hero'));
    this.line(panel, 'Hashoo Thám Hiểm · Trang phục đang dùng');
    this.button(panel, 'Quay lại', () => this.showStart(), true);
  }

  showPlay(run: Runner) {
    this.mode = 'playing';
    this.screen.hidden = true;
    this.screen.replaceChildren();
    this.hud.hidden = false;
    this.touch.hidden = false;
    this.update(run);
    query('stage').focus({ preventScroll: true });
  }

  showChapter(title: string, position: number, total: number) {
    query('chapter-name').textContent = `Màn ${position}/${total} · ${title}`;
  }

  showPause() {
    const panel = this.open('pause', 'Tạm dừng');
    this.button(panel, 'Tiếp tục', this.resume, true);
    this.button(panel, 'Chơi lại', () => this.confirmRestart());
    this.button(panel, 'Menu chính', () => this.confirmRestart(true));
  }

  private confirmRestart(menu = false) {
    const panel = this.open('pause', menu ? 'Về menu chính?' : 'Bắt đầu lượt mới?');
    this.line(panel, 'Lượt đang chơi sẽ kết thúc và không được lưu.');
    if (menu) this.button(panel, 'Về menu', () => this.showStart(), true);
    else this.button(panel, 'Bắt đầu lượt mới', () => this.begin(this.playerName, this.modeOfRun, this.freeSelection), true);
    this.button(panel, 'Quay lại', () => this.showPause());
  }

  finish(record: RunRecord, cleared: boolean, mode: Mode) {
    this.audio.setTrack('menu');
    const previous = rankRecords(this.rankedRecords()).find(old => nicknameKey(old.nickname) === nicknameKey(record.nickname));
    this.best = mode === 'ranked' && ((!previous && record.hskCollected > 0) || (!!previous && record.hskCollected > previous.hskCollected));
    this.latest = record;
    this.cleared = cleared;
    this.modeOfRun = mode;
    if (mode === 'ranked') this.storage.save(record);
    this.showResult();
  }

  private showResult() {
    const record = this.latest!;
    const oneStage = this.modeOfRun === 'free' && this.freeSelection !== 'campaign';
    const panel = this.open('result', this.cleared ? (oneStage ? 'Hoàn thành thử thách' : 'Hoàn thành hành trình') : 'Kết quả');
    const content = document.createElement('div');
    content.className = 'result-content';
    const details = document.createElement('div');
    details.className = 'result-detail';
    content.append(this.hero('result-hero'), details);
    panel.append(content);
    const summary = this.line(details, format.format(record.hskCollected) + ' HSK', 'result-hsk');
    summary.prepend(this.image('hud-hsk', '', 'result-coin'));
    this.line(details, this.best ? 'Kỷ lục HSK mới' : 'HSK thu hồi', 'result-label');
    const stats = document.createElement('dl');
    stats.className = 'result-stats';
    for (const [label, value] of [['Quãng đường', format.format(Math.floor(record.distance)) + ' m'],
      ['Quái đã hạ', format.format(record.kills)], ['Boss đã hạ', format.format(record.bossKills)],
      ['Combo cao nhất', '×' + record.maxCombo]]) {
      const key = document.createElement('dt');
      const stat = document.createElement('dd');
      key.textContent = label;
      stat.textContent = value;
      stats.append(key, stat);
    }
    details.append(stats);
    this.line(details, record.nickname + (this.modeOfRun === 'free' ? ' · Chơi tự do' : ''));
    if (this.modeOfRun === 'free') this.line(panel, 'Lượt tự do không tính vào xếp hạng.');
    if (this.storage.persistence === 'memory') this.line(panel, 'Trình duyệt chỉ giữ kỷ lục trong phiên này.');
    const actions = document.createElement('div');
    actions.className = 'result-actions';
    panel.append(actions);
    this.button(actions, 'Chơi lại', () => this.begin(this.playerName, this.modeOfRun, this.freeSelection), true);
    this.button(actions, 'Menu chính', () => this.showStart());
    this.button(actions, 'Bảng xếp hạng HSK', () => this.showRanking('all', true));
  }

  private showRanking(period: Period, fromResult: boolean) {
    const panel = this.open('ranking', 'Bảng xếp hạng HSK');
    panel.querySelector('h1')?.prepend(this.image('icon-trophy', '', 'heading-icon'));
    this.line(panel, (this.storage.persistence === 'local' ? 'Trên thiết bị này' : 'Trong phiên này') + ' · Cùng tuyến ' + chapters.length + ' màn');
    const tabs = document.createElement('div');
    tabs.className = 'tabs';
    panel.append(tabs);
    const filters: [Period, string][] = [['all', 'Toàn thời gian'], ['week', 'Tuần này'], ['today', 'Hôm nay']];
    for (const [key, label] of filters) {
      const tab = this.button(tabs, label, () => this.showRanking(key, fromResult), period === key);
      tab.setAttribute('aria-pressed', String(period === key));
    }
    tabs.querySelector<HTMLButtonElement>('[aria-pressed="true"]')?.focus({ preventScroll: true });
    const ranks = rankPlayers(this.rankedRecords(), period);
    if (!ranks.length) this.line(panel, 'Chưa có lượt hoàn tất trong khoảng này.');
    else {
      const rows = document.createElement('ol');
      rows.className = 'ranks';
      rows.tabIndex = 0;
      rows.setAttribute('aria-label', 'Các lượt đã hoàn tất');
      for (const record of ranks) {
        const row = document.createElement('li');
        const name = document.createElement('span');
        name.textContent = record.nickname;
        const score = document.createElement('strong');
        score.textContent = format.format(record.hskCollected) + ' HSK';
        row.append(this.image('avatar', '', 'rank-avatar'), name, score);
        rows.append(row);
      }
      panel.append(rows);
    }
    this.button(panel, 'Quay lại', () => fromResult ? this.showResult() : this.showStart());
  }

  update(run: Runner) {
    const { hskCollected, distance, energy } = run.collector;
    if (this.displayed.hsk !== hskCollected) {
      this.displayed.hsk = hskCollected;
      query('hsk').textContent = String(hskCollected).padStart(4, '0');
    }
    const metres = Math.floor(distance);
    if (this.displayed.distance !== metres) {
      this.displayed.distance = metres;
      query('distance').textContent = format.format(metres) + ' m';
    }
    if (this.displayed.energy !== energy) {
      this.displayed.energy = energy;
      query<HTMLProgressElement>('energy').value = energy;
      query('energy-value').textContent = energy + ' / ' + BALANCE.maxEnergy;
      this.touch.querySelector('[data-action="cast"]')?.classList.toggle('charged', energy >= BALANCE.castCost);
      this.touch.querySelector('[data-action="ultimate"]')?.classList.toggle('charged', energy >= BALANCE.ultimateCost);
    }
    if (this.displayed.health !== run.health) {
      this.displayed.health = run.health;
      query<HTMLProgressElement>('health').value = run.health;
      query('health-value').textContent = run.health + ' / ' + BALANCE.maxHealth + ' HP';
    }
    const boss = run.boss;
    query('boss-hud').hidden = !boss?.active;
    if (boss?.active) {
      const health = query<HTMLProgressElement>('boss-health');
      health.max = boss.profile.hp;
      health.value = boss.hp;
      query('boss-name').textContent = boss.profile.name;
    }
  }

  private rankedRecords() {
    return this.storage.records().filter(record => record.gameVersion === RANKED_VERSION);
  }

  private open(mode: Screen, title: string) {
    this.mode = mode;
    this.screen.dataset.screen = mode;
    this.hud.hidden = true;
    this.touch.hidden = true;
    this.screen.hidden = false;
    const panel = document.createElement('section');
    panel.className = 'panel ' + mode;
    const heading = document.createElement('h1');
    heading.textContent = title;
    panel.append(heading);
    this.screen.replaceChildren(panel);
    return panel;
  }

  private line(parent: HTMLElement, content: string, className = '') {
    const line = document.createElement('p');
    line.className = className;
    line.textContent = content;
    parent.append(line);
    return line;
  }

  private image(id: string, alt: string, className: string) {
    const image = document.createElement('img');
    image.src = assetUrl(id);
    image.alt = alt;
    image.className = className;
    return image;
  }

  private hero(className: string) {
    const frame = document.createElement('div');
    frame.className = 'hero-art ' + className;
    frame.append(this.image('hero-idle', '', 'hero-sheet'));
    return frame;
  }

  private button(parent: HTMLElement, text: string, activate: () => void, primary = false) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = text;
    if (primary) button.className = 'primary';
    button.addEventListener('click', () => {
      this.audio.play('button');
      activate();
    });
    parent.append(button);
    if (primary) button.focus({ preventScroll: true });
    return button;
  }
}

