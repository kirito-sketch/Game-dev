// What the stories of the painted places share: things given in pixels of the picture, going from one place to the next by walking
// off its edge, and Vinay walking to a spot by himself before he does something there.
import { makeTale } from '../tale.js';
import { say, talking } from '../ui.js';
import { pin, spot } from './room.js';

export function roomTale(ctx, { scene, room, words, order }) {
  const { player, go } = ctx, tale = makeTale(ctx, { scene, place: room, words, order, lantern: false, beds: false }), { S } = tale; let armed = false, walk = null;
  // at, stand: pixels. up: how high above the ground the label floats. wide: how far from the spot where he stands for it, in pixels across, he can still use it
  const px = (id, kind, [x, y], stand, wide, up, more = {}) => ({ id, kind, at: () => [...pin(x, y), up / 17.3], stand: pin(...stand), from: more.person ? null : pin(...stand), r: wide / 20, label: () => words.PROMPTS[id], act() { tale.mark(id, (S.met[id] || 0) + 1); const l = more.lines ? more.lines() : words.LINES[id]; if (l) say(l); }, ...more });
  // as a beat: he goes there on his own feet, and turns
  const stepTo = (to, facing) => next => { const all = room.world.route(player.x, player.y, ...pin(...to)); walk = { path: all || [], next, facing, t: 0 }; player.path = walk.path; };
  function walking(dt) {
    const w = walk; w.t += dt; while (w.path.length && Math.hypot(w.path[0][0] - player.x, w.path[0][1] - player.y) < .12) w.path.shift();
    if (w.path.length && w.t < 6) { const [x, y] = w.path[0], [a, b] = room.world.onPicture(x - player.x, y - player.y); if (room.world.step(player, a, b, false, dt)) return; }
    room.still(); Object.assign(room.pose, w.facing === 'left' || w.facing === 'right' ? { dir: 'side', left: w.facing === 'left' } : { dir: w.facing }); walk = null; player.path = null; w.next();
  }
  return { ...tale, px, stepTo, where: () => spot(player.x, player.y),
    update(dt) {
      if (walk) walking(dt); const idle = tale.update(dt); const way = room.way(player);
      if (!way) armed = true; else if (armed && !S.scene && !talking() && !player.job) { armed = false; go(way.to, way.entry); }
      return idle;
    },
    story: own => tale.story({ ...own, spot: key => { const p = words.GUIDE[key]; if (!p || p.show !== 'way') return null; const w = own.way ? own.way() : room.d.ways[room.d.ways.length - 1]; return [...pin(...w.mark), 1.5]; } }),
  };
}
