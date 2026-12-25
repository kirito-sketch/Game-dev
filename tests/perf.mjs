// Real-time frame measurements in Chromium. Usage: node tests/perf.mjs [laptop|phone] [quick|night|late|labs] [another checkout to measure instead]
// Run one at a time: anything else on the machine changes the numbers.
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
const { chromium } = createRequire(import.meta.url)('playwright');
const args = process.argv.slice(2), only = args.find(a => a === 'laptop' || a === 'phone') || '', other = args.find(a => a !== only && a !== 'quick' && a !== 'night' && a !== 'labs' && a !== 'late');
const root = other ? other + '/' : new URL('..', import.meta.url).pathname;
const server = spawn(process.execPath, [root + 'tools/serve.mjs', 5198], { stdio: 'pipe' });
process.on('exit', () => server.kill());
await new Promise(r => server.stdout.once('data', r));
const browser = await chromium.launch();
const q = (a, p) => a.slice().sort((x, y) => x - y)[Math.min(a.length - 1, Math.floor(a.length * p))];
for (const [name, opts, slow] of [['laptop 1440x900', { viewport: { width: 1440, height: 900 } }, 1], ['phone layout 390x844 @3x, CPU slowed 4x', { viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, hasTouch: true, isMobile: true }, 4]].filter(c => c[0].startsWith(only))) {
  const ctx = await browser.newContext(opts), p = await ctx.newPage(), cdp = await ctx.newCDPSession(p);
  let bytes = 0; await cdp.send('Network.enable'); cdp.on('Network.loadingFinished', e => { bytes += e.encodedDataLength; });
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: slow });
  if (args.includes('night') || args.includes('late')) { // the evening's places, one after another, walking about in each
    await p.goto('http://127.0.0.1:5198/?test=title');
    for (const [scene, step, x, y, keys] of args.includes('late') ? [['gallery', 'both', -4, 1, 'd'], ['divide', 'cross', -5, 0, 'd'], ['pool', 'survey', -5, -1, 'd'], ['stand', 'numbers', 0, 3, 'd'], ['yard', 'gates', -11, 7.9, 'w'], ['court', 'turn', -6, 0, 'd'], ['gate', 'out', -4, -1, 'd'], ['village', 'share', 2, 3, 'a'], ['meadow', 'follow', -4, -1, 'd'], ['home', 'pot', 5, 6, 'a'], ['restored', 'free', 2, 3, 'a']] : [['house', 'lamp', 5, 6, 'w'], ['field', 'boars', 1, 2, 'a'], ['fork', 'listen', .2, 8, 'w'], ['valley', 'bridge', 0, 8, 'w'], ['valley', other ? 'seen' : 'compass', 0, other ? 1 : -6.6, 's'], ...(other ? [] : [['cave', 'search', -.6, 3, 'w'], ['cave', 'follow', 3.4, -6, 's'], ['cave', 'lead', 3.4, -9, 's'], ['passage', 'road', -4, -1.6, 'd'], ['passage', 'done', 0, 2.4, 'd']])]) {
      await p.evaluate(([scene, step, x, y]) => localStorage.setItem('koneru:save:v2', JSON.stringify({ v: 2, scene, x, y, scenes: { [scene]: { step, lamp: true, met: { came: 1, home: 1 } } }, clues: [], learned: {}, journal: true })), [scene, step, x, y]);
      await p.goto('http://127.0.0.1:5198/?test'); await p.waitForSelector('[data-ready]'); await p.waitForFunction(() => __koneru.stats.whole, null, { timeout: 8000 }).catch(() => 0); const b = await p.evaluate(() => { const s = __koneru.stats; s.on = true; s.frames = []; s.work = []; return [s.ready, s.bake, s.whole || NaN]; });
      for (const k of [keys, 'd', 'a', 's', 'w']) { await p.keyboard.down(k); await p.waitForTimeout(900); await p.keyboard.up(k); } await p.waitForTimeout(900);
      const s = await p.evaluate(() => ({ f: __koneru.stats.frames, w: __koneru.stats.work })), m = a => a.reduce((x, y) => x + y, 0) / a.length;
      console.log(`${name} ${scene}/${step}: ${(1000 / m(s.f)).toFixed(1)} fps, gap p95 ${q(s.f, .95).toFixed(1)}, work median ${q(s.w, .5).toFixed(2)} p95 ${q(s.w, .95).toFixed(2)} ms; ready ${b[0].toFixed(0)}, first view ${b[1].toFixed(0)}, all built ${b[2].toFixed(0)} ms`);
    }
    if (!other && !args.includes('late')) { // to and fro between the last two places with her, and what is left in memory
      const heap = async () => { await cdp.send('HeapProfiler.collectGarbage'); return (await cdp.send('Runtime.getHeapUsage')).usedSize / 1048576; }, trips = n => p.evaluate(n => { const k = __koneru; k.freeze(); for (let i = 0; i < n; i++) { k.use(k.at === 'cave' ? 'arch' : 'door'); for (let t = 0; t < 12 && (t < 2 || !k.control); t++) k.step(.5, 1 / 30); } return k.at; }, n);
      await trips(4); const a = await heap(); await trips(30); console.log(`${name} thirty times between the chamber and the passage: heap ${a.toFixed(1)} to ${(await heap()).toFixed(1)} MB`);
    }
    await ctx.close(); continue;
  }
  if (args.includes('labs')) { // the test rooms of Chapter III, everything running, him walking in circles and her with him
    const heap = async () => { await cdp.send('HeapProfiler.collectGarbage'); return (await cdp.send('Runtime.getHeapUsage')).usedSize / 1048576; };
    for (const id of ['waterlab', 'riverlab', 'companionlab', 'togetherlab']) {
      await p.goto('about:blank'); await p.goto('http://127.0.0.1:5198/?test#' + id); await p.waitForSelector('[data-ready]'); await p.waitForFunction(() => __koneru.stats.whole, null, { timeout: 8000 }).catch(() => 0);
      await p.evaluate(() => { const n = __koneru.story.net; for (const g of n.doors) if (g.id !== 'turn') n.set(g.id, 1); __koneru.story.S.seen = {}; __koneru.stats.on = true; }); await p.waitForTimeout(1500); const before = await heap(); await p.evaluate(() => { __koneru.stats.frames = []; __koneru.stats.work = []; });
      for (let n = 0; n < 3; n++) { await p.evaluate(() => { const g = __koneru.story.net; if (g.gate('turn')) g.turn('turn'); }); for (const k of ['d', 's', 'a', 'w']) { await p.keyboard.down(k); await p.waitForTimeout(850); await p.keyboard.up(k); } }
      const s = await p.evaluate(() => { const k = __koneru, n = k.story.net, t = performance.now(); for (let i = 0; i < 600; i++) n.update(1 / 30); const water = (performance.now() - t) / 600, c = k.story.C, u = performance.now(); if (c) for (let i = 0; i < 600; i++) c.update(1e-4, k.player); return { f: k.stats.frames, w: k.stats.work, water, her: c ? (performance.now() - u) / 600 : 0, cells: n.cells.length, routes: c ? c.routes : 0 }; }), after = await heap(), m = a => a.reduce((x, y) => x + y, 0) / a.length;
      console.log(`${name} ${id}: ${(1000 / m(s.f)).toFixed(1)} fps, gap p95 ${q(s.f, .95).toFixed(1)}, work median ${q(s.w, .5).toFixed(2)} p95 ${q(s.w, .95).toFixed(2)} worst ${Math.max(...s.w).toFixed(1)} ms; water ${s.water.toFixed(3)} ms a step for ${s.cells} lengths, her ${s.her.toFixed(3)} ms a frame, ${s.routes} routes; heap ${before.toFixed(1)} to ${after.toFixed(1)} MB`);
    }
    await ctx.close(); continue;
  }
  await p.goto('http://127.0.0.1:5198/?test'); await p.waitForSelector('[data-ready]');
  const read = () => p.evaluate(() => { const s = __koneru.stats, r = { f: s.frames, w: s.work, heap: performance.memory && performance.memory.usedJSHeapSize, whole: s.whole }; s.frames = []; s.work = []; return r; });
  const mean = a => a.reduce((x, y) => x + y, 0) / a.length;
  const show = (label, s) => console.log(`  ${label}: ${(1000 / mean(s.f)).toFixed(1)} fps, frame gap p95 ${q(s.f, .95).toFixed(1)} worst ${Math.max(...s.f).toFixed(1)} ms | our work median ${q(s.w, .5).toFixed(2)} p95 ${q(s.w, .95).toFixed(2)} worst ${Math.max(...s.w).toFixed(1)} ms`);
  const boot = await p.evaluate(() => { __koneru.stats.on = true; return { ready: __koneru.stats.ready, bake: __koneru.stats.bake }; });
  await p.waitForTimeout(9000);
  const arrival = await read(); await p.waitForFunction(() => !__koneru.bus); await read(); // the road is clear
  // run from the bus stop to one end of the road and back to the other, then through the yard
  await p.keyboard.down('Shift');
  const where = []; // proof that he really crossed the village
  for (const [keys, ms] of [[['w'], 500], [['a', 'w'], 5000], [['d', 's'], 8900], [['a', 'w'], 3500], [['w', 'd'], 1200], [['s', 'a'], 1200]]) { for (const k of keys) await p.keyboard.down(k); await p.waitForTimeout(ms); for (const k of keys) await p.keyboard.up(k); where.push(await p.evaluate(() => __koneru.player.x)); }
  const s = await read();
  console.log(`${name}\n  transfer ${(bytes / 1024).toFixed(0)} KB, playable after ${boot.ready.toFixed(0)} ms (first view baked in ${boot.bake.toFixed(0)} ms${arrival.whole ? `, whole world by ${arrival.whole.toFixed(0)} ms` : ''}), JS heap ${(s.heap / 1048576).toFixed(1)} MB`);
  show('arrival ', arrival); show('running ', s); console.log(`  he ran between x ${Math.min(...where).toFixed(1)} and ${Math.max(...where).toFixed(1)}`);
  if (!other && !args.includes('quick')) { // the way a player really comes: title, opening, then the bus with the village already built
    const t = await ctx.newPage(), cd = await ctx.newCDPSession(t); await cd.send('Emulation.setCPUThrottlingRate', { rate: slow });
    await t.goto('http://127.0.0.1:5198/?test=title'); await t.evaluate(() => localStorage.clear()); await t.reload(); await t.waitForSelector('[data-ready]');
    const take = () => t.evaluate(() => { const s = __koneru.stats, r = { f: s.frames, w: s.work, ready: s.ready, mode: __koneru.mode, heap: performance.memory && performance.memory.usedJSHeapSize }; s.frames = []; s.work = []; return r; });
    await t.evaluate(() => { __koneru.stats.on = true; }); await t.waitForTimeout(5000); const a = await take(); console.log(`  title ready after ${a.ready.toFixed(0)} ms`); show('title   ', a);
    await t.click('#new'); for (const [at, ms] of [[0, 6000], [46, 6000], [64, 8000], [114, 6000]]) { await t.evaluate(at => __koneru.film.seek(at), at); await t.waitForTimeout(150); await take(); await t.waitForTimeout(ms - 150); show(`film ${String(at).padStart(2)}s`, await take()); }
    await t.evaluate(() => __koneru.film.seek(__koneru.film.reel.length - 1)); await t.waitForFunction(() => __koneru.mode === 'play'); await t.waitForTimeout(8500); const b = await take(); show('arrival after the film', b);
    const j = await t.evaluate(async () => { const k = __koneru, t0 = performance.now(); k.story.S.step = 'house'; k.story.things.find(q => q.id === 'door').act(); while (k.at !== 'house' || !k.control) await new Promise(requestAnimationFrame); return performance.now() - t0; }); await t.waitForTimeout(300); await take(); await t.waitForTimeout(4000); const h = await take(); console.log(`  through the door in ${j.toFixed(0)} ms`); show('house   ', h); console.log(`  JS heap at the end ${(h.heap / 1048576).toFixed(1)} MB`);
  }
  await ctx.close();
}
await browser.close(); server.kill();
