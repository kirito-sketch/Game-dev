// The end of Chapter I, indoors: the diary, the box that opens to an old knock, and Amma's story by the lamp. The words are in
// data/evening-dialogue.js, and what the furniture says in data/house-dialogue.js.
import { TABLE, LAMP, HOLE, COT, TRUNK } from './house.js';
import { LINES as ROOM, PROMPTS as P } from '../data/house-dialogue.js';
import { LINES as T, OBJECTIVES, PROMPTS } from '../data/evening-dialogue.js';
import { say, setObjective } from '../ui.js';
import { cue } from '../audio.js';
import { stride, turnTo } from '../characters.js';
import { makeJobs } from '../jobs.js';

const ORDER = ['enter', 'diary', 'box', 'lamp', 'plate'], SEAT = [6.35, 1.75], mid = (a, b) => (a + b) / 2;
export function makeStory({ player, people, persist, learn, go: travel, giveJournal, watch, dark }) {
  const S = { step: 'enter', met: {}, lamp: false, t: 0, idle: 0, parcel: 'tied', boxOpen: false, evening: false, view: { sun: true } }, jobs = makeJobs();
  const after = step => ORDER.indexOf(S.step) >= ORDER.indexOf(step), objective = () => OBJECTIVES[S.step === 'lamp' && !S.lamp ? 'dark' : S.step];
  const go = step => { S.step = step; setObjective(...objective()); S.idle = 0; persist(); }, seen = id => { const n = S.met[id] || 0; S.met[id] = n + 1; persist(); return n; };
  const settle = () => { S.parcel = after('box') ? 'open' : 'tied'; S.boxOpen = after('lamp'); S.evening = after('lamp'); S.view.sun = !S.evening; if (S.evening) { const a = people.amma; [a.x, a.y] = SEAT; a.yaw = a.rest = 1.1; } };
  function restore(d) { S.step = d.step === 'well' ? 'lamp' : ORDER.includes(d.step) ? d.step : Object.keys(ctx.knows('field') || {}).length ? 'plate' : 'enter'; // a step of the old house, from somebody who has been to the field since
    S.met = d.met || {}; S.lamp = !!d.lamp; settle(); setObjective(...objective()); }
  const work = (pose, secs, then) => { player.job = pose; jobs.add(secs, null, () => { player.job = null; then(); }); };

  function openDiary() { cue('unwrap'); work('reach', .9, () => { S.parcel = 'open'; say(T.diary, () => { giveJournal(); learn('diary'); learn('page'); go('box'); }); }); }
  // three from him. The last is answered by the lid
  function knock() { say(T.boxFirst, () => { player.job = 'reach'; for (const n of [1, 2, 3]) jobs.add(n * .42, null, () => cue('knock', n)); jobs.add(1.9, null, () => { player.job = null; S.boxOpen = true; cue('box-open'); say(T.boxOpened, () => { learn('map'); learn('well'); nightfall(); }); }); }); }
  // the light goes while they eat
  function nightfall() {
    go('lamp'); player.job = 'still';
    jobs.add(.9, u => dark(u), () => { settle(); jobs.add(.5, () => dark(1), () => jobs.add(.9, u => dark(1 - u), () => { player.job = null; seen('home'); say(T.dusk); })); });
  }
  function listen() { say(ROOM.story, () => watch(() => { S.met.story = 1; go('plate'); learn('story'); cue('tin-plate'); say(ROOM.plate); })); }
  function lightLamp() {
    if (S.lamp) return S.step === 'lamp' ? listen() : say(ROOM.lampLit); cue('lamp');
    work('reach', .8, () => { S.lamp = true; if (S.step === 'lamp') setObjective(...objective()); persist(); if (S.step === 'lamp') say(ROOM.lampTonight, listen); else say(ROOM.lamp); });
  }
  function talkAmma() {
    if (S.step === 'enter') return say(T.welcome, () => go('diary')); if (S.step === 'diary') return say(T.ammaDiary); if (S.step === 'box') return say(T.ammaBox[Math.min(1, seen('ammaBox'))]);
    if (S.step === 'lamp') return S.lamp ? listen() : say(T.ammaLamp); say(ROOM.ammaPlate);
  }
  const look = (id, at, stand, r, lines) => ({ id, kind: 'look', at: () => at, stand, r, label: () => P[id], act: () => { seen(id); say(lines()); } });
  const things = [
    { id: 'amma', kind: 'talk', at: () => [people.amma.x, people.amma.y, 2.6], r: 1.7, person: 'amma', label: () => S.step === 'lamp' && S.lamp ? P.listen : P.amma, act: talkAmma },
    { id: 'desk', kind: 'look', at: () => [1.1, 2.9, 1.6], stand: [1.95, 2.3], r: 1.35, label: () => S.step === 'diary' ? P.diary : P.desk, act: () => S.step === 'diary' ? openDiary() : say(S.step === 'enter' ? ROOM.deskWrapped : ROOM.desk) },
    { id: 'box', kind: 'use', at: () => [mid(TABLE[0], TABLE[2]), mid(TABLE[1], TABLE[3]), 1.2], stand: [mid(TABLE[0], TABLE[2]), TABLE[3] + .5], r: 1.35, when: () => S.step === 'box' || S.boxOpen, label: () => S.boxOpen ? P.boxOpen : PROMPTS.box, act: () => S.boxOpen ? say(ROOM.boxEmpty) : knock() },
    look('photos', [2.9, .4, 2.5], [2.9, .75], 1.2, () => ROOM.photos), look('shelf', [7.2, .6, 2.6], [7.2, 1.15], 1.1, () => ROOM.shelf), look('pipe', [9.9, .4, 1.5], [10.25, 2.2], 1.95, () => ROOM.pipe),
    { id: 'lamp', kind: 'use', at: () => [LAMP.x, LAMP.y, 1.7], stand: [LAMP.x - .1, LAMP.y + .75], r: 1.1, label: () => !S.lamp ? P.lamp : S.step === 'lamp' ? P.listen : P.lampLit, act: lightLamp },
    look('trunk', [mid(TRUNK[0], TRUNK[2]), mid(TRUNK[1], TRUNK[3]), 1.3], [7.9, 3.35], 1.3, () => ROOM.trunk), look('window', [.5, 4.6, 2.3], [.75, 5.2], 1, () => S.evening ? ROOM.windowDusk : ROOM.window),
    look('roof', [HOLE.x, HOLE.y, .9], [3.05, 6.6], 1.4, () => S.evening ? ROOM.roofDusk : ROOM.roof), look('cot', [mid(COT[0], COT[2]), 1.4, 1.2], [12, 2.25], 1.35, () => ROOM.cot),
    { id: 'door', kind: 'use', at: () => [4.7, 7.95, 1.1], stand: [4.7, 7.5], r: .95, label: () => P.door, when: () => S.step !== 'lamp', act: () => S.step === 'plate' ? travel('field', 'gate') : travel('courtyard', 'door') },
  ];
  function update(dt) {
    S.t += dt; S.idle += dt; jobs.update(dt); const a = people.amma; if (a.face == null) turnTo(a, a.rest || 2.6, dt * 2); stride(a, 0, dt, false, false);
  }
  return { S, things, available: t => !jobs.busy && (!t.when || t.when()), update, restore, snapshot: () => ({ step: S.step, met: S.met, lamp: S.lamp }), objective, busy: () => jobs.busy, focus: () => null,
    clue: () => jobs.busy ? null : S.step === 'lamp' && !S.lamp ? 'dark' : S.step, ahead: () => S.step === 'lamp' ? 'story' : S.step === 'plate' ? ['field'] : ['courtyard'],
    begin() { if (S.step === 'enter') { people.amma.face = Math.atan2(player.y - people.amma.y, player.x - people.amma.x); say(T.welcome, () => go('diary')); } } };
}
