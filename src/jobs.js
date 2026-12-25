// Things that take a moment. jobs.add(seconds, tick, done): tick is given 0..1 each frame. Used by the stories.
export function makeJobs() {
  const list = [];
  return {
    add(secs, tick, done) { list.push({ t: 0, secs, tick, done }); },
    update(dt) { for (let k = 0; k < list.length; k++) { const j = list[k]; j.t += dt; if (j.tick) j.tick(Math.min(1, j.t / j.secs)); if (j.t >= j.secs) { list.splice(k--, 1); if (j.done) j.done(); } } },
    get busy() { return list.length > 0; },
  };
}
