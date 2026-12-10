/**
 * Farbskala für Werte: ein einziger Farbton (Blau), auf dunklem Grund von dunkel
 * (kleiner Wert, tritt zurück) nach hell (großer Wert). Stufen aus der
 * Datenvisualisierungs-Palette, dazwischen linear interpoliert.
 */

const RAMP = [
  '#0e3d7e', // 700
  '#0f4a96',
  '#1757ac',
  '#1b64be',
  '#2370cd',
  '#257de0',
  '#338ced', // 400
  '#519ced',
  '#6aabf1',
  '#84b9f3',
  '#9dc8f7',
  '#b6d5f8',
  '#cce3fd', // 100
] as const;

/** Grau für Elemente ohne Messwert */
export const MISSING_COLOR = '#383838';

/** Die Stufen als CSS-Verlauf, für die Legende */
export const RAMP_GRADIENT = `linear-gradient(to right, ${RAMP.join(', ')})`;

function parse(hex: string): [number, number, number] {
  const n = Number.parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

const RAMP_RGB = RAMP.map(parse);

/** Farbe für einen Wert zwischen 0 und 1 (außerhalb wird begrenzt) */
export function rampColor(t: number): string {
  const clamped = Math.min(1, Math.max(0, t));
  const pos = clamped * (RAMP_RGB.length - 1);
  const i = Math.min(Math.floor(pos), RAMP_RGB.length - 2);
  const f = pos - i;
  const a = RAMP_RGB[i] as [number, number, number];
  const b = RAMP_RGB[i + 1] as [number, number, number];
  const mix = (k: 0 | 1 | 2) => Math.round(a[k] + (b[k] - a[k]) * f);
  return `#${[mix(0), mix(1), mix(2)].map((c) => c.toString(16).padStart(2, '0')).join('')}`;
}
