import assert from 'node:assert/strict';
import test from 'node:test';
import { chromium } from 'playwright-core';

for (const mobile of [true, false]) {
  test(mobile ? 'Touch gust to the right' : 'Keyboard gust to the left', async (t) => {
    const browser = await chromium.launch({ channel: 'chrome' });
    t.after(() => browser.close());
    const page = await browser.newPage({
      viewport: mobile ? { width: 390, height: 844 } : { width: 1440, height: 900 },
      hasTouch: mobile,
      reducedMotion: mobile ? 'reduce' : 'no-preference'
    });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    page.on('requestfailed', request => errors.push(request.url()));
    await page.goto(new URL('../index.html', import.meta.url).href);
    assert.equal(await page.locator('.plant img').count(), 2);
    assert.ok(await page.evaluate(() => [...document.images].every(image => image.naturalWidth > 0)));
    assert.ok(await page.evaluate(() => document.querySelector('link[rel=stylesheet]')?.sheet != null));
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    await page.waitForFunction(() => document.getElementById('head').getAnimations()
      .some(animation => animation.playState === 'running') && performance.now() > 1500,
      null, { timeout: 8000 });
    if (mobile) await page.touchscreen.tap(320, 400);
    else await page.keyboard.press('ArrowLeft');
    assert.equal(await page.locator('#hint.hint--hidden').count(), 1);
    assert.ok(await page.locator('#effects .leaf').count() > 0);
    const rotation = await page.locator('#plant').evaluate(plant =>
      plant.getAnimations().flatMap(animation => animation.effect.getKeyframes())
        .find(frame => frame.offset === 0.3)?.transform);
    assert.equal(rotation, mobile ? 'rotate(1.5deg)' : 'rotate(-5deg)');
    assert.deepEqual(errors, []);
  });
}
