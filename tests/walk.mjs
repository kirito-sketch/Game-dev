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
      if (mouse) { if (g.still) await p.mouse.click(Math.max(30, Math.min(size.width - 30, g.to[0])), Math.max(80, Math.min(size.height - 30, g.to[1]))); await wait(.4); }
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
  const settle = async (what, f) => { for (let n = 0; n < 120; n++) { await talk(); if (await K(f)) return; await wait(.3); } throw new Error('never came to ' + what); };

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
      await until('her across', () => __koneru.talking() || __koneru.story.S.step === 'done', 30); await step('done'); await until('the end card', () => document.getElementById('end-card').open, 14); log('end');
    },
  };
  async function walkBit(to) { // a second or so of walking in the open, without stopping for anything
    if (mouse) { const g = await K(to => __koneru.toPage(...to), to); await p.mouse.click(Math.max(30, Math.min(size.width - 30, g[0])), Math.max(80, Math.min(size.height - 30, g[1]))); return wait(.5); }
    const g = await K(to => { const k = __koneru, q = k.player, r = k.world.route(q.x, q.y, ...to) || [to], leg = r.find(v => Math.hypot(v[0] - q.x, v[1] - q.y) > .3) || to; return [leg[0] - q.x, leg[1] - q.y]; }, to), best = dirs.map((d, i) => [(d[0] * g[0] + d[1] * g[1]) / Math.hypot(...d), i]).sort((a, b) => b[0] - a[0])[0][1]; await hold(eight[best]); await wait(.25); await hold([]);
  }
  return { ...parts, use, walk, talk, wait, hold, step, until };
}
