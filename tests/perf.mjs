// Real-time frame measurements in Chromium. Usage: node tests/perf.mjs [laptop|phone] [another checkout to measure instead]
// Run one at a time: anything else on the machine changes the numbers.
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
const { chromium } = createRequire(import.meta.url)('playwright');
const args = process.argv.slice(2), only = args.find(a => a === 'laptop' || a === 'phone') || '', other = args.find(a => a !== only);
const root = other ? other + '/' : new URL('..', import.meta.url).pathname;
const server = spawn(process.execPath, [root + 'tools/serve.mjs', 5198], { stdio: 'pipe' });
await new Promise(r => server.stdout.once('data', r));
const browser = await chromium.launch();
const q = (a, p) => a.slice().sort((x, y) => x - y)[Math.min(a.length - 1, Math.floor(a.length * p))];
for (const [name, opts, slow] of [['laptop 1440x900', { viewport: { width: 1440, height: 900 } }, 1], ['phone layout 390x844 @3x, CPU slowed 4x', { viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, hasTouch: true, isMobile: true }, 4]].filter(c => c[0].startsWith(only))) {
  const ctx = await browser.newContext(opts), p = await ctx.newPage(), cdp = await ctx.newCDPSession(p);
  let bytes = 0; await cdp.send('Network.enable'); cdp.on('Network.loadingFinished', e => { bytes += e.encodedDataLength; });
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: slow });
  await p.goto('http://127.0.0.1:5198/?test'); await p.waitForSelector('[data-ready]');
  const read = () => p.evaluate(() => { const s = __koneru.stats, r = { f: s.frames, w: s.work, heap: performance.memory && performance.memory.usedJSHeapSize, whole: s.whole }; s.frames = []; s.work = []; return r; });
  const mean = a => a.reduce((x, y) => x + y, 0) / a.length;
  const show = (label, s) => console.log(`  ${label}: ${(1000 / mean(s.f)).toFixed(1)} fps, frame gap p95 ${q(s.f, .95).toFixed(1)} worst ${Math.max(...s.f).toFixed(1)} ms | our work median ${q(s.w, .5).toFixed(2)} p95 ${q(s.w, .95).toFixed(2)} worst ${Math.max(...s.w).toFixed(1)} ms`);
  const boot = await p.evaluate(() => { __koneru.stats.on = true; return { ready: __koneru.stats.ready, bake: __koneru.stats.bake }; });
  await p.waitForTimeout(8000);
  const arrival = await read();
  // run from the bus stop to one end of the road and back to the other, then through the yard
  await p.keyboard.down('Shift');
  const where = []; // proof that he really crossed the village
  for (const [keys, ms] of [[['w'], 500], [['a', 'w'], 5000], [['d', 's'], 8900], [['a', 'w'], 3500], [['w', 'd'], 1200], [['s', 'a'], 1200]]) { for (const k of keys) await p.keyboard.down(k); await p.waitForTimeout(ms); for (const k of keys) await p.keyboard.up(k); where.push(await p.evaluate(() => __koneru.player.x)); }
  const s = await read();
  console.log(`${name}\n  transfer ${(bytes / 1024).toFixed(0)} KB, playable after ${boot.ready.toFixed(0)} ms (first view baked in ${boot.bake.toFixed(0)} ms${arrival.whole ? `, whole world by ${arrival.whole.toFixed(0)} ms` : ''}), JS heap ${(s.heap / 1048576).toFixed(1)} MB`);
  show('arrival ', arrival); show('running ', s); console.log(`  he ran between x ${Math.min(...where).toFixed(1)} and ${Math.max(...where).toFixed(1)}`);
  await ctx.close();
}
await browser.close(); server.kill();
