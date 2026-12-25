// A pretend player. It goes through the whole game with real key presses or real clicks, and nothing else: it reads where
// things are, as eyes would, but never moves Vinay, opens a puzzle or changes the story itself.
// `wait(seconds)` is either the stepped clock of the tests or real time, for a recording.
export function makePlayer(p, { mouse = false, wait, read = async () => {}, log = () => {}, skip = true }) {
  const K = (f, a) => p.evaluate(f, a), S = q => K(q => __koneru.story.S[q], q), at = () => K(() => __koneru.at), speaking = () => K(() => __koneru.talking());
  const size = p.viewportSize(), until = async (what, f, secs = 25, a) => { for (let t = 0; t < secs; t += .25) { if (await K(f, a)) return true; await wait(.25); } throw new Error('waited in vain for ' + what); };
  const talk = async () => { for (let n = 0; n < 160 && await speaking(); n++) { await read(); if (mouse) await p.mouse.click(size.width / 2, size.height - 60); else await p.keyboard.press('e'); await p.waitForTimeout(90); } };
  let down = [];
  const hold = async keys => { for (const k of down) if (!keys.includes(k)) await p.keyboard.up(k); for (const k of keys) if (!down.includes(k)) await p.keyboard.down(k); down = keys; };
  const eight = [['d'], ['s', 'd'], ['s'], ['s', 'a'], ['a'], ['a', 'w'], ['w'], ['w', 'd']], dirs = [[1, -1], [1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1]];
  // walk there: by key, one leg of the way after another; by mouse, clicking on the ground, nearer and nearer
  async function walk(x, y, near = .35, stop = () => false) {
    for (let n = 0; n < 420; n++) {
      if (await speaking()) { await hold([]); await talk(); } if (await stop()) break;
      const g = await K(([x, y]) => { const k = __koneru, q = k.player, r = k.world.route(q.x, q.y, x, y) || [[x, y]]; const leg = r.find(v => Math.hypot(v[0] - q.x, v[1] - q.y) > .3) || [x, y]; return { d: Math.hypot(q.x - x, q.y - y), dx: leg[0] - q.x, dy: leg[1] - q.y, to: k.toPage(x, y), still: q.move < .05, at: k.at, control: k.control }; }, [x, y]);
      if (g.d < near) break; if (!g.control) { await hold([]); await wait(.3); continue; }
      if (mouse) { if (g.still) { // bare ground, as a person would: not something that can be used
        const bare = await K(([px, py]) => { const k = __koneru, near = (x, y) => k.story.things.some(t => { if (!k.story.available(t)) return false; const a = t.at(), q = k.toPage(a[0], a[1], a[2] * .45), one = k.toPage(1, 1, 0), two = k.toPage(1, 1, 1), px = Math.abs(one[1] - two[1]) / 10; return Math.hypot(q[0] - x, q[1] - y) < 19 * px; }); for (let r = 0; r < 190; r += 14) for (let a = 0; a < 6.2; a += .8) { const x = px + Math.cos(a) * r, y = py + Math.sin(a) * r; if (!near(x, y)) return [x, y]; } return [px, py]; }, g.to); g.to = bare; } if (g.still) await p.mouse.click(Math.max(30, Math.min(size.width - 30, g.to[0])), Math.max(80, Math.min(size.height - 30, g.to[1]))); await wait(.4); }
      else { const l = Math.hypot(g.dx, g.dy), best = dirs.map((d, i) => [(d[0] * g.dx + d[1] * g.dy) / Math.hypot(...d) / l, i]).sort((a, b) => b[0] - a[0])[0][1]; await hold(eight[best]); await wait(g.d < 1.2 ? .05 : .1); }
    }
    await hold([]);
  }
  // go to a thing and use it: click on it, or walk up until its prompt shows and press E
  async function use(id) {
    await talk();
    const info = () => K(id => { const k = __koneru, t = k.story.things.find(q => q.id === id), a = t.at(), s = t.stand || [a[0], a[1] + .9]; return { s, on: k.toPage(a[0], a[1], a[2] * .45), near: k.near }; }, id);
    if (mouse) for (let n = 0; n < 9; n++) { const { on } = await info(), x = Math.max(60, Math.min(size.width - 60, on[0])), y = Math.max(86, Math.min(size.height - 60, on[1])); await p.mouse.click(x, y); if (Math.abs(x - on[0]) < 30 && Math.abs(y - on[1]) < 30) { await wait(.3); for (let t = 0; t < 40 && await K(() => !!__koneru.going && !__koneru.talking()); t++) await wait(.25); return wait(.4); } await wait(1.6); }
    const { s } = await info(); await walk(...s, .3, async () => (await info()).near === id && !await K(id => ['put', 'desk'].includes(id), id));
    for (let n = 0; n < 12 && (await info()).near !== id; n++) { const g = await K(id => { const k = __koneru, a = k.story.things.find(q => q.id === id).at(); return [a[0] - k.player.x, a[1] - k.player.y]; }, id), best = dirs.map((d, i) => [(d[0] * g[0] + d[1] * g[1]) / Math.hypot(...d), i]).sort((a, b) => b[0] - a[0])[0][1]; await hold(eight[best]); await wait(.08); await hold([]); await wait(.1); }
    if ((await info()).near !== id) throw new Error(`no prompt for ${id}: ${(await info()).near} at ${await K(() => [__koneru.player.x.toFixed(1), __koneru.player.y.toFixed(1)].join())}`);
    await p.keyboard.press('e'); await wait(.4);
  }
  const press = async (sel, key) => { if (mouse) await p.click(sel); else { await p.focus(sel); await p.keyboard.press(key || 'Enter'); } await p.waitForTimeout(60); };
  const step = async s => { for (let n = 0; n < 120; n++) { await talk(); if (await K(s => __koneru.story.S.step === s && !__koneru.talking() && !__koneru.player.job, s)) return; await wait(.25); } throw new Error('never came to ' + s); }, opened = sel => p.waitForSelector(sel + '[open]', { timeout: 9000 }), shut = () => p.waitForFunction(() => !__koneru.paused, null, { timeout: 12000 });
  const settle = async (what, f) => { for (let n = 0; n < 400; n++) { await talk(); if (await K(f)) return; await wait(.3); } throw new Error('never came to ' + what); };

  const parts = {
    async village() {
      log('village'); await until('control', () => __koneru.control, 40); await wait(2); await use('kavya'); await settle('the boat', () => __koneru.story.S.step === 'boat' && __koneru.story.S.boat.mode === 'reed' && !__koneru.story.busy());
      for (let n = 0; n < 3 && await S('board') === 'basin'; n++) { await use('board'); await wait(1.2); } await wait(2); await use('choke'); await settle('the slab', () => __koneru.story.S.step === 'slab' && !__koneru.story.busy()); log('the water came back'); await wait(1.5); await use('slab'); await settle('Amma', () => __koneru.story.S.step === 'amma'); await wait(8);
      await use('amma'); await talk(); if (await S('step') === 'amma') { await use('dev'); await talk(); } if (await S('step') === 'amma') { await use('amma'); await talk(); } await step('house'); await wait(3); await use('door'); await until('the house', () => __koneru.at === 'house' && __koneru.control, 12);
    },
    async house() {
      log('house'); await wait(1); await talk(); if (await S('step') === 'enter') await use('amma'); await talk(); await step('diary'); await use('desk'); await talk(); await step('box'); await use('box'); await talk(); await opened('#box-view'); await wait(.6);
      await press('#box-lid'); await press('#box-read'); await wait(1.5); for (const [k, n] of [[0, 2], [1, 2], [2, 3]]) for (let i = 0; i < n; i++) { await press('#disc-' + k); await wait(.25); } await press('#box-lid'); await wait(1); for (let i = 0; i < 3; i++) { await press('#box-knock'); await wait(.35); }
      await p.waitForSelector('#box-view:not([open])', { state: 'attached', timeout: 9000 }); await wait(.4); await talk(); await step('well'); await use('door'); await until('outside', () => __koneru.at === 'velaneri' && __koneru.control, 12);
      await use('well'); await settle('evening', () => __koneru.story.S.step === 'done' && !__koneru.story.busy()); await use('door'); await until('home', () => __koneru.at === 'house' && __koneru.control, 12); await wait(.6); await talk(); await step('lamp'); if (!await S('lamp')) await use('lamp'); const film = () => K(() => __koneru.mode === 'film'); for (let n = 0; n < 12 && !await film(); n++) { await talk(); await wait(.2); }
      if (!await film()) { await use('amma'); await talk(); } await until('the story', () => __koneru.mode === 'film', 10); log('Amma’s story'); if (skip) await p.click('#skip'); else await until('the end of it', () => __koneru.mode === 'play', 120); await wait(.6); await talk(); await step('plate'); await use('door'); await until('the field', () => __koneru.at === 'field' && __koneru.control, 12);
    },
    async field() {
      log('field'); await wait(3); await use('suri'); await talk(); await step('boars'); let last = '', stuck = 0;
      for (let n = 0; n < 140 && await S('step') === 'boars'; n++) { // round to the far side of the nearest, then towards the gap
        const g = await K(() => { const k = __koneru, q = k.player, b = k.story.S.boars.filter(b => !b.out).sort((a, b) => Math.hypot(a.x - q.x, a.y - q.y) - Math.hypot(b.x - q.x, b.y - q.y))[0]; if (!b) return null; const a = Math.atan2(b.y + 7.9, b.x + 3.1), at = r => [b.x + Math.cos(a) * r, b.y + Math.sin(a) * r], off = Math.hypot(...at(1.5).map((v, i) => v - [q.x, q.y][i])); return { to: off > 2 ? at(2.4) : at(.4), left: k.story.S.boars.filter(b => !b.out).length }; }); if (!g) { await wait(.4); continue; }
        const G = [Math.max(-9.6, Math.min(4.6, g.to[0])), Math.max(-6.4, Math.min(5.4, g.to[1]))]; await walkBit(G); const now = String(g.left); stuck = now === last ? stuck + 1 : 0; last = now;
      }
      await settle('the boars out', () => __koneru.story.S.step === 'tracks'); log('boars out'); await wait(2); await use('tracks'); await talk(); await step('hill'); await use('hill'); await until('the fork', () => __koneru.at === 'fork' && __koneru.control, 12);
    },
    async fork() {
      log('fork'); await walk(-.2, 1, .5, async () => await S('step') !== 'up'); await until('the leaf', () => __koneru.story.S.step === 'leaf', 6); await wait(3); await use('leaf'); await talk(); await step('listen'); await wait(3);
      for (const c of ['crack0', 'crack2', 'crack1']) { await use(c); await settle('an answer', () => !__koneru.player.job && !__koneru.talking()); } await step('tap'); await use('crack1'); await settle('three back', () => __koneru.story.S.step === 'roots'); await use('roots'); await talk(); await until('the valley', () => __koneru.at === 'valley' && __koneru.control, 14);
    },
    async valley() {
      log('valley'); await wait(3); await walk(0, -.6, .5); await until('the bridge', () => ['cross', 'door'].includes(__koneru.story.S.step), 8); await walk(0, -5.6, .5); await until('across', () => __koneru.story.S.step === 'door', 8); await wait(2.5); await use('gap'); await talk(); await step('compass'); await wait(.4);
      const free = () => until('his hands', () => !__koneru.story.busy() && !__koneru.player.job, 14); await use('gap'); await free(); await talk();
      for (const id of ['round', 'thick', 'flat']) { await use(id); await wait(1); await talk(); if (await S('hands') !== id) await use(id); await free(); await use('gap'); await free(); await talk(); if (id === 'thick') { await walk(-1.8, -6.9, .4); await wait(.6); if (mouse) { const a = await K(() => { const t = __koneru.story.things.find(t => t.id === 'put').at(); return __koneru.toPage(t[0], t[1], t[2] * .45); }); await p.mouse.click(...a); } else await p.keyboard.press('e'); await free(); } }
      await use('gap'); await free(); await talk(); await step('open'); await wait(1.6); await use('door'); await until('the cave', () => __koneru.at === 'cave' && __koneru.control, 12);
    },
    async cave() {
      log('cave'); await wait(1.5); await use('cord'); await talk(); await use('bundle'); await settle('the page', () => __koneru.story.S.step === 'page'); await use('pages'); await opened('#pages-view'); await p.waitForTimeout(300);
      const art = await p.locator('#pages-art').boundingBox(), q = art.width / 240, drag = async (x, y, dx, dy) => { await p.mouse.move(art.x + x * q, art.y + y * q); await p.mouse.down(); await p.mouse.move(art.x + (x + dx) * q, art.y + (y + dy) * q, { steps: 25 }); await p.mouse.up(); await p.waitForTimeout(200); }, keys = async (k, n) => { for (let i = 0; i < n; i++) { await p.keyboard.press(k); await p.waitForTimeout(40); } };
      if (mouse) { for (let k = 0; k < 4; k++) await p.click('#pages-left'); await drag(40, 90, 38, -20); } else { await keys('q', 4); await keys('ArrowRight', 7); await keys('ArrowUp', 4); }
      await p.waitForFunction(() => __koneru.story.S.step === 'map' && document.querySelector('#pages-note').textContent.startsWith('Now'), null, { timeout: 12000 }); await p.waitForTimeout(400);
      if (mouse) { for (let k = 0; k < 4; k++) await p.click('#pages-left'); await drag(120, 60, -26, 22); } else { await keys('q', 4); await keys('a', 7); await keys('s', 6); }
      await p.waitForSelector('#pages-lift', { state: 'visible', timeout: 6000 }); await read(3); await press('#pages-lift'); await read(3); await press('#pages-leave'); await shut(); await wait(.4); await talk(); await until('footprints', () => __koneru.story.S.step === 'follow' && !__koneru.story.busy(), 20);
      log('the stranger'); await walk(3.4, -11, .4, () => S('scene')); await until('her', () => __koneru.talking(), 14); await talk(); for (let n = 0; n < 200 && !await S('waits'); n++) { await wait(.3); await talk(); }
      await wait(1.5); await use('arch'); await until('the passage', () => __koneru.at === 'passage' && __koneru.control, 12);
    },
    async passage() {
      log('passage'); await wait(2); await walk(-3.6, -1.1, .4, async () => await S('step') !== 'follow' || await S('scene')); await until('the edge', () => __koneru.talking() || __koneru.story.S.step === 'road', 14); await step('road'); await wait(1.5);
      await use('channel'); await talk(); await wait(.6); await use('carving'); await talk(); await wait(.6); await use('wheel'); await talk(); await wait(.6); await use('wheel'); log('the feeder'); await until('the water', () => __koneru.story.S.met.joined, 30);
      await until('her across', () => __koneru.talking() || __koneru.story.S.step === 'done', 30); await step('done'); await wait(2); await talk(); log('end');
    },
    // from here on the chapters that follow. `calmed` waits until nobody speaks and nothing plays by itself
    async gallery() {
      await use('on'); await arrive('gallery'); await walk(-4, 0, .6, () => S('met').then(m => !!m.came)); await calmed(); await use('drum'); await talk(); await use('wheel'); await settle('a full cistern', () => __koneru.story.S.bar > .9); await calmed(); await use('wheel'); await settle('that it takes two', () => __koneru.story.S.step === 'both'); await calmed();
      await use('wheel'); await settle('a full cistern again', () => __koneru.story.S.bar > .9 && !__koneru.story.busy()); await use('hold'); await settle('her hand on it', () => __koneru.story.S.step === 'held' && !__koneru.story.busy()); await use('wheel'); await settle('the door', () => __koneru.story.S.step === 'done' && !__koneru.story.S.scene); await calmed(); await use('way'); await arrive('divide');
    },
    async divide() {
      await walk(-5.6, -.6, .9); await wait(1); await calmed(); await use('turn'); await settle('her fading', () => __koneru.story.S.step === 'lost' && !__koneru.story.S.scene && !__koneru.player.job); await wait(1); await talk(); await use(mouse ? 'west' : 'east'); await settle('her back', () => __koneru.story.S.step !== 'lost'); await calmed(); await walk(6.6, -2.6, .5); await settle('both across', () => __koneru.story.S.step === 'done' && Math.hypot(__koneru.people.stranger.x - __koneru.player.x, __koneru.people.stranger.y - __koneru.player.y) < 4); await calmed(); await use('way'); await arrive('pool');
    },
    async pool() {
      await walk(-6.2, -2, .4, () => S('scene')); await settle('the boat', () => __koneru.story.S.step === 'survey' && !__koneru.story.busy()); await use('paper'); await opened('#desk-view'); for (let k = 0; k < 9 && !/North on north/.test(await p.textContent('#desk-note')); k++) { await p.keyboard.press('q'); await p.waitForTimeout(60); } await p.waitForTimeout(300); if (await p.locator('#desk-view[open]').count()) await press('#desk-leave'); await wait(.4); await settle('the sluices', () => __koneru.story.S.step === 'open' && !__koneru.story.busy());
      await use('east'); await settle('what it kept', () => __koneru.story.S.step === 'pipe' && !__koneru.story.busy()); await use('photo'); await settle('the call', () => __koneru.story.S.step === 'call' && !__koneru.story.busy()); await use('call'); await settle('the way up', () => __koneru.story.S.step === 'leave' && !__koneru.story.busy()); await use('rungs'); await arrive('stand');
    },
    async stand() {
      await wait(3); await calmed(); await use('kavya'); await calmed(); for (const id of ['suri', 'basha', 't2214', 't4490', 't3071']) { await use(id); await calmed(); } await paper('books', [[40, 90], [40, 102], [40, 114], [20, 100], [54, 100]]); await calmed(); for (let n = 0; n < 4 && !await can('dusk'); n++) { await use('kavya'); await calmed(); } await use('dusk'); await arrive('yard');
    },
    async yard() { // past a man with a torch. If he is seen he is walked back, and tries again
      const past = async (id, ok, f) => { for (let n = 0; n < 12 && !await K(f); n++) { await calmed(); try { await use(id); } catch (e) { if (n > 9) throw e; } await wait(1); } await settle(ok, f); };
      await wait(1); await calmed(); await past('village', 'the village hatch shut', () => !__koneru.story.S.open.village); await past('village', 'and open', () => !!__koneru.story.S.open.village); await past('works', 'the works hatch shut', () => !!__koneru.story.S.met.up); await past('works', 'the needles', () => __koneru.story.S.step === 'hut'); await calmed();
      await paper('desk', [[150, 25], [150, 60], [150, 60], [150, 60], [150, 107]]); await calmed(); await use('send'); await calmed(); await use('door'); await arrive('lesson');
    },
    async lesson() { for (let r = 0; r < 3; r++) { await settle('a round', () => !!(__koneru.story.S.spar && __koneru.story.S.spar.on)); await bout(); await wait(1); } await settle('the yard again', () => __koneru.at === 'yard'); await settle('the bout', () => !!(__koneru.story.S.spar && __koneru.story.S.spar.on)); await bout(); await calmed(); for (const id of ['shutter', 'radio', 'down']) { await settle(id, id === 'shutter' ? () => __koneru.story.available(__koneru.story.things.find(t => t.id === 'shutter')) : id === 'radio' ? () => __koneru.story.available(__koneru.story.things.find(t => t.id === 'radio')) : () => __koneru.story.available(__koneru.story.things.find(t => t.id === 'down'))); await use(id); await calmed(); } await arrive('court'); },
    async court() {
      await settle('the pillars', () => __koneru.story.S.step === 'turn' && !__koneru.story.busy()); await use('shrine'); await calmed(); await use('lever'); await calmed(); await wait(2); await walk(6.6, -2.4, .5); await wait(1.5); await use('her'); await calmed(); await use('ask'); await wait(2); await calmed(); for (const [id, want] of [['p0', 0], ['p1', 1], ['p2', 2]]) for (let n = 0; n < 5 && (await S('at'))[want] !== want; n++) { await use(id); await wait(1.4); }
      await calmed(); await use('lever'); await settle('the wall', () => __koneru.story.S.step === 'known' && !__koneru.story.busy()); await use('known'); await settle('the way on', () => __koneru.story.S.step === 'on' && !__koneru.story.busy()); await use('on'); await arrive('gate');
    },
    async gate() {
      const spar = () => settle('the bout', () => !!(__koneru.story.S.spar && __koneru.story.S.spar.on)); await wait(1.5); await calmed(); await use('talkDev'); await spar(); await bout(); await settle('the first latch', () => __koneru.story.S.step === 'latch' && !__koneru.story.busy()); await use('latch1'); await settle('the wheel', () => __koneru.story.S.step === 'relief' && !__koneru.story.S.scene && !__koneru.story.busy()); await use('relief');
      await settle('both hands on it', () => __koneru.story.S.held); await wait(2); if (mouse) { const [x, y] = await K(() => { const a = __koneru.story.things.find(t => t.id === 'letgo').at(); return __koneru.toPage(a[0], a[1], a[2] * .45); }); await p.mouse.click(x, y); } else await p.keyboard.press('e'); await spar(); await bout(); await settle('the last latch', () => __koneru.story.S.step === 'pin' && !__koneru.story.busy()); await use('latch2'); await settle('his hand', () => __koneru.story.S.step === 'fall' && !__koneru.story.busy()); await use('catch');
      await settle('Kavya', () => __koneru.story.S.step === 'after' && !__koneru.story.busy() && __koneru.story.available(__koneru.story.things.find(t => t.id === 'kavya'))); await use('kavya'); await settle('the way out', () => __koneru.story.S.step === 'out' && !__koneru.story.busy()); await use('out'); await arrive('village');
    },
    async last() {
      log('village again'); await settle('the water', () => __koneru.story.S.step === 'share' && !__koneru.story.busy()); await use('board'); await settle('one side', () => !__koneru.story.busy()); await wait(5); await calmed(); if (await S('step') === 'share') { await use('board'); await settle('both sides', () => __koneru.story.S.step === 'lane' && !__koneru.story.busy()); } await use('lane'); await arrive('meadow'); await calmed(); await use('gate'); await settle('the field', () => __koneru.story.S.step === 'meet' && !__koneru.story.busy()); await use('her'); await settle('goodbye', () => __koneru.story.S.step === 'follow' && !__koneru.story.busy());
      await walk(8.4, 2, .4, async () => await S('step') === 'free'); await settle('the last bend', () => __koneru.story.S.step === 'free' && !__koneru.story.busy()); await use('free'); await settle('home', () => __koneru.story.S.step === 'home' && !__koneru.story.busy()); await use('home'); await until('home', () => __koneru.at === 'home', 14); log('home'); await wait(1); if (await S('step') === 'in') { await calmed(); if (await S('step') === 'in') await use('amma'); } await settle('the pot', () => __koneru.story.S.step === 'pot' && !__koneru.story.busy()); await use('pot'); await calmed(); await use('spout'); await settle('the pipe', () => __koneru.story.S.step === 'tap' && !__koneru.story.busy());
      for (let k = 0; k < 3; k++) { await settle('his hand free', () => __koneru.story.available(__koneru.story.things.find(t => t.id === 'pipe'))); await use('pipe'); } for (let n = 0; n < 200 && await K(() => __koneru.mode) === 'play'; n++) { await wait(.3); await talk(); } log('the ending'); if (skip) await p.click('#skip'); for (let n = 0; n < 400 && !await p.locator('#finale').count(); n++) await wait(.5); log('the names');
    },
  };
  const calmed = () => settle('a quiet moment', () => !!__koneru.story && __koneru.control && !__koneru.story.busy() && !__koneru.player.job && !__koneru.story.S.scene), can = id => K(id => { const s = __koneru.story, t = s.things.find(q => q.id === id); return !!t && !!s.available(t); }, id);
  async function arrive(at) { for (let t = 0; t < 40; t += .3) { if (await K(at => __koneru.at === at && __koneru.mode === 'play' && __koneru.control, at)) { log(at); return wait(.6); } await wait(.3); await p.waitForTimeout(20); await talk(); } throw new Error('never came to ' + at); }
  const paper = async (id, taps) => { await use(id); await opened('#desk-view'); await p.waitForTimeout(200); const c = await p.locator('#desk-art').boundingBox(); for (const [x, y] of taps) { await read(1); await p.mouse.click(c.x + x / 240 * c.width, c.y + y / 136 * c.height); await p.waitForTimeout(90); } await p.waitForTimeout(400); if (await p.locator('#desk-view[open]').count()) await press('#desk-leave'); await wait(.4); };
  // watches the mark on the ground: guards the wide swing, steps out of the straight one, and pushes when there is an opening
  async function bout() {
    let went = 0; for (let n = 0; n < 1500; n++) {
      const f = await K(() => { const F = __koneru.story && __koneru.story.S.spar, q = __koneru.player; if (!F || !F.on) return null; const foe = F.foe || Object.values(__koneru.people).find(o => o !== q && Math.abs(Math.hypot(o.x - q.x, o.y - q.y)) < 5), a = F.yaw + Math.PI / 2, side = r => __koneru.world.free(q.x + Math.cos(a) * r, q.y + Math.sin(a) * r), s = side(1.2) && side(.6) ? 1 : -1; return { open: F.opening(), can: F.can(), wind: F.state === 'wind', late: F.t > F.wind * .35, kind: F.kind, cool: F.cool, off: [Math.cos(a) * s, Math.sin(a) * s], to: [q.x + Math.cos(a) * s * 1.6, q.y + Math.sin(a) * s * 1.6], id: (__koneru.story.things.find(t => t.kind === 'use' && __koneru.story.available(t)) || {}).id }; });
      if (!f) break; const hit = async () => { if (!mouse) return p.keyboard.press('e'); const at = f.id && await K(id => { const a = __koneru.story.things.find(t => t.id === id).at(); return __koneru.toPage(a[0], a[1], a[2] * .45); }, f.id); if (at) await p.mouse.click(...at); };
      if (f.open) { await hold([]); await hit(); } else if (f.wind && f.kind === 'wide' && f.t !== 0 && f.late && f.cool <= 0) { await hold([]); await hit(); } else if (f.wind && f.kind !== 'wide') { if (!went) { went = 1; if (mouse) { const [x, y] = await K(v => __koneru.toPage(...v), f.to); await p.mouse.click(x, y); } else { const best = dirs.map((d, i) => [(d[0] * f.off[0] + d[1] * f.off[1]) / Math.hypot(...d), i]).sort((a, b) => b[0] - a[0])[0][1]; await hold(eight[best]); } } } else if (!f.wind) { went = 0; await hold([]); }
      await wait(.1);
    } await hold([]);
  }
  async function walkBit(to) { // a second or so of walking in the open, without stopping for anything
    if (mouse) { const g = await K(to => __koneru.toPage(...to), to); await p.mouse.click(Math.max(30, Math.min(size.width - 30, g[0])), Math.max(80, Math.min(size.height - 30, g[1]))); return wait(.5); }
    const g = await K(to => { const k = __koneru, q = k.player, r = k.world.route(q.x, q.y, ...to) || [to], leg = r.find(v => Math.hypot(v[0] - q.x, v[1] - q.y) > .3) || to; return [leg[0] - q.x, leg[1] - q.y]; }, to), best = dirs.map((d, i) => [(d[0] * g[0] + d[1] * g[1]) / Math.hypot(...d), i]).sort((a, b) => b[0] - a[0])[0][1]; await hold(eight[best]); await wait(.25); await hold([]);
  }
  return { ...parts, use, walk, talk, wait, hold, step, until };
}
