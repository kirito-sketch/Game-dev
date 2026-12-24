// Plays the real game in Chromium. Usage: node tests/run.mjs   (needs Playwright; see README)
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
const require = createRequire(import.meta.url), { chromium } = require('playwright');
const PORT = 5199, URL_ = `http://127.0.0.1:${PORT}/?test`;
const server = spawn(process.execPath, [new URL('../tools/serve.mjs', import.meta.url).pathname, PORT], { stdio: 'pipe' });
await new Promise(r => server.stdout.once('data', r));
const browser = await chromium.launch(), results = [];

async function open(opts = {}, { arrive = true, save = null } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 }, ...opts }), page = await ctx.newPage();
  page.errors = [];
  page.on('pageerror', e => page.errors.push(e.message));
  page.on('console', m => m.type() === 'error' && page.errors.push(m.text()));
  if (save) await page.addInitScript(s => { if (!sessionStorage.seeded) { sessionStorage.seeded = 1; localStorage.setItem('koneru:velaneri:v1', s); } }, JSON.stringify(save));
  await page.goto(URL_); await page.waitForSelector('[data-ready]');
  await page.evaluate(() => __koneru.freeze());
  if (arrive && !save) await step(page, 9);
  return page;
}
// a dialog's close event arrives a moment after the click, so wait for the state itself
const resumed = (p, what) => p.waitForFunction(() => !__koneru.paused, null, { timeout: 2000 }).catch(() => ok(false, what));
const step = (p, s) => p.evaluate(s => __koneru.step(s), s);
const st = p => p.evaluate(() => { const k = __koneru, s = k.story.S; return { step: s.step, board: s.board, choke: s.choke, brushed: s.brushed, boat: s.boat.mode, seen: s.boat.seen, x: k.player.x, y: k.player.y, near: k.near, talking: k.talking(), control: k.control, paused: k.paused }; });
const talk = async p => { for (let n = 0; n < 16 && (await st(p)).talking; n++) { await p.waitForTimeout(125); await p.keyboard.press('e'); } };
const place = (p, x, y) => p.evaluate(([x, y]) => { const k = __koneru; k.player.x = x; k.player.y = y; k.step(.05); }, [x, y]);
// a real mouse or touch event on an interactive object
async function tapThing(p, id, secs = 7, touch = false) {
  const [x, y] = await p.evaluate(id => {
    const k = __koneru, t = k.story.things.find(q => q.id === id), a = t.at(), q = k.R.project(a[0], a[1], a[2] * .45), r = document.getElementById('game').getBoundingClientRect();
    return [r.left + q.sx / 360 * r.width, r.top + q.sy / 280 * r.height];
  }, id);
  if (touch) await p.touchscreen.tap(x, y); else await p.mouse.click(x, y);
  await step(p, secs);
}
const ok = (v, why) => { if (!v) throw new Error(why); };
const test = (name, fn) => ({ name, fn });

const tests = [
  test('arrival: bus stops, Vinay steps out of the door, control before 8 s', async () => {
    const p = await open({}, { arrive: false });
    await step(p, 2.5); let s = await p.evaluate(() => ({ bus: __koneru.bus.x, c: __koneru.control, y: __koneru.player.y }));
    ok(!s.c && s.y < 3.1, 'Vinay should still be inside the stopped bus');
    let t = 2.5; while (!(await st(p)).control && t < 10) { await step(p, .25); t += .25; }
    s = await st(p); ok(t < 8, `control after ${t}s`); ok(s.y > 3.5, 'he should be clear of the door');
    await step(p, 6); ok(await p.evaluate(() => __koneru.bus === null), 'bus should leave'); return p;
  }),
  test('eight walking directions match the screen; Shift is faster', async () => {
    const p = await open();
    const dirs = { w: [0, -1], s: [0, 1], a: [-1, 0], d: [1, 0], 'w+d': [1, -1], 'w+a': [-1, -1], 's+d': [1, 1], 's+a': [-1, 1] };
    const screen = () => p.evaluate(() => { const q = __koneru.R.project(__koneru.player.x, __koneru.player.y, 0); return [q.sx, q.sy]; });
    const go = async (keys, secs) => { await place(p, 0, 2.2); const a = await screen(); for (const k of keys) await p.keyboard.down(k); await step(p, secs); const b = await screen(); for (const k of keys) await p.keyboard.up(k); await step(p, .4); return [b[0] - a[0], b[1] - a[1]]; };
    for (const [k, [dx, dy]] of Object.entries(dirs)) {
      const m = await go(k.split('+'), .4);
      for (const i of [0, 1]) { const want = [dx, dy][i]; ok(want ? m[i] * want > 2 : Math.abs(m[i]) < 1, `${k} moved ${m}`); }
    }
    const walk = await go(['ArrowRight'], .5), run = await go(['Shift', 'ArrowRight'], .5);
    ok(run[0] > walk[0] * 1.4, `run ${run[0]} vs walk ${walk[0]}`); return p;
  }),
  test('stops promptly and stands still', async () => {
    const p = await open(); await place(p, 0, 2.2);
    await p.keyboard.down('d'); await step(p, .6); await p.keyboard.up('d'); await step(p, .4);
    const a = await st(p); await step(p, 1); const b = await st(p); ok(a.x === b.x && a.y === b.y, 'drifted'); return p;
  }),
  test('every solid object blocks from every side', async () => {
    const p = await open();
    const bad = await p.evaluate(() => {
      const k = __koneru, out = []; let tried = 0;
      for (const c of k.scene.colliders) {
        const cx = c.r != null ? c.x : (c.x0 + c.x1) / 2, cy = c.r != null ? c.y : (c.y0 + c.y1) / 2; let n = 0;
        for (let a = 0; a < 6.28; a += .39) for (let d = .4; d < 7; d += .3) {
          const x = cx + Math.cos(a) * d, y = cy + Math.sin(a) * d;
          if (!k.world.free(x, y)) continue;
          const q = { x, y }; for (let t = 0; t < 90; t++) k.world.move(q, -Math.cos(a) * .09, -Math.sin(a) * .09);
          if (!k.world.free(q.x, q.y)) out.push(c.id); n++; tried++; break;
        }
        if (!n) out.push(c.id + ' never tested');
      }
      return { out, tried, count: k.scene.colliders.length };
    });
    ok(!bad.out.length, bad.out.join()); p.note = `${bad.count} solids, ${bad.tried} approaches`; return p;
  }),
  test('cannot leave the diorama', async () => {
    const p = await open();
    const bad = await p.evaluate(() => { const k = __koneru; let n = 0; for (let a = 0; a < 6.28; a += .1) { const q = { x: 0, y: 2.2 }; for (let t = 0; t < 300; t++) k.world.move(q, Math.cos(a) * .1, Math.sin(a) * .1); if (!k.scene.inBounds(q.x, q.y)) n++; } return n; });
    ok(!bad, `${bad} escapes`); return p;
  }),
  test('every interactive spot can be reached on foot from the bus stop', async () => {
    const p = await open();
    const bad = await p.evaluate(() => { const k = __koneru, out = []; for (const t of k.story.things) { const [x, y] = t.stand || t.at(), r = k.world.route(4.35, 3.95, x, y), e = r && r[r.length - 1], at = t.at(); if (!e || Math.hypot(e[0] - at[0], e[1] - at[1]) > t.r) out.push(t.id); } return out; });
    ok(!bad.length, bad.join()); return p;
  }),
  test('depth order: hidden behind solids, in full view in front', async () => {
    const p = await open(), out = [];
    // [name, behind, in front]
    for (const [name, b, f] of [['stall', [-12.0, 4.1], [-9.1, 7.5]], ['neem', [-6, -8], [-4.1, -4.8]], ['well', [-4.7, -3.7], [-2.6, -.4]], ['tank', [10.3, 4.2], [11.4, 7.5]], ['next house', [-8.5, -8.3], [-11, -2]], ['washing', [11.4, -6], [12.6, -4]]]) {
      if (!await p.evaluate(([a, b]) => __koneru.world.free(...a) && __koneru.world.free(...b), [b, f])) { out.push(`${name}: test spot not walkable`); continue; }
      await place(p, ...b); const hb = await p.evaluate(() => __koneru.R.playerPixels());
      await place(p, ...f); const hf = await p.evaluate(() => __koneru.R.playerPixels());
      if (hb.hidden < 12) out.push(`${name}: only ${hb.hidden}px hidden behind`);
      if (hf.hidden > hb.hidden / 3) out.push(`${name}: ${hf.hidden}px hidden in front`);
      
    }
    ok(!out.length, out.join('; ')); return p;
  }),
  test('conversations open, advance, close and return control', async () => {
    const p = await open();
    for (const id of ['kavya', 'amma', 'tea']) { await tapThing(p, id, 9); ok((await st(p)).talking, `${id} did not talk`); const a = await st(p); await p.keyboard.down('d'); await step(p, .4); await p.keyboard.up('d'); const b = await st(p); ok(a.x === b.x, 'walked while talking'); await talk(p); ok(!(await st(p)).talking, 'stuck in talk'); }
    await place(p, 0, 2.2); await p.keyboard.down('a'); await step(p, .4); await p.keyboard.up('a'); ok((await st(p)).x < -.2, 'no control after talking'); return p;
  }),
  test('the dry well, pots, tank and dog respond', async () => {
    const p = await open();
    for (const id of ['well', 'pots', 'tank', 'dog', 'slab']) { await tapThing(p, id, 9); ok((await st(p)).talking, id); await talk(p); }
    ok((await st(p)).step === 'boat', 'optional looks must not advance the story'); return p;
  }),
  test('puzzle: wrong turns recover, then solves to the end card', async () => {
    const p = await open();
    await tapThing(p, 'board', 9); let s = await st(p); ok(s.board === 'culvert' && s.boat === 'choke', `choked: ${JSON.stringify(s)}`);
    await tapThing(p, 'board', 8); s = await st(p); ok(s.board === 'basin' && s.boat === 'reed' && s.step === 'boat', 'boat should come home to the reed');
    await tapThing(p, 'choke', 6); s = await st(p); ok(!s.choke && s.step === 'boat', 'clearing alone should not solve it');
    await tapThing(p, 'board', 26); s = await st(p); ok(s.step === 'slab' && !s.seen, `reversal: ${JSON.stringify(s)}`);
    await tapThing(p, 'slab', 9); await talk(p); s = await st(p); ok(s.brushed && s.step === 'amma', 'cuts');
    await tapThing(p, 'amma', 9); await talk(p); await step(p, 6); ok((await st(p)).step === 'trail', 'trail');
    await tapThing(p, 'exit', 9); ok(await p.locator('#end-card').isVisible(), 'end card'); 
    await p.click('#stay'); await resumed(p, 'stay should resume');
    await tapThing(p, 'exit', 1); await p.click('#again'); await p.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))); s = await st(p); ok(s.step === 'boat' && !s.control && s.choke, 'play again'); return p;
  }),
  test('puzzle: the other order, and frantic board turning', async () => {
    const p = await open();
    await tapThing(p, 'board', 5);
    for (let k = 0; k < 9; k++) { await p.keyboard.press('e'); await step(p, .3 + k * .13); }
    await step(p, 8); let s = await st(p); ok(s.step === 'boat' && (s.boat === (s.board === 'basin' ? 'reed' : 'choke')), JSON.stringify(s));
    if (s.board === 'basin') await tapThing(p, 'board', 6);
    for (let k = 0; k < 6; k++) { k ? await step(p, 5) : await tapThing(p, 'choke', 5); } s = await st(p); ok(s.step === 'slab', JSON.stringify(s)); return p;
  }),
  test('progress survives a reload, including mid-reversal', async () => {
    const p = await open(); await tapThing(p, 'choke', 7); await tapThing(p, 'board', 5); ok((await st(p)).step === 'under', 'under');
    await p.reload(); await p.waitForSelector('[data-ready]'); await p.evaluate(() => __koneru.freeze()); await step(p, .5);
    const s = await st(p); ok(s.step === 'slab' && s.control && !s.seen, JSON.stringify(s)); return p;
  }),
  test('a damaged save is ignored', async () => {
    const p = await open({}, { save: { step: 'nonsense', x: 'a', y: null } }); await step(p, 1); const s = await st(p); ok(s.control && s.step === 'boat' && Number.isFinite(s.x), JSON.stringify(s)); return p;
  }),
  test('pause freezes play; restart returns to the bus', async () => {
    const p = await open(); await p.keyboard.press('Escape'); ok(await p.locator('#pause-menu').isVisible(), 'menu'); ok((await st(p)).paused, 'paused');
    await p.keyboard.press('Escape'); await resumed(p, 'resume by Escape');
    await p.click('#pause'); await p.click('#restart'); const s = await st(p); ok(!s.control && !s.paused, 'restart'); return p;
  }),
  test('resizing keeps whole pixels, the aspect ratio and the full diorama', async () => {
    const p = await open();
    for (const [w, h] of [[1920, 1080], [1280, 720], [1024, 768], [820, 1180], [390, 844], [844, 390], [360, 640]]) {
      await p.setViewportSize({ width: w, height: h }); await p.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));
      const r = await p.evaluate(() => { const r = document.getElementById('game').getBoundingClientRect(); return { w: r.width, h: r.height, l: r.left, t: r.top, dpr: devicePixelRatio, seen: innerWidth + "x" + innerHeight, sw: document.documentElement.scrollWidth }; });
      const k = r.w * r.dpr / 360; ok(Math.abs(k - Math.round(k)) < .01 && Math.abs(r.w / r.h - 360 / 280) < .01, `${w}x${h}: scale ${k}`);
      ok(r.sw <= w, `${w}x${h} scrolls`);
      if (w >= 360 * 1 && k >= 1) ok(r.l + 20 * r.w / 360 >= -1 && r.t + 44 * r.h / 280 >= -1 && r.t + 232 * r.h / 280 <= h + 1, `${w}x${h}: diorama cut off (scale ${k}, page saw ${r.seen})`);
    } return p;
  }),
  test('phone (emulated): taps walk, talk and solve the puzzle', async () => {
    const p = await open({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, hasTouch: true, isMobile: true });
    await tapThing(p, 'kavya', 6, true); ok((await st(p)).talking, 'talk'); for (let n = 0; n < 8 && (await st(p)).talking; n++) { await p.waitForTimeout(125); await p.locator('#dialogue').tap(); }
    await tapThing(p, 'choke', 8, true); ok(!(await st(p)).choke, 'choke');
    await place(p, 1.4, 5); await step(p, .2); ok(await p.locator('#prompt').isVisible(), 'prompt'); await p.locator('#prompt').tap(); await step(p, 26); ok((await st(p)).step === 'slab', 'solved'); return p;
  }),
  test('reduced motion: ambient life holds still, the game still plays', async () => {
    const p = await open({ reducedMotion: 'reduce' }); await step(p, 2);
    const grab = () => p.evaluate(() => { __koneru.step(.5); const { pix, W } = __koneru.R; let h = 0; for (let i = 0; i < W * 140; i++) h = (h * 31 + pix[i]) | 0; return h; });
    ok(await grab() === await grab(), 'ambient pixels changed'); await tapThing(p, 'choke', 7); ok(!(await st(p)).choke, 'plays'); return p;
  }),
];
const only = process.argv[2];
await Promise.all(tests.filter(t => !only || t.name.includes(only)).map(async (t, k) => {
  const t0 = Date.now(); let error = null, p;
  try { p = await t.fn(); if (p.errors.length) error = 'console: ' + p.errors.join('; '); } catch (e) { error = e.message.split('\n')[0]; }
  results[k] = `${error ? 'FAIL' : 'ok  '} ${t.name}${p && p.note ? ` (${p.note})` : ''} [${((Date.now() - t0) / 1000).toFixed(1)}s]${error ? '\n       ' + error : ''}`;
  if (p) await p.context().close();
}));
console.log(results.filter(Boolean).join('\n'));
const failed = results.filter(r => r && r.startsWith('FAIL')).length;
console.log(`\n${results.filter(Boolean).length - failed} passed, ${failed} failed`);
await browser.close(); server.kill();
process.exit(failed ? 1 : 0);
