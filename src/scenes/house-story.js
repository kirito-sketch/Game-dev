// What happens in Grandfather's House: the diary, the puzzle box and the way to the old well.
// The words are in data/house-dialogue.js. The close-up of the box is in ../box.js.
import { DESK, TABLE, LAMP, HOLE, COT, TRUNK } from './house.js';
import { LINES as T, OBJECTIVES, PROMPTS } from '../data/house-dialogue.js';
import { say, setObjective } from '../ui.js';
import { cue } from '../audio.js';
import { stride, turnTo } from '../characters.js';
import { ease } from '../renderer.js';
import { openBox, START, SOLVED } from '../box.js';

const LATE = ['well', 'lamp', 'plate'], SEAT = [6.35, 1.75];
export function makeStory({ player, people, persist, learn, go: travel, tell, giveJournal, watch, tried }) {
  const S = {
    step: 'enter', met: {}, discs: START.slice(), tries: 0, lamp: false, t: 0, idle: 0,
    parcel: 'tied', boxOpen: false, evening: false, view: { sun: true },
  };
  const objective = () => OBJECTIVES[S.step === 'lamp' && !S.lamp ? 'dark' : S.step];
  const go = step => { S.step = step; setObjective(...objective()); S.idle = 0; persist(); };
  const jobs = [], job = (secs, tick, then) => jobs.push({ secs, tick, then, t: 0 });
  const seen = id => { const n = S.met[id] || 0; S.met[id] = n + 1; persist(); return n; };
  const snapshot = () => ({ step: S.step, met: S.met, discs: S.discs, tries: S.tries, lamp: S.lamp });
  const settle = () => { S.parcel = S.step === 'enter' || S.step === 'diary' ? 'tied' : 'open'; S.boxOpen = LATE.includes(S.step); S.evening = S.step === 'lamp' || S.step === 'plate'; S.view.sun = !S.evening; if (S.evening) { const a = people.amma; [a.x, a.y] = SEAT; a.yaw = a.rest = 1.1; } };
  function restore(d) {
    S.step = OBJECTIVES[d.step] && d.step !== 'dark' ? d.step : 'enter'; S.met = d.met || {}; S.lamp = !!d.lamp; S.tries = d.tries || 0;
    if (Array.isArray(d.discs) && d.discs.length === 3 && d.discs.every(n => n >= 0 && n < 6)) S.discs = d.discs.slice();
    settle(); setObjective(...objective());
  }

  function talkAmma() {
    if (S.step === 'enter') return say(T.welcome, () => go('diary'));
    if (S.step === 'diary') return say(T.ammaDiary);
    if (S.step === 'lamp') return S.lamp ? listen() : say(T.ammaLamp);
    if (S.step === 'plate') return say(T.ammaPlate);
    if (S.step === 'box') { const n = seen('ammaBox'); return say(T.ammaBox[S.tries > 5 && n > 1 ? 3 : Math.min(2, n)]); }
    say(T.ammaAfter);
  }
  function openDiary() {
    player.job = 'reach'; cue('unwrap');
    job(.9, () => {}, () => {
      player.job = null; S.parcel = 'open';
      say(T.diary, () => { giveJournal(); learn('diary'); learn('page'); go('box'); });
    });
  }
  function opened() { S.boxOpen = true; say(T.boxOpened, () => { learn('map'); learn('well'); tell('velaneri', { step: 'well' }); go('well'); }); }
  function studyBox() {
    if (S.met.opened) return opened(); // it came open just as the game was closed
    const look = () => openBox({
      discs: S.discs, tries: S.tries, help: S.met.help || {}, helped(at) { S.met.help = at; },
      changed(discs) { S.discs = discs.slice(); persist(); },
      tried() { S.tries++; tried(4); persist(); return S.tries; },
      solved() {
        cue('box-open'); S.met.opened = 1; opened(); persist();
      },
      left(tries, aligned) { // back on his feet, he may have a thought about it
        if (aligned && !S.met.aligned) { S.met.aligned = 1; persist(); return say(T.boxAligned); }
        const n = Math.floor(tries / 3) - 1; if (n >= 0 && n < T.boxStuck.length && !S.met['stuck' + n]) { S.met['stuck' + n] = 1; persist(); say(T.boxStuck[n]); }
      },
    });
    if (seen('box')) look(); else say(T.boxFirst, look);
  }
  const mid = (a, b) => (a + b) / 2;
  const things = [
    { id: 'amma', kind: 'talk', at: () => [people.amma.x, people.amma.y, 2.6], r: 1.7, person: 'amma', label: () => S.step === 'lamp' && S.lamp ? PROMPTS.listen : PROMPTS.amma, act: talkAmma },
    { id: 'desk', kind: 'look', at: () => [1.1, 2.9, 1.6], stand: [1.95, 2.3], r: 1.35, label: () => S.step === 'diary' ? PROMPTS.diary : PROMPTS.desk, act: () => S.step === 'diary' ? openDiary() : say(S.step === 'enter' ? T.deskWrapped : T.desk) },
    { id: 'box', kind: 'use', at: () => [mid(TABLE[0], TABLE[2]), mid(TABLE[1], TABLE[3]), 1.2], stand: [mid(TABLE[0], TABLE[2]), TABLE[3] + .5], r: 1.35, when: () => S.step === 'box' || S.boxOpen, label: () => S.boxOpen ? PROMPTS.boxOpen : PROMPTS.box, act: () => S.boxOpen ? say(T.boxEmpty) : studyBox() },
    { id: 'photos', kind: 'look', at: () => [2.9, .4, 2.5], stand: [2.9, .75], r: 1.2, label: () => PROMPTS.photos, act: () => { seen('photos'); say(T.photos); } },
    { id: 'lamp', kind: 'use', at: () => [LAMP.x, LAMP.y, 1.7], stand: [LAMP.x - .1, LAMP.y + .75], r: 1.1, label: () => !S.lamp ? PROMPTS.lamp : S.step === 'lamp' ? PROMPTS.listen : PROMPTS.lampLit, act: lightLamp },
    { id: 'shelf', kind: 'look', at: () => [7.2, .6, 2.6], stand: [7.2, 1.15], r: 1.1, label: () => PROMPTS.shelf, act: () => say(T.shelf) },
    { id: 'pipe', kind: 'look', at: () => [9.9, .4, 1.5], stand: [10.25, 2.2], r: 1.95, label: () => PROMPTS.pipe, act: () => { seen('pipe'); say(T.pipe); } },
    { id: 'trunk', kind: 'look', at: () => [mid(TRUNK[0], TRUNK[2]), mid(TRUNK[1], TRUNK[3]), 1.3], stand: [7.9, 3.35], r: 1.3, label: () => PROMPTS.trunk, act: () => say(T.trunk) },
    { id: 'window', kind: 'look', at: () => [.5, 4.6, 2.3], stand: [.75, 5.2], r: 1, label: () => PROMPTS.window, act: () => say(S.evening ? T.windowDusk : T.window) },
    { id: 'roof', kind: 'look', at: () => [HOLE.x, HOLE.y, .9], stand: [3.05, 6.6], r: 1.4, label: () => PROMPTS.roof, act: () => say(S.evening ? T.roofDusk : T.roof) },
    { id: 'cot', kind: 'look', at: () => [mid(COT[0], COT[2]), 1.4, 1.2], stand: [12, 2.25], r: 1.35, label: () => PROMPTS.cot, act: () => say(T.cot) },
    { id: 'door', kind: 'use', at: () => [4.7, 7.95, 1.1], stand: [4.7, 7.5], r: .95, label: () => PROMPTS.door, act: () => S.step === 'plate' ? travel('field', 'gate') : travel('velaneri', 'door') },
  ];
  // by the lamp, once it is evening: Amma's story of the king and the banyan, and then the noise outside
  function listen() { say(T.story, () => watch(() => { S.met.story = 1; go('plate'); learn('story'); cue('tin-plate'); say(T.plate); })); }
  function lightLamp() {
    if (S.lamp) return S.step === 'lamp' ? listen() : say(T.lampLit);
    player.job = 'reach'; cue('lamp');
    job(.8, () => {}, () => { player.job = null; S.lamp = true; if (S.step === 'lamp') setObjective(...objective()); persist(); if (S.step === 'lamp') say(T.lampTonight, listen); else say(T.lamp); });
  }
  const available = t => !t.when || t.when();
  function update(dt) {
    S.t += dt; S.idle += dt;
    for (let k = jobs.length - 1; k >= 0; k--) { const j = jobs[k]; j.t = Math.min(1, j.t + dt / j.secs); j.tick(ease(j.t)); if (j.t === 1) { jobs.splice(k, 1); if (j.then) j.then(); } }
    const a = people.amma; // she turns to whoever is talking to her, then back to her tiles
    if (a.face == null) turnTo(a, a.rest || 2.6, dt * 2);
    stride(a, 0, dt, false, false);
  }
  return { S, things, available, update, restore, snapshot, objective, busy: () => jobs.length > 0, focus: () => null,
    clue: () => S.step === 'lamp' && !S.lamp ? 'dark' : S.step,
    ahead: () => S.step === 'lamp' ? 'story' : S.step === 'plate' ? ['field'] : ['velaneri'],
    begin() { if (S.step === 'enter') { people.amma.face = Math.atan2(player.y - people.amma.y, player.x - people.amma.x); say(T.welcome, () => go('diary')); } else if (S.step === 'lamp' && !S.met.home) { seen('home'); say(S.lamp ? T.homeLit : T.home); } }, // she speaks first when he comes in
    solution: SOLVED,
  };
}
