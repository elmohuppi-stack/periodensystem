/**
 * Elektronensprünge im Bohr-Modell und die Farbe des ausgesandten Lichts. Für Wasserstoff
 * mit den echten Energien nach Bohr, für alle anderen Elemente nur schematisch: Bohrs
 * Formel gilt nur für ein einzelnes Elektron. Reine Rechnung, ohne Three.js.
 */
import { shellRadius } from './geometry';

/** Ionisierungsenergie von Wasserstoff (Rydberg-Energie) in eV */
export const RYDBERG_EV = 13.6057;
/** h·c in eV·nm: Wellenlänge = HC / Energie */
const HC = 1239.84;

/** Energie der n-ten Bahn von Wasserstoff in eV (negativ = gebunden) */
export function hydrogenLevel(n: number): number {
  return -RYDBERG_EV / (n * n);
}

/** Wellenlänge des Photons beim Sprung von `upper` nach `lower`, in nm */
export function hydrogenWavelength(upper: number, lower: number): number {
  return HC / (hydrogenLevel(upper) - hydrogenLevel(lower));
}

export interface ColorName {
  name: string;
  visible: boolean;
}

/** Deutscher Name des Spektralbereichs */
export function colorName(nm: number): ColorName {
  if (nm < 380) return { name: 'ultraviolett', visible: false };
  if (nm < 450) return { name: 'violett', visible: true };
  if (nm < 485) return { name: 'blau', visible: true };
  if (nm < 500) return { name: 'türkis', visible: true };
  if (nm < 565) return { name: 'grün', visible: true };
  if (nm < 590) return { name: 'gelb', visible: true };
  if (nm < 625) return { name: 'orange', visible: true };
  if (nm <= 750) return { name: 'rot', visible: true };
  return { name: 'infrarot', visible: false };
}

/**
 * Ungefähre Farbe einer Wellenlänge als Hex (nach Dan Bruton). Unsichtbares Licht wird als
 * dunkles Violett bzw. Rot gezeigt.
 */
export function wavelengthColor(nm: number): string {
  let r = 0;
  let g = 0;
  let b = 0;
  const w = Math.min(780, Math.max(380, nm));
  if (w < 440) {
    r = (440 - w) / 60;
    b = 1;
  } else if (w < 490) {
    g = (w - 440) / 50;
    b = 1;
  } else if (w < 510) {
    g = 1;
    b = (510 - w) / 20;
  } else if (w < 580) {
    r = (w - 510) / 70;
    g = 1;
  } else if (w < 645) {
    r = 1;
    g = (645 - w) / 65;
  } else {
    r = 1;
  }
  // Zu den Rändern des sichtbaren Bereichs hin dunkler
  const edge = w < 420 ? 0.3 + (0.7 * (w - 380)) / 40 : w > 700 ? 0.3 + (0.7 * (780 - w)) / 80 : 1;
  const visible = nm >= 380 && nm <= 750;
  const f = visible ? edge : 0.45;
  const hex = (c: number) =>
    Math.round(255 * (c * f) ** 0.8)
      .toString(16)
      .padStart(2, '0');
  return `#${hex(r)}${hex(g)}${hex(b)}`;
}

export interface Jump {
  from: number;
  to: number;
  /** Beginn des Sprungs in Sekunden */
  start: number;
  /** Ausgesandtes Licht bei einem Sprung nach innen; `null` beim Sprung nach außen */
  photon: { wavelength: number | null; color: string; label: string } | null;
}

export interface Excitation {
  electron: number;
  jumps: Jump[];
  /** Wann das Elektron wieder auf seiner Bahn ist */
  end: number;
}

export const JUMP_TIME = 0.35;
const DWELL_EXCITED = 1.2;
const DWELL_BETWEEN = 0.8;

function photonFor(z: number, upper: number, lower: number): NonNullable<Jump['photon']> {
  if (z !== 1) {
    return {
      wavelength: null,
      color: '#f8fafc',
      label: `Schale ${upper} → ${lower}: Licht, schematisch`,
    };
  }
  const nm = hydrogenWavelength(upper, lower);
  const { name, visible } = colorName(nm);
  return {
    wavelength: nm,
    color: wavelengthColor(nm),
    label: `n = ${upper} → ${lower}: ${Math.round(nm)} nm, ${name}${visible ? '' : ' (unsichtbar)'}`,
  };
}

/**
 * Plant eine Anregung: Das Elektron nimmt Energie auf, springt nach außen und fällt in
 * einem oder zwei Sprüngen zurück. Bei Wasserstoff auf n = 3 bis 6, danach direkt nach
 * n = 1 (Lyman-Serie, UV) oder über n = 2 (Balmer-Serie, sichtbar).
 */
export function planExcitation(
  z: number,
  electron: number,
  shell: number,
  start: number,
  random: () => number = Math.random,
): Excitation {
  let levels: number[];
  if (z === 1) {
    const upper = 3 + Math.floor(random() * 4);
    levels = random() < 0.65 ? [1, upper, 2, 1] : [1, upper, 1];
  } else {
    levels = [shell, shell + 1, shell];
  }
  const jumps: Jump[] = [];
  let time = start;
  for (let k = 0; k < levels.length - 1; k++) {
    const from = levels[k] as number;
    const to = levels[k + 1] as number;
    jumps.push({ from, to, start: time, photon: to < from ? photonFor(z, from, to) : null });
    time += JUMP_TIME + (k === 0 ? DWELL_EXCITED : DWELL_BETWEEN);
  }
  return { electron, jumps, end: time - DWELL_BETWEEN };
}

/** Bahnradius des angeregten Elektrons zur Zeit t, `null` außerhalb der Anregung */
export function excitedRadius(exc: Excitation, t: number): number | null {
  const first = exc.jumps[0];
  if (!first || t < first.start || t >= exc.end) return null;
  let radius = shellRadius(first.from);
  for (const jump of exc.jumps) {
    if (t < jump.start) break;
    const p = Math.min(1, (t - jump.start) / JUMP_TIME);
    const eased = p * p * (3 - 2 * p);
    radius = shellRadius(jump.from) + (shellRadius(jump.to) - shellRadius(jump.from)) * eased;
  }
  return radius;
}
