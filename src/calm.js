// Reduced motion: asked for by the device, or in Settings.
import { settings } from './save.js';
const query = matchMedia('(prefers-reduced-motion: reduce)');
export const calm = { get matches() { return settings.calm || query.matches; } };
