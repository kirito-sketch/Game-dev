// Takes the two pictures shown where the art style is chosen: the same moment, drawn both ways. node tools/thumbnails.mjs
// Run it again when either edition of the Hidden Valley changes. Needs Playwright, like the tests, and a server on 5173.
import { createRequire } from 'node:module'; import { writeFileSync } from 'node:fs';
const { chromium } = createRequire(import.meta.url)('playwright'), at = 'http://127.0.0.1:' + (process.env.PORT || 5173), AREA = [470, 190, 640, 400];
const b = await chromium.launch(), p = await (await b.newContext({ viewport: { width: 1440, height: 900 } })).newPage(); await p.goto(at + '/?test=title');
await p.evaluate(() => { localStorage.setItem('koneru:save:v2', JSON.stringify({ v: 2, scene: 'valley', x: .1, y: 1.2, scenes: { valley: { step: 'cross', met: { came: 1 } } }, clues: [], learned: {}, journal: true })); });
for (const style of ['classic', 'illustrated']) {
  await p.evaluate(s => localStorage.setItem('koneru:art-style:v1', s), style); await p.goto(at + '/?test'); await p.waitForSelector("[data-ready]",{timeout:8000});
  await p.addStyleTag({ content: 'body > :not(main) { display: none !important; }' }); await p.evaluate(() => { const k = __koneru; k.freeze(); k.player.yaw = -1.57; k.step(2); k.camera.snap(k.player); k.redraw(); for (const e of document.querySelectorAll('.melt')) e.remove(); });
  const shot = (await p.screenshot()).toString('base64'); const png = await p.evaluate(async ([s, [x, y, w, h]]) => { const i = new Image(); i.src = 'data:image/png;base64,' + s; await i.decode(); const c = Object.assign(document.createElement('canvas'), { width: 256, height: 160 }), g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(i, x, y, w, h, 0, 0, 256, 160); return c.toDataURL().split(',')[1]; }, [shot, AREA]);
  writeFileSync(new URL(`../assets/illustrated/ui/${style}.png`, import.meta.url), Buffer.from(png, 'base64')); console.log(style, Math.round(png.length * .75 / 1024) + ' KB');
}
await b.close();
