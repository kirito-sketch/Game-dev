// Keyboard and pointer input, turned into plain intentions.
const KEYS = { KeyW: 'up', ArrowUp: 'up', KeyS: 'down', ArrowDown: 'down', KeyA: 'left', ArrowLeft: 'left', KeyD: 'right', ArrowRight: 'right' };
export function makeInput(canvas, { onAct, onPause, onTap, onJournal, onHelp, onStyle }) {
  const held = new Set();
  let run = false;
  const inDialog = () => !!document.querySelector('dialog[open]');
  addEventListener('keydown', e => {
    if (e.code === 'Escape') { if (!inDialog()) { e.preventDefault(); onPause(); } return; }
    if (inDialog() || e.ctrlKey || e.metaKey || e.altKey) return;
    run = e.shiftKey;
    if (KEYS[e.code]) { held.add(KEYS[e.code]); e.preventDefault(); }
    if (e.code === 'KeyJ' && !e.repeat) onJournal();
    if (e.code === 'KeyG' && !e.repeat) onStyle();
    if (e.code === 'KeyH' && !e.repeat) onHelp();
    if (e.code === 'KeyE' || e.code === 'Space' || e.code === 'Enter') {
      if (e.code !== 'KeyE' && e.target instanceof HTMLButtonElement) return; // let focused buttons work
      e.preventDefault();
      if (!e.repeat) onAct();
    }
  });
  addEventListener('keyup', e => { run = e.shiftKey; if (KEYS[e.code]) held.delete(KEYS[e.code]); });
  const release = () => { held.clear(); run = false; };
  addEventListener('blur', release);
  document.addEventListener('visibilitychange', release);
  canvas.addEventListener('pointerdown', e => {
    if (e.button > 0) return;
    e.preventDefault();
    const r = canvas.getBoundingClientRect();
    onTap((e.clientX - r.left) / r.width * canvas.width, (e.clientY - r.top) / r.height * canvas.height);
  });
  return {
    release,
    // screen directions mapped on to the ground: up the screen is (-1, -1) in the world
    direction() {
      const h = held.has('right') - held.has('left'), v = held.has('down') - held.has('up');
      if (!h && !v) return null;
      // two keys follow the village's own diagonals, so W+D walks straight along a lane
      const x = h + v, y = v - h, l = Math.hypot(x, y);
      return { x: x / l, y: y / l, run };
    },
  };
}
