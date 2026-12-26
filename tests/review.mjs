// #visualreview: two places where ways to draw, follow and sound can be compared. See docs/VISUAL-REVIEW.md.
// These say that the switches work and that the game is left alone. Whether any of it is comfortable is for people to say.
export function reviewTests({ test, ok, step, URL_, browser }) {
  const visit = async (place = 'velaneri', opts = {}, seed = null) => { const page = await (await browser.newContext({ viewport: { width: 1280, height: 720 }, ...opts })).newPage(); page.errors = []; page.on('pageerror', e => page.errors.push(e.message)); page.on('console', m => m.type() === 'error' && page.errors.push(m.text()));
    if (seed) await page.addInitScript(s => { for (const k in s) if (localStorage.getItem(k) == null) localStorage.setItem(k, s[k]); }, seed);
    await page.goto(`${URL_}&place=${place}#visualreview`); await page.waitForSelector('[data-ready]'); await page.evaluate(() => __koneru.freeze()); await step(page, .5); return page; };
  const change = (p, what) => p.evaluate(w => __koneru.review.change(w), what), CAMERAS = ['old', 'stable', 'wide', 'follow'];
  const print = p => p.evaluate(() => { __koneru.redraw(); const d = new Uint32Array(__koneru.R.image.data.buffer); let h = 7; for (let i = 0; i < d.length; i += 3) h = Math.imul(h ^ d[i], 16777619); return h >>> 0; });
  // the view's place, with the part of a pixel that the page adds, after each frame of a walk
  const walk = (p, legs) => p.evaluate(legs => { const k = __koneru, out = [], c = k.camera, say = (key, down) => dispatchEvent(new KeyboardEvent(down ? 'keydown' : 'keyup', { key, code: key === 'Shift' ? 'ShiftLeft' : 'Key' + key.toUpperCase(), bubbles: true }));
    for (const [keys, secs] of legs) { for (const q of keys) say(q, true); for (let t = 0; t < secs; t += 1 / 60) { k.step(1 / 60); out.push([k.R.view.x + c.slide.x, k.R.view.y + c.slide.y, k.player.x, k.player.y]); } for (const q of keys) say(q, false); } return out; }, legs);
  const far = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]), at = (p, x, y) => p.evaluate(([x, y]) => { const k = __koneru; k.player.x = x; k.player.y = y; k.camera.snap(k.player); k.step(.1); }, [x, y]);
  return [
    test('the visual review is fetched only when it is asked for, and leaves the journey and the settings alone', async () => {
      const mine = { 'koneru:save:v2': JSON.stringify({ v: 2, scene: 'house', x: 1, y: 2, scenes: {}, clues: [], learned: {} }), 'koneru:settings:v1': JSON.stringify({ calm: false, voice: .3 }) };
      const plain = await (await browser.newContext()).newPage(), asked = []; plain.on('request', r => asked.push(r.url())); await plain.goto(URL_ + '=title'); await plain.waitForSelector('[data-ready]'); ok(!asked.some(u => /src\/review\/|data\/review/.test(u)), 'the game itself never asks for it'); ok(await plain.evaluate(() => !__koneru.review), 'and has no review'); await plain.context().close();
      const p = await visit('velaneri', {}, mine); await p.click('#review >> text=Hidden Valley'); await p.click('#review >> text=Reduced motion'); await p.evaluate(() => __koneru.step(1)); const kept = await p.evaluate(() => ({ ...localStorage }));
      for (const k in mine) ok(kept[k] === mine[k], k + ' as it was'); ok(Object.keys(kept).filter(k => !mine[k]).every(k => k.startsWith('koneru:review:') || k === 'koneru:art-style:v1' && kept[k] === 'classic'), 'its own shelf'); return p;
    }),
    ...['velaneri', 'valley'].map(place => test(`visual review: every switch in ${place} changes the picture, and changes it back`, async () => {
      const p = await visit(place); await change(p, { moving: false, art: 'old', light: false, clear: false, larger: false, dither: true }); const first = await print(p), seen = [first];
      for (const what of [{ art: 'new' }, { light: true }, { clear: true }, { larger: true }, { dither: false }]) { await change(p, what); seen.push(await print(p)); } ok(new Set(seen).size === seen.length, 'each is seen by itself: ' + seen); const now = seen.at(-1);
      await p.click('#review >> text=As released'); await change(p, { moving: false }); ok(await print(p) === first, 'the old picture returns'); await p.click('#review >> text="Recommended"'); await change(p, { moving: false, clear: true }); ok(await print(p) === now, 'and the new one');
      await p.click('#review >> text=Grayscale'); ok((await p.evaluate(() => getComputedStyle(document.getElementById('stage')).filter)).includes('grayscale'), 'grayscale'); return p;
    })),
    test('visual review: a click on the ground lands where it was aimed, whichever camera follows', async () => {
      const p = await visit('velaneri'); for (const camera of CAMERAS) { await change(p, { camera }); await at(p, -7, 2.2); await walk(p, [[['d'], 1.2], [[], .4]]);
        const goal = [-3, 1.8], [x, y] = await p.evaluate(g => __koneru.toPage(...g), goal); await p.mouse.click(x, y); await step(p, 3); const got = await p.evaluate(() => [__koneru.player.x, __koneru.player.y]); ok(far(goal, got) < .35, `${camera}: ${got.map(v => v.toFixed(2))}`); } return p;
    }),
    test('visual review: he never leaves the picture, and the view stops when he does', async () => {
      const p = await visit('velaneri'); for (const camera of CAMERAS.slice(1)) { await change(p, { camera }); await at(p, -14, 2.3);
        const log = await walk(p, [[['Shift', 'd'], 4], [['Shift', 'a'], .5], [['Shift', 'd'], .5], [['a'], .3], [[], 2]]), seen = await p.evaluate(() => { const [x, y] = __koneru.toPage(__koneru.player.x, __koneru.player.y); return x > 100 && x < innerWidth - 100 && y > 80 && y < innerHeight - 40; }); ok(seen, camera + ': in the picture');
        const n = log.length, still = log[n - 1]; ok(far(log[n - 30], still) < .01, camera + ': at rest'); let most = 0; for (let k = 1; k < n; k++) most = Math.max(most, far(log[k], log[k - 1])); ok(most < 1.75, `${camera}: never a leap, at most ${most.toFixed(2)} a frame`);
        if (camera !== 'stable') ok(far(log[n - 120], still) < 3.4, `${camera}: hardly any drift, ${far(log[n - 120], still).toFixed(2)}`); }
      return p;
    }),
    test('visual review: small steps and a conversation move nothing in the new cameras', async () => {
      const p = await visit('velaneri'); for (const camera of ['stable', 'wide']) { await change(p, { camera }); await at(p, 4.2, 2.6); const a = await walk(p, [[['d'], .4], [['a'], .4], [['w'], .3], [['s'], .3], [[], .3]]); ok(a.every(v => far(v, a[0]) < .01), camera + ': small steps');
        await p.evaluate(() => __koneru.use('kavya')); const b = await walk(p, [[[], 2]]); ok(b.every(v => far(v, b[0]) < .01), camera + ': a conversation'); for (let k = 0; k < 14 && await p.locator('#dialogue').isVisible(); k++) { await p.keyboard.press('e'); await step(p, .3); } }
      return p;
    }),
    test('visual review: with reduced motion the picture melts and never scrolls by itself', async () => {
      const p = await visit('velaneri'); await p.click('#review >> text=Reduced motion'); await change(p, { camera: 'stable' }); await at(p, -14, 2.3); await p.evaluate(() => { window.melted = 0; new MutationObserver(l => l.forEach(m => m.addedNodes.forEach(n => { if (n.className === 'melt') melted++; }))).observe(document.getElementById('stage'), { childList: true }); }); const log = await walk(p, [[['d'], 4]]); let moves = 0; for (let k = 1; k < log.length; k++) if (far(log[k], log[k - 1]) > .01) moves++; ok(moves > 0 && moves < 6, 'whole framings, not scrolling: ' + moves);
      ok(await p.evaluate(() => melted) === moves, 'one picture is laid over the next'); await p.waitForTimeout(700); ok(await p.locator('.melt').count() === 0, 'and let go'); return p;
    }),
    test('visual review: the lotus door can still be solved, and he stays in the two places', async () => {
      const p = await visit('valley'); const use = async (id, s) => { await p.evaluate(id => { const k = __koneru, t = k.story.things.find(q => q.id === id), [x, y] = t.stand || t.at(); k.player.x = x; k.player.y = y + (t.stand ? 0 : .8); k.step(.1); k.use(id); }, id); await step(p, s); for (let k = 0; k < 12 && await p.locator('#dialogue').isVisible(); k++) { await p.keyboard.press('e'); await step(p, .4); } };
      await use('flat', 1); await use('flat', 1); await use('gap', 4); ok(await p.evaluate(() => __koneru.story.S.held), 'the thin stone holds it'); await use('gap', 4); for (let k = 0; k < 8 && await p.locator('#dialogue').isVisible(); k++) { await p.keyboard.press('e'); await step(p, .5); } ok(await p.evaluate(() => __koneru.story.S.step === 'open'), 'solved'); await step(p, 2); await use('door', 4); ok(await p.evaluate(() => __koneru.at === 'valley'), 'and it begins again here'); return p;
    }),
    test('visual review: the quieter mixes leave the music out for minutes, and the barest until something great happens', async () => {
      const { ambience, minimal } = await import('../src/look/mixes.js'), share = (m, step = 's') => { let on = 0; for (let t = 0; t < 1200; t += .1) if (m.choose({ key: 'velaneri', song: 'village', beds: { crickets: 1, wind: .5 }, life: [['bird', 5, 9]] }, .1, { S: { step } }).song) on++; return on / 12000; };
      const a = share(ambience()), b = share(minimal()); ok(a > .1 && a < .35, 'now and then: ' + a.toFixed(2)); ok(b === 0, 'not at all: ' + b);
      const m = minimal(), g = { S: { step: 'x' } }, w = { key: 'velaneri', song: 'village', beds: {} }; m.choose(w, .1, g); g.S.step = 'done'; let came = false; for (let t = 0; t < 5; t += .1) came = came || !!m.choose(w, .1, g).song; ok(came, 'but it comes for a great moment'); ok(m.choose({ ...w, beds: { crickets: 1 } }, .1, g).beds.crickets < .5, 'crickets step back'); return { errors: [], evaluate: async () => '', context: () => ({ close: async () => {} }) };
    }),
  ];
}
