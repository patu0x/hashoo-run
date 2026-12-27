import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import { mkdirSync } from 'node:fs';

const output = 'artifacts/combat-effects';
mkdirSync(output, { recursive: true });
const browser = await chromium.launch({ channel: 'msedge', headless: true });
try {
  const page = await browser.newPage({ viewport: { width: 1215, height: 733 } });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.route(/\/src\/scenes\/RunnerScene\.ts(?:\?|$)/, async route => {
    const response = await route.fetch();
    // Observe effect textures on the real scene while playing with normal inputs.
    const observe = `
      const originalCreate = RunnerScene.prototype.create;
      RunnerScene.prototype.create = function () {
        originalCreate.call(this);
        window.combatEffects = () => this.worldEffects.list.map(effect => effect.texture?.key ?? effect.type);
      };`;
    await route.fulfill({ response, body: await response.text() + observe });
  });
  await page.goto('http://127.0.0.1:5173/');
  await page.waitForSelector('body[data-ready=true]');
  await page.getByLabel('Tên người chơi').fill('Linh');
  await page.getByLabel('Màn chơi tự do').selectOption('boss:4');
  await page.getByRole('button', { name: 'Chơi tự do', exact: true }).click();
  assert.equal(await page.locator('#stage').getAttribute('data-chapter'), 'forge');
  await page.keyboard.down('ArrowRight');
  await page.waitForFunction(() => parseInt(document.querySelector('#distance').textContent, 10) >= 17);
  await page.keyboard.up('ArrowRight');
  const swipe = () => window.combatEffects().includes('melee-swipe');
  await page.keyboard.press('z');
  await page.waitForFunction(swipe);
  await page.waitForFunction(() => window.combatEffects().includes('impact'));
  await page.screenshot({ path: `${output}/forge-during.png` });
  await page.waitForFunction(() => !window.combatEffects().some(key => key === 'melee-swipe' || key === 'impact'));
  await page.screenshot({ path: `${output}/forge-after.png` });

  await page.keyboard.press('z');
  await page.waitForFunction(swipe);
  await page.keyboard.press('Escape');
  await page.getByRole('heading', { name: 'Tạm dừng' }).waitFor();
  assert.deepEqual(await page.evaluate(() => window.combatEffects()), []);
  await page.getByRole('button', { name: 'Tiếp tục', exact: true }).click();
  await page.waitForTimeout(500);
  assert.ok(!await page.evaluate(swipe));

  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: 'Menu chính', exact: true }).click();
  await page.getByRole('button', { name: 'Về menu', exact: true }).click();
  await page.getByLabel('Màn chơi tự do').selectOption('chapter:4');
  await page.getByRole('button', { name: 'Chơi tự do', exact: true }).click();
  await page.keyboard.down('ArrowRight');
  await page.waitForFunction(() => parseInt(document.querySelector('#distance').textContent, 10) >= 15);
  await page.keyboard.up('ArrowRight');
  await page.keyboard.down('z');
  await page.waitForFunction(() => window.combatEffects().includes('impact'));
  await page.keyboard.up('z');
  await page.waitForFunction(() => !window.combatEffects().some(key => key === 'melee-swipe' || key === 'impact'));
  assert.deepEqual(errors, []);
  console.log('Forge melee slash and impact expire against both Giáp Lửa and an entrance mushroom. Pause clears a live slash.');
} finally {
  await browser.close();
}
