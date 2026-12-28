// Fetching the pictures of the painted places. In the one-file build they travel in the page.
const packed = document.getElementById('art'), inside = packed ? JSON.parse(packed.textContent) : null, src = url => inside && inside[url] || url;
export const picture = url => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error('no ' + url)); i.src = src(url); });
picture.json = url => fetch(src(url)).then(r => { if (!r.ok) throw new Error(r.status + ' ' + url); return r.json(); });
