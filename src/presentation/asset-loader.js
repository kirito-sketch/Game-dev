// Fetches the pictures of the Illustrated Edition, one pack for each place, only when somebody asks for them. A picture is turned
// into plain colours once, and after that it is drawn by the same renderer as everything else. Nothing here knows about the game.
const packs = new Map(), TRIES = 2, PATIENCE = 12000;
export const loaded = { bytes: 0, files: 0, secs: 0 }; // what has come over the wire, for the measurements
const wait = ms => new Promise(r => setTimeout(r, ms));
const packed = () => { const el = typeof document !== 'undefined' && document.getElementById('art'); return el ? JSON.parse(el.textContent) : null; }; let inside; // the one-file build carries its pictures with it
async function get(url) {
  if (inside === undefined) inside = packed(); if (inside && inside[url]) return new Blob([Uint8Array.from(atob(inside[url].split(',')[1]), c => c.charCodeAt(0))]); // it may not be allowed to fetch, even from itself
  for (let n = 0; ; n++) {
    const stop = new AbortController(), t = setTimeout(() => stop.abort(), PATIENCE);
    try { const r = await fetch(url, { signal: stop.signal }); if (!r.ok) throw new Error(`${r.status} for ${url}`); const b = await r.blob(); loaded.bytes += b.size; loaded.files++; return b; }
    catch (e) { if (n + 1 >= TRIES) throw e; await wait(350); } finally { clearTimeout(t); }
  }
}
async function picture(url, about) { // decoded off the main thread, then read back as 0xAABBGGRR
  const map = await createImageBitmap(await get(url), { colorSpaceConversion: 'none', premultiplyAlpha: 'none' }), { width: w, height: h } = map;
  if (w !== about.width || h !== about.height) throw new Error(`${url} is ${w} x ${h}, not ${about.width} x ${about.height}`);
  const c = typeof OffscreenCanvas !== 'undefined' ? new OffscreenCanvas(w, h) : Object.assign(document.createElement('canvas'), { width: w, height: h }), ctx = c.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(map, 0, 0); map.close(); const px = new Uint32Array(ctx.getImageData(0, 0, w, h).data.buffer); c.width = c.height = 0;
  for (let i = 0; i < px.length; i++) px[i] = px[i] >>> 24 > 127 ? (px[i] | 0xff000000) >>> 0 : 0; // there, or not: nothing in between
  return { w, h, ax: about.anchor[0], ay: about.anchor[1], px };
}
// a pack: { name: picture }. Asked for twice, it is fetched once. One picture missing and the whole pack has failed
export function pack(folder) {
  let p = packs.get(folder); if (p) { p.users++; return p.promise; }
  const t0 = performance.now(); p = { users: 1 }; packs.set(folder, p);
  p.promise = (async () => { const about = JSON.parse(await (await get(folder + '/manifest.json')).text()), names = Object.keys(about.sprites); if (about.sheet) { const s = await picture(`${folder}/${about.sheet.file}`, { ...about.sheet, anchor: [0, 0] }); loaded.secs = (performance.now() - t0) / 1000; return Object.fromEntries(names.map(n => { const { at: [x, y], width: w, height: h, anchor: [ax, ay] } = about.sprites[n], px = new Uint32Array(w * h); for (let j = 0; j < h; j++) px.set(s.px.subarray((y + j) * s.w + x, (y + j) * s.w + x + w), j * w); return [n, { w, h, ax, ay, px }]; })); } const all = await Promise.all(names.map(n => picture(`${folder}/${about.sprites[n].file}`, about.sprites[n]))); loaded.secs = (performance.now() - t0) / 1000; return Object.fromEntries(names.map((n, k) => [n, all[k]])); })();
  p.promise.catch(() => { if (packs.get(folder) === p) packs.delete(folder); }); return p.promise;
}
export function release(folder) { if (Array.isArray(folder)) return folder.forEach(release); const p = packs.get(folder); if (p && --p.users <= 0) packs.delete(folder); }
// several packs that are only of use together: all of them, or none is kept
export async function together(folders) { const got = await Promise.allSettled(folders.map(pack)), bad = got.find(g => g.status === 'rejected'); if (!bad) return got.map(g => g.value); folders.forEach((f, n) => { if (got[n].status === 'fulfilled') release(f); }); throw bad.reason; }
export const unload = () => packs.clear();
export const held = () => [...packs.keys()];
