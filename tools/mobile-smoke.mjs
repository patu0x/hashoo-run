import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import { mkdirSync, writeFileSync } from 'node:fs';

const output = 'artifacts/mobile-layout';
const browser = await chromium.launch({ channel: 'msedge', headless: true });
const report = { checks: [], errors: [] };
mkdirSync(output, { recursive: true });
const land = { width: 844, height: 390 };
const portrait = { width: 390, height: 844 };
const maps = ['forest', 'ruins', 'cave', 'swamp', 'forge', 'observatory'];

try {
  const context = await browser.newContext({ viewport: portrait, isMobile: true, hasTouch: true });
  const page = await context.newPage();
  page.on('pageerror', error => report.errors.push(error.message));
  page.on('console', message => { if (message.type() === 'error') report.errors.push(message.text()); });
  const screenshot = name => page.screenshot({ path: `${output}/${name}.png` });
  const button = name => page.getByRole('button', { name, exact: true });
  await page.goto('http://127.0.0.1:5173/');
  await page.waitForSelector('body[data-ready=true]');
  await page.getByRole('heading', { name: 'Xoay ngang điện thoại' }).waitFor();
  assert.ok(await page.locator('#stage').evaluate(stage => stage.inert));
  await screenshot('portrait');
  await page.setViewportSize(land);
  await page.locator('#rotate').waitFor({ state: 'hidden' });
  await page.getByLabel('Tên người chơi').fill('Hà');
  const title = await page.locator('.title-art').boundingBox();
  const form = await page.locator('.start-form').boundingBox();
  assert.ok(title.y + title.height <= form.y || title.x + title.width <= form.x, 'menu logo overlaps the name field');
  await screenshot('landscape-menu');

  const select = page.getByLabel('Màn chơi tự do');
  async function load(index) {
    await select.selectOption(`chapter:${index}`);
    await button('Chơi tự do').tap();
    await page.locator(`#stage[data-chapter=${maps[index]}] #hud`).waitFor();
    await page.waitForFunction(({ width, height }) => {
      const game = document.querySelector('#game canvas');
      const bounds = game.getBoundingClientRect();
      return Math.abs(bounds.width - width) < 2 && Math.abs(bounds.height - height) < 2 &&
        Math.abs(game.width - 270 * width / height) < 2 && game.height === 270;
    }, land);
  }

  await load(0);
  if (await button('Toàn màn hình').isVisible()) {
    await button('Toàn màn hình').tap();
    await page.waitForFunction(() => document.fullscreenElement?.id === 'runner');
    await button('Thoát toàn màn hình').tap();
    await page.waitForFunction(() => !document.fullscreenElement);
    const resume = button('Tiếp tục');
    if (await resume.isVisible()) await resume.tap();
    report.checks.push('Fullscreen enters and exits after a screen tap when supported.');
  }
  const session = await context.newCDPSession(page);
  async function point(name, id) {
    const box = await button(name).boundingBox();
    assert.ok(box.width >= 44 && box.height >= 44, name);
    return { x: box.x + box.width / 2, y: box.y + box.height / 2, id };
  }
  const right = await point('Sang phải', 1);
  const left = await point('Sang trái', 1);
  const jump = await point('Nhảy', 2);
  const touch = (type, touchPoints) => session.send('Input.dispatchTouchEvent', { type, touchPoints });
  const metres = value => page.waitForFunction(minimum => parseInt(document.querySelector('#distance').textContent, 10) >= minimum, value);

  await touch('touchStart', [right]);
  await metres(5);
  await touch('touchMove', [left]);
  await page.locator('[data-action=left].held').waitFor();
  assert.equal(await page.locator('[data-action=right].held').count(), 0);
  await touch('touchEnd', []);
  await page.locator('#touch .held').waitFor({ state: 'hidden' });

  await touch('touchStart', [right]);
  await metres(21);
  await touch('touchStart', [right, jump]);
  await page.locator('[data-action=jump].held').waitFor();
  await metres(31);
  await touch('touchEnd', []);
  assert.equal(await page.locator('#health').evaluate(bar => bar.value), 100);
  await screenshot('forest-moving');
  report.checks.push('Canvas fills 844×390 at original sprite proportions. Dragging switches direction and two thumbs can jump a gap without damage.');

  await page.setViewportSize(portrait);
  await page.locator('#rotate').waitFor();
  assert.equal(await page.locator('#screen').getAttribute('data-screen'), 'pause');
  await page.setViewportSize(land);
  await page.locator('#rotate').waitFor({ state: 'hidden' });
  await button('Tiếp tục').tap();
  await page.locator('#hud').waitFor();
  report.checks.push('Turning upright blocks input and pauses the run. Rotation back allows the same run to resume.');

  for (let index = 1; index < maps.length; index++) {
    await button('Tạm dừng').tap();
    await button('Menu chính').tap();
    await button('Về menu').tap();
    await load(index);
    await screenshot(maps[index]);
  }
  report.checks.push('Landscape canvas fills the viewport on all six maps.');
} catch (error) {
  report.errors.push(error.stack ?? String(error));
} finally {
  await browser.close();
  writeFileSync(`${output}/report.json`, JSON.stringify(report, null, 2) + '\n');
  console.log(JSON.stringify(report, null, 2));
}
if (report.errors.length) process.exitCode = 1;
