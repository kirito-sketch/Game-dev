// Water as the game understands it: channels, gates, where the water has got to, and which way it runs. Nothing here draws.
// A network is a set of channels cut into short lengths. Every step, water is found again from its springs through whatever is
// open and already wet. Lengths it can reach fill, one after another; lengths it can no longer reach empty from the break onward.
// The same moves always give the same water: it goes by fixed steps and uses no chance. See docs/CHAPTER-3-PROTOTYPES.md.
export const CELL = .25, DEPTH = .34, BRIM = .09, WET = .3;
// Three kinds of water, for whoever has to get over it. depth: how far down its bed is; brim: how far down its surface lies when full.
//   shallow  waded through. deep  needs a bridge or stones, whatever its level. current  waded only once it has been turned away or held
export const KINDS = { shallow: { depth: DEPTH, brim: BRIM }, deep: { depth: .66, brim: .22 }, current: { depth: .4, brim: .1 } };
const STEP = 1 / 30, START = .15, SMALL = .02;

// channels: { id: { path: [[x, y], ...], width, kind, z } }. Ends that touch another channel at the same height z are joined to it.
// falls: [{ id, from: [channel, distance], to: [channel, distance] }]. Water goes down it and never back up; while it runs, both ends are one water.
// springs: [{ id, on: [channel, distance along], shut }]. outlets: [[channel, distance]], where water leaves.
// gates: [{ id, open, ways: [[channel, distance], ...] }]. One way: open lets water by. Two ways: it goes by the first or by the second.
// A gate is sealed: shut, it parts the water on its two sides. With grate: true it is only bars, and water always goes through.
export function makeWater({ channels, springs, outlets = [], gates = [], falls = [], speed = 2, ebb = 1.1 }) {
  const cells = [], reach = {}, ids = Object.keys(channels);
  for (const id of ids) {
    const { path, width, kind = 'shallow', z = 0 } = channels[id], legs = path.slice(1).map((q, k) => Math.hypot(q[0] - path[k][0], q[1] - path[k][1])), long = legs.reduce((a, b) => a + b, 0), n = Math.round(long / CELL), first = cells.length;
    for (let k = 0; k <= n; k++) {
      let s = long * k / n, leg = 0; while (leg < legs.length - 1 && s > legs[leg]) s -= legs[leg++];
      const [ax, ay] = path[leg], [bx, by] = path[leg + 1], u = s / legs[leg];
      cells.push({ i: cells.length, id, s: long * k / n, x: ax + (bx - ax) * u, y: ay + (by - ay) * u, dx: (bx - ax) / legs[leg], dy: (by - ay) / legs[leg], half: width / 2, kind, z, depth: KINDS[kind].depth, links: [] });
      if (k) join(cells.length - 2, cells.length - 1);
    }
    reach[id] = { first, last: cells.length - 1, long };
  }
  function join(a, b) { if (!cells[a].links.includes(b)) { cells[a].links.push(b); cells[b].links.push(a); } }
  for (const id of ids) for (const end of [reach[id].first, reach[id].last]) {
    let best = -1, bd = .2; for (const c of cells) if (c.id !== id && c.z === cells[end].z) { const d = Math.hypot(c.x - cells[end].x, c.y - cells[end].y); if (d < bd) { bd = d; best = c.i; } }
    if (best >= 0) join(end, best);
  }
  const N = cells.length, cellOn = ([id, s]) => reach[id].first + Math.round(Math.max(0, Math.min(1, s / reach[id].long)) * (reach[id].last - reach[id].first));
  const uphill = new Set(), drops = falls.map(f => { const a = cellOn(f.from), b = cellOn(f.to); join(a, b); uphill.add(b * N + a); return { id: f.id, a, b }; }); // from its foot, nothing climbs a fall
  const level = new Float32Array(N), damp = new Float32Array(N), flow = new Float32Array(N), foam = new Float32Array(N), sign = new Int8Array(N).fill(1);
  const up = new Int32Array(N).fill(-2), rank = new Int32Array(N), wait = new Float32Array(N), held = new Uint8Array(N), region = new Int32Array(N).fill(-1), queue = new Int32Array(N), out = new Uint8Array(N), runs = new Uint8Array(N);
  for (const o of outlets) out[cellOn(o)] = 1;
  const heads = springs.map(q => ({ id: q.id, cell: cellOn(q.on), on: !q.shut }));
  const doors = gates.map(g => ({ id: g.id, grate: !!g.grate, first: Number(!!g.open), to: Number(!!g.open), at: Number(!!g.open), ways: g.ways.map(w => { const b = cellOn(w), a = b - 1, c = cells[b]; return { a, b, x: (cells[a].x + c.x) / 2, y: (cells[a].y + c.y) / 2, dx: c.dx, dy: c.dy, half: c.half, z: c.z, depth: c.depth }; }) }));
  const lets = (g, k) => g.grate || (g.ways.length > 1 ? k ? g.at > .65 : g.at < .35 : g.at > .3); // half way over, a turning gate lets nothing by
  const shut = new Set(), edge = (a, b) => a < b ? a * N + b : b * N + a;
  let barred = ''; function look() { shut.clear(); for (const g of doors) g.ways.forEach((w, k) => { if (!lets(g, k)) shut.add(edge(w.a, w.b)); }); const now = [...shut].join(); if (now === barred) return false; barred = now; return true; }
  const net = {
    cells, level, damp, flow, foam, sign, held, region, up, heads, doors, drops, reach, version: 0, time: 0, settled: false,
    gate: id => doors.find(g => g.id === id), spring: id => heads.find(h => h.id === id), cellOn,
    set(id, open) { const g = net.gate(id); g.to = Number(!!open); net.settled = false; },
    turn(id) { net.set(id, !net.gate(id).to); return !!net.gate(id).to; },
    feed(id, on) { net.spring(id).on = !!on; net.settled = false; },
    // somebody keeps what is there from running off. Only wet lengths can be held; true if there were any
    hold(names) { let any = false; for (const c of cells) if (names.includes(c.id) && level[c.i] > WET) { held[c.i] = 1; any = true; } net.settled = false; return any; },
    release() { held.fill(0); net.settled = false; }, get holding() { return held.includes(1); },
    update(dt) { let left = (net.left || 0) + dt, n = 0; while (left >= STEP - 1e-9 && n++ < 8) { tick(); left -= STEP; } net.left = Math.min(Math.max(left, 0), STEP); },
    settle() { for (const g of doors) g.at = g.to; for (let n = 0; n < 3600 && !(net.settled && n > 2); n++) tick(); damp.forEach((v, i) => { if (level[i] < SMALL) damp[i] = 0; }); return net; },
    // one word for how a length looks: dry, damp, filling, draining, flowing, still, held
    state(i) { const v = level[i]; if (v < SMALL) return damp[i] > .15 ? 'damp' : 'dry'; if (held[i] && up[i] === -2) return 'held'; if (up[i] === -2) return 'draining'; return v < .9 ? 'filling' : flow[i] > .5 ? 'flowing' : 'still'; },
    way(i) { const c = cells[i]; return [c.dx * sign[i], c.dy * sign[i]]; }, // which way it runs
    near(x, y, far = 9, ok = null) { let best = -1, bd = far; for (const c of cells) { if (ok && !ok(c.i)) continue; const d = Math.max(0, Math.hypot(c.x - x, c.y - y) - c.half); if (d < bd) { bd = d; best = c.i; } } return best; },
    wetAt(x, y) { const i = net.near(x, y, .001); return i >= 0 && level[i] > WET; },
    lives: i => level[i] > WET && (up[i] !== -2 || held[i] === 1), // fed by a spring, or held by somebody. Anything else is only what has been left behind
    linger: null, // [x, y, r]: the last of the water stays here for as long as this is set
    // what this length is to somebody on foot just now: a current with nothing running in it is only shallow water
    kind(i) { const c = cells[i]; return c.kind !== 'current' ? c.kind : level[i] > .35 && flow[i] > .3 ? 'current' : 'shallow'; },
    pours(id) { const d = drops.find(q => q.id === id); return held[d.a] || level[d.a] < START ? 0 : level[d.a]; }, // how much is coming over a fall
    joined(a, b) { return region[a] >= 0 && region[a] === region[b]; },
    snapshot: () => ({ gates: Object.fromEntries(doors.map(g => [g.id, g.to])), springs: Object.fromEntries(heads.map(h => [h.id, h.on])), held: [...new Set(cells.filter(c => held[c.i]).map(c => c.id))] }),
    // what was held is filled first as it was, because by now its own water may be shut off
    restore(d) {
      const map = v => v && typeof v === 'object' ? v : {}, g = map(d && d.gates), s = map(d && d.springs), h = d && Array.isArray(d.held) ? d.held.filter(id => reach[id]) : [];
      for (const q of doors) if (q.id in g) q.to = Number(!!g[q.id]); for (const q of heads) if (q.id in s) q.on = !!s[q.id];
      level.fill(0); damp.fill(0); held.fill(0); for (const c of cells) if (h.includes(c.id)) { level[c.i] = 1; damp[c.i] = 1; held[c.i] = 1; } return net.settle();
    },
  };
  function find() { // from every spring, through what is open and wet. The nearest spring by water wins; ties go to the first one listed
    const was = up.slice(); let a = 0, b = 0; up.fill(-2);
    for (const h of heads) if (h.on && up[h.cell] === -2) { up[h.cell] = -1; rank[h.cell] = 0; queue[b++] = h.cell; }
    while (a < b) { const c = queue[a++]; if (level[c] < START) continue; for (const n of cells[c].links) if (up[n] === -2 && !shut.has(edge(c, n)) && !uphill.has(c * N + n)) { up[n] = c; rank[n] = rank[c] + 1; queue[b++] = n; } }
    let least = 1e9; for (let i = 0; i < N; i++) if (up[i] === -2 && was[i] !== -2) least = Math.min(least, rank[i]);
    for (let i = 0; i < N; i++) if (up[i] === -2 && was[i] !== -2) wait[i] = (rank[i] - least) * CELL / ebb; // the furthest from the break empties last
    runs.fill(0); // does it lead anywhere? Worked out from the far end back
    for (let k = b - 1; k >= 0; k--) { const c = queue[k]; let r = out[c]; for (const n of cells[c].links) if (!shut.has(edge(c, n)) && !uphill.has(c * N + n) && (uphill.has(n * N + c) || level[n] < .9 || up[n] === c && runs[n])) r = 1; runs[c] = r; } // over a fall it always gets away
    for (let k = 0; k < b; k++) { const c = queue[k], q = up[c], me = cells[c]; let s = sign[c]; if (q >= 0) s = cells[q].id === me.id ? q < c ? 1 : -1 : c === reach[me.id].last ? -1 : 1; else if (q === -1) s = c === reach[me.id].last ? -1 : 1; if (s !== sign[c]) { sign[c] = s; flow[c] = 0; } }
  }
  function tick() {
    let moving = false; net.time += STEP;
    for (const g of doors) if (g.at !== g.to) { g.at = g.to > g.at ? Math.min(g.to, g.at + STEP * 1.4) : Math.max(g.to, g.at - STEP * 1.4); moving = true; }
    let crossed = look(); find();
    const rise = START * speed / CELL * 1.6, fall = .55;
    for (let i = 0; i < N; i++) {
      const v = level[i]; let to = v;
      if (up[i] !== -2) to = Math.min(1, v + rise * STEP);
      else if (v && !held[i]) { if (wait[i] > 0) { wait[i] -= STEP; moving = true; } else { const q = net.linger, stay = q && Math.hypot(cells[i].x - q[0], cells[i].y - q[1]) < q[2] ? Math.min(v, .5) : 0; to = Math.max(stay, v - fall * STEP); } }
      if (to !== v) { level[i] = to; moving = true; if (to > WET !== v > WET) crossed = true; }
      damp[i] = level[i] > SMALL ? 1 : Math.max(0, damp[i] - STEP * .05);
      const f = up[i] !== -2 && runs[i] ? 1 : 0; if (flow[i] !== f) flow[i] += Math.sign(f - flow[i]) * Math.min(Math.abs(f - flow[i]), STEP * 1.6);
      foam[i] = up[i] !== -2 && level[i] > SMALL && level[i] < .9 ? .7 : 0; // the front of it, as it comes
    }
    for (const g of doors) g.ways.forEach((w, k) => { if (!lets(g, k)) for (const c of [w.a, w.b]) if (level[c] > WET) foam[c] = Math.max(foam[c], flow[c] > .1 ? .8 : .45); }); // against a shut gate
    if (crossed || !net.version) label();
    net.settled = !moving;
  }
  // lengths of water that touch. A sealed gate that is shut parts them, with water on both sides or not; bars do not, and neither does a fall that is running
  function label() { region.fill(-1); let n = 0; for (let i = 0; i < N; i++) if (region[i] < 0 && level[i] > WET) { let a = 0, b = 0; queue[b++] = i; region[i] = n; while (a < b) for (const q of cells[queue[a++]].links) if (region[q] < 0 && level[q] > WET && !shut.has(edge(queue[a - 1], q))) { region[q] = n; queue[b++] = q; } n++; } net.version++; }
  look(); label(); return net;
}

// Where somebody on foot cannot go because of the water. over: places to cross, { x0, y0, x1, y1 } or { x, y, r }
export function makeFord(net, over = []) {
  const hard = net.cells.filter(c => c.kind !== 'shallow' && c.z <= 0), RIM = .1, on = (x, y) => over.some(o => o.r != null ? Math.hypot(x - o.x, y - o.y) < o.r : x > o.x0 && x < o.x1 && y > o.y0 && y < o.y1);
  const x0 = Math.min(...hard.map(c => c.x - c.half)) - RIM, x1 = Math.max(...hard.map(c => c.x + c.half)) + RIM, y0 = Math.min(...hard.map(c => c.y - c.half)) - RIM, y1 = Math.max(...hard.map(c => c.y + c.half)) + RIM;
  const what = (x, y) => { if (!(x > x0 && x < x1 && y > y0 && y < y1)) return null; let best = null, bd = RIM; for (const c of hard) { const d = Math.hypot(x - c.x, y - c.y) - c.half; if (d < bd) { bd = d; best = c; } } return best && net.kind(best.i) !== 'shallow' && !on(x, y) ? net.kind(best.i) : null; };
  return { what, bars: (x, y) => what(x, y) !== null, on, over };
}
