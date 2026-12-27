import { chromium } from 'playwright';
import { mkdirSync, writeFileSync } from 'node:fs';

const target = 'http://127.0.0.1:5173/asset-preview.html';
const output = 'artifacts/asset-preview';
mkdirSync(output, { recursive: true });
const browser = await chromium.launch({ channel: 'msedge', headless: true });
const report = { target, browser: browser.version(), testedAt: new Date().toISOString(), pages: [], errors: [] };
try {
  for (const [name, width, height] of [['desktop', 1280, 720], ['desktop-large', 1920, 1080], ['mobile-landscape', 844, 390], ['mobile-portrait', 390, 844]]) {
    const context = await browser.newContext({ viewport: { width, height }, isMobile: name.startsWith('mobile'), hasTouch: name.startsWith('mobile') });
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    page.on('console', msg => { if (msg.type() === 'error') errors.push(msg.text()); });
    page.on('response', r => { if (r.status() >= 400) errors.push(`HTTP ${r.status()} ${r.url()}`); });
    await page.goto(target);
    await page.waitForSelector('body[data-ready="true"]');
    await page.locator('#toggle').click();
    const paused = await page.locator('#frame-info').textContent();
    await page.waitForTimeout(200);
    if (await page.locator('#frame-info').textContent() !== paused) throw Error('Pause did not stop animation');
    await page.locator('#next').click();
    const advanced = await page.locator('#frame-info').textContent();
    if (advanced === paused) throw Error('Next did not change frame');
    await page.locator('#previous').click();
    if (await page.locator('#frame-info').textContent() !== paused) throw Error('Previous did not restore frame');
    await page.locator('#background').selectOption('light');
    await page.screenshot({ path: `${output}/${name}-light.png`, fullPage: true });
    await page.locator('#background').selectOption('checker');
    await page.locator('#fps').fill('6');
    if (await page.locator('#fps-value').textContent() !== '6 fps') throw Error('FPS control did not update');
    await page.locator('#toggle').click();
    await page.waitForFunction(before => document.querySelector('#frame-info')?.textContent !== before, paused);
    await page.locator('#toggle').click();
    await page.evaluate(() => scrollTo(0, 0));
    await page.screenshot({ path: `${output}/${name}.png` });
    await page.screenshot({ path: `${output}/${name}-full.png`, fullPage: true });
    const dimensions = await page.evaluate(() => ({ scroll: document.documentElement.scrollWidth, viewport: innerWidth }));
    if (dimensions.scroll > dimensions.viewport) errors.push(`Horizontal overflow: ${JSON.stringify(dimensions)}`);
    report.pages.push({ name, width, height, assertions: ['pause', 'next', 'previous', 'background', 'fps', 'resume', 'no-horizontal-overflow'], errors });
    report.errors.push(...errors);
    await context.close();
  }
} catch (error) {
  report.errors.push(String(error));
} finally {
  await browser.close();
  writeFileSync(`${output}/report.json`, JSON.stringify(report, null, 2));
}
console.log(JSON.stringify(report, null, 2));
if (report.errors.length) process.exitCode = 1;
