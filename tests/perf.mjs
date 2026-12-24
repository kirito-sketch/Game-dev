// Real-time frame measurements in Chromium. Usage: node tests/perf.mjs
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
const { chromium } = createRequire(import.meta.url)('playwright');
const server = spawn(process.execPath, [new URL('../tools/serve.mjs', import.meta.url).pathname, 5198], { stdio: 'pipe' });
await new Promise(r => server.stdout.once('data', r));
const browser = await chromium.launch();
const q = (a, p) => a.slice().sort((x, y) => x - y)[Math.min(a.length - 1, Math.floor(a.length * p))];
for (const [name, opts, slow] of [['laptop 1440x900', { viewport: { width: 1440, height: 900 } }, 1], ['phone layout 390x844 @3x, CPU slowed 4x', { viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, hasTouch: true, isMobile: true }, 4]]) {
  const ctx = await browser.newContext(opts), p = await ctx.newPage(), cdp = await ctx.newCDPSession(p);
  let bytes = 0; await cdp.send('Network.enable'); cdp.on('Network.loadingFinished', e => { bytes += e.encodedDataLength; });
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: slow });
  await p.goto('http://127.0.0.1:5198/?test'); await p.waitForSelector('[data-ready]');
  const boot = await p.evaluate(() => ({ ready: __koneru.stats.ready, bake: __koneru.stats.bake }));
  await p.waitForTimeout(9000);
  await p.evaluate(() => { __koneru.stats.on = true; });
  for (const k of ['a', 'd', 'a', 'd']) { await p.keyboard.down('Shift'); await p.keyboard.down(k); await p.waitForTimeout(2500); await p.keyboard.up(k); }
  const s = await p.evaluate(() => ({ f: __koneru.stats.frames, w: __koneru.stats.work, heap: performance.memory && performance.memory.usedJSHeapSize }));
  const mean = a => a.reduce((x, y) => x + y, 0) / a.length;
  console.log(`${name}\n  transfer ${(bytes / 1024).toFixed(0)} KB, ready ${boot.ready.toFixed(0)} ms (village baked in ${boot.bake.toFixed(0)} ms), JS heap ${(s.heap / 1048576).toFixed(1)} MB`);
  console.log(`  ${s.f.length} frames, ${(1000 / mean(s.f)).toFixed(1)} fps mean, frame gap p95 ${q(s.f, .95).toFixed(1)} ms, worst ${Math.max(...s.f).toFixed(1)} ms`);
  console.log(`  our work per frame: median ${q(s.w, .5).toFixed(2)} ms, p95 ${q(s.w, .95).toFixed(2)} ms, worst ${Math.max(...s.w).toFixed(1)} ms`);
  await ctx.close();
}
await browser.close(); server.kill();
