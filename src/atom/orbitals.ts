/**
 * Orbitale als Punktwolken: Jeder Punkt ist ein möglicher Aufenthaltsort eines Elektrons,
 * gezogen aus der Wahrscheinlichkeitsdichte |ψ|². Reine Rechnung, ohne Three.js.
 *
 * Exakt ist das nur für Wasserstoff. Für alle anderen Atome nehmen wir wasserstoffähnliche
 * Orbitale mit einer effektiven Kernladung nach den Slater-Regeln: Die inneren Elektronen
 * schirmen einen Teil der Kernladung ab.
 */
import type { Subshell, SubshellType } from './configuration';

export const L_OF: Record<SubshellType, number> = { s: 0, p: 1, d: 2, f: 3 };
export const TYPES: readonly SubshellType[] = ['s', 'p', 'd', 'f'];

/** Name einer Unterschale, z. B. „3d“ */
export function subshellLabel(n: number, type: SubshellType): string {
  return `${n}${type}`;
}

// ── Effektive Kernladung (Slater-Regeln) ────────────────────────────────────

/**
 * Reihenfolge der Slater-Gruppen: (1s) (2s,2p) (3s,3p) (3d) (4s,4p) (4d) (4f) (5s,5p) …
 * Gibt eine Zahl zurück, nach der sich die Gruppen sortieren lassen.
 */
function slaterGroup(n: number, type: SubshellType): number {
  // s und p bilden eine Gruppe; d und f folgen nach den s,p-Elektronen derselben Schale
  const sub = type === 's' || type === 'p' ? 0 : type === 'd' ? 1 : 2;
  return n * 3 + sub;
}

/**
 * Effektive Kernladung, die ein Elektron in Unterschale (n, type) spürt, nach den
 * Slater-Regeln. `config` ist die Besetzung des ganzen Atoms; das Elektron selbst darf
 * mitgezählt sein oder nicht (`includesSelf`).
 */
export function slaterZeff(
  z: number,
  config: readonly Subshell[],
  n: number,
  type: SubshellType,
  includesSelf = true,
): number {
  const own = slaterGroup(n, type);
  const sp = type === 's' || type === 'p';
  let shielding = 0;
  let sameGroup = 0;
  for (const s of config) {
    const group = slaterGroup(s.n, s.type);
    if (group === own) sameGroup += s.electrons;
    else if (group > own) continue;
    else if (!sp) shielding += s.electrons;
    else if (s.n === n - 1) shielding += 0.85 * s.electrons;
    else if (s.n < n - 1) shielding += s.electrons;
    // Elektronen derselben Schale in d oder f liegen „rechts“ und schirmen nicht ab
  }
  const others = Math.max(0, sameGroup - (includesSelf ? 1 : 0));
  shielding += others * (n === 1 ? 0.3 : 0.35);
  return z - shielding;
}

// ── Wellenfunktion ──────────────────────────────────────────────────────────

/** Verallgemeinertes Laguerre-Polynom L_k^(alpha)(x) über die Rekursion */
function laguerre(k: number, alpha: number, x: number): number {
  if (k === 0) return 1;
  let previous = 1;
  let current = 1 + alpha - x;
  for (let i = 1; i < k; i++) {
    const next = ((2 * i + 1 + alpha - x) * current - (i + alpha) * previous) / (i + 1);
    previous = current;
    current = next;
  }
  return current;
}

/**
 * Radialteil R_nl(r) des wasserstoffähnlichen Orbitals, nicht normiert. r in Bohr-Radien,
 * zeff die effektive Kernladung.
 */
export function radial(n: number, l: number, zeff: number, r: number): number {
  const rho = (2 * zeff * r) / n;
  return rho ** l * Math.exp(-rho / 2) * laguerre(n - l - 1, 2 * l + 1, rho);
}

/** Mittlerer Abstand vom Kern in Bohr-Radien */
export function meanRadius(n: number, l: number, zeff: number): number {
  return (3 * n * n - l * (l + 1)) / (2 * zeff);
}

export interface RealHarmonic {
  /** Kurzname, z. B. „z²“ für d_z² oder „xyz“ für f_xyz */
  name: string;
  /** Winkelteil auf der Einheitskugel, nicht normiert */
  value: (x: number, y: number, z: number) => number;
}

/** Reelle Kugelflächenfunktionen, wie sie in der Chemie gezeichnet werden */
export const HARMONICS: Record<number, readonly RealHarmonic[]> = {
  0: [{ name: '', value: () => 1 }],
  1: [
    { name: 'x', value: (x) => x },
    { name: 'y', value: (_, y) => y },
    { name: 'z', value: (_, __, z) => z },
  ],
  2: [
    { name: 'xy', value: (x, y) => x * y },
    { name: 'yz', value: (_, y, z) => y * z },
    { name: 'z²', value: (_, __, z) => (3 * z * z - 1) / (2 * Math.sqrt(3)) },
    { name: 'xz', value: (x, _, z) => x * z },
    { name: 'x²−y²', value: (x, y) => (x * x - y * y) / 2 },
  ],
  3: [
    { name: 'y(3x²−y²)', value: (x, y) => y * (3 * x * x - y * y) },
    { name: 'xyz', value: (x, y, z) => x * y * z * Math.sqrt(10) },
    { name: 'yz²', value: (_, y, z) => y * (5 * z * z - 1) * Math.sqrt(0.6) },
    { name: 'z³', value: (_, __, z) => z * (5 * z * z - 3) * Math.sqrt(0.4) },
    { name: 'xz²', value: (x, _, z) => x * (5 * z * z - 1) * Math.sqrt(0.6) },
    { name: 'z(x²−y²)', value: (x, y, z) => z * (x * x - y * y) * Math.sqrt(2.5) },
    { name: 'x(x²−3y²)', value: (x, y) => x * (x * x - 3 * y * y) },
  ],
};

/** Name eines einzelnen Orbitals, z. B. „2p_z“ */
export function orbitalName(n: number, type: SubshellType, m: number): string {
  const suffix = HARMONICS[L_OF[type]]?.[m]?.name ?? '';
  return `${n}${type}${suffix ? `_${suffix}` : ''}`;
}

// ── Zufall und Stichproben ──────────────────────────────────────────────────

/** Kleiner, reproduzierbarer Zufallsgenerator (mulberry32) */
export function seededRandom(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const maxCache = new Map<string, number>();

/** Größter Wert von |Y|² auf der Kugel, für die Verwerfungsmethode */
function harmonicMax(l: number, m: number): number {
  const key = `${l}/${m}`;
  const cached = maxCache.get(key);
  if (cached !== undefined) return cached;
  const h = HARMONICS[l]?.[m];
  let max = 0;
  const count = 4000;
  for (let i = 0; i < count; i++) {
    const y = 1 - (2 * (i + 0.5)) / count;
    const r = Math.sqrt(1 - y * y);
    const phi = i * Math.PI * (3 - Math.sqrt(5));
    const v = h ? h.value(r * Math.cos(phi), y, r * Math.sin(phi)) : 1;
    max = Math.max(max, v * v);
  }
  // Etwas Luft, weil das Gitter das Maximum knapp verfehlen kann
  const result = max * 1.05;
  maxCache.set(key, result);
  return result;
}

/** Tabelle der Verteilungsfunktion von r²·R² für die Umkehrmethode */
function radialTable(n: number, l: number, zeff: number): { r: Float64Array; cdf: Float64Array } {
  const size = 600;
  const rMax = (meanRadius(n, l, zeff) * 3.2 + 6 / zeff) * 1.2;
  const r = new Float64Array(size);
  const cdf = new Float64Array(size);
  let sum = 0;
  for (let i = 0; i < size; i++) {
    const x = (rMax * i) / (size - 1);
    const value = radial(n, l, zeff, x);
    sum += x * x * value * value;
    r[i] = x;
    cdf[i] = sum;
  }
  for (let i = 0; i < size; i++) cdf[i] = (cdf[i] as number) / sum;
  return { r, cdf };
}

/** Abstand, innerhalb dessen das Elektron mit Wahrscheinlichkeit p zu finden ist */
export function radiusContaining(n: number, l: number, zeff: number, p: number): number {
  const { r, cdf } = radialTable(n, l, zeff);
  for (let i = 0; i < cdf.length; i++) if ((cdf[i] as number) >= p) return r[i] as number;
  return r[r.length - 1] as number;
}

/**
 * Zieht `count` Punkte aus |ψ|² des Orbitals (n, l, m). Koordinaten in Bohr-Radien, in der
 * Chemie-Konvention: z zeigt nach oben.
 */
export function sampleOrbital(
  n: number,
  l: number,
  m: number,
  zeff: number,
  count: number,
  random: () => number,
): Float32Array {
  const out = new Float32Array(count * 3);
  const { r, cdf } = radialTable(n, l, zeff);
  const h = HARMONICS[l]?.[m];
  const max = harmonicMax(l, m);
  for (let i = 0; i < count; i++) {
    // Abstand über die Umkehrung der Verteilungsfunktion, linear zwischen den Stützstellen
    const u = random();
    let lo = 0;
    let hi = cdf.length - 1;
    while (hi - lo > 1) {
      const mid = (lo + hi) >> 1;
      if ((cdf[mid] as number) < u) lo = mid;
      else hi = mid;
    }
    const c0 = cdf[lo] as number;
    const c1 = cdf[hi] as number;
    const t = c1 > c0 ? (u - c0) / (c1 - c0) : 0;
    const dist = (r[lo] as number) + ((r[hi] as number) - (r[lo] as number)) * t;
    // Richtung nach |Y|², verworfen, bis sie passt
    let x = 0;
    let y = 0;
    let z = 1;
    for (let tries = 0; tries < 200; tries++) {
      z = 2 * random() - 1;
      const phi = 2 * Math.PI * random();
      const s = Math.sqrt(1 - z * z);
      x = s * Math.cos(phi);
      y = s * Math.sin(phi);
      const v = h ? h.value(x, y, z) : 1;
      if (random() * max <= v * v) break;
    }
    out[i * 3] = x * dist;
    out[i * 3 + 1] = y * dist;
    out[i * 3 + 2] = z * dist;
  }
  return out;
}

// ── Wolke eines ganzen Atoms ────────────────────────────────────────────────

export interface OrbitalInfo {
  n: number;
  type: SubshellType;
  /** Index der reellen Kugelflächenfunktion, 0 … 2l */
  m: number;
  label: string;
  name: string;
  zeff: number;
  /** Radius in der Szene, innerhalb dessen das Elektron mit 90 % Wahrscheinlichkeit ist */
  extent: number;
}

export interface Cloud {
  orbitals: OrbitalInfo[];
  /** Punkte in Szeneneinheiten, Szene-Konvention: y oben */
  positions: Float32Array;
  /** Orbital je Punkt (Index in `orbitals`) */
  orbital: Float32Array;
  /** Zufallsrang je Punkt, 0 … 1: Bei halber Besetzung erscheinen die Punkte mit Rang < 0,5 */
  rank: Float32Array;
  /** Größter Radius in der Szene */
  radius: number;
}

/** Wie stark die Abstände gestaucht werden, damit innere Orbitale sichtbar bleiben */
export const RADIAL_EXPONENT = 0.5;

/**
 * Punktwolke für alle Orbitale der Unterschalen `shells` eines Atoms mit Kernladung z.
 * `config` ist die tatsächliche Besetzung (für die Abschirmung). Die Abstände werden mit
 * r^0,5 gestaucht und so skaliert, dass das äußerste Orbital `outer` Einheiten erreicht.
 */
export function buildCloud(
  z: number,
  config: readonly Subshell[],
  shells: readonly { n: number; type: SubshellType }[],
  outer = 5,
  seed = z,
): Cloud {
  const random = seededRandom(seed * 7919 + 17);
  const orbitals: OrbitalInfo[] = [];
  for (const s of shells) {
    const l = L_OF[s.type];
    const zeff = slaterZeff(
      z,
      config,
      s.n,
      s.type,
      config.some((c) => c.n === s.n && c.type === s.type),
    );
    for (let m = 0; m < 2 * l + 1; m++) {
      orbitals.push({
        n: s.n,
        type: s.type,
        m,
        label: subshellLabel(s.n, s.type),
        name: orbitalName(s.n, s.type, m),
        zeff,
        extent: 0,
      });
    }
  }
  const extents = orbitals.map((o) => radiusContaining(o.n, L_OF[o.type], o.zeff, 0.9));
  const reach = Math.max(...extents);
  const scale = (d: number) => outer * (d / reach) ** RADIAL_EXPONENT;
  orbitals.forEach((o, k) => {
    o.extent = scale(extents[k] as number);
  });

  // Punkte nach Größe verteilen: Innere Orbitale sind klein und brauchen wenige Punkte,
  // sonst strahlt die Mitte weiß. Leichte Atome bekommen insgesamt mehr Punkte je Orbital.
  const weights = extents.map((r) => Math.max(0.04, (scale(r) / outer) ** 2));
  const weightSum = weights.reduce((a, b) => a + b, 0);
  const budget = Math.min(45000, 9000 * orbitals.length);
  const counts = weights.map((w) =>
    Math.round(Math.min(9000, Math.max(120, (budget * w) / weightSum))),
  );

  const total = counts.reduce((a, b) => a + b, 0);
  const positions = new Float32Array(total * 3);
  const orbital = new Float32Array(total);
  const rank = new Float32Array(total);
  let radius = 0;
  let j = 0;
  orbitals.forEach((o, k) => {
    const count = counts[k] as number;
    const points = sampleOrbital(o.n, L_OF[o.type], o.m, o.zeff, count, random);
    for (let i = 0; i < count; i++, j++) {
      const x = points[i * 3] as number;
      const y = points[i * 3 + 1] as number;
      const zc = points[i * 3 + 2] as number;
      const d = Math.hypot(x, y, zc);
      const f = d > 0 ? scale(d) / d : 0;
      // Chemie (z oben) → Szene (y oben), als Drehung, ohne Spiegelung
      positions[j * 3] = x * f;
      positions[j * 3 + 1] = zc * f;
      positions[j * 3 + 2] = -y * f;
      orbital[j] = k;
      rank[j] = random();
      radius = Math.max(radius, d * f);
    }
  });
  return { orbitals, positions, orbital, rank, radius };
}

/**
 * Farben der Unterschalen auf dunklem Grund. s, p und d sind die ersten drei Farben der
 * geprüften Palette (paarweise unterscheidbar, auch bei Farbschwäche); f ist ein helles
 * Grau, weil keine vierte Palettenfarbe neben allen dreien besteht. Zusätzlich steht jede
 * Unterschale beschriftet im Infofeld und lässt sich einzeln zeigen.
 */
export const TYPE_COLORS: Record<SubshellType, string> = {
  s: '#338ced',
  p: '#e76624',
  d: '#00a888',
  f: '#e5e7eb',
};

/**
 * Form eines Orbitals als Fläche, wie sie in Lehrbüchern steht: Abstand vom Kern ∝ |Y| in
 * jeder Richtung. Liefert für eine Richtung in Szene-Koordinaten (y oben) den Radius
 * (0 … 1) und das Vorzeichen der Welle.
 */
export function shapeAt(
  l: number,
  m: number,
  sx: number,
  sy: number,
  sz: number,
): { r: number; sign: number } {
  const h = HARMONICS[l]?.[m];
  if (!h) return { r: 1, sign: 1 };
  // Szene → Chemie: x bleibt, y_chem = −z, z_chem = y
  const v = h.value(sx, -sz, sy);
  const max = Math.sqrt(harmonicMax(l, m) / 1.05);
  return { r: Math.abs(v) / max, sign: v >= 0 ? 1 : -1 };
}
