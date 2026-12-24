// Plays the real game in Chromium. Usage: node tests/run.mjs   (needs Playwright; see README)
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
const require = createRequire(import.meta.url), { chromium } = require('playwright');
const PORT = Number(process.env.PORT) || 5199, URL_ = `http://127.0.0.1:${PORT}/?test`;
const server = spawn(process.execPath, [new URL('../tools/serve.mjs', import.meta.url).pathname, PORT], { stdio: 'pipe' });
await new Promise(r => server.stdout.once('data', r));
const browser = await chromium.launch(), results = [];

const ALL = { move: true, talk: true, look: true, use: true, run: true, journal: true };
async function open(opts = {}, { arrive = true, save = null, save2 = null, title = false, keep = false } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 }, ...opts }), page = await ctx.newPage();
  page.errors = [];
  page.on('pageerror', e => page.errors.push(e.message));
  page.on('console', m => m.type() === 'error' && page.errors.push(m.text()));
  if (save) await page.addInitScript(s => { if (!sessionStorage.seeded) { sessionStorage.seeded = 1; localStorage.setItem('koneru:velaneri:v1', s); } }, JSON.stringify(save));
  if (save2) await page.addInitScript(s => { if (!sessionStorage.seeded) { sessionStorage.seeded = 1; localStorage.setItem('koneru:save:v2', s); } }, JSON.stringify({ v: 2, scene: 'velaneri', x: null, y: null, scenes: {}, clues: [], journal: false, learned: ALL, opening: true, ...save2 }));
  await page.goto(title ? URL_ + '=title' : URL_); await page.waitForSelector('[data-ready]'); if (title) { await page.evaluate(() => __koneru.freeze()); return page; }
  await page.evaluate(() => __koneru.freeze());
  if (arrive && !save && !save2) await page.evaluate(() => { for (let t = 0; t < 30 && (__koneru.bus || !__koneru.control); t++) __koneru.step(1); }); // until the bus has gone
  return page;
}
// a dialog's close event arrives a moment after the click, so wait for the state itself
const resumed = (p, what) => p.waitForFunction(() => !__koneru.paused, null, { timeout: 2000 }).catch(() => ok(false, what));
const step = (p, s) => p.evaluate(s => __koneru.step(s), s);
const st = p => p.evaluate(() => { const k = __koneru, s = k.story.S; return { step: s.step, board: s.board, choke: s.choke, brushed: s.brushed, boat: s.boat && s.boat.mode, seen: s.boat && s.boat.seen, x: k.player.x, y: k.player.y, near: k.near, talking: k.talking(), control: k.control, paused: k.paused }; });
const talk = async p => { for (let n = 0; n < 90 && (await st(p)).talking; n++) { await p.waitForTimeout(110); await p.keyboard.press('e'); } };
// the reunion comes before the puzzle, whatever the player goes to first
const meet = async p => { await p.evaluate(() => __koneru.use('kavya')); await talk(p); await step(p, .2); };
const place = (p, x, y) => p.evaluate(([x, y]) => { const k = __koneru; k.player.x = x; k.player.y = y; k.step(.05); }, [x, y]);
// a real mouse or touch event on an interactive object
// if it is outside the camera's view, tap towards it first, as a player would
async function tapThing(p, id, secs = 7, touch = false) {
  const size = p.viewportSize(), tap = (x, y) => touch ? p.touchscreen.tap(x, y) : p.mouse.click(x, y);
  for (let n = 0; n < 6; n++) {
    const [x, y] = await spot(p, id), m = 70, cx = Math.max(m, Math.min(size.width - m, x)), cy = Math.max(90, Math.min(size.height - m, y));
    if (Math.abs(cx - x) < 40 && Math.abs(cy - y) < 40) break;
    await tap(cx, cy); await step(p, 4);
  }
  await tap(...await spot(p, id));
  await step(p, secs);
}
const spot = (p, id) => p.evaluate(id => {
    const k = __koneru, t = k.story.things.find(q => q.id === id), a = t.at(); return k.toPage(a[0], a[1], a[2] * .45);
}, id);
const ok = (v, why) => { if (!v) throw new Error(why); };
const test = (name, fn) => ({ name, fn });

const SHAPES = [[1920, 1080], [1440, 900], [1280, 720], [1366, 768], [1024, 768], [820, 1180], [390, 844], [844, 390], [360, 640], [3440, 1440], [2560, 1440]];
const tests = [
  test('arrival: bus stops, Vinay steps out of the door, control within 9 s', async () => {
    const p = await open({}, { arrive: false });
    await step(p, 2.5); let s = await p.evaluate(() => ({ bus: __koneru.bus.x, c: __koneru.control, y: __koneru.player.y }));
    ok(!s.c && s.y < 3.1, 'Vinay should still be inside the stopped bus');
    let t = 2.5; while (!(await st(p)).control && t < 11) { await step(p, .25); t += .25; }
    s = await st(p); ok(t < 9, `control after ${t}s`); ok(s.y > 3.5, 'he should be clear of the door');
    await step(p, 9); ok(await p.evaluate(() => __koneru.bus === null), 'bus should leave'); return p;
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
  test('cannot leave the walkable village', async () => {
    const p = await open();
    const bad = await p.evaluate(() => { const k = __koneru; let n = 0; for (let a = 0; a < 6.28; a += .1) { const q = { x: 0, y: 2.2 }; for (let t = 0; t < 400; t++) k.world.move(q, Math.cos(a) * .1, Math.sin(a) * .1); if (!k.scene.inBounds(q.x, q.y)) n++; } return n; });
    ok(!bad, `${bad} escapes`); return p;
  }),
  test('every interactive spot can be reached on foot from the bus stop', async () => {
    const p = await open();
    const bad = await p.evaluate(() => { const k = __koneru, out = []; for (const t of k.story.things) { if (t.person && k.people[t.person].away) continue;  const [x, y] = t.stand || t.at(), r = k.world.route(4.35, 3.95, x, y), e = r && r[r.length - 1], at = t.at(); if (!e || Math.hypot(e[0] - at[0], e[1] - at[1]) > t.r) out.push(t.id); } return out; });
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
  test('puzzle: wrong turns recover, then solves; Dev calls and Amma asks him in', async () => {
    const p = await open(); await meet(p);
    await tapThing(p, 'board', 9); let s = await st(p); ok(s.board === 'culvert' && s.boat === 'choke', `choked: ${JSON.stringify(s)}`);
    await tapThing(p, 'board', 8); s = await st(p); ok(s.board === 'basin' && s.boat === 'reed' && s.step === 'boat', 'boat should come home to the reed');
    await tapThing(p, 'choke', 6); s = await st(p); ok(!s.choke && s.step === 'boat', 'clearing alone should not solve it');
    await tapThing(p, 'board', 34); s = await st(p); ok(s.step === 'slab' && !s.seen, `reversal: ${JSON.stringify(s)}`);
    await tapThing(p, 'slab', 9); await talk(p); s = await st(p); ok(s.brushed && s.step === 'amma', 'cuts');
    await step(p, 9); await tapThing(p, 'dev', 8); await talk(p); await step(p, 6); ok((await st(p)).step === 'house', 'Amma should ask him in'); return p;
  }),
  test('puzzle: the other order, and frantic board turning', async () => {
    const p = await open(); await meet(p);
    await tapThing(p, 'board', 5);
    for (let k = 0; k < 9; k++) { await p.keyboard.press('e'); await step(p, .3 + k * .13); }
    await step(p, 8); let s = await st(p); ok(s.step === 'boat' && (s.boat === (s.board === 'basin' ? 'reed' : 'choke')), JSON.stringify(s));
    if (s.board === 'basin') await tapThing(p, 'board', 6);
    for (let k = 0; k < 8; k++) { k ? await step(p, 5) : await tapThing(p, 'choke', 5); } s = await st(p); ok(s.step === 'slab', JSON.stringify(s)); return p;
  }),
  test('progress survives a reload, including mid-reversal', async () => {
    const p = await open(); await meet(p); await tapThing(p, 'choke', 7); await tapThing(p, 'board', 5); ok((await st(p)).step === 'under', 'under');
    await p.reload(); await p.waitForSelector('[data-ready]'); await p.evaluate(() => __koneru.freeze()); await step(p, .5);
    const s = await st(p); ok(s.step === 'slab' && s.control && !s.seen, JSON.stringify(s)); return p;
  }),
  test('a damaged save is ignored', async () => {
    const p = await open({}, { save: { step: 'nonsense', x: 'a', y: null } }); await step(p, 1); const s = await st(p); ok(s.control && s.step === 'boat' && Number.isFinite(s.x), JSON.stringify(s)); return p;
  }),
  test('pause freezes play; restart returns to the bus', async () => {
    const p = await open(); await p.keyboard.press('Escape'); ok(await p.locator('#pause-menu').isVisible(), 'menu'); ok((await st(p)).paused, 'paused');
    await p.keyboard.press('Escape'); await resumed(p, 'resume by Escape');
    await p.click('#pause'); await p.click('#restart'); await p.click('#confirm-yes'); await resumed(p, 'restart should close the menus'); const s = await st(p); ok(!s.control && !s.paused, 'restart'); return p;
  }),
  test('any window: filled to all four corners, whole pixels, square pixels', async () => {
    const p = await open(), seen = [];
    for (const [w, h] of SHAPES) {
      await p.setViewportSize({ width: w, height: h }); await p.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));
      const r = await p.evaluate(() => {
        const c = document.getElementById('game'), r = c.getBoundingClientRect(); __koneru.step(.05);
        const corner = [[0, 0], [innerWidth - 1, 0], [0, innerHeight - 1], [innerWidth - 1, innerHeight - 1]].every(([x, y]) => document.elementsFromPoint(x, y).includes(c)), g = c.getContext('2d');
        const solid = [[0, 0], [c.width - 1, 0], [0, c.height - 1], [c.width - 1, c.height - 1]].every(([x, y]) => g.getImageData(x, y, 1, 1).data[3] === 255);
        return { k: r.width / c.width * devicePixelRatio, square: Math.abs(r.width / c.width - r.height / c.height), corner, solid, blanks: __koneru.R.blanks(), sw: document.documentElement.scrollWidth, tall: 27 * r.width / c.width };
      });
      ok(Math.abs(r.k - Math.round(r.k)) < .01 && r.square < .001, `${w}x${h}: uneven pixels ${JSON.stringify(r)}`);
      ok(r.corner && r.solid && !r.blanks && r.sw <= w, `${w}x${h}: ${JSON.stringify(r)}`);
      seen.push(`${w}x${h} at ${Math.round(r.k)}x`);
    } p.note = seen.join(', '); return p;
  }),
  ...[[1440, 900], [390, 844], [844, 390], [3440, 1440], [820, 1180]].map(([w, h]) => test(`camera ${w}x${h}: no blank pixel from anywhere he can stand, and he is always in the picture`, async () => {
    const p = await open({ viewport: { width: w, height: h } });
    const r = await p.evaluate(() => {
      const k = __koneru, v = k.R.view, bad = []; let n = 0, edges = [1e9, 1e9, -1e9, -1e9];
      for (let x = -24; x <= 22; x += 1.5) for (let y = -10; y <= 10; y += 1.5) {
        if (!k.world.free(x, y)) continue;
        k.player.x = x; k.player.y = y; k.camera.snap(k.player); k.step(.02); n++;
        const q = k.R.project(x, y, 1.3), b = k.R.blanks();
        if (b) bad.push(`${b} blank at ${x},${y}`);
        if (q.sx < v.x + 20 || q.sx > v.x + v.w - 20 || q.sy < v.y + 22 || q.sy > v.y + v.h - 22) bad.push(`off the picture at ${x},${y}`);
        edges = [Math.min(edges[0], v.x), Math.min(edges[1], v.y), Math.max(edges[2], v.x + v.w), Math.max(edges[3], v.y + v.h)];
      }
      return { bad, n, edges };
    });
    ok(!r.bad.length, r.bad.slice(0, 3).join('; ')); ok(r.n > 150, `only ${r.n} places tried`); p.note = `${r.n} places, view reached ${r.edges}`; return p;
  })),
  test('camera: dead zone, smooth follow, no trembling, whole pixels only', async () => {
    const p = await open(); await step(p, 3); // the bus and Kavya's first words are over
    const r = await p.evaluate(() => {
      const k = __koneru, v = k.R.view, out = {}; k.player.x = 0; k.player.y = 2.2; k.step(4);
      const still = [v.x, v.y]; k.player.x += .5; k.step(1); out.zone = v.x === still[0] && v.y === still[1];
      k.player.x -= .5; k.step(1);
      dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyD' })); let px = v.x, back = 0, jump = 0; const rel = new Set();
      for (let n = 0; n < 150; n++) { k.step(.001, 1 / 60); if (v.x < px) back++; jump = Math.max(jump, v.x - px); px = v.x; if (n > 110) rel.add(Math.floor(k.R.project(k.player.x, k.player.y, 1.3).sx) - v.x); }
      dispatchEvent(new KeyboardEvent('keyup', { code: 'KeyD' })); Object.assign(out, { back, jump, wobble: rel.size, whole: Number.isInteger(v.x) && Number.isInteger(v.y), moved: v.x - still[0] });
      return out;
    });
    ok(r.zone && !r.back && r.jump <= 2 && r.wobble <= 2 && r.whole && r.moved > 20, JSON.stringify(r)); return p;
  }),
  test('foreground: leaves part round Vinay, and he can always be found', async () => {
    const p = await open(), r = await p.evaluate(() => { const k = __koneru, out = []; for (const [x, y] of [[-12.6, 9.6], [-6, -8], [-17, 3.4], [21, 3], [-1, -9.8], [-15.4, 4.2]]) { if (!k.world.free(x, y)) { out.push(`${x},${y} not walkable`); continue; } k.player.x = x; k.player.y = y; k.camera.snap(k.player); k.step(.3); const q = k.R.playerPixels(); if (q.seen + q.hidden < 90) out.push(`${x},${y}: ${JSON.stringify(q)}`); } return out; });
    ok(!r.length, r.join('; ')); return p;
  }),
  test('puzzle on every layout: culvert, boat, Kavya, tap and Vinay stay in view and uncovered', async () => {
    const p = await open();
    for (const [w, h] of [[1440, 900], [390, 844], [844, 390], [820, 1180]]) {
      await p.setViewportSize({ width: w, height: h }); await p.evaluate(() => { localStorage.clear(); document.getElementById('restart').click(); document.getElementById('confirm-yes').click(); }); await resumed(p, 'restart'); await step(p, 11); await meet(p); await p.evaluate(() => { __koneru.player.x = 1.3; __koneru.player.y = 5; __koneru.step(.5); __koneru.use('choke'); __koneru.step(2); __koneru.use('board'); });
      for (let t = 0; t < 33; t++) {
        await step(p, 1);
        const bad = await p.evaluate(() => {
          const k = __koneru, S = k.story.S, out = [], hud = ['objective', 'pause', 'dialogue', 'hint'].map(id => document.getElementById(id)).filter(e => !e.hidden).map(e => e.getBoundingClientRect());
          const kav = k.people.kavya, list = { culvert: [2.6, 4.6, .2], tap: [9.2, 5.2, 1], kavya: [kav.x, kav.y, 1.4], vinay: [k.player.x, k.player.y, 1.4] }; if (S.boat.seen) list.boat = [S.boat.x, S.boat.y, 0];
          if (S.step !== 'under') return []; for (const [n, q] of Object.entries(list)) { const [x, y] = k.toPage(...q); if (x < 4 || y < 4 || x > innerWidth - 4 || y > innerHeight - 4) out.push(n + ' off screen'); if (hud.some(r => x > r.left && x < r.right && y > r.top && y < r.bottom)) out.push(n + ' under the interface'); }
          return out;
        });
        ok(!bad.length, `${w}x${h} at ${t + 1}s: ${bad.join(', ')}`);
      }
      ok((await st(p)).step === 'slab', `${w}x${h} not solved`);
      const hid = await p.evaluate(() => { const k = __koneru, q = k.people.kavya, keep = { x: q.x, y: q.y }; k.player.x = q.x; k.player.y = q.y; k.player.yaw = q.yaw; q.x = -8; q.y = 0; k.step(.001); const r = k.R.playerPixels(); Object.assign(q, keep); return r; });
      ok(hid.hidden <= hid.seen * .12, `someone standing at the tap is hidden: ${JSON.stringify(hid)}`);
    } return p;
  }),
  test('walking straight into Kavya goes round her, both ways', async () => {
    const p = await open(); await step(p, 5);
    for (const [x, keys, past] of [[4.6, ['d', 's'], x => x > 8], [8.4, ['a', 'w'], x => x < 5]]) {
      await place(p, x, 4.3); await step(p, .3); for (const k of keys) await p.keyboard.down(k); await step(p, 3); for (const k of keys) await p.keyboard.up(k);
      const s = await st(p); ok(past(s.x), `stopped at ${s.x},${s.y}`);
    } return p;
  }),
  test('the ends of the road and the hill lane turn him back in words', async () => {
    const p = await open(); await step(p, 5);
    for (const [x, y, key, word] of [[-23, 2, 'a', 'town'], [21, 2, 'd', 'next village'], [-1, -9.8, 'w', 'hill']]) {
      await place(p, x, y); await step(p, 10); await p.keyboard.down(key); if (key !== 'w') await p.keyboard.down(key === 'a' ? 'w' : 's'); await step(p, 1.5); await p.keyboard.up('a'); await p.keyboard.up('d'); await p.keyboard.up('w'); await p.keyboard.up('s');
      const t = await p.locator('#line').textContent(); ok(t.includes(word), `${key}: "${t}"`); await step(p, 6);
    } return p;
  }),
  test('interface: panel, prompt, names and pause fit every window and miss his head', async () => {
    const p = await open();
    for (const [w, h] of SHAPES) {
      await p.setViewportSize({ width: w, height: h }); await place(p, 5.4, 4.3); await step(p, 1);
      const r = await p.evaluate(() => { document.getElementById('objective').getAnimations().forEach(a => a.finish()); const b = id => document.getElementById(id).getBoundingClientRect(), k = __koneru, h = k.toPage(k.player.x, k.player.y, 3), q = b('prompt'); return { all: ['objective', 'pause', 'prompt'].every(id => { const r = b(id); return r.left >= 0 && r.top >= 0 && r.right <= innerWidth && r.bottom <= innerHeight; }), head: h[0] > q.left && h[0] < q.right && h[1] > q.top && h[1] < q.bottom + 9, clash: b('objective').right > b('pause').left, label: document.getElementById('pause').getAttribute('aria-label'), font: document.fonts.check('20px "Koneru Pixel"') }; });
      ok(r.all && !r.head && !r.clash && r.label === 'Pause' && r.font, `${w}x${h}: ${JSON.stringify(r)}`);
    } return p;
  }),
  test('a save from the first diorama still loads, step by step', async () => {
    let p; for (const [step_, extra] of [['boat', { board: 'culvert', choke: true }], ['slab', { board: 'culvert', choke: false }], ['amma', { board: 'culvert', choke: false, brushed: true }], ['trail', { board: 'culvert', choke: false, brushed: true }]]) {
      if (p) await p.context().close();
      p = await open({}, { save: { step: step_, brushed: false, met: { kavya: 1 }, x: 9.9, y: 4.6, ...extra } }); await step(p, 1); const s = await st(p); ok(s.step === (step_ === 'trail' ? 'amma' : step_) && s.control && s.board === 'culvert' && Number.isFinite(s.x), JSON.stringify(s));
    } return p;
  }),
  test('phone (emulated): taps walk, talk and solve the puzzle', async () => {
    const p = await open({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, hasTouch: true, isMobile: true });
    await tapThing(p, 'kavya', 6, true); ok((await st(p)).talking, 'talk'); for (let n = 0; n < 16 && (await st(p)).talking; n++) { await p.waitForTimeout(125); await p.locator('#dialogue').tap(); }
    await tapThing(p, 'choke', 8, true); ok(!(await st(p)).choke, 'choke');
    await place(p, 1.4, 5); await step(p, .2); ok(await p.locator('#prompt').isVisible(), 'prompt'); await p.locator('#prompt').tap(); await step(p, 34); ok((await st(p)).step === 'slab', 'solved'); return p;
  }),
  test('reduced motion: ambient life holds still, the game still plays', async () => {
    const p = await open({ reducedMotion: 'reduce' }); await step(p, 2);
    const grab = () => p.evaluate(() => { __koneru.step(.5); const { pix, W } = __koneru.R; let h = 0; for (let i = 0; i < W * 140; i++) h = (h * 31 + pix[i]) | 0; return h; });
    ok(await grab() === await grab(), 'ambient pixels changed'); await meet(p); await tapThing(p, 'choke', 7); ok(!(await st(p)).choke, 'plays'); return p;
  }),

  /* ---------- the opening, Dev, the house and saves ---------- */
  test('title: fills every window, Continue only with a save, keyboard works', async () => {
    const p = await open({}, { title: true });
    for (const [w, h] of SHAPES) {
      await p.setViewportSize({ width: w, height: h }); await step(p, .2);
      const r = await p.evaluate(() => { const b = [...document.querySelectorAll('#title-menu button, #title h1, #telugu')].map(e => e.getBoundingClientRect()); return { blanks: __koneru.R.blanks(), fits: b.every(r => r.left >= 0 && r.top >= 0 && r.right <= innerWidth && r.bottom <= innerHeight), clash: b.some((a, i) => b.some((c, j) => j > i && a.left < c.right && c.left < a.right && a.top < c.bottom - 1 && c.top < a.bottom - 1)), low: document.querySelector('#new').getBoundingClientRect().height }; });
      ok(!r.blanks && r.fits && !r.clash && r.low >= 44, `${w}x${h}: ${JSON.stringify(r)}`);
    }
    ok(await p.locator('#continue').isDisabled(), 'Continue without a save'); ok(await p.evaluate(() => document.activeElement.id) === 'new', 'focus');
    await p.keyboard.press('ArrowDown'); ok(await p.evaluate(() => document.activeElement.id) === 'settings', 'skips Continue'); await p.keyboard.press('Enter'); ok(await p.locator('#settings-view').isVisible(), 'settings');
    await p.locator('#set-large + i').click(); ok(await p.evaluate(() => document.body.classList.contains('large') && JSON.parse(localStorage.getItem('koneru:settings:v1')).large), 'setting kept');
    await p.keyboard.press('Escape'); await p.click('#credits'); ok((await p.locator('#credits-list').textContent()).includes('Amir Mushich'), 'credits'); return p;
  }),
  test('opening: length, every line on time, nothing blank, then straight into the village', async () => {
    const p = await open({}, { title: true }); await p.click('#new'); const cues = await p.evaluate(async () => { const m = await import('/src/data/opening.js'); return { L: m.LENGTH, C: m.CUES.map(c => [c.start, c.end, c.kind, c.text]) }; });
    ok(cues.L >= 110 && cues.L <= 140, `length ${cues.L}`); let last = 0;
    for (const [a, b, kind, text] of cues.C) {
      ok(a >= last && b <= cues.L && b - a >= Math.min(1.4, text.length / 21), `timing of "${text}"`); last = b;
      await p.evaluate(t => { __koneru.film.seek(t); __koneru.step(.1); }, (a + b) / 2);
      const seen = await p.locator(kind === 'message' ? '#letter-text' : '#sub-text').textContent(), blanks = await p.evaluate(() => __koneru.R.blanks()); ok(seen === text && !blanks, `"${seen}" ${blanks} blank`);
    }
    await p.evaluate(L => { __koneru.film.seek(L - .05); __koneru.step(.1); }, cues.L); ok(await p.evaluate(() => __koneru.mode) === 'play', 'play begins'); ok(await p.locator('#chapter-title').textContent() === 'Homecoming' && await p.locator('#chapter').isVisible(), 'chapter card');
    ok(await p.evaluate(() => { const v = __koneru.R.view; return !!__koneru.bus && __koneru.scene.covers(v.x, v.y, v.x + v.w, v.y + v.h); }), 'the village must already be built'); await step(p, 10); ok((await st(p)).control && !await p.locator('#chapter').isVisible(), 'control'); return p;
  }),
  test('opening: pause, resume, skip, and no replay for a saved journey', async () => {
    const p = await open({}, { title: true }); await p.click('#new'); await step(p, 3); await p.keyboard.press('Escape'); ok(await p.locator('#pause-menu').isVisible(), 'pause menu');
    const now = await p.evaluate(() => __koneru.film.now); await step(p, 2); ok(await p.evaluate(() => __koneru.film.now) === now, 'clock ran on while paused');
    await p.click('#resume'); await resumed(p, 'resume'); await step(p, 1); ok(await p.evaluate(() => __koneru.film.now) > now + .9, 'clock should run again');
    await p.click('#skip'); await step(p, 10); ok((await st(p)).control, 'skip leads to play'); await place(p, 0, 2.2);
    await p.keyboard.press('Escape'); await p.click('#to-title'); ok(await p.locator('#continue').isEnabled(), 'Continue'); await p.click('#continue'); await step(p, .5);
    const s = await st(p); ok(s.control && Math.abs(s.x) < .1 && await p.evaluate(() => __koneru.mode === 'play' && !__koneru.film), 'continue goes to where he stood');
    await p.keyboard.press('Escape'); await p.click('#to-title'); await p.click('#new'); ok(await p.locator('#confirm').isVisible(), 'a saved journey is not thrown away unasked'); await p.click('#confirm-no'); ok(await p.evaluate(() => __koneru.mode) === 'title' && await p.evaluate(() => !!localStorage.getItem('koneru:save:v2')), 'kept');
    await p.click('#settings'); await p.click('#watch'); ok(await p.evaluate(() => __koneru.mode) === 'film', 'replay'); await p.click('#skip'); ok(await p.evaluate(() => __koneru.mode) === 'title' && await p.evaluate(() => !!localStorage.getItem('koneru:save:v2')), 'replay returns to the menu, save kept'); return p;
  }),
  test('opening with reduced motion: still pictures, same words', async () => {
    const p = await open({ reducedMotion: 'reduce' }, { title: true }); await p.click('#new'); const out = [];
    for (const t of [3, 14, 25, 28, 31, 36, 42, 48, 55, 61, 65, 70, 78, 85, 92, 96, 98, 102, 106, 112, 120, 127]) { const r = await p.evaluate(t => { const k = __koneru, grab = () => { const { pix } = k.R; let h = 0; for (let i = 0; i < pix.length; i += 3) h = h * 31 + pix[i] | 0; return h; }; k.film.seek(t); k.step(.02); const a = grab(); k.step(.5); return [a === grab(), k.film.shot, k.R.blanks()]; }, t); if (!r[0] || r[2]) out.push(`${t}s ${r}`); }
    ok(!out.length, out.join('; ')); return p;
  }),
  test('hints: one at a time, by input, gone once done, off in settings', async () => {
    const p = await open({}, { arrive: false }), hint = () => p.evaluate(() => { const e = document.getElementById('hint'); return e.hidden ? '' : e.textContent; });
    await step(p, 4); ok(!await hint(), 'no hint before he has control'); await step(p, 6); ok((await hint()).includes('W A S D'), 'move: ' + await hint());
    await place(p, 0, 2.2); await p.keyboard.down('d'); await step(p, 1.2); await p.keyboard.up('d'); await step(p, .4); ok(!(await hint()).includes('W A S D'), 'move hint should go');
    const kav = await p.evaluate(() => [__koneru.people.kavya.x, __koneru.people.kavya.y]); await place(p, kav[0] - 1.2, kav[1]); await step(p, .2); ok((await hint()).includes('talk'), 'talk: ' + await hint());
    await p.keyboard.press('e'); await step(p, .1); ok(!await hint(), 'no hint over dialogue'); await talk(p); await step(p, .3); ok(!(await hint()).includes('talk'), 'talk hint should go');
    await p.evaluate(() => { dispatchEvent(new PointerEvent('pointerdown', { pointerType: 'touch' })); }); await place(p, 1.25, 5.1); await step(p, .2); ok((await hint()).startsWith('Tap'), 'touch wording: ' + await hint());
    await p.reload(); await p.waitForSelector('[data-ready]'); await p.evaluate(() => __koneru.freeze()); await step(p, 2); ok(!(await hint()).includes('walk'), 'learned survives a reload');
    await p.keyboard.press('Escape'); await p.click('#pause-settings'); await p.locator('#set-hints + i').click(); await p.keyboard.press('Escape'); await p.keyboard.press('Escape'); await resumed(p, 'closed'); await place(p, 1.25, 5.1); await step(p, .3); ok(!await hint(), 'hints off'); return p;
  }),
  test('Dev: comes after the water, never before; brings the can; leaves', async () => {
    const p = await open(); ok(await p.evaluate(() => __koneru.people.dev.away), 'too early'); await meet(p); ok(await p.evaluate(() => __koneru.people.dev.away), 'too early');
    const q = await open({}, { save2: { scenes: { velaneri: { step: 'slab', board: 'culvert', choke: false, brushed: false, met: { kavya: 1 } } }, x: 3, y: 1 } }); await p.context().close();
    await place(q, 2.6, .9); await tapThing(q, 'slab', 4); await talk(q); await step(q, 1); let d = await q.evaluate(() => { const d = __koneru.people.dev; return [d.away, d.x]; }); ok(!d[0], 'he should be on his way'); await step(q, 9);
    d = await q.evaluate(() => [__koneru.people.dev.x, __koneru.people.dev.y]); ok(Math.hypot(d[0] - 8.5, d[1] + 1.75) < .3, 'at the verandah: ' + d); await q.evaluate(() => __koneru.use('dev')); const first = await q.locator('#line').textContent(); ok(first.startsWith('Look who’s back'), first); await talk(q); ok(await q.evaluate(() => !!__koneru.story.S.can), 'the can'); await step(q, 14);
    const e = await q.evaluate(() => ({ dev: __koneru.people.dev.away, amma: __koneru.people.amma.away, clues: __koneru.journey.clues })); ok(e.dev && e.amma && e.clues.includes('pipe') && e.clues.includes('cuts'), JSON.stringify(e)); return q;
  }),
  test('house: every solid blocks, every spot can be reached, no way out but the door', async () => {
    const p = await open({}, { save2: { scene: 'house', scenes: { house: { step: 'box' } } } });
    const r = await p.evaluate(() => {
      const k = __koneru, bad = []; let n = 0;
      for (const c of k.scene.colliders) { const cx = c.r != null ? c.x : (c.x0 + c.x1) / 2, cy = c.r != null ? c.y : (c.y0 + c.y1) / 2; for (let a = 0; a < 6.28; a += .39) for (let d = .3; d < 9; d += .2) { const q = { x: cx + Math.cos(a) * d, y: cy + Math.sin(a) * d }; if (!k.world.free(q.x, q.y)) continue; for (let t = 0; t < 90; t++) k.world.move(q, -Math.cos(a) * .09, -Math.sin(a) * .09); if (!k.world.free(q.x, q.y)) bad.push(c.id); n++; break; } }
      for (let a = 0; a < 6.28; a += .1) { const q = { x: 4.7, y: 6.4 }; for (let t = 0; t < 300; t++) k.world.move(q, Math.cos(a) * .1, Math.sin(a) * .1); if (!k.scene.inBounds(q.x, q.y)) bad.push('escaped'); }
      for (const t of k.story.things) { const [x, y] = t.stand || t.at(), r = k.world.route(4.7, 7.2, x, y), e = r && r[r.length - 1], at = t.at(); if (!e || Math.hypot(e[0] - at[0], e[1] - at[1]) > t.r) bad.push('cannot reach ' + t.id); }
      return { bad, n };
    }); ok(!r.bad.length, r.bad.join()); p.note = `${r.n} approaches`; return p;
  }),
  ...[[1440, 900], [390, 844], [844, 390], [3440, 1440], [820, 1180]].map(([w, h]) => test(`house ${w}x${h}: no blank pixel, always in the picture`, async () => {
    const p = await open({ viewport: { width: w, height: h } }, { save2: { scene: 'house' } });
    const r = await p.evaluate(() => { const k = __koneru, v = k.R.view, bad = []; let n = 0; for (let x = .5; x < 14; x += 1.1) for (let y = .5; y < 8; y += 1.1) { if (!k.world.free(x, y)) continue; k.player.x = x; k.player.y = y; k.camera.snap(k.player); k.step(.02); n++; const q = k.R.project(x, y, 1.3), b = k.R.blanks(), s = k.R.playerPixels(); if (b) bad.push(`${b} blank at ${x},${y}`); if (q.sx < v.x + 20 || q.sx > v.x + v.w - 20 || q.sy < v.y + 22 || q.sy > v.y + v.h - 22) bad.push(`off the picture at ${x},${y}`); if (s.seen < 60) bad.push(`hidden at ${x.toFixed(1)},${y.toFixed(1)}`); } return { bad, n }; });
    ok(!r.bad.length, r.bad.slice(0, 3).join('; ')); ok(r.n > 35, `only ${r.n}`); return p;
  })),
  test('house: Amma, the diary, the journal, the box with wrong tries, the well', async () => {
    const p = await open({}, { save2: { scenes: { velaneri: { step: 'house', board: 'culvert', choke: false, brushed: true, met: { kavya: 1, dev: 1 }, can: true } }, clues: ['boat', 'cuts', 'pipe'], x: 6, y: -2.6 } });
    ok(!await p.locator('#journal').isVisible(), 'no journal before the diary'); await p.keyboard.press('j'); ok(!await p.locator('#journal-view').isVisible(), 'J before the diary');
    await tapThing(p, 'door', 4); ok(await p.evaluate(() => __koneru.at) === 'house', 'through the door'); ok((await st(p)).talking, 'Amma speaks first'); await talk(p); ok((await st(p)).step === 'diary', 'diary'); await step(p, .3); ok(!(await st(p)).near, 'the door he came in by must not cover the desk with its prompt');
    await tapThing(p, 'desk', 6); await talk(p); ok((await st(p)).step === 'box', 'box'); ok(await p.locator('#journal').isVisible(), 'journal'); await p.click('#journal'); ok(await p.locator('#journal-list li').count() === 5, 'five entries'); await p.keyboard.press('Escape'); await resumed(p, 'journal closed');
    await tapThing(p, 'box', 6); await talk(p); await p.waitForSelector('#box-view[open]');
    const lid = async () => { await p.click('#box-lid'); return p.locator('#box-note').textContent(); }, turn = async (k, n) => { for (let i = 0; i < n; i++) await p.click('#disc-' + k); };
    ok((await lid()).startsWith('The lid won'), 'no pegs'); await p.click('#box-knock'); ok((await p.locator('#box-note').textContent()).startsWith('A dull'), 'dull'); await turn(0, 2); ok((await lid()).startsWith('One'), 'one peg'); await lid();
    await p.click('#box-leave'); await resumed(p, 'left'); await step(p, .3); ok((await st(p)).talking, 'a thought after three tries'); await talk(p);
    await p.reload(); await p.waitForSelector('[data-ready]'); await p.evaluate(() => __koneru.freeze()); await step(p, .5); ok(await p.evaluate(() => __koneru.story.S.discs[0]) === 2, 'discs kept over a reload');
    await tapThing(p, 'box', 6); await p.waitForSelector('#box-view[open]'); await turn(1, 2); ok((await lid()).startsWith('Two'), 'two'); await turn(2, 3); ok((await lid()).startsWith('All'), 'three'); for (let k = 0; k < 3; k++) await p.click('#box-knock');
    await p.waitForSelector('#box-view:not([open])', { state: 'attached' }); await step(p, .2); await talk(p); ok((await st(p)).step === 'well', 'solved'); const c = await p.evaluate(() => __koneru.journey.clues); ok(c.includes('map') && c.includes('well') && !c.includes('compass'), c.join());
    ok((await p.locator('#goal-text').textContent()) === 'Go to the old well', 'objective'); await tapThing(p, 'door', 5); ok(await p.evaluate(() => __koneru.at) === 'velaneri' && (await st(p)).step === 'well', 'outside'); await tapThing(p, 'door', 9); ok(await p.evaluate(() => __koneru.at) === 'house' && !(await st(p)).talking, 'return visit is quiet'); return p;
  }),
  ...[['field', 9.4, 5.9, 'hill'], ['fork', .2, 11.6, 'listen'], ['valley', 0, 9.3, 'seen']].map(([scene, x0, y0, step_]) => test(`${scene}: every solid blocks, every spot can be reached, he cannot leave`, async () => {
    const p = await open({}, { save2: { scene, x: x0, y: y0, scenes: { [scene]: { step: step_, met: { came: 1 } } } } });
    const r = await p.evaluate(([x0, y0]) => {
      const k = __koneru, bad = []; let n = 0;
      for (const c of k.scene.colliders) { const cx = c.r != null ? c.x : (c.x0 + c.x1) / 2, cy = c.r != null ? c.y : (c.y0 + c.y1) / 2; for (let a = 0; a < 6.28; a += .39) for (let d = .3; d < 9; d += .2) { const q = { x: cx + Math.cos(a) * d, y: cy + Math.sin(a) * d }; if (!k.world.free(q.x, q.y)) continue; for (let t = 0; t < 90; t++) k.world.move(q, -Math.cos(a) * .09, -Math.sin(a) * .09); if (!k.world.free(q.x, q.y)) bad.push(c.id); n++; break; } }
      for (let a = 0; a < 6.28; a += .1) { const q = { x: x0, y: y0 }; for (let t = 0; t < 400; t++) k.world.move(q, Math.cos(a) * .1, Math.sin(a) * .1); if (!k.scene.inBounds(q.x, q.y)) bad.push('escaped'); }
      for (const t of k.story.things) { const at = t.at(), a = Math.atan2(y0 - at[1], x0 - at[0]), [x, y] = t.stand || [at[0] + Math.cos(a) * 1.15, at[1] + Math.sin(a) * 1.15], r = k.world.route(x0, y0, x, y), e = r && r[r.length - 1]; if (!e || Math.hypot(e[0] - at[0], e[1] - at[1]) > t.r) bad.push('cannot reach ' + t.id); }
      return { bad, n };
    }, [x0, y0]); ok(!r.bad.length, r.bad.join()); p.note = `${r.n} approaches`; return p;
  })),
  ...[['field', 'hill'], ['fork', 'listen'], ['valley', 'seen']].flatMap(([scene, step_]) => [[1440, 900], [390, 844], [844, 390], [3440, 1440], [820, 1180]].map(([w, h]) => test(`${scene} ${w}x${h}: no blank pixel, always in the picture`, async () => {
    const p = await open({ viewport: { width: w, height: h } }, { save2: { scene, scenes: { [scene]: { step: step_, met: { came: 1 } } } } });
    const r = await p.evaluate(() => { const k = __koneru, v = k.R.view, g = k.scene.GRID, bad = []; let n = 0; for (let x = g.x; x < g.x + g.nx / 4; x += 2.3) for (let y = g.y; y < g.y + g.ny / 4; y += 2.3) { if (!k.world.free(x, y)) continue; k.player.x = x; k.player.y = y; k.camera.snap(k.player); k.step(.02); if (k.at !== k.journey.scene && k.journey.scene) return { bad: ['left the scene'], n }; n++; const q = k.R.project(x, y, 1.3), b = k.R.blanks(), s = k.R.playerPixels(); if (b) bad.push(`${b} blank at ${x},${y}`); if (q.sx < v.x + 20 || q.sx > v.x + v.w - 20 || q.sy < v.y + 22 || q.sy > v.y + v.h - 22) bad.push(`off the picture at ${x},${y}`); if (s.seen < 40) bad.push(`hidden at ${x.toFixed(1)},${y.toFixed(1)}: ${s.seen}`); } return { bad, n }; });
    ok(!r.bad.length, r.bad.slice(0, 4).join('; ')); ok(r.n > 15, `only ${r.n}`); p.note = `${r.n} places`; return p;
  }))),
  ...[false, true].map(touch => test(`the evening, ${touch ? 'phone (emulated)' : 'mouse'}: well, lamp, story, boars, fork, knocks, river`, async () => {
    const p = await open(touch ? { viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, hasTouch: true, isMobile: true } : {}, { save2: { journal: true, scene: 'velaneri', x: -2, y: 0, scenes: { velaneri: { step: 'well', board: 'culvert', choke: false, brushed: true, met: { kavya: 1, dev: 1 }, can: true }, house: { step: 'well', met: { ammaBox: 1 } } } } });
    const at = () => p.evaluate(() => __koneru.at), tap = (id, secs) => tapThing(p, id, secs, touch), blank = async w => ok(!await p.evaluate(() => __koneru.R.blanks()), 'blank ' + w);
    await tap('well', 9); await talk(p); ok((await st(p)).step === 'done' && !await p.locator('#end-card').isVisible(), 'the story goes on after the well'); await step(p, 15); ok(await p.evaluate(() => __koneru.story.S.dusk) === 1, 'evening');
    await tap('door', 9); ok(await at() === 'house', 'home'); await talk(p); ok((await st(p)).step === 'lamp', 'lamp'); await tap('lamp', 5); await talk(p);
    ok(await p.evaluate(() => __koneru.mode) === 'film', 'the story begins'); await step(p, 3); await blank('story'); ok(await p.locator('#skip').isVisible(), 'skip'); await p.click('#skip'); await step(p, .4); await talk(p); ok((await st(p)).step === 'plate' && (await st(p)).control, 'plate');
    await tap('door', 6); ok(await at() === 'field', 'field'); ok(await p.locator('#chapter').isVisible(), 'chapter card'); await step(p, 5); await tap('suri', 9); await talk(p); let s = await st(p); ok(s.step === 'boars', 'boars ' + JSON.stringify(s));
    // walk round behind each boar and then towards the gap, as a player would
    for (let n = 0; n < 60 && (await st(p)).step === 'boars'; n++) { await p.evaluate(() => { const k = __koneru, b = k.story.S.boars.find(q => !q.out), a = Math.atan2(b.y + 7.9, b.x + 3.1), tx = b.x + Math.cos(a) * 1.4, ty = b.y + Math.sin(a) * 1.4, r = k.world.route(k.player.x, k.player.y, tx, ty); if (r) for (let t = 0; t < 40; t++) { const q = r[0]; if (!q) break; const d = Math.hypot(q[0] - k.player.x, q[1] - k.player.y); if (d < .15) { r.shift(); continue; } k.world.move(k.player, (q[0] - k.player.x) / d * .06, (q[1] - k.player.y) / d * .06); k.step(.018); } k.step(.05); }); }
    ok((await st(p)).step === 'tracks', 'the boars are out'); await step(p, 3); await tap('tracks', 9); await talk(p); ok((await st(p)).step === 'hill', 'hill'); await tap('hill', 7); ok(await at() === 'fork', 'fork');
    await place(p, .6, 1.2); await step(p, 8); ok((await st(p)).step === 'leaf', 'leaf'); await tap('leaf', 6); await talk(p); ok((await st(p)).step === 'listen', 'listen'); await blank('fork');
    await tap('crack0', 6); await talk(p); ok((await st(p)).step === 'listen', 'not there'); await tap('crack2', 6); await talk(p); ok((await st(p)).step === 'listen', 'nor there'); await tap('crack1', 6); await talk(p); ok((await st(p)).step === 'tap', 'found');
    await tap('crack1', 6); await talk(p); ok((await st(p)).step === 'roots', 'three back'); await tap('roots', 6); await talk(p); for (let k = 0; k < 12 && await at() !== 'valley'; k++) await step(p, 1); ok(await at() === 'valley', 'valley'); await step(p, 6); await blank('valley');
    const go = await p.evaluate(() => __koneru.toPage(0, 1.2)); if (touch) await p.touchscreen.tap(...go); else await p.mouse.click(...go); await step(p, 5); for (let n = 0; n < 3 && (await st(p)).step === 'bridge'; n++) { const g = await p.evaluate(() => __koneru.toPage(0, -.4)); if (touch) await p.touchscreen.tap(...g); else await p.mouse.click(...g); await step(p, 4); }
    ok((await st(p)).step === 'seen', 'on the bridge'); await talk(p); ok(await p.locator('#end-card').isVisible(), 'end card'); await p.click('#stay'); await resumed(p, 'stay');
    const c = await p.evaluate(() => __koneru.journey.clues); ok(['listen', 'story', 'tracks', 'knock', 'river'].every(q => c.includes(q)) && !c.includes('compass'), c.join());
    await p.keyboard.press('j'); await step(p, .1); ok(await p.locator('#journal-view').isVisible(), 'journal'); return p;
  })),
  test('boars: never through the fence, never past the lantern into a corner, and they leave by themselves in the end', async () => {
    const p = await open({}, { save2: { scene: 'field', x: 2, y: 5.4, scenes: { field: { step: 'boars', met: { came: 1 } } } } });
    const r = await p.evaluate(() => { const k = __koneru, bad = []; let t = 0; for (; t < 200 && k.story.S.step === 'boars'; t++) { k.step(1, 1 / 30); for (const b of k.story.S.boars) if (!b.out && (b.x < -9.95 || b.x > 4.95 || b.y > 3.95 || b.y < -7.6)) bad.push([b.x, b.y]); if (t < 60) { k.player.x = [-8, 3, -8, 3][t >> 2 & 3]; k.player.y = [-5, 2.5, 2.5, -5][t >> 2 & 3]; } else { k.player.x = 2; k.player.y = 5.4; } } return { bad, t, step: k.story.S.step }; });
    ok(!r.bad.length && r.step === 'tracks', JSON.stringify(r)); p.note = `${r.t} s with no help`; return p;
  }),
  test('story: length, every line on time, nothing blank, pause, then back in the same chair', async () => {
    const p = await open({}, { save2: { scene: 'house', x: 5, y: 2.6, scenes: { house: { step: 'lamp', lamp: true, met: { home: 1 } } } } }); await p.evaluate(() => __koneru.use('amma')); await talk(p);
    const r = await p.evaluate(async () => { const k = __koneru, { CUES, LENGTH } = await import('/src/data/story.js'), bad = [], line = () => document.getElementById('subtitle').hidden ? '' : document.getElementById('subtitle').textContent; for (const c of CUES) { if (c.end > LENGTH || c.end <= c.start) bad.push(c.id + ' time'); k.film.seek((c.start + c.end) / 2); k.step(.05, .05); if (!line().includes(c.text)) bad.push(c.id + ' text'); if (k.R.blanks()) bad.push(c.id + ' blank'); } k.film.seek(LENGTH - .2); k.step(.5, .1); return { bad, mode: k.mode, x: k.player.x, y: k.player.y, LENGTH }; });
    ok(!r.bad.length && r.mode === 'play' && r.x === 5 && r.y === 2.6 && r.LENGTH >= 60 && r.LENGTH <= 90, JSON.stringify(r)); await talk(p); ok((await st(p)).step === 'plate', 'plate'); return p;
  }),
  test('story with reduced motion, and the evening scenes hold still', async () => {
    const p = await open({ reducedMotion: 'reduce' }, { save2: { scene: 'house', x: 5, y: 2.6, scenes: { house: { step: 'lamp', lamp: true, met: { home: 1 } } } } }); await p.evaluate(() => __koneru.use('amma')); await talk(p);
    const same = await p.evaluate(() => { const k = __koneru, sum = () => { const c = document.getElementById('game'), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let h = 0; for (let i = 0; i < d.length; i += 4) h = (h * 31 + d[i] * 7 + d[i + 1] * 3 + d[i + 2]) | 0; return h; }; k.film.seek(19); k.step(.05); const a = sum(); k.step(3); return a === sum(); }); ok(same, 'a still picture for the whole shot'); return p;
  }),
  test('saves: every step of every scene survives closing the browser', async () => {
    let p; for (const [scene, step_] of [['velaneri', 'boat'], ['velaneri', 'slab'], ['velaneri', 'amma'], ['velaneri', 'house'], ['velaneri', 'well'], ['velaneri', 'done'], ['house', 'enter'], ['house', 'diary'], ['house', 'box'], ['house', 'well'], ['house', 'lamp'], ['house', 'plate'], ...['suri', 'boars', 'tracks', 'hill'].map(s => ['field', s]), ...['up', 'leaf', 'listen', 'roots'].map(s => ['fork', s]), ['valley', 'bridge'], ['valley', 'seen']]) {
      if (p) await p.context().close(); p = await open({}, { save2: { scene, journal: step_ === 'box', scenes: { [scene]: { step: step_, board: 'culvert', choke: false, brushed: step_ !== 'slab' } }, ...{ house: { x: 5, y: 6 }, field: { x: 7, y: 5.6 }, fork: { x: .2, y: step_ === 'up' ? 9 : 1 }, valley: { x: 0, y: 6.6 }, velaneri: { x: 0, y: 2.2 } }[scene] } });
      await step(p, .5); await p.evaluate(() => dispatchEvent(new Event('pagehide'))); const s = await st(p), kept = await p.evaluate(() => JSON.parse(localStorage.getItem('koneru:save:v2'))); ok(await p.evaluate(() => __koneru.at) === scene && s.step === step_ && s.control && kept.scenes[scene].step === step_ && !await p.evaluate(() => __koneru.R.blanks()), `${scene} ${step_}: ${JSON.stringify(s)}`);
    } return p;
  }),
  test('saves: a journey that stopped at the well carries on into the evening', async () => {
    const p = await open({}, { save2: { scene: 'velaneri', x: 6, y: -2.6, journal: true, scenes: { velaneri: { step: 'done', board: 'culvert', choke: false, brushed: true, met: { kavya: 1, dev: 1 }, can: true }, house: { step: 'well', met: { ammaBox: 2 }, discs: [2, 4, 0], tries: 3 } } } });
    await step(p, .5); ok(await p.evaluate(() => __koneru.story.S.dusk) === 1, 'evening'); await tapThing(p, 'door', 5); ok((await st(p)).talking, 'Amma speaks'); await talk(p); ok((await st(p)).step === 'lamp', 'lamp'); ok(await p.evaluate(() => __koneru.story.S.met.ammaBox) === 2, 'the rest of the save is kept'); return p;
  }),
  test('saves: nonsense is survived', async () => {
    for (const bad of ['{', '[]', '{"v":2}', '{"v":2,"scene":"moon","scenes":{"velaneri":{"step":5}},"clues":7,"x":"a"}', '{"v":2,"scene":"house","scenes":{"house":{"step":"?","discs":[9,-1]}},"x":99,"y":99}']) { const p = await open({}, { arrive: false }); await p.evaluate(b => localStorage.setItem('koneru:save:v2', b), bad); await p.evaluate(() => { window.__koneru.freeze(); }); const raw = await p.context().newPage(); raw.errors = []; raw.on('pageerror', e => raw.errors.push(e.message)); await raw.goto(URL_); await raw.waitForSelector('[data-ready]'); await raw.evaluate(() => __koneru.freeze()); await step(raw, 10); const s = await st(raw); ok(s.control && Number.isFinite(s.x) && !raw.errors.length, bad + ' ' + raw.errors); await p.context().close(); } return open({}, { arrive: false });
  }),
  test('new interface fits: letter, subtitles, journal, box and menus in every window', async () => {
    const p = await open({}, { save2: { scene: 'house', journal: true, clues: ['boat', 'cuts', 'pipe', 'hose', 'diary', 'page', 'map', 'well'], scenes: { house: { step: 'box', met: { box: 1 } } }, x: 5.1, y: 5 } }), out = [];
    for (const [w, h] of SHAPES) {
      await p.setViewportSize({ width: w, height: h }); await step(p, .3);
      for (const [id, openIt] of [['journal-view', () => document.getElementById('journal').click()], ['box-view', () => __koneru.use('box')], ['pause-menu', () => document.getElementById('pause').click()], ['settings-view', () => document.getElementById('pause-settings').click()]]) {
        const r = await p.evaluate(([id, fn]) => { (0, eval)(`(${fn})()`); const d = document.getElementById(id), b = d.getBoundingClientRect(), small = [...d.querySelectorAll('button')].filter(e => e.getBoundingClientRect().height < 40).length, wide = d.scrollWidth > d.clientWidth + 1; const r = { open: d.open, fits: b.left >= 0 && b.top >= 0 && b.right <= innerWidth + .5 && b.bottom <= innerHeight + .5, small, wide, scrolls: d.scrollHeight > d.clientHeight + 1 }; for (const e of document.querySelectorAll('dialog[open]')) e.close(); return r; }, [id, openIt.toString()]);
        if (!r.open || !r.fits || r.small || r.wide || r.scrolls && id !== 'journal-view' && h > 500) out.push(`${w}x${h} ${id} ${JSON.stringify(r)}`); await resumed(p, id);
      }
      const c = await p.evaluate(() => { document.getElementById('objective').getAnimations().forEach(a => a.finish()); const a = document.getElementById('objective').getBoundingClientRect(), b = document.getElementById('corner').getBoundingClientRect(); return a.right > b.left && a.bottom > b.top; }); if (c) out.push(`${w}x${h} objective meets the buttons`);
    } ok(!out.length, out.slice(0, 6).join('; ')); return p;
  }),
  test('the single-file build starts, and every scene and film in it runs', async () => {
    const { execFileSync } = require('node:child_process'), { tmpdir } = require('node:os'), file = `${tmpdir()}/koneru-test-${process.pid}.html`, root = new URL('..', import.meta.url).pathname; execFileSync(process.execPath, [root + 'tools/bundle.mjs', file]);
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 } }), p = await ctx.newPage(); p.errors = []; p.on('pageerror', e => p.errors.push(e.message || 'would not start')); p.setDefaultTimeout(8000);
    await p.goto(`file://${file}?test=title`); await p.waitForSelector('[data-ready]'); await p.click('#new'); await p.evaluate(() => { __koneru.freeze(); __koneru.step(1); });
    for (const [scene, step_] of [['house', 'lamp'], ['field', 'boars'], ['fork', 'listen'], ['valley', 'bridge']]) { await p.addInitScript(([scene, step]) => localStorage.setItem('koneru:save:v2', JSON.stringify({ v: 2, scene, scenes: { [scene]: { step, lamp: true, met: { home: 1, came: 1 } } }, clues: [], learned: {} })), [scene, step_]); await p.goto(`file://${file}?test`); await p.waitForSelector('[data-ready]'); await p.evaluate(() => { __koneru.freeze(); __koneru.step(.5); }); ok(await p.evaluate(() => __koneru.at) === scene, scene); }
    const html = require('node:fs').readFileSync(file, 'utf8'); for (const who of ['Amir Mushich', 'Patch', 'Hugo Duprez']) ok(html.includes(`Copyright (c) 2026 ${who}`), `notice for ${who}`); ok((html.match(/THE SOFTWARE IS PROVIDED/g) || []).length === 3 && html.includes('Copyright (c) 2019 Frank Force'), 'all three licences'); require('node:fs').unlinkSync(file); return p;
  }),
  test('words: no em dashes, no hint of what is learned last, everything has a picture', async () => {
    const p = await open({}, { arrive: false }), r = await p.evaluate(async () => { const m = {}; for (const f of ['velaneri-dialogue', 'house-dialogue', 'field-dialogue', 'fork-dialogue', 'valley-dialogue', 'opening', 'story', 'journal', 'interface']) m[f] = JSON.stringify({ ...await import(`/src/data/${f}.js`) }); const all = Object.values(m).join(' '); return { dash: /\u2014|\u2013/.test(all), told: (all.match(/\b(died|dead|death|killed|murder\w*|passed away|late grandfather|Nerali|poison\w*|divert\w*|steal\w*)\b/gi) || []) }; });
    ok(!r.dash && !r.told.length, JSON.stringify(r)); return p;
  }),
  /* ---------- movement without jitter, and the bus ---------- */
  ...[[1440, 900, 1], [1920, 1080, 1], [1512, 982, 2]].map(([w, h, dpr]) => test(`smooth ${w}x${h}@${dpr}: the world and Vinay move evenly, frame after frame`, async () => {
    const p = await open({ viewport: { width: w, height: h }, deviceScaleFactor: dpr }), r = await p.evaluate(() => {
      const K = __koneru, cv = document.getElementById('game'), rds = document.querySelectorAll('.rider'), bad = []; let n = 0;
      const fire = (t, c) => cv.dispatchEvent(new KeyboardEvent(t, { code: c, key: c, shiftKey: c === 'ShiftLeft', bubbles: true }));
      for (const [name, keys] of [['walk', ['KeyD']], ['run', ['KeyD', 'ShiftLeft']], ['diagonal', ['KeyD', 'KeyS']]]) {
        K.player.x = name === 'diagonal' ? -3 : -12; K.player.y = name === 'run' ? 3.4 : 2; K.camera.snap(K.player); keys.forEach(c => fire('keydown', c)); const W = [], V = [];
        for (let i = 0; i < 100; i++) {
          K.step(1 / 60, 1 / 60); if (i < 40) continue; const q = K.toPage(0, 0, 0), all = K.R.lifted(), l = all.pop(), m = rds[all.length].getBoundingClientRect(), on = K.R.snapped(K.player.x, K.player.y, 0), u = m.width / l.w;
          W.push(q); V.push([m.left + (on.sx - l.x + on.ex) * u - q[0], m.top + (on.sy - l.y + on.ey) * u - q[1]]);
        }
        keys.forEach(c => fire('keyup', c)); K.step(.4);
        // more than two screen pixels away from the usual step is a jolt the eye can see
        for (const [who, L] of [['world', W], ['Vinay', V]]) { const d = L.slice(1).map((v, i) => Math.hypot(v[0] - L[i][0], v[1] - L[i][1])), mean = d.reduce((a, b) => a + b) / d.length, off = Math.max(...d.map(v => Math.abs(v - mean))); n++; if (mean < .5 || off > 2) bad.push(`${name} ${who}: ${mean.toFixed(2)} a frame, once ${off.toFixed(2)} off`); }
      } return { bad, n };
    }); ok(!r.bad.length && r.n === 6, r.bad.join('; ')); return p;
  })),
  test('bus: he fits the door, keeps to the steps, never drops, and nothing is drawn wrong', async () => {
    const p = await open({}, { arrive: false }), r = await p.evaluate(async () => {
      const K = __koneru, { BUS } = await import('/src/props.js'), bad = [], hs = [BUS.floor, ...BUS.steps.map(s => s[1]), 0]; let z = K.player.z, held = new Set();
      if (4.1 - BUS.floor < 2.6) bad.push('the doorway is too low'); if (BUS.height < 4.2 || BUS.length < 9) bad.push('the bus is too small for a man');
      for (let i = 0; i < 700 && !K.control; i++) {
        K.step(1 / 60, 1 / 60); const q = K.player, b = K.bus; if (!b) continue; if (K.R.blanks()) bad.push('blank');
        if (q.z > z + 1e-6) bad.push('he went up'); if (z - q.z > .06) bad.push(`dropped ${(z - q.z).toFixed(2)} in a frame`); z = q.z;
        if (b.phase === 'stop' && b.t > 1.1) { for (const h of hs) if (Math.abs(h - q.z) < .001) held.add(h); if (q.z > 0 && Math.abs(q.x - (b.x + BUS.doorX)) > BUS.doorW / 2) bad.push('beside the door'); }
      } return { bad: [...new Set(bad)], held: held.size, z };
    }); ok(!r.bad.length && r.held === 4 && r.z === 0, JSON.stringify(r)); return p;
  }),
  /* ---------- sound ---------- */
  test('sound: every cue in the game has one, and every place and shot has music and air', async () => {
    const fs = require('node:fs'), root = new URL('../src/', import.meta.url).pathname, used = new Set();
    for (const f of fs.readdirSync(root, { recursive: true })) if (f.endsWith('.js')) for (const m of fs.readFileSync(root + f, 'utf8').matchAll(/cue\(([^,)]*)/g)) for (const q of m[1].matchAll(/'([a-z-]+)'/g)) used.add(q[1]);
    const p = await open(), r = await p.evaluate(async used => {
      const { EFFECTS, CUES, PHRASES, SILENT } = await import('/src/sound/effects.js'), { PLACES, SHOTS, FILM_CUES, BEDS } = await import('/src/sound/places.js'), { SONGS } = await import('/src/sound/music.js'), { VOICES } = await import('/src/sound/voices.js'), { SPEAKERS } = await import('/src/data/velaneri-dialogue.js'), O = await import('/src/film/opening.js'), F = await import('/src/film/folklore.js'), bad = [], own = ['subtitle', 'voice-stop', 'line', 'typed'];
      for (const c of used) if (!CUES[c] && !PHRASES[c] && !SILENT.includes(c) && !own.includes(c)) bad.push('silent cue ' + c);
      for (const [k, v] of Object.entries(CUES)) if (typeof v === 'string' && !EFFECTS[v]) bad.push(`${k} asks for ${v}`);
      for (const k in FILM_CUES) for (const [, n] of FILM_CUES[k]) if (!EFFECTS[n]) bad.push(`film asks for ${n}`);
      for (const [k, v] of [...Object.entries(PLACES), ...Object.entries(SHOTS)]) { if (v.song && !SONGS[v.song]) bad.push(`${k}: no song ${v.song}`); for (const b in v.beds || {}) if (!BEDS[b]) bad.push(`${k}: no bed ${b}`); }
      for (const k of ['title', 'velaneri', 'dusk', 'house', 'evening', 'field', 'fork', 'valley']) if (!PLACES[k] || !PLACES[k].song || !Object.keys(PLACES[k].beds).length) bad.push('silent place ' + k);
      for (const reel of [O.OPENING, F.FOLKLORE]) for (const s of reel.shots) if (!SHOTS[s.id]) bad.push('shot without sound ' + s.id);
      for (const n of Object.values(SPEAKERS)) if (!VOICES[n]) bad.push('no voice for ' + n); const kinds = Object.values(VOICES).map(v => `${v.f}/${v.shape}/${v.pace}`); if (new Set(kinds).size !== kinds.length) bad.push('two people sound the same');
      return bad;
    }, [...used]); ok(!r.length && used.size > 25, r.join('; ')); p.note = `${used.size} cues`; return p;
  }),
  test('sound: loops join without a click, nothing clips, nothing is empty', async () => {
    const p = await open(), r = await p.evaluate(async () => {
      const { synth } = await import('/src/sound/synth.js'), { SONGS } = await import('/src/sound/music.js'), { BEDS } = await import('/src/sound/places.js'), { EFFECTS } = await import('/src/sound/effects.js'), Y = synth(), bad = [], run = job => { const g = Y.make(job); let r; do r = g.next(); while (!r.done); return r.value; };
      const see = (id, ch, loop) => { let pk = 0, step = 0, dead = false; for (const c of ch) { for (let i = 0; i < c.length; i++) { if (!isFinite(c[i])) dead = true; pk = Math.max(pk, Math.abs(c[i])); if (i) step = Math.max(step, Math.abs(c[i] - c[i - 1])); } if (loop && Math.abs(c[0] - c[c.length - 1]) > step) bad.push(id + ' clicks where it repeats'); } if (dead || pk > .99 || pk < .05) bad.push(`${id} peak ${pk}`); };
      for (const id in SONGS) see(id, run({ kind: 'song', spec: SONGS[id], layer: 0 }), !SONGS[id].once); for (const id in BEDS) see(id, run({ kind: 'bed', spec: BEDS[id], seed: 5 }), true); for (const id in EFFECTS) see(id, run({ kind: 'sound', spec: EFFECTS[id].parts, seed: 3 }));
      return { bad, n: Object.keys(SONGS).length + Object.keys(BEDS).length + Object.keys(EFFECTS).length };
    }); ok(!r.bad.length, r.bad.join('; ')); p.note = `${r.n} sounds`; return p;
  }),
  test('sound: silent until the first press, music makes room for talk, mute and faders are kept', async () => {
    const p = await open(); ok(await p.evaluate(() => !__koneru.sound.state.ctx), 'opened before anybody touched anything');
    await p.keyboard.press('Shift'); await p.waitForFunction(() => __koneru.sound.state.ctx && __koneru.sound.state.ctx.state === 'running'); await step(p, .3);
    await p.waitForFunction(() => { __koneru.step(.02); __koneru.listen(.02); const s = __koneru.sound.state; return s.song.live && s.buffers.size > 60; }, null, { timeout: 30000 });
    await p.evaluate(() => __koneru.use('kavya')); await step(p, .5); await p.evaluate(() => __koneru.listen(.02)); let s = await p.evaluate(() => { const s = __koneru.sound.state; return { duck: s.duck, blips: s.count.blip || 0, bad: s.failed, song: s.song.id }; }); ok(s.duck < .7 && s.blips > 0 && s.song === 'village' && !s.bad.length, JSON.stringify(s));
    await talk(p); ok(await p.evaluate(() => { __koneru.listen(.02); return __koneru.sound.state.duck; }) === 1, 'music should come back');
    await p.keyboard.press('m'); await p.waitForTimeout(500); ok(await p.evaluate(() => __koneru.sound.state.bus.all.gain.value) < .01, 'M should mute');
    await p.keyboard.press('Escape'); await p.click('#pause-settings'); ok(!await p.locator('#set-sound').isChecked(), 'the switch follows M'); for (const f of ['music', 'effects', 'voices']) { const b = await p.locator('#set-' + f).boundingBox(), seen = await p.locator('#set-' + f).evaluate(e => getComputedStyle(e).opacity); ok(b.width > 100 && seen === '1', f + ' fader cannot be seen'); } await p.locator('#set-music').focus(); await p.keyboard.press('Home'); await p.keyboard.press('ArrowRight'); await p.locator('#set-voices').focus(); await p.keyboard.press('End');
    await p.reload(); await p.waitForSelector('[data-ready]'); const kept = await p.evaluate(() => JSON.parse(localStorage.getItem('koneru:settings:v1'))); ok(kept.sound === false && kept.music === .1 && kept.voices === 1, JSON.stringify(kept)); return p;
  }),
  test('sound: no scene is silent, nothing is missing, every spoken line loads', async () => {
    const p = await open({}, { title: true }); await p.click('#new'); const ids = await p.evaluate(async () => (await import('/src/data/opening.js')).CUES.map(c => c.id).concat((await import('/src/data/story.js')).CUES.map(c => c.id)));
    const v = await p.evaluate(async ids => { const s = __koneru.sound, out = []; for (const id of [...ids, 'me-01', 'me-02']) { const b = await s.loadVoice(id); if (!b || b.duration < .5) out.push(id); } return out.concat(s.state.failed); }, ids); ok(!v.length && ids.length > 25, 'voices: ' + v.join());
    const q = []; for (const [scene, step_] of [['house', 'lamp'], ['field', 'boars'], ['fork', 'listen'], ['valley', 'bridge']]) {
      const g = await p.context().newPage(); await g.addInitScript(([scene, step]) => localStorage.setItem('koneru:save:v2', JSON.stringify({ v: 2, scene, scenes: { [scene]: { step, lamp: true, met: { home: 1, came: 1 } } }, clues: [], learned: {} })), [scene, step_]);
      await g.goto(URL_); await g.waitForSelector('[data-ready]'); await g.evaluate(() => __koneru.freeze()); await g.keyboard.press('Shift');
      const live = await g.waitForFunction(() => { __koneru.step(.05); __koneru.listen(.05); const s = __koneru.sound.state; return s.song.live && Object.values(s.beds).some(b => b.live) && s.song.id; }, null, { timeout: 40000 }).then(h => h.jsonValue(), () => null), f = await g.evaluate(() => __koneru.sound.state.failed); if (!live || f.length) q.push(`${scene}: ${live} ${f}`); await g.close();
    } ok(!q.length, q.join('; ')); return p;
  }),
];
const only = process.argv[2];
const part = (process.env.PART || '1/1').split('/').map(Number); // PART=2/3 runs every third test
const queue = tests.filter((t, k) => (!only || t.name.includes(only)) && k % part[1] === part[0] - 1).map((t, k) => [t, k]);
const one = async ([t, k]) => {
  const t0 = Date.now(); let error = null, p;
  try { p = await t.fn(); if (p.errors.length) error = 'console: ' + p.errors.join('; '); const mute = await p.evaluate(() => window.__koneru ? __koneru.sound.state.failed.join() : ''); if (mute) error = 'no sound for ' + mute; } catch (e) { error = e.message.split('\n')[0]; }
  results[k] = `${error ? 'FAIL' : 'ok  '} ${t.name}${p && p.note ? ` (${p.note})` : ''} [${((Date.now() - t0) / 1000).toFixed(1)}s]${error ? '\n       ' + error : ''}`;
  if (p) await p.context().close();
};
await Promise.all(Array.from({ length: 5 }, async () => { while (queue.length) await one(queue.shift()); })); // more at once only makes them wait for each other
console.log(results.filter(Boolean).join('\n'));
const failed = results.filter(r => r && r.startsWith('FAIL')).length;
console.log(`\n${results.filter(Boolean).length - failed} passed, ${failed} failed`);
await browser.close(); server.kill();
process.exit(failed ? 1 : 0);
