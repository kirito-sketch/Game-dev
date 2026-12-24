// The instrument maker. Everything heard in the game except the spoken lines is made here, from numbers, on the
// player's own machine. It runs in a worker, or in small slices on the page where a worker is not allowed.
//
// synth() must stay self-contained: its source text is what the worker is given.
// zz() is the sample builder of ZzFX 1.4.0, Copyright (c) 2019 Frank Force, MIT License. See THIRD_PARTY_NOTICES.md.
// Changed here: the sample rate is given, options are named, and chance comes from a seed so a sound can be tested.
export function synth() {
  const TAU = Math.PI * 2, RATE = 32000;
  const dice = seed => () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  // f frequency, a attack, s sustain, r release, shape 0 sine 1 triangle 2 saw 3 tan 4 noise 5 square, curve, slide,
  // bend (how slide changes), jump and jumpAt, every (repeat), noise, mod, crush, echo, hold (sustain volume), d decay, trem, cut (+ high pass, - low pass)
  function zz({ f = 220, a = 0, s = 0, r = .1, shape = 0, curve = 1, slide = 0, bend = 0, jump = 0, jumpAt = 0, every = 0, noise = 0, mod = 0, crush = 0, echo = 0, hold = 1, d = 0, trem = 0, cut = 0 }) {
    const abs = Math.abs, sign = v => v < 0 ? -1 : 1, R = RATE;
    let startSlide = slide *= 500 * TAU / R / R, startF = f *= TAU / R, modAt = 0, rep = 0, crushAt = 0, jumping = 1, t = 0, v = 0;
    const w = TAU * abs(cut) * 2 / R, cos = Math.cos(w), al = Math.sin(w) / 4, a0 = 1 + al, a1 = -2 * cos / a0, a2 = (1 - al) / a0, b0 = (1 + sign(cut) * cos) / 2 / a0, b1 = -(sign(cut) + cos) / a0;
    let x2 = 0, x1 = 0, y2 = 0, y1 = 0;
    a = a * R || 9; d *= R; s *= R; r *= R; echo *= R; bend *= 500 * TAU / R ** 3; mod *= TAU / R; jump *= TAU / R; jumpAt *= R; every = every * R | 0;
    const n = a + d + s + r + echo | 0, out = new Float32Array(Math.max(0, n));
    for (let i = 0; i < n; out[i++] = v) {
      if (!(++crushAt % (crush * 100 | 0))) {
        v = shape ? shape > 1 ? shape > 2 ? shape > 3 ? shape > 4 ? (t / TAU % 1 < curve / 2 ? 1 : -1) : Math.sin(t ** 3) : Math.max(Math.min(Math.tan(t), 1), -1) : 1 - (2 * t / TAU % 2 + 2) % 2 : 1 - 4 * abs(Math.round(t / TAU) - t / TAU) : Math.sin(t);
        v = (every ? 1 - trem + trem * Math.sin(TAU * i / every) : 1) * (shape > 4 ? v : sign(v) * abs(v) ** curve)
          * (i < a ? i / a : i < a + d ? 1 - (i - a) / d * (1 - hold) : i < a + d + s ? hold : i < n - echo ? (n - i - echo) / r * hold : 0);
        if (echo) v = v / 2 + (echo > i ? 0 : (i < n - echo ? 1 : (n - i) / echo) * out[i - echo | 0] / 2);
        if (cut) v = y1 = b0 * x2 + b1 * (x2 = x1) + b0 * (x1 = v) - a2 * y2 - a1 * (y2 = y1);
      }
      const q = (f += slide += bend) * Math.cos(mod * modAt++); t += q + q * noise * (i * i * TAU % 2 - 1);
      if (jumping && ++jumping > jumpAt) { f += jump; startF += jump; jumping = 0; }
      if (every && !(++rep % every)) { f = startF; slide = startSlide; jumping = jumping || 1; }
    }
    return out;
  }
  // a breath of air: noise between two edges. low and high can travel from one value to another
  function air({ a = .005, s = 0, r = .1, low = 200, high = 4000, to = null, seed = 1, grit = 0 }) {
    const n = Math.floor((a + s + r) * RATE), out = new Float32Array(n), rnd = dice(seed * 7919); let l1 = 0, l2 = 0, h1 = 0, h2 = 0;
    for (let i = 0; i < n; i++) {
      const t = i / RATE, u = i / n, top = to ? high * (to / high) ** u : high, k = 1 - Math.exp(-TAU * top / RATE), q = 1 - Math.exp(-TAU * low / RATE);
      let v = rnd() * 2 - 1; if (grit && rnd() < grit) v *= 4;
      l1 += (v - l1) * k; l2 += (l1 - l2) * k; h1 += (l2 - h1) * q; h2 += (l2 - h1 - h2) * q;
      out[i] = (l2 - h1 - h2 * .5) * (t < a ? t / a : t < a + s ? 1 : Math.max(0, (a + s + r - t) / r) ** 1.8);
    }
    return out;
  }
  // a sound: pieces laid over each other. { z } or { n } for its maker, at, v (how loud in the mix),
  // many: [count, over how long, how far pitch may stray] scatters small copies
  function sound(parts, seed = 1) {
    const rnd = dice(seed * 104729), laid = []; let long = 0;
    const lay = (b, at, v) => { laid.push([b, Math.floor(at * RATE), v]); long = Math.max(long, Math.floor(at * RATE) + b.length); };
    parts.forEach((p, k) => {
      const make = o => p.z ? zz(o) : air({ seed: seed * 31 + k, ...o }), o = p.z || p.n, v = p.v == null ? 1 : p.v;
      if (!p.many) { const by = 1 + (rnd() - .5) * (p.stray == null ? .05 : p.stray); return lay(make(p.z ? { ...o, f: (o.f || 220) * by } : { ...o, high: (o.high || 4000) * by, seed: seed * 31 + k }), (p.at || 0) + rnd() * (p.loose || 0), v); }
      const [count, over, stray = .3] = p.many;
      for (let j = 0; j < count; j++) { const by = 1 + (rnd() * 2 - 1) * stray, at = (p.at || 0) + (p.even ? j / count + rnd() * .3 / count : rnd()) * over; lay(make(p.z ? { ...o, f: (o.f || 220) * by } : { ...o, high: (o.high || 4000) * by, seed: seed * 131 + j * 7 + k }), at, v * (.35 + rnd() * .65) * (p.fall ? 1 - at / (over + .001) * p.fall : 1)); }
    });
    const out = new Float32Array(long + 64); for (const [b, at, v] of laid) for (let i = 0; i < b.length; i++) out[at + i] += b[i] * v;
    return level(out);
  }
  // equal loudness: the loudest twentieth of a second of every sound comes out the same, and nothing goes over the top
  function level(b) {
    const w = Math.floor(RATE * .05); let loud = 0, peak = 0, sum = 0;
    for (let i = 0; i < b.length; i++) { sum += b[i] * b[i]; if (i >= w) sum -= b[i - w] * b[i - w]; loud = Math.max(loud, sum); peak = Math.max(peak, Math.abs(b[i])); }
    const g = Math.min(.25 / Math.sqrt(loud / w + 1e-9), .95 / (peak + 1e-9)); for (let i = 0; i < b.length; i++) b[i] *= g;
    const fade = Math.min(200, b.length); for (let i = 0; i < fade; i++) b[b.length - 1 - i] *= i / fade; return b;
  }

  /* ---------- music ---------- */
  // Notes are steps of the piece's own raga: 0 is Sa, one above the last step is the next octave, and so on.
  // "2 4:1 ~3:2 .:1"  step, colon, how many beats (half a beat if not said). ~ slides up or down from the note before. . is silence
  function read(text) {
    let beat = 0, last = null; const notes = [];
    for (const w of text.split(/[\s|]+/)) { if (!w) continue; const [, slide, step, , beats] = /^(~?)(-?\d+|\.)(:([\d.]+))?$/.exec(w), d = beats ? +beats : .5; if (step !== '.') notes.push({ beat, d, step: +step, from: slide ? last : null }); last = step === '.' ? null : +step; beat += d; }
    return { notes, beats: beat };
  }
  const TONES = {
    flute: { a: .05, r: .12 }, reed: { a: .012, r: .07 }, bass: { a: .008, r: .06 }, pad: { a: .7, r: 1.4 }, bell: { ring: 1.6 }, veena: { ring: 1.5 }, tanpura: { ring: 3.4 },
  };
  function note(put, ins, t0, dur, hz, from, v, rnd) {
    const T = TONES[ins], n = Math.floor((T.ring ? Math.max(T.ring, dur) : dur + T.r) * RATE), at = Math.floor(t0 * RATE); let ph = rnd() * TAU, ph2 = rnd() * TAU, lp = 0, lp2 = 0;
    const bend = i => { const t = i / RATE; if (from) { const u = Math.min(1, t / Math.min(.16, dur * .5)); return from * (hz / from) ** (u * u * (3 - 2 * u)); } return hz * (1 - .028 * Math.exp(-t * 34)); }; // every note is approached a little from below
    if (ins === 'veena' || ins === 'tanpura') { // a plucked string: a burst of noise going round and round
      const soft = ins === 'tanpura', size = Math.ceil(RATE / Math.min(hz, from || hz)) + 4, line = new Float32Array(size); let w = 0, s = 0;
      for (let i = 0; i < size; i++) { s += (rnd() * 2 - 1 - s) * (soft ? .22 : .5); line[i] = s; }
      const keep = Math.exp(-(soft ? 1.1 : 2.4) / hz * (1 + hz / 900)), damp = soft ? .34 : .28; let prev = 0;
      for (let i = 0; i < n; i++) {
        const len = RATE / bend(i) - damp, p = w - len + size * 4, i0 = Math.floor(p), u = p - i0, x = line[i0 % size] * (1 - u) + line[(i0 + 1) % size] * u, y = (x * (1 - damp) + prev * damp) * keep; prev = x; line[w] = y; w = (w + 1) % size;
        const buzz = soft ? y + .5 * y * Math.abs(y) : y; lp += (buzz - lp) * .6; const t = i / RATE, tail = Math.min(1, (n - i) / (RATE * .12)) * (t > dur && !soft ? Math.exp(-(t - dur) * 5) : 1);
        put(at + i, lp * tail * v * (soft ? 1.5 : 2));
      }
      return;
    }
    for (let i = 0; i < n; i++) {
      const t = i / RATE; let e, y;
      if (ins === 'bell') { e = Math.exp(-t * 3.2) * Math.min(1, t * 400); ph += TAU * hz / RATE; ph2 += TAU * hz * 2.76 / RATE; y = Math.sin(ph + Math.sin(ph2) * 1.1 * Math.exp(-t * 7)) * e * .7; put(at + i, y * v * Math.min(1, (n - i) / 900)); continue; }
      e = Math.min(1, t / T.a) * (t > dur ? Math.max(0, 1 - (t - dur) / T.r) : 1); const vib = 1 + .006 * Math.sin(TAU * 5.1 * t) * Math.min(1, Math.max(0, t - .22) * 3), f = bend(i) * vib; ph += TAU * f / RATE; const c = ph / TAU % 1;
      if (ins === 'flute') { lp += (rnd() * 2 - 1 - lp) * .35; y = Math.sin(ph) * .8 + Math.sin(ph * 2) * .16 + Math.sin(ph * 3) * .05 + lp * (.05 + .25 * Math.exp(-t * 40)); }
      else if (ins === 'reed') { y = (c < .25 ? .75 : -.25) + (c < .5 ? .18 : -.18); lp += (y - lp) * .42; lp2 += (lp - lp2) * .42; y = lp2 * .8; e *= .72 + .28 * Math.exp(-t * 5); }
      else if (ins === 'bass') { y = Math.round((1 - 4 * Math.abs(c - .5)) * 7) / 7; lp += (y - lp) * .3; y = lp * (.7 + .3 * Math.exp(-t * 6)); }
      else { ph2 += TAU * f * 1.004 / RATE; const c2 = ph2 / TAU % 1; y = (1 - 4 * Math.abs(c - .5)) * .4 + (1 - 4 * Math.abs(c2 - .5)) * .4; lp += (y - lp) * .12; y = lp; }
      put(at + i, y * e * v);
    }
  }
  // hand drums and small metal, one letter for each quarter beat
  const HITS = {
    D: { z: { f: 118, r: .3, slide: -.12, curve: .8 }, v: .95 }, d: { z: { f: 92, r: .22, slide: -.1 }, v: .6 }, t: { z: { f: 410, r: .09, shape: 1, slide: -.7, noise: .05 }, v: .5 }, n: { z: { f: 330, r: .22, curve: 1.3, mod: 3 }, v: .5 },
    k: { n: { a: .001, r: .035, low: 900, high: 5200 }, v: .55 }, g: { z: { f: 620, r: .07, curve: .7, slide: -.4 }, v: .42 }, s: { n: { a: .012, r: .05, low: 3200, high: 9000 }, v: .22 }, b: { n: { a: .002, r: .13, low: 5200, high: 13000 }, v: .3 },
  };
  // one layer of a piece as a loop. What rings past the end comes round to the beginning, so there is no seam
  function* song(piece, layer) {
    const spb = 60 / piece.bpm, N = Math.floor(piece.beats * spb * RATE), L = new Float32Array(N), Rr = new Float32Array(N), once = !!piece.once, rnd = dice(piece.beats * 7 + layer), deg = piece.raga.length;
    const hz = s => piece.sa * 2 ** (Math.floor(s / deg) + piece.raga[((s % deg) + deg) % deg] / 12);
    for (const p of piece.parts.filter(q => (q.layer || 0) === layer)) {
      const gl = Math.cos((p.pan || 0) * .785 + .785) * 1.414, gr = Math.sin((p.pan || 0) * .785 + .785) * 1.414, put = (i, v) => { if (i >= N) { if (once) return; i %= N; } L[i] += v * gl; Rr[i] += v * gr; };
      if (p.beat) {
        const kinds = {}, steps = p.beat.replace(/[\s|]/g, ''), all = piece.beats * 4;
        for (let k = 0; k < all; k++) {
          const c = steps[k % steps.length]; if (c === '.' || p.from && k / 4 < p.from || p.till && k / 4 >= p.till) continue; const h = HITS[c]; kinds[c] = kinds[c] || [0, 1, 2].map(j => h.z ? zz({ ...h.z, f: h.z.f * (1 + (j - 1) * .015) }) : air({ ...h.n, seed: j + 3 }));
          const b = kinds[c][Math.floor(rnd() * 3)], at = Math.floor((k / 4 * spb + (k % 2 ? .012 : 0) + rnd() * .006) * RATE), v = p.v * h.v * (k % 8 === 0 ? 1 : .72 + rnd() * .2); for (let i = 0; i < b.length; i++) put(at + i, b[i] * v);
        }
        yield; continue;
      }
      const { notes, beats } = read(p.notes);
      for (let start = p.at || 0; start < piece.beats; start += beats) { for (const q of notes) { if (start + q.beat >= piece.beats) break; note(put, p.ins, (start + q.beat) * spb + rnd() * .01, q.d * spb * .94, hz(q.step + (p.up || 0) * deg), q.from == null ? null : hz(q.from + (p.up || 0) * deg), p.v * (.88 + rnd() * .16), rnd); yield; } if (beats > piece.beats / 2) break; }
    }
    if (piece.air) for (const [b, spread] of [[L, 0], [Rr, 37]]) { // the room it is played in; twice round, so the tail meets itself
      const wet = new Float32Array(N); for (const [len, k] of [[1557, .8], [1617, .78], [1491, .8], [2377, .74]]) { const d = len + spread, line = new Float32Array(d); let w = 0, lp = 0; for (let pass = once ? 1 : 0; pass < 2; pass++) for (let i = 0; i < N; i++) { const y = line[w]; lp += (y - lp) * .45; line[w] = b[i] * .3 + lp * k; w = (w + 1) % d; if (pass) wet[i] += y; } yield; }
      for (let i = 0; i < N; i++) b[i] += wet[i] * piece.air;
    }
    let sum = 0; for (let i = 0; i < N; i += 7) sum += L[i] * L[i] + Rr[i] * Rr[i]; const g = (piece.rms || .1) * (layer ? .7 : 1) / Math.sqrt(sum / (N / 7) / 2 + 1e-9), clip = v => { v *= g; return Math.abs(v) < .5 ? v : Math.sign(v) * (.5 + .45 * Math.tanh((Math.abs(v) - .5) / .45)); };
    for (let i = 0; i < N; i++) { L[i] = clip(L[i]); Rr[i] = clip(Rr[i]); }
    if (once) for (let i = 0; i < 8000; i++) { L[N - 1 - i] *= i / 8000; Rr[N - 1 - i] *= i / 8000; }
    return [L, Rr];
  }

  /* ---------- places ---------- */
  // a bed: bands of noise that breathe, small sounds strewn over them, and insects. Every slow movement goes round a
  // whole number of times and the noise is folded over at the ends, so it can go on for ever
  function* bed({ secs = 14, bands = [], strewn = [], insects = [], hum = [], rms = .08 }, seed) {
    const N = Math.floor(secs * RATE), fold = Math.floor(RATE * 1.2), ch = [new Float32Array(N), new Float32Array(N)];
    for (let c = 0; c < 2; c++) {
      const out = ch[c], rnd = dice(seed * 977 + c * 51);
      for (const { low = 60, high = 900, v = 1, turns = 2, depth = .4, sway = 0, lag = .3 } of bands) {
        let l1 = 0, l2 = 0, h = 0, h2 = 0; const off = rnd() * TAU, q = 1 - Math.exp(-TAU * low / RATE), tmp = new Float32Array(N + fold); let k = 0;
        for (let i = 0; i < N + fold; i++) { const u = i / N * TAU; if (!(i & 63)) k = 1 - Math.exp(-TAU * high * (1 + sway * Math.sin(u * turns + off)) / RATE); l1 += (rnd() * 2 - 1 - l1) * k; l2 += (l1 - l2) * k; h += (l2 - h) * q; h2 += (l2 - h - h2) * q; tmp[i] = (l2 - h - h2 * .5) * v * (1 - depth + depth * (.5 + .3 * Math.sin(u * turns + off + c * lag) + .2 * Math.sin(u * (turns * 2 + 1) + off * 2))); }
        for (let i = 0; i < N; i++) { const w = i < fold ? i / fold : 1; out[i] += tmp[i] * Math.sqrt(w) + (i < fold ? tmp[N + i] * Math.sqrt(1 - w) : 0); }
        yield;
      }
      for (const { n = 40, z, a, v = .3, stray = .4 } of strewn) { for (let j = 0; j < n; j++) { const by = 1 + (rnd() * 2 - 1) * stray, b = z ? zz({ ...z, f: z.f * by }) : air({ ...a, high: a.high * by, seed: j + c * 99 }), at = Math.floor(rnd() * N), g = v * (.2 + rnd() * rnd()); for (let i = 0; i < b.length; i++) out[(at + i) % N] += b[i] * g; } yield; }
      for (const { hz = 4200, chirps = 40, pulses = 3, gap = .02, v = .1, side = 0, skip = 0 } of insects) {
        const g = v * (side ? c === (side > 0 ? 1 : 0) ? 1 : .35 : 1), one = dice(seed * 31 + hz);
        for (let j = 0; j < chirps; j++) { const quiet = one() < skip, loud = .7 + one() * .3, late = one() * .04; if (quiet) continue; for (let p = 0; p < pulses; p++) { const at = Math.floor((j / chirps * secs + p * gap + late) * RATE), len = Math.floor(gap * .72 * RATE); for (let i = 0; i < len; i++) { const e = Math.sin(Math.PI * i / len); out[(at + i) % N] += Math.sin(TAU * hz * i / RATE) * e * e * g * loud; } } }
        yield;
      }
      for (const { hz, v, wob = 0, shape = 0 } of hum) { const f = Math.round(hz * secs) / secs; for (let i = 0; i < N; i++) { const t = i / RATE, p = TAU * f * t + wob * Math.sin(TAU * i / N * 9); out[i] += (shape ? Math.tanh(Math.sin(p) * 3 + Math.sin(p * 2) * 1.4) : Math.sin(p)) * v; } yield; }
    }
    let sum = 0, peak = 0; for (const b of ch) for (const v of b) { sum += v * v; peak = Math.max(peak, Math.abs(v)); } const g = Math.min(rms / Math.sqrt(sum / N / 2 + 1e-9), .9 / peak); for (const b of ch) for (let i = 0; i < N; i++) b[i] *= g;
    return ch;
  }
  return { RATE, *make({ kind, spec, seed, layer }) { if (kind === 'sound') return [sound(spec, seed)]; return yield* kind === 'song' ? song(spec, layer) : bed(spec, seed); }, read };
}

/* ---------- asking for sounds ---------- */
let worker = null, here = null, count = 0; const waiting = new Map(), queue = [];
function start() {
  if (worker || here) return;
  try {
    const code = `const S = (${synth.toString()})(); onmessage = e => { const g = S.make(e.data.job); let r; do r = g.next(); while (!r.done); postMessage({ id: e.data.id, data: r.value }, r.value.map(b => b.buffer)); };`;
    worker = new Worker(URL.createObjectURL(new Blob([code], { type: 'text/javascript' })));
    worker.onmessage = e => { const w = waiting.get(e.data.id); waiting.delete(e.data.id); w.done(e.data.data); };
    worker.onerror = e => { e.preventDefault(); aside(); };
  } catch { aside(); }
}
function aside() { // no worker here: do it on the page, a few thousandths of a second at a time
  if (here) return; if (worker) worker.terminate(); worker = null; here = synth(); for (const w of waiting.values()) queue.push(w); waiting.clear(); slice();
}
let slicing = false;
function slice() {
  if (!queue.length) { slicing = false; return; } slicing = true; const w = queue[0], until = performance.now() + 5; w.run = w.run || here.make(w.job); let r;
  do r = w.run.next(); while (!r.done && performance.now() < until);
  if (r.done) { queue.shift(); w.done(r.value); } setTimeout(slice, 12);
}
export const RATE = 32000;
export function make(job) {
  start();
  return new Promise(done => { if (worker) { const id = ++count; waiting.set(id, { job, done }); worker.postMessage({ id, job }); } else { queue.push({ job, done }); if (!slicing) slice(); } });
}
