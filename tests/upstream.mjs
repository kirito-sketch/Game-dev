// The new opening behind #upstream: played in either order, closed at every step, and kept apart from the real journey.
import { makePlayer } from './walk.mjs';
export function upstreamTests({ test, ok, step, talk, URL_, browser }) {
  const SHELF = 'koneru:upstream:koneru:save:v2', M = { hello: 1, there: 1, line: 1, stream: 1, both: 1, share: 1, steps: 1 };
  const visit = async save => {
    const c = await browser.newContext({ viewport: { width: 1280, height: 720 } }), p = await c.newPage(); p.errors = []; p.on('pageerror', e => p.errors.push(e.message));
    await p.addInitScript(([k, s]) => { localStorage.setItem('koneru:upstream:koneru:art-style:v1', 'classic'); if (s && !sessionStorage.seeded) { sessionStorage.seeded = 1; localStorage.setItem(k, s); } }, [SHELF, save && JSON.stringify(save)]);
    await p.goto(URL_ + '#upstream'); await p.waitForSelector('[data-ready]'); await p.evaluate(() => __koneru.freeze()); return p;
  };
  const at = (scene, s) => ({ v: 2, scene, x: null, y: null, journal: true, opening: true, items: [], clues: [], learned: { move: 1, talk: 1, look: 1, use: 1, run: 1, ask: 1, put: 1, journal: 1 }, scenes: { [scene]: s } });
  const calm = async p => { for (let n = 0; n < 200; n++) { await talk(p); if (await p.evaluate(() => __koneru.mode === 'play' && !__koneru.story.busy() && !__koneru.talking() && !__koneru.player.job)) return; await step(p, .3); } ok(false, 'it never came to rest'); };
  const play = async (first, inside) => {
    const p = await visit(null), me = makePlayer(p, { wait: s => step(p, s) }); await me.until('control', () => __koneru.control, 40);
    for (const id of [...first, 'spout', 'pocket', 'boat', 'stoneA', 'door']) { await me.use(id); await step(p, .4); await calm(p); }
    await me.until('the house', () => __koneru.at === 'up-home' && __koneru.control, 12); await step(p, 1); await calm(p); for (const id of [...inside, 'amma']) { await me.use(id); await step(p, .5); await me.talk(); if (id !== 'amma') await calm(p); }
    await me.until('Amma’s story', () => __koneru.mode === 'film', 10); await p.click('#skip'); await step(p, 2); await calm(p); ok(await p.evaluate(() => __koneru.story.S.step) === 'end', 'to the end'); return p;
  };
  // the painted film and the arrival, in real time as a player has them
  const title = async (o = {}) => {
    const c = await browser.newContext({ viewport: o.size || { width: 1280, height: 720 }, reducedMotion: o.calm ? 'reduce' : 'no-preference' }), p = await c.newPage(); p.errors = []; p.on('pageerror', e => p.errors.push(e.message)); p.asked = []; p.on('request', r => p.asked.push(r.url()));
    if (o.miss) await p.route(o.miss, r => r.abort()); await p.addInitScript(([k, s, style]) => { if (sessionStorage.seeded) return; sessionStorage.seeded = 1; localStorage.setItem('koneru:upstream:koneru:art-style:v1', style); if (s) localStorage.setItem(k, s); }, [SHELF, o.save && JSON.stringify(o.save), o.style || 'illustrated']);
    await p.goto(URL_ + '=title#upstream'); await p.waitForSelector('[data-ready]'); return p;
  };
  const film = p => p.evaluate(() => { const v = document.querySelector('.reel video'), f = __koneru.film; return { mode: __koneru.mode, now: f && f.now, captions: f && f.captions, paused: v && v.paused, loud: v && v.volume, song: __koneru.sound.state.song.id, reels: document.querySelectorAll('.reel').length, videos: document.querySelectorAll('video').length }; });
  const New = async p => { await p.click('#new'); await p.waitForFunction(() => __koneru.film && __koneru.film.now > .3, null, { timeout: 9000 }); }, near = (p, f, a) => p.waitForFunction(f, a, { timeout: 12000 });
  const landed = async p => { await near(p, () => __koneru.mode === 'play' && __koneru.control); const r = await p.evaluate(() => [document.querySelectorAll('.reel, video').length, __koneru.at, !!__koneru.bus && !__koneru.bus.open, __koneru.control, document.getElementById('skip').hidden, document.getElementById('chapter').hidden]); ok(r.join() === '0,up-village,true,true,true,true', 'left behind: ' + r); ok(!p.errors.length, p.errors.join()); };
  const FILM = 'assets/illustrated/opening/opening.mp4';
  return [
    test('new film: nothing of it before New Game, then its own sound alone, to its own end, and he can walk', async () => {
      const p = await title(); ok(!p.asked.some(u => u.includes('opening.mp4')), 'fetched too early'); await New(p); let f = await film(p); ok(f.loud > 0 && !f.paused && !f.captions && !f.song, JSON.stringify(f));
      await p.evaluate(() => { document.querySelector('.reel video').currentTime = 44.6; }); await landed(p); const was = await p.evaluate(() => __koneru.player.y); await p.keyboard.down('s'); await p.waitForTimeout(500); await p.keyboard.up('s'); ok(await p.evaluate(() => __koneru.player.y) !== was, 'he did not move'); ok(!await p.evaluate(() => __koneru.sound.state.song.id), 'music over the first steps'); return p;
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
    test('new film: Classic has the lines, downloads nothing painted, and starts beside the bus', async () => {
      const p = await title({ style: 'classic' }); await p.click('#new'); await near(p, () => !document.getElementById('subtitle').hidden); await p.click('#skip'); await landed(p); ok(!p.asked.some(u => /illustrated\/(?!choice)/.test(u) && !/art-style|\.js/.test(u)), p.asked.filter(u => /assets\/illustrated/.test(u)).join()); ok(await p.evaluate(() => __koneru.shown) === 'classic', 'classic'); return p;
    }),
    test('new film: Continue passes it by, and a page closed in the arrival opens beside the bus', async () => {
      const p = await title({ save: at('up-village', { step: 'pocket', met: M }) }); await p.click('#continue'); await near(p, () => __koneru.mode === 'play' && __koneru.control); ok(!p.asked.some(u => u.includes(FILM)), 'fetched for Continue'); ok(await p.evaluate(() => __koneru.story.S.step) === 'pocket', 'where he was'); await p.context().close();
      const q = await title(); await New(q); await q.click('#skip'); await near(q, () => __koneru.bus && __koneru.bus.painted); await q.reload(); await q.waitForSelector('[data-ready]'); ok(await q.evaluate(() => !document.getElementById('continue').disabled), 'kept'); await q.click('#continue'); await near(q, () => __koneru.mode === 'play' && __koneru.control); ok(!q.errors.length, q.errors.join()); return q;
    }),
    test('new film: he stands in one place from the painting to the village, in every window, and with reduced motion he is standing at once', async () => {
      let p; const bad = []; for (const size of [{ width: 1280, height: 720 }, { width: 1920, height: 1080 }, { width: 1024, height: 768 }, { width: 2200, height: 900 }]) { if (p) await p.context().close(); const calm = size.width === 1024; p = await title({ size, calm }); await New(p); await p.click('#skip'); await near(p, () => __koneru.bus && __koneru.bus.painted && __koneru.bus.painted.t > .1);
        const r = await p.evaluate(() => { const k = __koneru, c = document.querySelector('.arrival canvas'), b = c.getBoundingClientRect(), at = k.toPage(k.player.x, k.player.y); return { off: Math.hypot(b.left + b.width * 246 / 480 - at[0], b.top + b.height * 205 / 270 - at[1]), blank: b.left > .5 || b.top > .5 || b.right < innerWidth - .5 || b.bottom < innerHeight - .5, pose: k.bus.painted.pose }; });
        const cam = () => p.evaluate(() => [__koneru.camera.x, __koneru.camera.y].map(v => v.toFixed(2)).join()), a = await cam(); await landed(p); await p.waitForTimeout(300); const b = await cam(); if (r.off > size.width * .013 || r.blank || a !== b || calm !== (r.pose > 1)) bad.push(size.width + JSON.stringify(r) + a + ' ' + b); } ok(!bad.length, bad.join('; ')); return p;
    }),
    test('new opening: played through, the step first, the pipe before the floor', async () => { const p = await play(['line', 'stream'], ['pipe', 'tileB', 'tileB']); ok(await p.evaluate(() => localStorage.getItem('koneru:save:v2')) === null, 'the real journey is left alone'); return p; }),
    test('new opening: played through, the stream first, and the floor asked without the pipe', () => play(['stream', 'line'], ['tileA', 'tileB', 'tileB'])),
    test('new opening: every step survives closing the browser, and something is asked of him', async () => {
      let p; const bad = []; for (const [scene, steps] of [['up-village', { carry: {}, look: { hello: 1, there: 1 }, listen: M, pocket: M, boat: { ...M, dug: 1 }, cuts: { ...M, dug: 1, launched: 1 }, home: { ...M, dug: 1, launched: 1 } }], ['up-home', { enter: {}, tile: {}, amma: { lifted: 1 } }]])
        for (const q in steps) { if (p) await p.context().close(); p = await visit(at(scene, { step: q, met: steps[q] })); await step(p, 1); await talk(p); await step(p, 1); const r = await p.evaluate(() => [__koneru.at, __koneru.story.S.step, !!__koneru.story.objective()[1]]); if (r[0] !== scene || r[1] !== q && !(q === 'enter' && r[1] === 'tile') || !r[2] || p.errors.length) bad.push(q + ' ' + r + p.errors); }
      ok(!bad.length, bad.join('; ')); return p;
    }),
    test('new opening: closed in the middle of the flush, what was dug stays dug and the boat can still go', async () => { const p = await visit(at('up-village', { step: 'pocket', met: { ...M, dug: 1 } })); await step(p, .5); ok(await p.evaluate(() => [__koneru.story.S.step, __koneru.story.S.silt, __koneru.story.S.trickle].join()) === 'boat,0,1', 'on to the boat'); return p; }),
    test('new opening: the eleven steps are ground he walks on, down to the water and no further', async () => {
      const p = await visit(at('up-village', { step: 'look', met: M })), r = await p.evaluate(async () => { const v = await import('/src/upstream/village.js'), out = []; for (let k = 0; k <= 11; k++) out.push(v.stepOf(v.WELL.x0 + v.WELL.rim + v.WELL.tread * (k - .5), -20)); return [out.join(), v.level(22.95, -20).toFixed(2), !!__koneru.world.route(22, 0, 22.7, -20), v.inBounds(26, -20)].join('|'); });
      ok(r === '0,1,2,3,4,5,6,7,8,9,10,11|-3.52|true|false', r); return p;
    }),
  ];
}
