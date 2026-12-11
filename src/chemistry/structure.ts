/**
 * Die Struktur eines Moleküls und was sich daraus rechnen lässt: Summenformel, molare Masse,
 * Zustand bei Zimmertemperatur und die Lewis-Formel mit freien Elektronenpaaren.
 * Reine Rechnung ohne Three.js, getestet.
 *
 * Zwei Schreibweisen der Lewis-Formel (Plan, Abschnitt 6.2), gleichwertig nebeneinander:
 *   ladungen    – die Oktettregel gilt streng, auch für Schwefel und Phosphor. In
 *                 Schwefelsäure trägt Schwefel dann 2+ und zwei Sauerstoffatome je 1−.
 *                 Fachlich näher an der Wirklichkeit: d-Orbitale tragen zur Bindung kaum bei.
 *   aufweitung  – Atome ab der dritten Periode dürfen mehr als acht Elektronen haben; dafür
 *                 entfallen die Ladungen (S=O-Doppelbindungen). So steht es in vielen
 *                 Schulbüchern.
 * PubChem mischt beide: Schwefelsäure steht dort mit Doppelbindungen, Salpetersäure mit
 * Ladungen. Darum wird erst in die strenge Form gebracht und von dort in die aufgeweitete.
 */
import type { LewisConvention, MoleculeFix } from './molecules';

/** Je Atom: Symbol, x y z in Å (3D), x y (2D), Formalladung, Teilladung nach MMFF94 */
export type AtomRow = [string, number, number, number, number, number, number, number];
/** Je Bindung: Atom, Atom, Ordnung, wahlweise Keil (1) oder Strichkeil (6) vom ersten Atom aus */
export type BondRow = [number, number, number] | [number, number, number, number];

export interface MoleculeData {
  cid: number;
  /** Summenformel nach Hill, wie PubChem sie schreibt */
  formula: string;
  /** Molare Masse in g/mol laut PubChem */
  mass: number;
  iupac: string;
  /** SMILES aus PubChem, für „Selbst bauen“ */
  smiles: string;
  /** °C, Median der Angaben in PubChem */
  melting: number | null;
  boiling: number | null;
  atoms: AtomRow[];
  bonds: BondRow[];
}

export interface Atom {
  symbol: string;
  pos: readonly [number, number, number];
  flat: readonly [number, number];
  charge: number;
  partial: number;
}

export interface Bond {
  a: number;
  b: number;
  order: number;
  /** 0 ohne, 1 Keil, 6 Strichkeil, jeweils vom Atom `a` aus */
  stereo: number;
}

export interface Structure {
  atoms: readonly Atom[];
  bonds: readonly Bond[];
}

export function structureOf(data: Pick<MoleculeData, 'atoms' | 'bonds'>): Structure {
  return {
    atoms: data.atoms.map(([symbol, x, y, z, fx, fy, charge, partial]) => ({
      symbol,
      pos: [x, y, z] as const,
      flat: [fx, fy] as const,
      charge,
      partial,
    })),
    bonds: data.bonds.map(([a, b, order, stereo = 0]) => ({ a, b, order, stereo })),
  };
}

/** Anzahl je Element */
export function elementCounts(atoms: readonly Pick<Atom, 'symbol'>[]): Map<string, number> {
  const counts = new Map<string, number>();
  for (const atom of atoms) counts.set(atom.symbol, (counts.get(atom.symbol) ?? 0) + 1);
  return counts;
}

/**
 * Summenformel nach Hill: mit Kohlenstoff erst C, dann H, dann alphabetisch; ohne
 * Kohlenstoff alles alphabetisch (so schreibt PubChem).
 */
export function hillFormula(atoms: readonly Pick<Atom, 'symbol'>[]): string {
  const counts = elementCounts(atoms);
  const symbols = [...counts.keys()].sort();
  const order = counts.has('C')
    ? ['C', ...(counts.has('H') ? ['H'] : []), ...symbols.filter((s) => s !== 'C' && s !== 'H')]
    : symbols;
  return order.map((s) => `${s}${(counts.get(s) ?? 0) > 1 ? counts.get(s) : ''}`).join('');
}

/** Liest eine Summenformel wie „H2SO4“ in Anzahl je Element */
export function parseFormula(formula: string): Map<string, number> {
  const counts = new Map<string, number>();
  for (const [, symbol = '', n] of formula.matchAll(/([A-Z][a-z]?)(\d*)/g)) {
    counts.set(symbol, (counts.get(symbol) ?? 0) + (n ? Number(n) : 1));
  }
  return counts;
}

const SUBSCRIPT = '₀₁₂₃₄₅₆₇₈₉';

/** „H2SO4“ → „H₂SO₄“ */
export function subscriptFormula(formula: string): string {
  return formula.replace(/\d/g, (d) => SUBSCRIPT[Number(d)] ?? d);
}

/** Molare Masse in g/mol aus den Atommassen (in u) */
export function molarMass(
  atoms: readonly Pick<Atom, 'symbol'>[],
  massOf: (symbol: string) => number,
): number {
  return atoms.reduce((sum, atom) => sum + massOf(atom.symbol), 0);
}

export type MatterState = 'fest' | 'fluessig' | 'gas' | 'geloest';

/** Zimmertemperatur in °C, wie in den Schulbüchern */
export const ROOM_TEMPERATURE = 20;

export interface Temperatures {
  melting: number | null;
  boiling: number | null;
  sublimes: number | null;
  decomposes: boolean;
  dissolvedOnly: boolean;
}

/** Die Werte aus PubChem, wo nötig korrigiert */
export function temperaturesOf(
  data: Pick<MoleculeData, 'melting' | 'boiling'>,
  fix?: MoleculeFix,
): Temperatures {
  return {
    melting: fix && 'melting' in fix ? (fix.melting ?? null) : data.melting,
    boiling: fix && 'boiling' in fix ? (fix.boiling ?? null) : data.boiling,
    sublimes: fix?.sublimes ?? null,
    decomposes: fix?.decomposes ?? false,
    dissolvedOnly: fix?.dissolvedOnly ?? false,
  };
}

export function stateAtRoomTemperature(t: Temperatures): MatterState {
  if (t.dissolvedOnly) return 'geloest';
  if (t.melting !== null && t.melting > ROOM_TEMPERATURE) return 'fest';
  if (t.sublimes !== null && t.melting === null) {
    return t.sublimes > ROOM_TEMPERATURE ? 'fest' : 'gas';
  }
  if (t.boiling !== null && t.boiling <= ROOM_TEMPERATURE) return 'gas';
  if (t.melting !== null) return 'fluessig';
  // Ohne Schmelzpunkt, aber mit Zersetzung: ein Feststoff, der vor dem Schmelzen zerfällt
  return t.boiling === null ? 'fest' : 'fluessig';
}

/** Valenzelektronen der Hauptgruppenelemente, die in der Galerie vorkommen */
const VALENCE: Record<string, number> = {
  H: 1,
  B: 3,
  C: 4,
  N: 5,
  O: 6,
  F: 7,
  Si: 4,
  P: 5,
  S: 6,
  Cl: 7,
  Br: 7,
  I: 7,
};

/** Elemente ab der dritten Periode, die in der aufgeweiteten Schreibweise mehr als acht Elektronen tragen dürfen */
const EXPANDABLE = new Set(['P', 'S', 'Cl', 'Br', 'I', 'Si']);

export function valenceElectrons(symbol: string): number {
  const v = VALENCE[symbol];
  if (v === undefined) throw new Error(`Valenzelektronen von ${symbol} unbekannt`);
  return v;
}

export interface Lewis {
  bonds: readonly Bond[];
  charges: readonly number[];
  /** Freie Elektronenpaare je Atom */
  lonePairs: readonly number[];
}

function bondSum(bonds: readonly Bond[], atom: number): number {
  return bonds.reduce((sum, b) => sum + (b.a === atom || b.b === atom ? b.order : 0), 0);
}

function lonePairsOf(symbol: string, charge: number, bonds: number): number {
  return (valenceElectrons(symbol) - charge - bonds) / 2;
}

/** Elektronen in der Schale eines Atoms: Bindungen zählen voll, freie Paare doppelt */
export function shellElectrons(lewis: Lewis, atom: number): number {
  return 2 * bondSum(lewis.bonds, atom) + 2 * (lewis.lonePairs[atom] ?? 0);
}

function finish(atoms: readonly Atom[], bonds: Bond[], charges: number[]): Lewis {
  return {
    bonds,
    charges,
    lonePairs: atoms.map((a, i) => lonePairsOf(a.symbol, charges[i] ?? 0, bondSum(bonds, i))),
  };
}

/**
 * Die Lewis-Formel in der gewünschten Schreibweise. Erst streng nach der Oktettregel:
 * Jede Doppelbindung eines aufgeweiteten Atoms zu einem endständigen Sauerstoff wird zur
 * Einfachbindung mit den Ladungen + und −. In der aufgeweiteten Form läuft es umgekehrt.
 */
export function lewisFormula(structure: Structure, convention: LewisConvention): Lewis {
  const { atoms } = structure;
  const bonds = structure.bonds.map((b) => ({ ...b }));
  const charges = atoms.map((a) => a.charge);
  const degree = (i: number) => bonds.filter((b) => b.a === i || b.b === i).length;
  const other = (b: Bond, i: number) => (b.a === i ? b.b : b.a);

  // Strenge Form
  atoms.forEach((atom, i) => {
    if (!EXPANDABLE.has(atom.symbol)) return;
    for (const bond of bonds) {
      const sum = bondSum(bonds, i);
      const pairs = lonePairsOf(atom.symbol, charges[i] ?? 0, sum);
      if (2 * sum + 2 * pairs <= 8) break;
      if (bond.order !== 2 || (bond.a !== i && bond.b !== i)) continue;
      const o = other(bond, i);
      if (atoms[o]?.symbol !== 'O' || degree(o) !== 1) continue;
      bond.order = 1;
      charges[i] = (charges[i] ?? 0) + 1;
      charges[o] = (charges[o] ?? 0) - 1;
    }
  });
  if (convention === 'ladungen') return finish(atoms, bonds, charges);

  // Aufgeweitete Form: positive Ladung am Zentralatom mit einem O⁻ daneben ausgleichen
  atoms.forEach((atom, i) => {
    if (!EXPANDABLE.has(atom.symbol)) return;
    for (const bond of bonds) {
      if ((charges[i] ?? 0) <= 0) break;
      if (bond.order !== 1 || (bond.a !== i && bond.b !== i)) continue;
      const o = other(bond, i);
      if (atoms[o]?.symbol !== 'O' || (charges[o] ?? 0) !== -1) continue;
      bond.order = 2;
      charges[i] = (charges[i] ?? 0) - 1;
      charges[o] = 0;
    }
  });
  return finish(atoms, bonds, charges);
}

/** Unterscheiden sich beide Schreibweisen für dieses Molekül? */
export function conventionMatters(structure: Structure): boolean {
  const a = lewisFormula(structure, 'ladungen');
  const b = lewisFormula(structure, 'aufweitung');
  return a.bonds.some((bond, i) => bond.order !== b.bonds[i]?.order);
}

const TAU = Math.PI * 2;

function angleGap(a: number, b: number): number {
  const d = Math.abs(a - b) % TAU;
  return Math.min(d, TAU - d);
}

/**
 * Richtungen (Winkel im Bogenmaß, 0 = rechts, gegen den Uhrzeigersinn in der Zeichnung)
 * für `count` freie Elektronenpaare eines Atoms, dessen Bindungen in die Richtungen
 * `bondAngles` zeigen. Jedes Paar sucht die größte Lücke zu Bindungen und schon gesetzten
 * Paaren; ohne Bindungen verteilen sie sich gleichmäßig, das erste oben.
 */
export function lonePairAngles(bondAngles: readonly number[], count: number): number[] {
  if (count <= 0) return [];
  if (bondAngles.length === 0) {
    return Array.from({ length: count }, (_, i) => Math.PI / 2 + (i * TAU) / Math.max(count, 4));
  }
  // Genau eine Bindung: Paare gleichmäßig auf der abgewandten Seite (wie im Schulbuch)
  if (bondAngles.length === 1) {
    const back = (bondAngles[0] as number) + Math.PI;
    if (count === 1) return [back];
    const spread = count === 2 ? Math.PI / 3 : Math.PI / 2;
    return Array.from({ length: count }, (_, i) => back - spread + (i * 2 * spread) / (count - 1));
  }
  const taken = [...bondAngles];
  const result: number[] = [];
  const STEPS = 72;
  for (let p = 0; p < count; p += 1) {
    let best = 0;
    let bestGap = -1;
    for (let s = 0; s < STEPS; s += 1) {
      const angle = (s / STEPS) * TAU;
      const gap = Math.min(...taken.map((t) => angleGap(angle, t)));
      if (gap > bestGap + 1e-9) {
        bestGap = gap;
        best = angle;
      }
    }
    taken.push(best);
    result.push(best);
  }
  return result;
}

type Vec3 = readonly [number, number, number];

/**
 * Dreht Punkte in ihre Hauptachsen: die längste Ausdehnung nach x, die zweitlängste nach y,
 * die kürzeste nach z, Mittelpunkt im Ursprung. Von vorn gesehen zeigt ein Molekül so seine
 * größte Fläche, Benzol liegt flach im Bild. Eigenvektoren nach Jacobi.
 */
export function principalAxes(points: readonly Vec3[]): [number, number, number][] {
  const n = Math.max(1, points.length);
  const mean = [0, 1, 2].map((k) => points.reduce((s, p) => s + (p[k] ?? 0), 0) / n);
  const centered = points.map((p) => [0, 1, 2].map((k) => (p[k] ?? 0) - (mean[k] ?? 0)));
  const c = [0, 1, 2].map((i) =>
    [0, 1, 2].map((j) => centered.reduce((s, p) => s + (p[i] ?? 0) * (p[j] ?? 0), 0)),
  );
  const v = [
    [1, 0, 0],
    [0, 1, 0],
    [0, 0, 1],
  ];
  const at = (m: number[][], i: number, j: number) => m[i]?.[j] ?? 0;
  for (let sweep = 0; sweep < 50; sweep += 1) {
    let off = 0;
    for (let p = 0; p < 3; p += 1) for (let q = p + 1; q < 3; q += 1) off += at(c, p, q) ** 2;
    if (off < 1e-18) break;
    for (let p = 0; p < 3; p += 1) {
      for (let q = p + 1; q < 3; q += 1) {
        const apq = at(c, p, q);
        if (Math.abs(apq) < 1e-15) continue;
        const theta = (at(c, q, q) - at(c, p, p)) / (2 * apq);
        const t = Math.sign(theta || 1) / (Math.abs(theta) + Math.sqrt(theta * theta + 1));
        const cos = 1 / Math.sqrt(t * t + 1);
        const sin = t * cos;
        for (let k = 0; k < 3; k += 1) {
          const ckp = at(c, k, p);
          const ckq = at(c, k, q);
          (c[k] as number[])[p] = cos * ckp - sin * ckq;
          (c[k] as number[])[q] = sin * ckp + cos * ckq;
        }
        for (let k = 0; k < 3; k += 1) {
          const cpk = at(c, p, k);
          const cqk = at(c, q, k);
          (c[p] as number[])[k] = cos * cpk - sin * cqk;
          (c[q] as number[])[k] = sin * cpk + cos * cqk;
        }
        for (let k = 0; k < 3; k += 1) {
          const vkp = at(v, k, p);
          const vkq = at(v, k, q);
          (v[k] as number[])[p] = cos * vkp - sin * vkq;
          (v[k] as number[])[q] = sin * vkp + cos * vkq;
        }
      }
    }
  }
  // Achsen nach fallender Streuung; die dritte als Kreuzprodukt, damit nichts gespiegelt wird
  const order = [0, 1, 2].sort((a, b) => at(c, b, b) - at(c, a, a));
  const axis = (k: number) => [0, 1, 2].map((i) => at(v, i, k));
  const ax = axis(order[0] ?? 0);
  const ay = axis(order[1] ?? 1);
  const az = [
    (ax[1] ?? 0) * (ay[2] ?? 0) - (ax[2] ?? 0) * (ay[1] ?? 0),
    (ax[2] ?? 0) * (ay[0] ?? 0) - (ax[0] ?? 0) * (ay[2] ?? 0),
    (ax[0] ?? 0) * (ay[1] ?? 0) - (ax[1] ?? 0) * (ay[0] ?? 0),
  ];
  const dot = (p: number[], a: number[]) => p.reduce((s, x, i) => s + x * (a[i] ?? 0), 0);
  return centered.map((p) => [dot(p, ax), dot(p, ay), dot(p, az)]);
}
