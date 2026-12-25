// From "You worked it out." to the credits: every chapter played through by its own steps, wrong turns included, and every step saved.
export function campaignTests({ test, open, step, st, talk, ok, resumed }) {
  const K = (p, f, a) => p.evaluate(f, a), at = (scene, more = {}) => ({ scene, x: null, y: null, journal: true, items: ['compass'], clues: ['nerali'], scenes: {}, ...more });
  const S = (p, e) => p.evaluate(e => { const k = __koneru, s = k.story.S; return new Function('k', 's', 'return ' + e)(k, s); }, e);
  const stepOf = p => S(p, 's.step'), here = p => S(p, 'k.at');
  // lets time pass, and answers whoever speaks, until something is so
  async function until(p, cond, secs = 40, what = cond) { for (let t = 0; t < secs; t += .5) { if (await S(p, cond)) return true; await step(p, .5); await talk(p); } if (await S(p, cond)) return true; ok(false, 'waited for ' + what + ', at ' + await here(p) + '/' + await stepOf(p)); }
  async function use(p, id) { const how = await K(p, id => { const k = __koneru, t = k.story.things.find(q => q.id === id); if (!t) return 'no such thing'; if (!k.story.available(t)) return 'not to be had'; if (t.stand) { [k.player.x, k.player.y] = t.stand; } else { const [x, y] = t.at(); if (!k.world.free(k.player.x, k.player.y) || Math.hypot(k.player.x - x, k.player.y - y) > t.r) { for (let a = 0; a < 6.3; a += .3) if (k.world.free(x + Math.cos(a) * 1.1, y + Math.sin(a) * 1.1)) { k.player.x = x + Math.cos(a) * 1.1; k.player.y = y + Math.sin(a) * 1.1; break; } } } k.step(.05); if (!k.story.available(t)) return 'gone'; k.use(id); return ''; }, id); ok(!how, id + ': ' + how); await step(p, .1); }
  const put = (p, x, y) => K(p, ([x, y]) => { __koneru.player.x = x; __koneru.player.y = y; }, [x, y]);
  // the same step is there after closing the game, he can move, and something is asked of him
  const kept = (scene, more = {}, metFor = {}) => test(`saves: every step of ${scene} survives closing the browser`, async () => {
    const p = await open({}, { save2: at(scene, more) }), steps = await K(p, () => __koneru.story.steps), bad = [];
    for (const q of steps) {
      await K(p, ([scene, q, met]) => { const k = __koneru; const j = JSON.parse(localStorage.getItem('koneru:save:v2')); j.scene = scene; j.scenes[scene] = { step: q, met }; j.x = j.y = null; localStorage.setItem('koneru:save:v2', JSON.stringify(j)); k.journey.scenes = j.scenes; window.onpagehide = null; }, [scene, q, metFor[q] || {}]);
      const c = p.context(), n = await c.newPage(); n.errors = []; n.on('pageerror', e => n.errors.push(e.message)); const seed = JSON.stringify({ v: 2, ...at(scene, more), learned: { move: true, talk: true, look: true, use: true, run: true, journal: true, ask: true, put: true }, opening: true, scenes: { ...(more.scenes || {}), [scene]: { step: q, met: metFor[q] || {} } } });
      await n.addInitScript(s => { localStorage.setItem('koneru:save:v2', s); }, seed); await n.goto(p.url()); await n.waitForSelector('[data-ready]'); await K(n, () => __koneru.freeze()); const r = await K(n, () => { const k = __koneru; for (let i = 0; i < 5; i++) k.step(1); return { step: k.story.S.step, goal: document.querySelector('#goal-text').textContent, blank: k.R.blanks() }; });
      if (!steps.includes(r.step) || steps.indexOf(r.step) < steps.indexOf(q) - 1) bad.push(`${q} became ${r.step}`); if (!r.goal) bad.push(q + ' asks nothing'); if (r.blank) bad.push(q + ' has blanks'); if (n.errors.length) bad.push(q + ': ' + n.errors[0]); await n.close();
    }
    ok(!bad.length, bad.join('; ')); p.note = steps.length + ' steps'; return p;
  });
  return [
    test('the turning gallery: alone it jams, with her it opens', async () => {
      const p = await open({}, { save2: at('gallery') }); await until(p, 's.met.came'); await use(p, 'drum'); await talk(p); await use(p, 'carving'); await talk(p);
      await use(p, 'wheel'); await until(p, 's.bar > .9'); await use(p, 'wheel'); await until(p, "s.step === 'both'", 25); ok(await S(p, 's.door < .5 && !s.met.open'), 'it did not open for one'); await use(p, 'wheel'); await until(p, 's.bar > .9');
      await use(p, 'hold'); await talk(p); await until(p, "s.step === 'held'", 20); await use(p, 'free'); await until(p, "s.step === 'both'"); await until(p, 's.bar > .9'); await use(p, 'hold'); await until(p, "s.step === 'held'", 20); await use(p, 'wheel'); await until(p, "s.step === 'done'", 25); await until(p, '!s.scene'); await step(p, 1.5);
      await use(p, 'way'); await step(p, 1.5); await until(p, "k.at === 'divide'"); ok(await S(p, "k.journey.company && k.journey.company.scene === 'divide'"), 'she comes too'); return p;
    }),
    ...['west', 'east'].map(side => test(`the divided channel: she is cut off, and brought back from the ${side}`, async () => {
      const p = await open({}, { save2: at('divide') }); await put(p, -6, -.6); await until(p, 's.met.came'); await step(p, 3); if (side === 'west') { await use(p, 'west'); await talk(p); ok(!await S(p, 's.wheels.west'), 'left alone'); }
      await use(p, 'turn'); await until(p, "s.step === 'lost'"); ok(await S(p, 'k.story.C.bond < .6'), 'she fades'); await use(p, side); await until(p, "s.step !== 'lost'", 20); ok(await S(p, 'k.story.C.bond > .7'), 'she is back');
      if (side === 'west') { ok(await stepOf(p) === 'back', 'he still has to cross'); await put(p, 5, 3); } await until(p, "s.step === 'done'"); await put(p, 7.4, -3.4); await until(p, 'Math.hypot(k.people.stranger.x - 7, k.people.stranger.y + 3) < 3', 20, 'her to cross'); await use(p, 'way'); await until(p, "k.at === 'pool'"); return p;
    })),
    test('the memory pool: the diary, the boat, his drawing, a wrong sluice, and what the water kept', async () => {
      const p = await open({}, { save2: at('pool') }); await put(p, -6.4, -2); await until(p, "s.step === 'survey'", 50); await use(p, 'east'); await talk(p); ok(!await S(p, 's.wheels.east'), 'not by guessing');
      await use(p, 'paper'); await p.waitForSelector('#desk-view[open]'); for (let k = 0; k < 9; k++) { await p.keyboard.press('q'); await p.waitForTimeout(40); } await p.waitForFunction(() => /North on north/.test(document.getElementById('desk-note').textContent), null, { timeout: 4000 }); await p.click('#desk-leave'); await resumed(p, 'closed'); await until(p, "s.step === 'open'");
      await use(p, 'north'); await until(p, "s.met['did north']", 15); await use(p, 'east'); await until(p, "s.step === 'pipe'", 60); await use(p, 'photo'); await until(p, "s.step === 'call'"); await use(p, 'call'); await until(p, "s.step === 'leave'"); ok(await S(p, "['friends','bluepipe','oldroad','register'].every(c => k.journey.clues.includes(c))"), 'written down'); return p;
    }),
    kept('gallery'), kept('divide'), kept('pool'),
  ];
}
