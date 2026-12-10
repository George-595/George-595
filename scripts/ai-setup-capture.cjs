// Records assets/ai-setup[-light].gif from the live "How I use AI" section of george595.dev
// (george-595.dev repo: packages/site-ui HandoffLoop + base-app/src/pages/profile/ai-setup.ts),
// so the profile picture and the interactive page never drift apart.
// Run the site locally (npm run dev in george-595.dev, port 5173), then for each scheme:
//   node scripts/ai-setup-capture.cjs dark      (frames every 150 ms into /tmp/gif)
//   find the frame where step 1 comes round again (N), then
//   ffmpeg -framerate 8 -i /tmp/gif/dark-%04d.png -frames:v N -vf "split[a][b];[a]palettegen=max_colors=128:stats_mode=diff[p];[b][p]paletteuse=dither=bayer:bayer_scale=5:diff_mode=rectangle" -loop 0 assets/ai-setup.gif
// (light: same with "light" and assets/ai-setup-light.gif). Plays at about 1.2x real speed.
const { chromium } = require('playwright');
(async () => {
  const scheme = process.argv[2];
  const b = await chromium.launch();
  const c = await b.newContext({ viewport: { width: 1100, height: 1400 }, deviceScaleFactor: 1, colorScheme: scheme });
  const p = await c.newPage();
  await p.goto('http://127.0.0.1:5173/', { waitUntil: 'networkidle' });
  await p.addStyleTag({ content: '.ui-site-nav,header,.pointer-events-none.fixed,.ui-fx-bg{display:none!important} .ui-handoff-loop>div{background:var(--color-surface)!important} .ui-handoff-loop>div:nth-child(2)>div:first-child{display:none!important} div:has(> ol[aria-label="The stages"]) > div:first-child > button{visibility:hidden!important}' });
  const s = p.locator('#ai');
  await s.evaluate(el => el.scrollIntoView());
  await p.waitForTimeout(800);
  const map = await s.locator(':scope > div').nth(1).boundingBox();
  const fac = await s.locator('ol[aria-label="The stages"]').locator('xpath=ancestor::div[contains(@class,"rounded-xl")][1]').boundingBox();
  console.log(JSON.stringify({ map, fac }));
  const clip = { x: map.x - 16, y: map.y - 16, width: map.width + 32, height: fac.y + fac.height - map.y + 32 };
  const t0 = Date.now(); let i = 0;
  while (Date.now() - t0 < 55000) {
    await p.screenshot({ path: `/tmp/gif/${scheme}-${String(i++).padStart(4, '0')}.png`, clip });
    const next = t0 + i * 150; const w = next - Date.now(); if (w > 0) await p.waitForTimeout(w);
  }
  console.log('frames', i);
  await b.close();
})();
