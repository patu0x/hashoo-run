import assert from 'node:assert/strict';

export async function observeBoss(page) {
  await page.route(/\/src\/scenes\/RunnerScene\.ts(?:\?|$)/, async route => {
    const response = await route.fetch();
    // Read the state for timing the test inputs without putting attack hints back in the HUD.
    const observe = `
      const createForTest = RunnerScene.prototype.create;
      RunnerScene.prototype.create = function () {
        createForTest.call(this);
        window.readBossForTest = () => {
          const boss = this.run?.boss;
          return { over: this.run?.over, phase: boss?.phase, move: boss?.move, remaining: boss?.remaining, warningTime: boss?.warningTime };
        };
      };`;
    await route.fulfill({ response, body: await response.text() + observe });
  });
}

export async function playBoss(page, output, name) {
  const hud = page.locator('#boss-hud');
  const keyboard = page.keyboard;
  const done = () => {
    const boss = window.readBossForTest();
    return boss.over || boss.phase === 'defeated';
  };
  const warningOrDone = () => {
    const boss = window.readBossForTest();
    return boss.over || boss.phase === 'defeated' || boss.phase === 'warning';
  };
  await hud.waitFor({ state: 'visible' });
  assert.equal(await page.locator('#boss-name').textContent(), name);
  assert.equal(await page.locator('#boss-callout, #boss-windup').count(), 0);
  await page.screenshot({ path: `${output}/${name}-entry.png` });
  const attacks = new Set();
  for (let phase = 0; phase < 30 && await hud.isVisible(); phase++) {
    await page.waitForFunction(warningOrDone);
    if (await page.evaluate(done)) break;
    const warning = await page.evaluate(() => window.readBossForTest().move);
    const punch = warning === 'punch';
    const rocks = warning === 'eruption';
    const fire = warning === 'forge-burst';
    const high = warning === 'crystal' || warning === 'astral-lanes';
    const retreat = punch ? 735 : rocks ? 860 : fire ? 1040 : 0;
    if (retreat) await keyboard.down('ArrowLeft');
    if (high) await keyboard.down('ArrowDown');
    if (!attacks.has(warning) && (fire || warning === 'astral-lanes')) {
      await page.screenshot({ path: `${output}/${name}-${warning}.png` });
    }
    attacks.add(warning);
    if (retreat) {
      await page.waitForFunction(seconds => {
        const boss = window.readBossForTest();
        return boss.phase !== 'warning' || boss.warningTime - boss.remaining >= seconds;
      }, retreat / 1000);
      await keyboard.up('ArrowLeft');
    }
    if (warning === 'slam') {
      await page.waitForFunction(() => window.readBossForTest().remaining <= 0.24);
      await keyboard.press('Space');
    }
    await page.waitForFunction(() => {
      const boss = window.readBossForTest();
      return boss.over || boss.phase === 'defeated' || boss.phase === 'exposed';
    });
    if (await page.evaluate(done)) break;
    if (high) {
      await page.waitForTimeout(240);
      await keyboard.up('ArrowDown');
      if (warning === 'astral-lanes') await keyboard.press('Space');
    }
    if (rocks || fire) await page.waitForTimeout(650);
    if (retreat) await keyboard.down('ArrowRight');
    if (await page.locator('#energy').evaluate(element => element.value) === 100) await keyboard.press('c');
    await keyboard.down('z');
    await page.waitForFunction(warningOrDone);
    await keyboard.up('z');
    await keyboard.up('ArrowRight');
  }
  const health = await page.locator('#health').evaluate(element => element.value);
  assert.ok(health > 0, `${name}: Hashoo bị hạ, đã thấy ${[...attacks].join(', ')}`);
  assert.ok(!await hud.isVisible(), `${name}: boss còn sống`);
  await page.waitForTimeout(950);
  return { name, health, attacks: [...attacks] };
}
