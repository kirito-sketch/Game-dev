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
  return [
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
