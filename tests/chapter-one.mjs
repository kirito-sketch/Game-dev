// Chapter I as it is now: the film, the landing, four painted places and the evening indoors. The one before it is played by the
// older tests, at /?released&test.
import { makePlayer } from './walk.mjs';
export function chapterOneTests({ test, ok, step, talk, URL_, browser }) {
  const SHELF = 'koneru:save:v2', ALL = { move: 1, talk: 1, look: 1, use: 1, run: 1, ask: 1, put: 1, journal: 1 };
  const at = (scene, s, more = {}) => ({ v: 2, scene, x: null, y: null, journal: false, opening: true, items: [], clues: [], learned: ALL, scenes: { [scene]: s }, ...more });
  const visit = async (save, { size, calm, style = 'illustrated', where = '', miss } = {}) => {
    const c = await browser.newContext({ unchosen: true, viewport: size || { width: 1280, height: 720 }, reducedMotion: calm ? 'reduce' : 'no-preference' }), p = await c.newPage(); p.errors = []; p.on('pageerror', e => p.errors.push(e.message)); if (miss) await p.route(miss, r => r.abort());
    await p.addInitScript(([k, s, style]) => { if (sessionStorage.seeded) return; sessionStorage.seeded = 1; localStorage.setItem('koneru:art-style:v1', style); if (s) localStorage.setItem(k, s); }, [SHELF, save && JSON.stringify(save), style]);
    await p.goto(URL_ + where); await p.waitForSelector('[data-ready]'); await p.evaluate(() => __koneru.freeze()); return p;
  };
  const S = p => p.evaluate(() => ({ at: __koneru.at, ...(({ step, met }) => ({ step, met }))(__koneru.story.S), busy: __koneru.story.busy(), control: __koneru.control, talking: __koneru.talking() }));
  const calm = async p => { for (let n = 0; n < 200; n++) { await talk(p); if (await p.evaluate(() => __koneru.mode === 'play' && __koneru.control && !__koneru.story.busy() && !__koneru.talking() && !__koneru.player.job)) return; await step(p, .4); } ok(false, 'it never came to rest: ' + JSON.stringify(await S(p))); };
  const pixel = (p, x, y) => p.evaluate(([x, y]) => { const k = __koneru, w = k.scene.world.pin(x, y); k.camera.snap(k.player); return k.toPage(...w); }, [x, y]);
  const inPlace = async (p, id) => { for (let n = 0; n < 60; n++) { if (await p.evaluate(id => __koneru.at === id && __koneru.control, id)) return; await step(p, .2); await p.waitForTimeout(40); } ok(false, 'never came to ' + id + ': ' + JSON.stringify(await S(p))); };
  // by mouse: a click on the ground, or on a thing, seen on the page as a player sees it
  const click = async (p, x, y, done) => { for (let n = 0; n < 16; n++) { if (await p.evaluate(done)) return; const [a, b] = await pixel(p, x, y); await p.mouse.click(Math.max(20, Math.min(1260, a)), Math.max(130, Math.min(600, b))); await step(p, 3); await p.waitForTimeout(30); if (await p.evaluate(() => __koneru.talking())) await talk(p); } ok(false, `never got to ${x}, ${y}`); };
  // by keyboard: steered as somebody would, towards a spot in the picture
  const keys = async (p, x, y, near = 10) => { let last = null, stuck = 0; for (let n = 0; n < 260; n++) {
    const [dx, dy, id] = await p.evaluate(([x, y]) => { const k = __koneru, q = k.scene.world && k.scene.spot ? k.scene.spot(k.player.x, k.player.y) : [0, 0]; return [x - q[0], y - q[1], k.at]; }, [x, y]); if (last && last[2] !== id) return true; if (Math.hypot(dx, dy) < near) return true;
    const hold = []; if (Math.abs(dx) > 5) hold.push(dx > 0 ? 'd' : 'a'); if (Math.abs(dy) > 5) hold.push(dy > 0 ? 's' : 'w'); for (const h of hold) await p.keyboard.down(h); await step(p, .12); for (const h of hold) await p.keyboard.up(h); stuck = last && Math.hypot(last[0] - dx, last[1] - dy) < .5 ? stuck + 1 : 0; last = [dx, dy, id]; if (stuck > 25) return false; } return false; };
  const use = async (p, id, by = 'keys') => {
    const spot = await p.evaluate(id => { const k = __koneru, t = k.story.things.find(q => q.id === id); return k.scene.spot(...(t.stand || t.at())); }, id);
    if (by === 'keys') { const route = await p.evaluate(s => { const k = __koneru, w = k.scene.world, r = w.route(k.player.x, k.player.y, ...w.pin(...s)); return (r || []).map(q => k.scene.spot(...q)); }, spot); for (const q of route) await keys(p, ...q); } else await click(p, ...spot, `__koneru.near === ${JSON.stringify(id)}`);
    await step(p, .1); ok(await p.evaluate(() => __koneru.near) === id, `beside ${id} there was ${await p.evaluate(() => __koneru.near)}, at ${await p.evaluate(() => __koneru.scene.spot(__koneru.player.x, __koneru.player.y).map(Math.round))} for ${spot.map(Math.round)} ${JSON.stringify(await S(p))} ${await p.evaluate(() => __koneru.player.face)}`); await p.keyboard.press('e'); await step(p, .3);
  };
  const leave = async (p, to, by = 'keys') => { const [x, y, list] = await p.evaluate(to => { const k = __koneru, w = k.scene.d.ways.find(q => q.to === to), W = k.scene.world, a = [Math.max(6, Math.min(1274, w.mark[0])), Math.max(6, Math.min(714, w.mark[1]))], r = W.route(k.player.x, k.player.y, ...W.pin(...a)) || []; return [...a, r.map(q => k.scene.spot(...q))]; }, to);
    if (by === 'keys') { for (const q of list) if (await p.evaluate(to => !__koneru.control || __koneru.at === to, to)) break; else await keys(p, ...q); for (const h of [x < 60 ? 'a' : x > 1220 ? 'd' : y < 200 ? 'w' : 's']) { await p.keyboard.down(h); for (let n = 0; n < 12 && await p.evaluate(to => __koneru.control && __koneru.at !== to, to); n++) await step(p, .15); await p.keyboard.up(h); } } else await click(p, x, y, `__koneru.at === ${JSON.stringify(to)} || !__koneru.control`); await inPlace(p, to); };
  const chapter = async (p, by) => {
    await inPlace(p, 'busstop'); await use(p, 'teaSeller', by); await calm(p); await leave(p, 'lane', by); await use(p, 'kavya', by); await calm(p); await leave(p, 'courtyard', by);
    await use(p, 'amma', by); await calm(p); await use(p, 'stain', by); await calm(p); await leave(p, 'channel', by); await use(p, 'block', by); await calm(p); ok((await S(p)).step === 'packed', 'he looks before he pulls');
    await use(p, 'block', by); await calm(p); ok((await S(p)).step === 'half', 'half out'); await use(p, 'block', by); await calm(p); ok((await S(p)).step === 'leaves', 'and the rest'); await use(p, 'leaves', by); await calm(p); await use(p, 'cup', by); await calm(p); ok((await S(p)).step === 'home', 'the cup has gone');
    await leave(p, 'courtyard', by); for (const q of [[708, 318]]) by === 'keys' ? await keys(p, ...q) : await click(p, ...q, () => __koneru.talking() || __koneru.story.busy() || __koneru.story.S.step === 'in'); await step(p, 1); await calm(p); for (let n = 0; n < 30 && (await S(p)).step !== 'in'; n++) { await step(p, .5); await talk(p); } ok((await S(p)).step === 'in', 'the water came and went: ' + JSON.stringify(await S(p)));
    await use(p, 'amma', by); await talk(p); await inPlace(p, 'house'); await calm(p);
  };
  const evening = async p => { const go = async id => { await p.evaluate(id => { const k = __koneru, t = k.story.things.find(q => q.id === id), s = t.stand; if (s) { k.player.x = s[0]; k.player.y = s[1]; } k.step(.05); k.use(id); }, id); await step(p, .4); };
    await go('desk'); await calm(p); await go('box'); await calm(p); await go('lamp'); await step(p, 1); await talk(p); for (let n = 0; n < 20 && await p.evaluate(() => __koneru.mode) !== 'film'; n++) await step(p, .3); await p.click('#skip'); await step(p, 1); await calm(p); await go('door'); await inPlace(p, 'field'); await calm(p); };
  // the painted film and the arrival, in real time as a player has them
  const title = async (o = {}) => {
    const c = await browser.newContext({ viewport: o.size || { width: 1280, height: 720 }, reducedMotion: o.calm ? 'reduce' : 'no-preference' }), p = await c.newPage(); p.errors = []; p.on('pageerror', e => p.errors.push(e.message)); p.asked = []; p.on('request', r => p.asked.push(r.url()));
    if (o.miss) await p.route(o.miss, r => r.abort()); await p.addInitScript(([k, s, style]) => { if (sessionStorage.seeded) return; sessionStorage.seeded = 1; localStorage.setItem('koneru:art-style:v1', style); if (s) localStorage.setItem(k, s); }, [SHELF, o.save && JSON.stringify(o.save), o.style || 'illustrated']);
    await p.goto(URL_ + '=title' + (o.bare ? '' : '&film')); await p.waitForSelector('[data-ready]'); return p;
  };
  const film = p => p.evaluate(() => { const v = document.querySelector('.reel video'), f = __koneru.film; return { mode: __koneru.mode, now: f && f.now, captions: f && f.captions, paused: v && v.paused, loud: v && v.volume, song: __koneru.sound.state.song.id, reels: document.querySelectorAll('.reel').length, videos: document.querySelectorAll('video').length }; });
  const New = async p => { await p.click('#new'); await p.waitForFunction(() => __koneru.film && __koneru.film.now > .3, null, { timeout: 9000 }); }, near = (p, f, a) => p.waitForFunction(f, a, { timeout: 12000 });
  const landed = async p => { await near(p, () => __koneru.mode === 'play' && __koneru.control); const r = await p.evaluate(() => [document.querySelectorAll('.reel, video').length, __koneru.at, __koneru.control, document.getElementById('skip').hidden]); ok(r.join() === '0,busstop,true,true', 'left behind: ' + r); ok(!p.errors.length, p.errors.join()); };
  const FILM = 'assets/illustrated/opening/opening.mp4';
  return [
    test('new film: without it New Game begins with the bus, nothing offers or asks for it, on both styles', async () => {
      const all = await Promise.all(['illustrated', 'classic'].map(async style => { const p = await title({ bare: true, style }); ok(await p.evaluate(() => document.getElementById('watch').hidden), 'the menu offers it'); await p.click('#new'); if (style === 'illustrated') await near(p, () => __koneru.bus && __koneru.bus.painted); await landed(p); ok(!p.asked.some(u => u.includes('opening.mp4')), 'asked for'); return p; }));
      await all[0].context().close(); return all[1];
    }),
    test('new film: nothing of it before New Game, then its own sound alone, to its own end, and he can walk', async () => {
      const p = await title(); ok(!p.asked.some(u => u.includes('opening.mp4')), 'fetched too early'); await New(p); let f = await film(p); ok(f.loud > 0 && !f.paused && !f.captions && !f.song, JSON.stringify(f));
      await p.evaluate(() => { document.querySelector('.reel video').currentTime = 44.6; }); await landed(p); const was = await p.evaluate(() => __koneru.player.y); await p.keyboard.down('s'); await p.waitForTimeout(500); await p.keyboard.up('s'); ok(await p.evaluate(() => __koneru.player.y) !== was, 'he did not move'); return p;
    }),
    test('new film: skipped in each of its seven scenes, control comes once each time', async () => {
      const one = async t => { const p = await title(); await New(p); await p.evaluate(t => { document.querySelector('.reel video').currentTime = t; }, t); await near(p, t => __koneru.film.now >= t, t); await p.click('#skip'); await landed(p); return p; };
      let last; for (const some of [[1, 8, 16], [24, 31], [38, 43.5]]) { const all = await Promise.all(some.map(one)); last = all.pop(); for (const p of all.concat(some[0] < 38 ? last : [])) await p.context().close(); } return last;
    }),
    test('new film: pause holds it, M silences it, a hidden tab stops it, and the main menu puts it away', async () => {
      const p = await title(); await New(p); await p.keyboard.press('Escape'); await p.waitForTimeout(200); const a = await film(p); await p.waitForTimeout(500); const b = await film(p); ok(a.paused && a.now === b.now, 'pause'); await p.click('#resume'); await near(p, t => __koneru.film.now > t + .2, b.now);
      await p.keyboard.press('m'); await p.waitForTimeout(120); ok((await film(p)).loud === 0, 'mute'); await p.keyboard.press('m'); await p.waitForTimeout(120); ok((await film(p)).loud > 0, 'unmute');
      await p.evaluate(() => { Object.defineProperty(document, 'hidden', { value: true, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); }); await p.waitForTimeout(200); ok((await film(p)).paused, 'hidden tab'); await p.evaluate(() => { delete document.hidden; document.dispatchEvent(new Event('visibilitychange')); }); await p.waitForTimeout(200); ok((await film(p)).paused, 'it waits for him'); await p.click('#to-title'); await p.waitForTimeout(400); const f = await film(p); ok(f.mode === 'title' && !f.reels && !f.videos, 'put away: ' + JSON.stringify(f)); return p;
    }),
    test('new film: if it does not come the same lines are read, and if the pictures do not come he is simply there', async () => {
      const [p, q] = await Promise.all([title({ miss: '**/opening.mp4' }), title({ miss: '**/opening/*' })]); await Promise.all([p, q].map(async x => { await x.click('#new'); await near(x, () => __koneru.film && __koneru.film.captions && !document.getElementById('subtitle').hidden); ok((await x.textContent('#sub-text')).includes('fold of these hills'), 'the first line: ' + await x.textContent('#subtitle')); }));
      await q.click('#skip'); await landed(q); await q.context().close(); await near(p, () => document.getElementById('sub-text').textContent.includes('Wherever Thatha')); await p.click('#skip'); await near(p, () => __koneru.bus && __koneru.bus.painted); await landed(p); return p;
    }),
    test('new film: a player on Classic has the lines instead of the film, then the painted places, and is told so', async () => {
      const p = await title({ style: 'classic' }); await p.click('#new'); await near(p, () => !document.getElementById('subtitle').hidden); await p.click('#skip'); await landed(p); ok(!p.asked.some(u => /opening\.mp4|illustrated\/(valley|velaneri|core)\//.test(u)), 'too much was fetched'); await near(p, () => !document.getElementById('edition').hidden); ok(await p.evaluate(() => localStorage.getItem('koneru:art-style:v1')) === 'classic', 'his choice was changed'); return p;
    }),
    test('new film: Continue passes it by, and a page closed in the arrival opens beside the bus', async () => {
      const p = await title({ save: at('channel', { step: 'half', met: {} }) }); await p.click('#continue'); await near(p, () => __koneru.mode === 'play' && __koneru.control); ok(!p.asked.some(u => u.includes(FILM)), 'fetched for Continue'); ok(await p.evaluate(() => __koneru.story.S.step) === 'half', 'where he was'); await p.context().close();
      const q = await title(); await New(q); await q.click('#skip'); await near(q, () => __koneru.bus && __koneru.bus.painted); await q.reload(); await q.waitForSelector('[data-ready]'); ok(await q.evaluate(() => !document.getElementById('continue').disabled), 'kept'); await q.click('#continue'); await near(q, () => __koneru.mode === 'play' && __koneru.control); ok(!q.errors.length, q.errors.join()); return q;
    }),
    test('chapter one: played on the keyboard, from the bus stop to Suri’s field', async () => {
      const p = await visit(null); await chapter(p, 'keys'); await evening(p); const j = await p.evaluate(() => __koneru.journey); ok(['boat', 'diary', 'page', 'map', 'story'].every(c => j.clues.includes(c)) && j.journal, 'clues: ' + j.clues); ok(!p.errors.length, p.errors.join()); return p;
    }),
    test('chapter one: played with the mouse, with reduced motion, on Classic', async () => { const p = await visit(null, { calm: true, style: 'classic' }); await chapter(p, 'mouse'); ok(!p.errors.length, p.errors.join()); return p; }),
    test('chapter one: every step survives closing the browser, and something is asked of him', async () => {
      const bad = [], all = { busstop: ['go'], lane: ['kavya', 'home'], courtyard: ['amma', 'look', 'channel', 'still', 'in'], channel: ['look', 'packed', 'half', 'leaves', 'cup', 'home', 'dry'], house: ['enter', 'diary', 'box', 'lamp', 'plate'] }; let p;
      const jobs = Object.entries(all).flatMap(([scene, steps]) => steps.map(q => [scene, q])), one = async ([scene, q]) => { const g = await visit(at(scene, { step: q, met: {} }, { scenes: { courtyard: { step: 'in', met: {} }, [scene]: { step: q, met: {} } } })); await calm(g); const r = await g.evaluate(() => [__koneru.at, __koneru.story.S.step, !!__koneru.story.objective()[1], !!__koneru.story.clue()]); if (r[0] !== scene || !r[2] || g.errors.length) bad.push(scene + ' ' + q + ': ' + r + g.errors);
        await g.reload(); await g.waitForSelector('[data-ready]'); await g.evaluate(() => __koneru.freeze()); await calm(g); const again = await g.evaluate(() => [__koneru.at, __koneru.story.S.step]); if (again[0] !== r[0]) bad.push('again ' + scene + ' ' + q + again); if (p) await g.context().close(); else p = g; };
      const lines = [0, 1, 2].map(async () => { while (jobs.length) await one(jobs.shift()); }); await Promise.all(lines); ok(!bad.length, bad.join('; ')); return p;
    }),
    test('chapter one: nowhere he can walk is a trap, and every thing and way can be reached from every way in', async () => {
      const p = await visit(null), bad = await p.evaluate(async () => { const { SCENES } = await import('/src/rooms/stories.js'), out = []; for (const id in SCENES) { const r = SCENES[id].place; await r.load(); if (r.state !== 'ready') { out.push(id + ' ' + r.why); continue; } r.solidsNow({ met: {}, step: '' }); const w = r.world, ins = Object.values(r.ENTRIES); for (const e of ins) { if (!w.free(e.x, e.y)) out.push(id + ' comes in on a wall'); for (const q of r.d.ways) { const at = w.pin(Math.max(4, Math.min(1276, q.mark[0])), Math.max(4, Math.min(716, q.mark[1]))), l = w.route(e.x, e.y, ...at), end = l && l[l.length - 1]; if (!end || Math.hypot(...r.spot(...end).map((v, k) => v - r.spot(...at)[k])) > 60) out.push(`${id}: no way to ${q.to}`); } }
        let n = 0, free = 0; for (let y = 4; y < 720; y += 12) for (let x = 4; x < 1280; x += 12) { const q = w.pin(x, y); if (!w.free(...q)) continue; free++; if (free % 9) continue; const l = w.route(...q, ins[0].x, ins[0].y), e = l && l[l.length - 1]; if (!e || Math.hypot(e[0] - ins[0].x, e[1] - ins[0].y) > 1.5) n++; } if (n) out.push(`${id}: shut in at ${n} spots of ${free / 9 | 0}`); if (free < 400) out.push(id + ' has hardly any ground'); } return out; });
      ok(!bad.length, bad.join('; ')); return p;
    }),
    test('chapter one: every window is filled at every edge, and Vinay is ninety-four pixels', async () => {
      let p; const bad = []; for (const size of [{ width: 1280, height: 720 }, { width: 1920, height: 1080 }, { width: 1024, height: 768 }, { width: 2560, height: 900 }, { width: 900, height: 1200 }]) for (const scene of ['busstop', 'lane', 'courtyard', 'channel']) { if (p) await p.context().close(); p = await visit(at(scene, { step: { busstop: 'go', lane: 'home', courtyard: 'look', channel: 'home' }[scene], met: {} }), { size }); await calm(p);
        const r = await p.evaluate(() => { const k = __koneru, w = k.scene.world, out = [], c = document.getElementById('world') || document.querySelector('canvas'); for (const [x, y] of [[20, 60], [1260, 60], [20, 700], [1260, 700], [640, 400]]) { const q = w.route(k.player.x, k.player.y, ...w.pin(x, y)), e = q && q[q.length - 1]; if (e) { k.player.x = e[0]; k.player.y = e[1]; } k.camera.snap(k.player); k.step(.01); k.draw && k.draw(); const g = c.getContext('2d'); for (const [a, b] of [[2, 2], [c.width - 3, 2], [2, c.height - 3], [c.width - 3, c.height - 3]]) if (g.getImageData(a, b, 1, 1).data[3] < 255) out.push([x, y, a, b]); } return out; }); if (r.length) bad.push(scene + size.width + ' ' + JSON.stringify(r[0])); }
      ok(!bad.length, bad.join('; ')); return p;
    }),
    test('chapter one: a journey from the old village starts the day again, with a copy kept; one that is further on is left alone', async () => {
      const old = { v: 2, scene: 'velaneri', x: 1, y: 2, scenes: { velaneri: { step: 'stuck', met: {} } }, clues: ['cuts'], items: [], journal: false, learned: ALL, opening: true }, p = await visit(old); ok(await p.evaluate(() => __koneru.at) === 'busstop', 'where: ' + await p.evaluate(() => __koneru.at)); ok(await p.evaluate(() => JSON.parse(localStorage.getItem('koneru:save:v2:before')).scene) === 'velaneri', 'no copy'); await p.context().close();
      const h = await visit({ ...old, scene: 'house', scenes: { velaneri: {}, house: { step: 'story' }, field: { step: 'suri', met: {} } } }); ok(await h.evaluate(() => __koneru.at) === 'house', 'a journey past the field moved'); await calm(h); await h.context().close();
      const g = await visit({ ...old, scene: 'fork', scenes: { velaneri: { step: 'free', met: { fold: 1 } }, house: { step: 'done' }, field: { step: 'open', met: {} }, fork: { step: 'up', met: {} } }, clues: ['boat', 'diary'], journal: true }); ok(await g.evaluate(() => __koneru.at) === 'fork', 'a later journey moved'); return g;
    }),
    test('chapter one: a place that does not come is said, never a black window', async () => {
      const p = await visit(at('lane', { step: 'home', met: {} }), { where: '=title' }); await p.route('**/chapter-one/lane/*', r => r.abort()); await p.reload(); await p.waitForSelector('[data-ready]'); await p.click('#continue'); await near(p, () => __koneru.mode === 'title' && !document.getElementById('unkept').hidden); await p.unroute('**/chapter-one/lane/*'); await p.waitForTimeout(3200); await p.click('#continue'); await near(p, () => __koneru.mode === 'play' && __koneru.at === 'lane'); return p;
    }),
    test('chapter one: nobody speaks of a boat, a tank or a board he never saw, in any later chapter', async () => {
      const { readdirSync, readFileSync } = await import('node:fs'), dir = new URL('../src/data/', import.meta.url), old = ['velaneri-dialogue.js', 'house-dialogue.js', 'opening.js', 'lab.js', 'review.js', 'story.js'], bad = [];
      for (const f of readdirSync(dir).filter(f => !old.includes(f))) { let t = readFileSync(new URL(f, dir), 'utf8'); if (f === 'guidance.js') t = t.slice(0, t.indexOf('FIRST_GUIDE')) + t.slice(t.indexOf('export const RECAP'), t.indexOf('FIRST_RECAP')); for (const [, m] of t.replace(/\/\/.*$/gm, '').matchAll(/'([A-Z“][^'\n]* [^'\n]*)'/g)) if (/\b(boats?|receipt|puzzle box|folded it)\b/i.test(m)) bad.push(f + ': ' + m); }
      ok(!bad.length, bad.join(' | ')); return visit(null);
    }),
    test('chapter one: its own journey behind #upstream', async () => {
      const p = await visit(null, { where: '#upstream' }); await step(p, 1); ok(await p.evaluate(() => [localStorage.getItem('koneru:save:v2'), !!localStorage.getItem('koneru:upstream:koneru:save:v2')].join()) === ',true', 'the real journey was touched'); return p;
    }),
  ];
}
