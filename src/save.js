// Local progress. Losing it is never fatal, so storage errors are ignored.
const KEY = 'koneru:velaneri:v1';
export const load = () => { try { const s = JSON.parse(localStorage.getItem(KEY)); return s && typeof s.step === 'string' ? s : null; } catch { return null; } };
export const save = s => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* private mode */ } };
export const clear = () => { try { localStorage.removeItem(KEY); } catch { /* private mode */ } };
