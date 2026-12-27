import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import { playBoss } from './play-boss.mjs';
import { bossProfiles } from '../src/game/Guardian.ts';
import { mkdirSync, writeFileSync } from 'node:fs';
import { chapters, createChapter, RANKED_SEED, RANKED_VERSION } from '../src/game/Campaign.ts';

const target = 'http://127.0.0.1:5173/';
const guardianOnly = process.argv.includes('--guardian-only');
const alternate = process.argv.includes('--alternate-attacks');
const isolatedSeed = alternate ? 18 : RANKED_SEED;
const output = guardianOnly ? (alternate ? 'artifacts/guardian-alternate' : 'artifacts/guardian-hard') : 'artifacts/campaign';
const key = 'hashoo.hsk.records.v2';
mkdirSync(output, { recursive: true });
const browser = await chromium.launch({ channel: 'msedge', headless: true });
const report = { target, browser: browser.version(), checks: [], errors: [] };
let activePage;

async function open(width, height, mobile = false) {
  const context = await browser.newContext({ viewport: { width, height }, isMobile: mobile, hasTouch: mobile });
  const page = await context.newPage();
  activePage = page;
  page.on('pageerror', error => report.errors.push(error.message));
  page.on('console', message => { if (message.type() === 'error') report.errors.push(message.text()); });
  page.on('response', response => { if (response.status() >= 400) report.errors.push('HTTP ' + response.status() + ' ' + response.url()); });
  if (guardianOnly) {
    await page.route(/\/src\/main\.ts(?:\?|$)/, async route => {
      const response = await route.fetch();
      const source = await response.text();
      // This fixture sets the starting point before input. Rendering and the
      // entire Guardian encounter use the production scene and normal controls.
      const fixture = '\nRunnerScene.prototype.startRun = function(name, mode) {' +
        'this.playerName = name; this.mode = mode; this.chapterIndex = 2; this.scope = "chapter"; this.campaignSeed = ' + isolatedSeed + ';' +
        'this.startChapter(); this.run.x = this.run.boss.arena.start - 24; this.run.furthest = this.run.x;' +
        'this.drawRun(); };';
      await route.fulfill({ response, body: source + fixture });
    });
  }
  await page.goto(target);
  await page.waitForSelector('body[data-ready="true"]');
  return { context, page };
}

const read = (page, id) => page.locator('#' + id).textContent();
const number = text => Number(text.replace(/[^0-9]/g, ''));
const distance = async page => number(await read(page, 'distance'));
const energy = page => page.locator('#energy').evaluate(element => element.value);
const reach = (page, metres) => page.waitForFunction(value =>
  Number(document.querySelector('#distance').textContent.replace(/[^0-9]/g, '')) >= value, metres, { timeout: 18000 });

async function beatGuardian(page) {
  const hud = page.locator('#boss-hud');
  await hud.waitFor();
  await page.screenshot({ path: output + '/guardian.png' });
  const seen = new Set();
  for (let cycle = 0; cycle < 16 && await hud.isVisible(); cycle++) {
    await page.waitForFunction(() => document.querySelector('#boss-hud').hidden || !document.querySelector('#boss-windup').hidden);
    if (!await hud.isVisible()) break;
    const warning = await read(page, 'boss-callout');
    const slam = warning.includes('Sóng đất');
    const crystal = warning.includes('Đạn cao');
    const rocks = warning.includes('Đá trồi');
    seen.add(warning.split(' · ')[0]);
    if (rocks) await page.screenshot({ path: output + '/guardian-rock-warning.png' });
    if (slam) {
      await page.waitForFunction(() => document.querySelector('#boss-windup').value <= 0.21);
      await page.keyboard.press('Space');
    } else if (crystal) await page.keyboard.down('ArrowDown');
    else {
      await page.keyboard.down('ArrowLeft');
      await page.waitForTimeout(rocks ? 680 : 565);
      await page.keyboard.up('ArrowLeft');
    }
    await page.waitForFunction(() => document.querySelector('#boss-callout').textContent.includes('Hở giáp'));
    if (crystal) {
      await page.waitForTimeout(235);
      await page.keyboard.up('ArrowDown');
    } else if (!slam) {
      if (rocks) await page.waitForTimeout(835);
      await page.keyboard.down('ArrowRight');
      await page.waitForTimeout(rocks ? 660 : 555);
      await page.keyboard.up('ArrowRight');
    }
    if (await energy(page) >= 100) await page.keyboard.press('c');
    await page.keyboard.down('z');
    await page.waitForFunction(() => document.querySelector('#boss-hud').hidden || !document.querySelector('#boss-windup').hidden);
    await page.keyboard.up('z');
  }
  assert.ok(!await hud.isVisible(), 'Guardian still active after sixteen counters');
  report.checks.push({ name: 'Guardian attacks seen', attacks: [...seen] });
  await page.screenshot({ path: output + '/guardian-defeat.png' });
}

async function crossChapter(page, index) {
  const chapter = chapters[index];
  const layout = createChapter(RANKED_SEED, index);
  await page.waitForSelector('#stage[data-chapter="' + chapter.id + '"]');
  await page.waitForFunction(label => document.querySelector('#chapter-name').textContent.includes(label), `Màn ${index + 1}/${chapters.length}`);
  const origin = await distance(page);
  const move = x => reach(page, origin + Math.ceil((x - 100) / 10));
  const pressRight = () => page.keyboard.down('ArrowRight');
  const releaseRight = () => page.keyboard.up('ArrowRight');
  await page.screenshot({ path: output + '/' + chapter.id + '-entry.png' });

  let spentEnergy = false;
  const obstacles = [...layout.gaps.map(gap => ({ type: 'gap', x: gap.x - 12, gap })),
    ...layout.patrols.filter(patrol => patrol.feet >= 180).map(patrol =>
      ({ type: patrol.kind === 'void-eye' ? 'flyer' : 'ground', x: patrol.left - 55, patrol }))]
    .sort((a, b) => a.x - b.x);
  for (const [position, obstacle] of obstacles.entries()) {
    report.step = { chapter: chapter.id, obstacle: obstacle.type, x: obstacle.x };
    await pressRight();
    await move(obstacle.x);
    if (obstacle.type === 'gap') {
      await page.keyboard.press('Space');
      await move(obstacle.gap.end + 10);
      continue;
    }
    const patrol = obstacle.patrol;
    if (obstacle.type === 'flyer') {
      await page.keyboard.down('ArrowDown');
      const next = obstacles[position + 1]?.x ?? Infinity;
      await move(Math.min(patrol.right + 115, next - 10, layout.exit - 55));
      await page.keyboard.up('ArrowDown');
      continue;
    }
    const before = await energy(page);
    if (before >= 25) {
      await page.keyboard.press('x');
      await page.waitForFunction(expected => document.querySelector('#energy').value < expected, before, { timeout: 2000 });
      spentEnergy = true;
    }
    await page.keyboard.down('z');
    await move(patrol.left + 18);
    await releaseRight();
    await page.waitForTimeout(820);
    await page.keyboard.up('z');
  }
  await pressRight();
  if (layout.arena) {
    report.step = { chapter: chapter.id, obstacle: 'boss' };
    await move(layout.arena.bossX - 44);
    await releaseRight();
    const fight = await playBoss(page, output, bossProfiles[layout.arena.boss].name);
    report.checks.push(fight);
    await pressRight();
  }
  await move(layout.exit - 50);
  await releaseRight();
  await page.screenshot({ path: output + '/' + chapter.id + '-gate.png' });
  await pressRight();
  if (index + 1 === chapters.length) {
    await page.getByRole('heading', { name: 'Hoàn thành hành trình' }).waitFor({ timeout: 12000 });
  } else {
    await page.waitForSelector('#stage[data-chapter="' + chapters[index + 1].id + '"]');
  }
  await releaseRight();
  report.checks.push({ name: chapter.title, spentEnergy, cumulativeMetres: await distance(page), hsk: await read(page, 'hsk') });
}

try {
  const { page, context } = await open(1280, 720);
  await page.getByLabel('Tên người chơi').fill('Linh');
  await page.getByRole('button', { name: 'Xếp hạng', exact: true }).click();
  await page.getByRole('button', { name: 'Bỏ qua', exact: true }).click();
  if (guardianOnly) {
    assert.equal(await page.locator('#stage').getAttribute('data-chapter'), 'cave');
    await page.keyboard.down('ArrowRight');
    await reach(page, 15);
    await page.keyboard.up('ArrowRight');
    await beatGuardian(page);
    await page.keyboard.down('ArrowRight');
    await page.getByRole('heading', { name: 'Hoàn thành hành trình' }).waitFor({ timeout: 12000 });
    await page.keyboard.up('ArrowRight');
    const scores = await page.evaluate(key => JSON.parse(localStorage.getItem(key)), key);
    assert.equal(scores[0].bossKills, 1);
    assert.equal(scores[0].hskCollected, 25);
    report.checks.push({ name: 'Guardian defeated from arena entrance fixture', kingdom: 'cave', health: await read(page, 'health-value') });
    await context.close();
  } else {
  assert.equal(await energy(page), 0);
  await page.keyboard.press('x');
  assert.equal(await energy(page), 0);

  for (let chapter = 0; chapter < chapters.length; chapter++) await crossChapter(page, chapter);
  const scores = await page.evaluate(key => JSON.parse(localStorage.getItem(key)), key);
  assert.equal(scores.length, 1);
  assert.equal(scores[0].nickname, 'Linh');
  assert.equal(scores[0].gameVersion, RANKED_VERSION);
  assert.equal(scores[0].bossKills, 3);
  assert.ok(scores[0].distance >= 865);
  assert.ok(scores[0].hskCollected > 55);
  assert.ok(report.checks.some(check => check.spentEnergy));
  assert.ok(!(await page.locator('#screen').textContent()).includes('Bản đồ'));
  await page.getByRole('button', { name: 'Bảng xếp hạng HSK' }).click();
  await page.getByRole('listitem').filter({ hasText: 'Linh' }).waitFor();
  await page.screenshot({ path: output + '/ranked.png' });
  await context.close();

  const mobile = await open(844, 390, true);
  await mobile.page.getByLabel('Tên người chơi').fill('Hà');
  await mobile.page.getByRole('button', { name: 'Chơi tự do' }).tap();
  const rects = await Promise.all(['Sang phải', 'Nhảy'].map(name => mobile.page.getByRole('button', { name }).boundingBox()));
  assert.ok(rects.every(Boolean));
  const session = await mobile.context.newCDPSession(mobile.page);
  await session.send('Input.dispatchTouchEvent', {
    type: 'touchStart', touchPoints: rects.map((box, id) => ({ x: box.x + box.width / 2, y: box.y + box.height / 2, id })),
  });
  await reach(mobile.page, 3);
  await mobile.page.screenshot({ path: output + '/mobile.png' });
  await session.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  report.checks.push({ name: 'Mobile landscape accepts movement and jump together in free mode' });
  await mobile.context.close();
  }
} catch (error) {
  report.errors.push(String(error));
  if (activePage && !activePage.isClosed()) {
    report.failure = { health: await read(activePage, 'health-value'), distance: await read(activePage, 'distance'), energy: await energy(activePage), screen: await activePage.locator('#screen').textContent() };
    await activePage.screenshot({ path: output + '/failure.png' });
  }
} finally {
  await browser.close();
  writeFileSync(output + '/report.json', JSON.stringify(report, null, 2) + '\n');
}
console.log(JSON.stringify(report, null, 2));
if (report.errors.length) process.exitCode = 1;
