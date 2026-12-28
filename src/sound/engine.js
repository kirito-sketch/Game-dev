// Plays what synth.js makes: five faders into one, loops that cross over, effects that never repeat quite the same,
// and speech that everything else makes room for. Nothing is opened until the player has pressed something.
import { make, RATE } from './synth.js';
import { EFFECTS } from './effects.js';
import { SONGS, TUNES } from './music.js';
import { BEDS } from './places.js';
import { VOICES, PLAIN, MOODS } from './voices.js';
import { settings } from '../save.js';

let ctx = null, bus = null, send = null; const LEVEL = { music: .62, beds: .8, effects: 1.05, voice: 1 };
const buffers = new Map(), asked = new Map(), playing = new Set(), count = {}; // count: how often each sound has been played, for the tests
export const state = { get ctx() { return ctx; }, buffers, asked, count, playing, get bus() { return bus; }, log: [], failed: [] };
const wrap = chans => { const b = new AudioBuffer({ length: chans[0].length, numberOfChannels: chans.length, sampleRate: RATE }); chans.forEach((c, k) => b.copyToChannel(c, k)); return b; };
// ask for a sound once; it is kept until it is let go
function want(key, job) {
  if (!asked.has(key)) asked.set(key, make(job).then(ch => { if (!asked.has(key)) return null; const b = wrap(ch); buffers.set(key, b); return b; }));
  return asked.get(key);
}
const takes = name => Array.from({ length: EFFECTS[name].kinds || 1 }, (_, k) => `${name}/${k}`);
let ready = false;
export function warmUp() { // made while the title is on the screen, in the order they are likely to be wanted
  if (ready) return; ready = true; if (typeof AudioBuffer === 'undefined') return;
  const names = Object.keys(EFFECTS); names.sort((a, b) => b.startsWith('ui') - a.startsWith('ui') || (b === 'start') - (a === 'start'));
  for (const n of names) takes(n).forEach((key, k) => want(key, { kind: 'sound', spec: EFFECTS[n].parts, seed: k * 17 + n.length * 3 + 1 }));
  for (const [who, v] of [...Object.entries(VOICES), ['', PLAIN]]) want('blip/' + who, { kind: 'sound', seed: 1, spec: [{ stray: 0, z: { f: v.f, a: .006, s: v.r * .4, r: v.r, shape: v.shape, curve: v.curve, cut: v.cut || 0, slide: -v.f / 2600 } }] });
}
export function wake() {
  if (!ctx) {
    const Make = window.AudioContext || window.webkitAudioContext; if (!Make) return;
    ctx = new Make({ latencyHint: 'interactive' });
    const lid = ctx.createDynamicsCompressor(); lid.threshold.value = -9; lid.ratio.value = 8; lid.knee.value = 8; lid.attack.value = .004; lid.release.value = .18;
    bus = { all: ctx.createGain() }; bus.all.gain.value = 0; bus.all.connect(lid).connect(ctx.destination);
    for (const k in LEVEL) { bus[k] = ctx.createGain(); bus[k + 'Room'] = ctx.createGain(); bus[k + 'Room'].connect(bus[k]).connect(bus.all); }
    // the walls: a short tail for effects and blips, more of it on the hill and by the river
    const n = Math.floor(ctx.sampleRate * 1.3), ir = ctx.createBuffer(2, n, ctx.sampleRate); for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); let l = 0; for (let i = 0; i < n; i++) { l += (Math.random() * 2 - 1 - l) * .35; d[i] = l * Math.exp(-i / n * 6.5) * (i < 400 ? i / 400 : 1); } }
    const walls = ctx.createConvolver(); walls.buffer = ir; send = ctx.createGain(); send.gain.value = 0; bus.effectsRoom.connect(send); bus.voiceRoom.connect(send); send.connect(walls).connect(bus.effects);
    levels(); warmUp();
  }
  if (ctx.state !== 'running' && !document.hidden) ctx.resume();
}
export function levels() { // from the settings
  if (!ctx) return; const t = ctx.currentTime, set = (k, v) => bus[k].gain.setTargetAtTime(v, t, .04);
  set('all', settings.sound ? 1 : 0); set('music', LEVEL.music * settings.music); set('beds', LEVEL.beds * settings.effects); set('effects', LEVEL.effects * settings.effects); set('voice', LEVEL.voice * settings.voices);
}
let roomNow = 0;
export function room(v) { if (ctx && v !== roomNow) { roomNow = v; send.gain.setTargetAtTime(v, ctx.currentTime, .3); } }
export function sleep(on) { if (ctx) on ? ctx.suspend() : ctx.resume(); }

/* ---------- effects ---------- */
const lastAt = {}, lastTake = {}; let phraseUntil = 0;
export function play(name, { gain = 1, pan = 0, rate = 1, late = 0 } = {}) {
  const e = EFFECTS[name]; if (!e) { if (!state.failed.includes(name)) state.failed.push(name); return false; }
  if (!ctx || ctx.state !== 'running' || gain < .02) return false;
  const t = ctx.currentTime + late; if (t - (lastAt[name] || -9) < (e.wait == null ? .03 : e.wait) || playing.size > 26) return false;
  const all = takes(name), k = all.length > 1 ? (lastTake[name] + 1 + Math.floor(Math.random() * (all.length - 1))) % all.length || 0 : 0, b = buffers.get(all[k]); if (!b) return false;
  lastAt[name] = t; lastTake[name] = k; count[name] = (count[name] || 0) + 1; state.log.push(name); if (state.log.length > 400) state.log.shift();
  shot(b, bus.effectsRoom, e.gain * gain, rate * (1 + (Math.random() * 2 - 1) * (e.stray == null ? .03 : e.stray)), pan, late); return true;
}
function shot(b, to, gain, rate, pan, late = 0) {
  const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = b; s.playbackRate.value = rate; g.gain.value = gain; s.connect(g);
  if (pan) { const p = ctx.createStereoPanner(); p.pan.value = Math.max(-.8, Math.min(.8, pan)); g.connect(p).connect(to); } else g.connect(to);
  playing.add(s); s.onended = () => { playing.delete(s); g.disconnect(); }; s.start(ctx.currentTime + late); return s;
}
export function blip(who, semis, loud) {
  if (!ctx || ctx.state !== 'running') return; const b = buffers.get('blip/' + who) || buffers.get('blip/'); if (!b) return;
  count.blip = (count.blip || 0) + 1; shot(b, bus.voiceRoom, .3 * loud, 2 ** (semis / 12), 0);
}
export const moods = MOODS;

/* ---------- loops: music and places ---------- */
const recent = [], LAP = 1.5; // the end of a recorded tune is laid under its own beginning, for so many seconds, so that it goes round without a gap
function tune(id) {
  const key = `song/${id}/0`, inside = document.getElementById('art'), url = TUNES[id];
  if (!asked.has(key)) asked.set(key, fetch(inside && JSON.parse(inside.textContent)[url] || url).then(r => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); }).then(d => ctx.decodeAudioData(d)).then(b => {
    const lap = Math.floor(LAP * b.sampleRate), n = b.length - lap, out = new AudioBuffer({ length: n, numberOfChannels: b.numberOfChannels, sampleRate: b.sampleRate });
    for (let c = 0; c < b.numberOfChannels; c++) { const d = b.getChannelData(c), o = d.slice(0, n); for (let i = 0; i < lap; i++) o[i] += d[n + i]; out.copyToChannel(o, c); } if (!asked.has(key)) return null; buffers.set(key, out); return out;
  }).catch(e => { state.failed.push(id + ' ' + e.message); setTimeout(() => asked.delete(key), 20000); return null; }));
  return asked.get(key);
}
function askSong(id) {
  const k = recent.indexOf(id); if (k >= 0) recent.splice(k, 1); recent.push(id);
  while (recent.length > 4) { const old = recent.findIndex(r => r !== song.id && r !== id); if (old < 0) break; for (const l of [0, 1]) { const key = `song/${recent[old]}/${l}`; asked.delete(key); buffers.delete(key); } recent.splice(old, 1); }
  if (TUNES[id]) return tune(id).then(b => [b]); const spec = SONGS[id], layers = spec.parts.some(p => p.layer) ? [0, 1] : [0];
  return Promise.all(layers.map(l => want(`song/${id}/${l}`, { kind: 'song', spec, layer: l })));
}
const song = { id: null, level: 1, layer: 0, live: null }; state.song = song;
function loop(b, to, at) { const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = b; s.loop = true; g.gain.value = 0; s.connect(g).connect(to); s.start(at); return { s, g }; }
const quiet = (l, secs) => { const t = ctx.currentTime; l.g.gain.cancelScheduledValues(t); l.g.gain.setTargetAtTime(0, t, secs / 4); l.s.stop(t + secs * 1.6); l.s.onended = () => l.g.disconnect(); };
export function music(id, level = 1, layer = 0, ahead = null) {
  if (!ctx) return;
  if (id !== song.id) {
    if (song.live) { for (const l of song.live) quiet(l, 3); song.live = null; }
    song.id = id; song.level = song.layer = -1;
    if (id) askSong(id).then(bs => { if (song.id !== id || song.live || bs.some(b => !b)) return; const at = ctx.currentTime + .05; song.live = bs.map(b => loop(b, bus.musicRoom, at)); song.level = -1; if (state.next && state.next !== id) askSong(state.next); });
  }
  state.next = ahead;
  if (song.live && (song.level !== level || song.layer !== layer)) { const t = ctx.currentTime, first = song.level < 0; song.level = level; song.layer = layer; song.live[0].g.gain.setTargetAtTime(level, t, first ? .9 : .5); if (song.live[1]) song.live[1].g.gain.setTargetAtTime(level * layer, t, 1.2); }
}
export function phrase(id) { // a few notes over the top. The loop steps back for it
  if (!ctx) return; count[id] = (count[id] || 0) + 1; state.log.push(id);
  want('phrase/' + id, { kind: 'song', spec: SONGS[id], layer: 0 }).then(b => { if (!b || ctx.state !== 'running') return; phraseUntil = ctx.currentTime + b.duration * .8; shot(b, bus.music, 1.25, 1, 0); });
}
export const phrasing = () => !!ctx && ctx.currentTime < phraseUntil;
export const prepare = ids => ids.forEach(id => want('phrase/' + id, { kind: 'song', spec: SONGS[id], layer: 0 }));
const beds = {}; state.beds = beds;
export function places(levels) { // { bed: how loud }
  if (!ctx) return; const t = ctx.currentTime;
  for (const id of new Set([...Object.keys(beds), ...Object.keys(levels)])) {
    const v = levels[id] || 0; let b = beds[id];
    if (!b) { if (v < .02) continue; b = beds[id] = { v: 0, live: null }; want('bed/' + id, { kind: 'bed', spec: BEDS[id], seed: id.length + id.charCodeAt(0) }).then(buf => { if (buf && beds[id] === b) { b.live = loop(buf, bus.bedsRoom, ctx.currentTime); b.v = -1; } }); }
    if (b.live && Math.abs(b.v - v) > .015) { b.v = v; b.live.g.gain.setTargetAtTime(v, t, .45); b.still = v ? 0 : t + 4; }
    else if (b.live && b.still && t > b.still && !v) { b.live.s.stop(); b.live.g.disconnect(); delete beds[id]; }
  }
}

/* ---------- speech ---------- */
const VOICE = 'assets/audio/voice/'; let speech = null;
const packed = document.getElementById('voices'), inside = packed ? JSON.parse(packed.textContent) : null; // in the one-file build they travel in the page
export function loadVoice(id) {
  const key = 'voice/' + id; if (!ctx) return Promise.resolve(null);
  if (!asked.has(key)) asked.set(key, (inside ? Promise.resolve(Uint8Array.from(atob(inside[id] || ''), c => c.charCodeAt(0)).buffer) : fetch(VOICE + id + '.mp3').then(r => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); }))
    .then(d => ctx.decodeAudioData(d)).then(b => { buffers.set(key, b); return b; }).catch(e => { state.failed.push(id + ' ' + e.message); return null; }));
  return asked.get(key);
}
export function speak(id, from = 0) {
  hushVoice(); if (!ctx) return; const mine = speech = { id, from, s: null, at: 0 };
  loadVoice(id).then(b => { if (speech !== mine || !b || mine.held) return; run(mine, b); });
}
function run(sp, b) { const s = ctx.createBufferSource(); s.buffer = b; s.connect(bus.voice); s.start(0, sp.from); sp.s = s; sp.at = ctx.currentTime; sp.long = b.duration; s.onended = () => { if (speech === sp && !sp.held) speech = null; }; count.spoken = (count.spoken || 0) + 1; state.log.push('voice ' + sp.id); }
export function hushVoice() { const sp = speech; speech = null; if (sp && sp.s) try { sp.s.stop(); } catch { /* over already */ } }
export function holdVoice(on) { // the film has stopped: the voice waits in the middle of its word
  const sp = speech; if (!sp || !!sp.held === on) return;
  if (on) { sp.held = true; if (sp.s) { sp.from += ctx.currentTime - sp.at; sp.s.stop(); sp.s = null; } }
  else { sp.held = false; loadVoice(sp.id).then(b => { if (speech === sp && b && sp.from < b.duration) run(sp, b); }); }
}
export const speaking = () => !!(speech && speech.s);
state.speech = () => speech && speech.id;
// everything steps back for a voice, a line of dialogue, a phrase or the pause menu
let duckNow = '';
export function duck({ talking = false, paused = false }) {
  if (!ctx) return; const voice = speaking(), ph = phrasing(), key = [voice, talking, paused, ph].join(); if (key === duckNow) return; duckNow = key;
  const t = ctx.currentTime, m = paused ? .3 : voice ? .36 : ph ? .3 : talking ? .58 : 1, b = paused ? .25 : voice ? .55 : talking ? .7 : 1, quick = m < bus.musicRoom.gain.value ? .09 : .55;
  bus.musicRoom.gain.setTargetAtTime(m, t, quick); bus.bedsRoom.gain.setTargetAtTime(b, t, quick); state.duck = m;
}
