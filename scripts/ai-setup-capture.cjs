// Draws assets/ai-setup[-light].png from the live "How I use AI" section of george595.dev
// (george-595.dev repo, packages/site-ui HandoffLoop + base-app/src/pages/profile/ai-setup.ts),
// so the profile picture and the interactive page never drift apart.
// Run the site locally (npm run dev in george-595.dev, port 5173), then:
//   node scripts/ai-setup-capture.cjs && python3 scripts/ai-setup-stitch.py
// It pauses on step 7 for the map and lights the Land stage for the factory.
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  for (const scheme of ['dark', 'light']) {
    const c = await b.newContext({ viewport: { width: 1100, height: 1300 }, deviceScaleFactor: 2, colorScheme: scheme, reducedMotion: 'reduce' });
    const p = await c.newPage();
    await p.goto('http://127.0.0.1:5173/', { waitUntil: 'networkidle' });
    await p.addStyleTag({ content: '.ui-site-nav,header,.pointer-events-none.fixed,.ui-fx-bg{display:none!important} .ui-handoff-loop>div{background:var(--color-surface)!important} .ui-handoff-loop>div:nth-child(2)>div:first-child,.ui-handoff-loop>div:nth-child(3)>div:first-child>button{display:none!important}' });
    const s = p.locator('#ai');
    await s.scrollIntoViewIfNeeded();
    await p.getByRole('button', { name: 'Step 7: It hands over' }).click();
    await p.waitForTimeout(500);
    await s.locator(':scope > div').nth(1).screenshot({ path: `/tmp/shots/gh-map-${scheme}.png` });
    await p.getByRole('button', { name: /^Land/ }).click();
    await p.waitForTimeout(500);
    await s.locator(':scope > div').nth(2).screenshot({ path: `/tmp/shots/gh-factory-${scheme}.png` });
    const bg = await p.evaluate(() => getComputedStyle(document.body).backgroundColor || getComputedStyle(document.documentElement).backgroundColor);
    console.log(scheme, bg);
    await c.close();
  }
  await b.close();
})();
