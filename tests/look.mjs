// What play and the title wear, and that the films do not. See docs/VISUAL-REVIEW.md, section 8.
// These say that the look is on where it should be. Whether it is good, or comfortable, is for people to say.
export function lookTests({ test, ok, step, URL_, browser }) {
  const visit = async (save, opts = {}) => { const page = await (await browser.newContext({ viewport: { width: 1280, height: 720 }, ...opts })).newPage(); page.errors = []; page.on('pageerror', e => page.errors.push(e.message));
    await page.addInitScript(s => { if (!localStorage.getItem('koneru:save:v2')) localStorage.setItem('koneru:save:v2', JSON.stringify({ v: 2, x: null, y: null, scenes: {}, clues: [], learned: {}, journal: true, ...s })); }, save);
    await page.goto(URL_); await page.waitForSelector('[data-ready]'); await page.evaluate(() => __koneru.freeze()); await step(page, .5); return page; };
  const worn = p => p.evaluate(async () => { const { LOOK } = await import('/src/look.js'); return { id: LOOK.id, art: !!LOOK.art, clear: !!LOOK.clear, dither: LOOK.dither, drive: !!LOOK.drive, mix: !!LOOK.mix }; });
  return [
    test('the look: play wears it, a film told in the middle of play does not, and play has it back afterwards', async () => {
      const p = await visit({ scene: 'house', scenes: { house: { step: 'lamp', met: {}, lamp: true } } }), play = await worn(p); ok(play.art && play.clear && !play.dither && play.drive && play.mix, 'play: ' + JSON.stringify(play));
      ok(await p.evaluate(() => { const k = __koneru; k.use('amma'); for (let n = 0; n < 60 && !k.film; n++) { k.step(.4, 1 / 20); if (k.talking()) k.advance(); } return k.mode === 'film'; }), 'the story is told');
      const film = await worn(p); ok(film.id === '' && !film.art && !film.clear && film.dither && !film.drive && !film.mix, 'the film: ' + JSON.stringify(film));
      await p.click('#skip'); await step(p, 1.5); ok(await p.evaluate(() => __koneru.mode === 'play'), 'and he is back'); ok(JSON.stringify(await worn(p)) === JSON.stringify(play), 'in the look he left'); return p;
    }),
    test('the look: the light of a lamp is not carried over from one look into the other', async () => {
      const p = await visit({ scene: 'house', scenes: { house: { step: 'lamp', met: {}, lamp: true } } });
      const r = await p.evaluate(async () => { // the same picture graded in the older look, first by itself and then straight after the new one
        const { AS_FILMED } = await import('/src/look.js'), { lookFor } = await import('/src/look/index.js'), R = __koneru.R, lamp = [{ x: R.view.x + 90, y: R.view.y + 80, r: 60, mul: [1.2, 1.1, .9] }], mine = lookFor('play', 0);
        const shot = look => { R.wear(look); let h = 7; for (let n = 0; n < 3; n++) { R.beginActors(); R.endActors(); R.grade([.4, .4, .5], lamp); } const d = R.pix; for (let i = 0; i < d.length; i++) h = Math.imul(h ^ d[i], 16777619); return h >>> 0; };
        const a = shot(AS_FILMED), b = shot(mine), c = shot(AS_FILMED); return { a, b, c }; });
      ok(r.a === r.c && r.a !== r.b, JSON.stringify(r)); return p;
    }),
    test('reduced motion: the view never scrolls. It stands still, then changes at once', async () => {
      const p = await visit({ scene: 'velaneri', x: -8, y: 2.2 }, { reducedMotion: 'reduce' });
      const r = await p.evaluate(() => { const k = __koneru, v = k.R.view, say = (key, on) => dispatchEvent(new KeyboardEvent(on ? 'keydown' : 'keyup', { key, code: 'Key' + key.toUpperCase(), bubbles: true })); let was = [v.x, v.y], moves = 0, creeps = 0, x0 = k.player.x;
        say('d', true); say('s', true); for (let n = 0; n < 60 * 9; n++) { k.step(1 / 60); const d = Math.hypot(v.x - was[0], v.y - was[1]); if (d) { moves++; if (d < 20) creeps++; } was = [v.x, v.y]; } say('d', false); say('s', false); return { moves, creeps, far: Math.hypot(k.player.x - x0, 0) }; });
      ok(r.far > 6 && r.moves > 0 && r.moves < 12 && r.creeps === 0, JSON.stringify(r)); return p;
    }),
  ];
}
