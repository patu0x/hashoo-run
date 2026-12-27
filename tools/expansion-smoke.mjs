import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import { observeBoss, playBoss } from './play-boss.mjs';
import { mkdirSync, writeFileSync } from 'node:fs';

const output = 'artifacts/six-chapters';
mkdirSync(output, { recursive: true });
const browser = await chromium.launch({ channel: 'msedge', headless: true });
const checks = [];
const errors = [];
let page;

async function load(context, selection, name = 'Linh') {
  if (page && !page.isClosed()) await page.close();
  page = await context.newPage();
  if (selection.startsWith('boss:')) await observeBoss(page);
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
  page.on('response', response => { if (response.status() >= 400) errors.push('HTTP ' + response.status() + ' ' + response.url()); });
  await page.goto('http://127.0.0.1:5173/');
  await page.waitForSelector('body[data-ready="true"]');
  await page.getByLabel('Tên người chơi').fill(name);
  await page.getByLabel('Màn chơi tự do').selectOption(selection);
  await page.getByRole('button', { name: 'Chơi tự do' }).click();
  return page;
}

async function finishBoss(context, index, name) {
  await load(context, 'boss:' + index);
  const keyboard = page.keyboard;
  await keyboard.down('ArrowRight');
  await page.waitForFunction(() => parseInt(document.querySelector('#distance').textContent, 10) >= 18);
  await keyboard.up('ArrowRight');
  const fight = await playBoss(page, output, name);
  await keyboard.down('ArrowRight');
  await page.getByRole('heading', { name: 'Hoàn thành thử thách' }).waitFor({ timeout: 9000 });
  await keyboard.up('ArrowRight');
  assert.equal(await page.locator('.result-hsk').textContent(), '25 HSK');
  assert.equal(await page.evaluate(() => localStorage.getItem('hashoo.hsk.records.v2')), null);
  await page.screenshot({ path: output + '/defeat-' + index + '.png' });
  checks.push({ ...fight, result: '25 HSK · free' });
}

try {
  const desktop = await browser.newContext({ viewport: { width: 1280, height: 720 } });
  const ids = ['forest', 'ruins', 'cave', 'swamp', 'forge', 'observatory'];
  for (const [index, id] of ids.entries()) {
    await load(desktop, 'chapter:' + index);
    assert.equal(await page.locator('#stage').getAttribute('data-chapter'), id);
    assert.match(await page.locator('#chapter-name').textContent(), new RegExp('Màn ' + (index + 1) + '/6'));
    await page.screenshot({ path: output + '/' + id + '.png' });
  }
  checks.push({ maps: ids });
  for (const [index, name] of [[4, 'Giáp Lửa'], [5, 'Giám Tinh'], [2, 'Guardian Cổ Đại']]) await finishBoss(desktop, index, name);
  await desktop.close();
  const mobile = await browser.newContext({ viewport: { width: 844, height: 390 }, isMobile: true, hasTouch: true });
  await load(mobile, 'chapter:3', 'Hà');
  const size = await page.evaluate(() => [document.documentElement.scrollWidth, window.innerWidth]);
  assert.equal(size[0], size[1]);
  await page.screenshot({ path: output + '/mobile-swamp.png' });
  await mobile.close();
  checks.push({ mobile: '844×390, selected swamp and no horizontal overflow' });
} catch (error) {
  errors.push(String(error));
  if (page && !page.isClosed()) await page.screenshot({ path: output + '/failure.png' });
} finally {
  await browser.close();
}
const report = { browser: browser.version(), checks, errors };
writeFileSync(output + '/report.json', JSON.stringify(report, null, 2) + '\n');
console.log(JSON.stringify(report, null, 2));
if (errors.length) process.exitCode = 1;

