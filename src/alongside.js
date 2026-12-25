// What a story needs to have somebody walk with him: the companion herself, her wet footprints, rings where either of them
// wades, how deep they stand, and where she is in the journey when he goes from one place to another.
import { cue } from './audio.js';
import { calm } from './calm.js';
import { makeCompanion } from './companion.js';
import { footing } from './waterworks.js';

export function makeAlongside({ S, player, her = null, place, net, bed = null, ford = null }) {
  let n = 0, waded = 0, late = 0, coming = null; const ring = p => { S.rings.push({ x: p.x, y: p.y, t: S.t }); if (S.rings.length > 10) S.rings.shift(); };
  Object.assign(S, { rings: [], prints: [], her: null });
  const C = her ? S.her = makeCompanion({ p: her, place, water: net, calm, sights: place.sights || [], heard(name) { if (name !== 'foot') return; cue('wet-foot', { at: [her.x, her.y], loud: .4 }); S.prints.push({ x: her.x, y: her.y, yaw: her.yaw, t: S.t, n: n++ }); if (S.prints.length > 16) S.prints.shift(); if (bed && bed.wet(her.x, her.y)) ring(her); } }) : null;
  return { C, ring,
    update(dt, how) {
      if (bed) { for (const p of [player, her]) if (p && !p.away) { const to = footing(net, bed, ford, p.x, p.y); p.z += (to - p.z) * Math.min(1, dt * 12); if (Math.abs(p.z) < .004) p.z = 0; p.wade = p.z < -.02; } if (player.wade && player.move > .3 && bed.wet(player.x, player.y) && (waded += dt) > .3) { waded = 0; ring(player); } }
      if (C && !her.away) C.update(dt, player, how);
      if (late > 0 && (late -= dt) <= 0) { her.away = false; C.restore(coming); }
    },
    // where the journey says she is. If that is somewhere else she is not here at all; if she is a little behind, she comes in when she gets here
    come(d, scene) { late = 0; her.away = !d || d.scene !== scene; if (her.away) return false; C.restore(d); if (d.late) { her.away = true; late = d.late; coming = d; } return true; },
    record: scene => !C || her.away && !(late > 0) ? null : { scene, ...(late > 0 ? { ...coming, late } : C.snapshot()) },
    get here() { return !!C && !her.away; },
  };
}
// how near its water is to him, for the ear
export function loudness(net, x, y, most = 2.5) { let loud = 0; for (let i = 0; i < net.cells.length; i += 3) if (net.flow[i] * net.level[i] > .3) { const c = net.cells[i], d = Math.hypot(c.x - x, c.y - y); loud = Math.max(loud, 1 / (1 + (d / most) ** 2)); } return loud; }
