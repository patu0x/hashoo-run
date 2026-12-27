import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import { mkdirSync, writeFileSync } from 'node:fs';

const path = 'artifacts/interface';
const target = 'http://127.0.0.1:5173/';
const browser = await chromium.launch({ channel: 'msedge', headless: true });
const report = { checks: [], errors: [] };
mkdirSync(path, { recursive: true });

async function open(viewport, mobile = false) {
  const context = await browser.newContext({ viewport, isMobile: mobile, hasTouch: mobile });
  const page = await context.newPage();
  page.on('pageerror', error => report.errors.push(error.message));
  page.on('response', response => { if (response.status() >= 400) report.errors.push(`${response.status()} ${response.url()}`); });
  await page.goto(target);
  await page.waitForSelector('body[data-ready=true]');
  return page;
}

const shot = (page, name) => page.screenshot({ path: `${path}/${name}.png` });
const button = (page, name) => page.getByRole('button', { name, exact: true });
const menu = page => page.locator('#screen[data-screen=start]');
const playing = page => page.locator('#hud').waitFor({ state: 'visible' });
async function leave(page) {
  await button(page, 'Tạm dừng').click();
  await button(page, 'Menu chính').click();
  await button(page, 'Về menu').click();
  await menu(page).waitFor();
}

try {
  const page = await open({ width: 1280, height: 720 });
  await page.locator('.hero-sheet').evaluate(image => image.decode());
  await shot(page, 'menu');
  await button(page, 'Hướng dẫn').click();
  assert.equal(await page.locator('.guide kbd').count(), 6);
  await button(page, 'Quay lại').click();
  await button(page, 'Cài đặt').click();
  const toggle = page.getByLabel('Giảm chuyển động trong menu và intro');
  await toggle.check();
  assert.ok(await page.locator('#runner').evaluate(node => node.classList.contains('reduced-motion')));
  await toggle.uncheck();
  await button(page, 'Quay lại').click();
  await button(page, 'Bảng xếp hạng HSK').click();
  await page.getByText('Chưa có lượt hoàn tất trong khoảng này.').waitFor();
  await shot(page, 'ranking');
  await button(page, 'Quay lại').click();

  await page.getByLabel('Tên người chơi').fill('Linh');
  await button(page, 'Xếp hạng').click();
  await page.locator('.shot-1:visible').waitFor();
  await button(page, 'Bỏ qua').click();
  await playing(page);
  assert.equal(await page.locator('#hsk').textContent(), '0000');
  assert.equal(await page.evaluate(() => localStorage.getItem('hashoo.introSeen.v1')), '1');
  await shot(page, 'hud');
  await leave(page);
  await button(page, 'Xếp hạng').click();
  await playing(page);
  assert.equal(await page.locator('.intro').count(), 0);
  await leave(page);
  report.checks.push('First ranked play starts intro; Skip starts with 0 HSK; later play starts immediately.');

  await button(page, 'Xem lại câu chuyện').click();
  const start = Date.now();
  for (let index = 1; index <= 6; index++) {
    const frame = page.locator(`.shot-${index}:visible`);
    await frame.waitFor({ timeout: 6000 });
    await frame.locator('.intro-background').evaluate(image => image.decode());
    await page.waitForTimeout(1150);
    await shot(page, `intro-${index}`);
  }
  await menu(page).waitFor({ timeout: 6000 });
  const elapsed = Date.now() - start;
  assert.ok(elapsed >= 23100 && elapsed < 26000, `${elapsed}ms`);
  report.checks.push(`Six shots and captions return to menu after ${elapsed}ms.`);

  await page.getByLabel('Màn chơi tự do').selectOption('boss:4');
  await button(page, 'Chơi tự do').click();
  await playing(page);
  await page.keyboard.down('ArrowRight');
  await page.locator('#boss-hud').waitFor({ state: 'visible' });
  await page.keyboard.up('ArrowRight');
  assert.ok(await page.locator('#boss-health').evaluate(bar => bar.value) > 0);
  assert.equal(await page.locator('#boss-callout, #boss-windup').count(), 0);
  await shot(page, 'boss-hud');
  await leave(page);
  await page.getByLabel('Màn chơi tự do').selectOption('chapter:0');
  await button(page, 'Chơi tự do').click();
  await page.keyboard.down('ArrowRight');
  await page.getByRole('heading', { name: 'Kết quả', exact: true }).waitFor({ timeout: 12000 });
  await page.keyboard.up('ArrowRight');
  assert.match(await page.locator('.result-hsk').textContent(), /\d HSK/);
  await shot(page, 'result');
  report.checks.push('Gameplay shows boss telegraphs and a completed free attempt shows its HSK results.');
  await page.context().close();

  const mobile = await open({ width: 844, height: 390 }, true);
  await shot(mobile, 'mobile-menu');
  await mobile.getByLabel('Tên người chơi').fill('Hà');
  await button(mobile, 'Chơi tự do').tap();
  await playing(mobile);
  assert.ok(await button(mobile, 'Nhảy').isVisible());
  assert.ok(await mobile.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth));
  await shot(mobile, 'mobile-hud');
  report.checks.push('Landscape menu fits and starts free play by touch.');
} catch (error) {
  report.errors.push(error.stack ?? String(error));
} finally {
  await browser.close();
  writeFileSync(`${path}/report.json`, JSON.stringify(report, null, 2) + '\n');
  console.log(JSON.stringify(report, null, 2));
}
if (report.errors.length) process.exitCode = 1;
