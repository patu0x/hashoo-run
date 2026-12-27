import assert from 'node:assert/strict';

export async function playBoss(page, output, name) {
  const hud = page.locator('#boss-hud');
  const keyboard = page.keyboard;
  const done = () => document.querySelector('#boss-hud').hidden || document.querySelector('#health').value === 0;
  await hud.waitFor({ state: 'visible' });
  assert.equal(await page.locator('#boss-name').textContent(), name);
  await page.screenshot({ path: `${output}/${name}-entry.png` });
  const attacks = new Set();
  for (let phase = 0; phase < 30 && await hud.isVisible(); phase++) {
    await page.waitForFunction(() => document.querySelector('#boss-hud').hidden ||
      document.querySelector('#health').value === 0 || !document.querySelector('#boss-windup').hidden);
    if (await page.evaluate(done)) break;
    const warning = (await page.locator('#boss-callout').textContent()).split(' · ')[0];
    const punch = warning === 'Cú đấm';
    const rocks = warning === 'Đá trồi';
    const fire = warning === 'Ba cột lửa';
    const high = warning === 'Đạn cao' || warning === 'Song tuyến';
    const retreat = punch ? 735 : rocks ? 860 : fire ? 1040 : 0;
    if (retreat) await keyboard.down('ArrowLeft');
    if (high) await keyboard.down('ArrowDown');
    if (!attacks.has(warning) && (warning === 'Ba cột lửa' || warning === 'Song tuyến')) {
      await page.screenshot({ path: `${output}/${name}-${warning}.png` });
    }
    attacks.add(warning);
    if (retreat) {
      await page.waitForFunction(seconds => {
        const timer = document.querySelector('#boss-windup');
        return timer.hidden || timer.max - timer.value >= seconds;
      }, retreat / 1000);
      await keyboard.up('ArrowLeft');
    }
    if (warning === 'Sóng đất') {
      await page.waitForFunction(() => document.querySelector('#boss-windup').value <= 0.24);
      await keyboard.press('Space');
    }
    await page.waitForFunction(() => document.querySelector('#boss-hud').hidden ||
      document.querySelector('#health').value === 0 || document.querySelector('#boss-callout').textContent.includes('Hở giáp'));
    if (await page.evaluate(done)) break;
    if (high) {
      await page.waitForTimeout(240);
      await keyboard.up('ArrowDown');
      if (warning === 'Song tuyến') await keyboard.press('Space');
    }
    if (rocks || fire) await page.waitForTimeout(650);
    if (retreat) await keyboard.down('ArrowRight');
    if (await page.locator('#energy').evaluate(element => element.value) === 100) await keyboard.press('c');
    await keyboard.down('z');
    await page.waitForFunction(() => document.querySelector('#boss-hud').hidden ||
      document.querySelector('#health').value === 0 || !document.querySelector('#boss-windup').hidden);
    await keyboard.up('z');
    await keyboard.up('ArrowRight');
  }
  const health = await page.locator('#health').evaluate(element => element.value);
  assert.ok(health > 0, `${name}: Hashoo bị hạ, đã thấy ${[...attacks].join(', ')}`);
  assert.ok(!await hud.isVisible(), `${name}: boss còn sống`);
  await page.waitForTimeout(950);
  return { name, health, attacks: [...attacks] };
}
