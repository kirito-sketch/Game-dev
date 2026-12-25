// Two people and two bamboo staffs. Nobody is hurt and nothing is lost: a miss only pushes Vinay back a step or two and slows the next one down.
// The wide swing is guarded; the straight thrust is stepped out of. Either way the other one is left open for a moment, and that moment is his.
// Everything about it can be seen on the ground before it happens. One key does it all, the one that does everything else.
import * as R from './renderer.js';
import { PALETTE as C } from './config.js';
import { stride, turnTo } from './characters.js';
import { cue } from './audio.js';
import { settings } from './save.js';
import { puff } from './effects.js';
import { calm } from './calm.js';
const { clamp, ease, noise } = R, angle = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));
export const WIDE = { reach: 2.9, half: 1.05 }, LONG = { reach: 4, half: .52 };

// moves: 'wide' or 'long', in the order they come, round and round. need: how often he must find the opening. inside(x, y): the ground they use
// on: { open(n), hit(kind, n), over() } are told what happened; world: the solids of the place
export function makeSpar({ player, foe, moves, need, inside, world, on = {}, missed = 0, action = null }) {
  const F = { on: true, state: 'close', t: 0, kind: null, yaw: 0, got: 0, missed, next: 0, guard: 0, cool: 0, down: 0, kick: 0, push: 0, foeKick: 0, wind: 1, foe, clash: 0 };
  let was = null; const slow = () => (settings.gentle ? 1.5 : 1) * Math.min(1.7, 1 + F.missed * .12), far = () => Math.hypot(player.x - foe.x, player.y - foe.y), toward = () => Math.atan2(player.y - foe.y, player.x - foe.x);
  const to = s => { F.state = s; F.t = 0; }, shove = (p, a, d) => { for (let k = 0; k < 6; k++) { const x = p.x + Math.cos(a) * d / 6, y = p.y + Math.sin(a) * d / 6; if (!inside(x, y) || p === player && !world.free(x, y)) break; p.x = x; p.y = y; } };
  const struck = kind => { F.missed++; F.down = .85; F.kick = 1; F.kickYaw = F.yaw; cue('grunt', { loud: .6 }); cue('board', { loud: .5 }); puff(player.x, player.y, [186, 160, 132], .6); if (on.hit) on.hit(kind, F.missed); to('wait'); };
  Object.assign(F, {
    // the one key: guard, or, when there is an opening, use it
    press() { if (F.down > 0) return; if (F.state === 'open') return F.use(); if (F.cool > 0) return; F.guard = .95; F.cool = 1.15; cue('ui-move'); },
    use() { F.got++; F.push = .45; F.foeKick = 1; cue('board'); cue('stone-knock', { loud: .5 }); puff(foe.x, foe.y, [186, 160, 132], .7); if (F.got >= need) { F.on = false; to('over'); } else to('wait'); if (on.open) on.open(F.got); if (F.got >= need && on.over) on.over(); },
    can: () => F.on && F.down <= 0, opening: () => F.state === 'open',
    update(dt) {
      F.t += dt; F.guard = Math.max(0, F.guard - dt); F.cool = Math.max(0, F.cool - dt); F.push = Math.max(0, F.push - dt); F.clash = Math.max(0, F.clash - dt * 2.4);
      if (F.kick > 0) { const d = Math.min(F.kick, dt * 4); F.kick -= d; shove(player, F.kickYaw, d * 1.5); } if (F.foeKick > 0) { const d = Math.min(F.foeKick, dt * 3.4); F.foeKick -= d; shove(foe, Math.atan2(foe.y - player.y, foe.x - player.x), d * 1.3); }
      if (inside(player.x, player.y)) was = [player.x, player.y]; else if (was) { if (inside(player.x, was[1])) player.y = was[1]; else if (inside(was[0], player.y)) player.x = was[0]; else [player.x, player.y] = was; }
      F.down = Math.max(0, F.down - dt); player.grip = 1; foe.grip = 1; player.crouch += ((F.down > .2 ? .8 : F.guard > 0 ? .25 : .06) - player.crouch) * Math.min(1, dt * 12); foe.stoop = F.state === 'open' ? .7 : 0; foe.crouch += ((F.state === 'wind' ? .22 : F.state === 'open' ? .4 : .06) - foe.crouch) * Math.min(1, dt * 8);
      if (F.guard > 0 || F.push > 0) { player.yaw = toward() + Math.PI; player.face = player.yaw; }
      if (!F.on) { stride(foe, 0, dt, false, false); return; }
      const d = far(), kind = moves[F.next % moves.length], want = kind === 'wide' ? 1.9 : 2.5; let walked = 0;
      if (F.state === 'close') {
        turnTo(foe, toward(), dt * 5); const off = d - want; if (Math.abs(off) > .25) { const s = Math.min(Math.abs(off), 1.9 * dt) * Math.sign(off), x = foe.x + Math.cos(toward()) * s, y = foe.y + Math.sin(toward()) * s; if (inside(x, y)) { foe.x = x; foe.y = y; walked = Math.abs(s); } }
        if (F.t > .7 && d < (kind === 'wide' ? 2.5 : 3.4)) { F.kind = kind; F.next++; F.yaw = foe.yaw; F.wind = 1.25 * slow(); cue('brush', { loud: .5 }); to('wind'); }
      } else if (F.state === 'wind') { if (F.t < F.wind * .45) { turnTo(foe, toward(), dt * 3.5); F.yaw = foe.yaw; } if (F.t >= F.wind) { cue('leaves', { loud: .5 }); to('strike'); } }
      else if (F.state === 'strike' && F.t > .14) {
        const a = angle(toward(), F.yaw), along = d * Math.cos(a), off = Math.abs(d * Math.sin(a));
        if (F.kind === 'wide') { if (d < WIDE.reach && Math.abs(a) < WIDE.half + .12) { if (F.guard > 0) { F.clash = 1; cue('board'); cue('stone-touch', { loud: .5 }); shove(player, F.yaw, .3); if (on.guarded) on.guarded(); to('open'); } else struck('wide'); } else to('back'); }
        else if (along > 0 && along < LONG.reach && off < LONG.half + .08) struck('long'); else if (d < LONG.reach + 1) { shove(foe, F.yaw, .7); if (on.stepped) on.stepped(); to('open'); } else to('back');
      } else if (F.state === 'open' && F.t > 2.3 * (settings.gentle ? 1.5 : 1) + Math.min(1.2, F.missed * .15)) to('close');
      else if (F.state === 'back' && F.t > .6) to('close'); else if (F.state === 'wait' && F.t > 1.25) to('close');
      foe.home = foe.face = foe.yaw; stride(foe, walked, dt, walked > 0, false);
    },
    end() { player.grip = foe.grip = 0; player.crouch = foe.crouch = foe.stoop = 0; F.on = false; },
    // where the swing will come, filling up as it comes
    marks(t) {
      if (F.state !== 'wind' && F.state !== 'strike') return; const k = F.state === 'strike' ? 1 : F.t / F.wind, hot = F.state === 'strike', edge = hot ? R.rgb(255, 250, 224) : R.rgb(255, 214, 130), fill = hot ? R.rgb(255, 206, 150) : R.rgb(232, 110, 74), cx = foe.x, cy = foe.y;
      if (F.kind === 'wide') for (let r = .7; r <= WIDE.reach; r += .07) for (let a = -WIDE.half; a <= WIDE.half; a += .06 / r) { const rim = r > WIDE.reach - .1 || Math.abs(a) > WIDE.half - .05 / r; if (rim || r / WIDE.reach < k && (Math.floor(r * 14) + Math.floor((a + 4) * r * 14)) % 2 === 0) R.plot(cx + Math.cos(F.yaw + a) * r, cy + Math.sin(F.yaw + a) * r, .03, rim ? edge : fill); }
      else { const c = Math.cos(F.yaw), s = Math.sin(F.yaw); for (let r = .6; r <= LONG.reach; r += .07) { const wide = LONG.half * (r > LONG.reach - .8 ? (LONG.reach - r) / .8 : 1); for (let o = -wide; o <= wide; o += .07) { const rim = Math.abs(o) > wide - .09; if (rim || r / LONG.reach < k && (Math.floor(r * 14) + Math.floor((o + 4) * 14)) % 2 === 0) R.plot(cx + c * r - s * o, cy + s * r + c * o, .03, rim ? edge : fill); } } }
    },
    // his staff, and the other one
    staffs(hook = false) {
      staff(player, F.guard > 0 ? 'guard' : F.push > 0 ? 'push' : 'rest', 1 - F.push / .45); const k = F.state === 'wind' ? clamp(F.t / F.wind, 0, 1) : 0; staff(foe, F.state === 'wind' ? 'wind' : F.state === 'strike' ? 'strike' : F.state === 'open' ? 'low' : 'rest', F.state === 'strike' ? clamp(F.t / .14, 0, 1) : k, F.kind, F.yaw, hook);
      if (F.clash > 0) { const m = [(player.x + foe.x) / 2, (player.y + foe.y) / 2, 1.3]; for (let n = 0; n < 7; n++) { const a = n * .9, r = (1 - F.clash) * .7; R.sphere(m[0] + Math.cos(a) * r, m[1] + Math.sin(a) * r, m[2] + Math.sin(a * 2) * r * .6, .06, [255, 238, 180], 'solid'); } }
    },
  });
  return F;
}
export function staff(p, how, k = 0, kind = 'wide', yaw = p.yaw, hook = false) {
  const h = p.hands.map(a => a.slice()), m = [(h[0][0] + h[1][0]) / 2, (h[0][1] + h[1][1]) / 2, (h[0][2] + h[1][2]) / 2]; let a = p.yaw + Math.PI / 2, up = .5, long = 1.15, mid = m;
  if (how === 'guard') { a = p.yaw + Math.PI / 2; up = .15; mid = [m[0] + Math.cos(p.yaw) * .15, m[1] + Math.sin(p.yaw) * .15, m[2] + .1]; } else if (how === 'push') { a = p.yaw + Math.PI / 2; up = 0; const o = Math.sin(k * Math.PI) * .5; mid = [m[0] + Math.cos(p.yaw) * o, m[1] + Math.sin(p.yaw) * o, m[2]]; }
  else if (how === 'wind' && kind === 'wide') { a = yaw - 1.9; up = .35 + k * .3; } else if (how === 'wind') { a = yaw; up = 0; mid = [m[0] - Math.cos(yaw) * k * .6, m[1] - Math.sin(yaw) * k * .6, m[2]]; }
  else if (how === 'strike' && kind === 'wide') { a = yaw - 1.4 + k * 2.8; up = -.3; mid = [m[0] + Math.cos(a) * .7, m[1] + Math.sin(a) * .7, m[2] - .2]; } else if (how === 'strike') { a = yaw; up = -.1; mid = [m[0] + Math.cos(yaw) * k * 1.2, m[1] + Math.sin(yaw) * k * 1.2, m[2] - .1]; } else if (how === 'low') { a = yaw; up = -.55; mid = [m[0] + Math.cos(yaw) * .5, m[1] + Math.sin(yaw) * .5, m[2] - .3]; }
  const c = Math.cos(a) * long, s = Math.sin(a) * long, A = [mid[0] - c, mid[1] - s, Math.max(.05, mid[2] - up)], B = [mid[0] + c, mid[1] + s, Math.max(.05, mid[2] + up)]; R.capsule(A, B, .055, .05, hook ? C.steel : [200, 158, 92], 'solid');
  if (hook) { const q = [B[0] + Math.cos(a) * .14, B[1] + Math.sin(a) * .14, B[2] - .18]; R.capsule(B, q, .06, .04, C.steel, 'solid'); }
}
