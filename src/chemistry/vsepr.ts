/**
 * Gestalt nach dem Elektronenpaarabstoßungsmodell (EPA, englisch VSEPR), Plan 7.3, GE2.
 * Reine Rechnung, getestet.
 *
 * Je Zentralatom zählen Bindungspartner und freie Paare als Elektronenpaarbereiche; eine
 * Mehrfachbindung zählt einmal. Ein ungepaartes Elektron (NO₂) zählt ebenfalls als Bereich.
 * Die Bereiche ergeben die Grundform, die Atome allein die Gestalt des Moleküls.
 */
import { atomInfo, type Drawing } from './builder';

export interface ShapeInfo {
  /** Elektronenpaarbereiche */
  domains: number;
  /** Bindungspartner */
  bonded: number;
  /** Freie Paare (ein ungepaartes Elektron zählt mit) */
  lone: number;
  /** Grundform aller Bereiche */
  base: string;
  /** Gestalt der Atome, wie sie die Schulbücher nennen */
  shape: string;
  /** Idealer Winkel der Grundform, Text */
  ideal: string;
}

const BASE: Record<number, { name: string; ideal: string }> = {
  2: { name: 'linear', ideal: '180°' },
  3: { name: 'trigonal-planar', ideal: '120°' },
  4: { name: 'tetraedrisch', ideal: '109,5°' },
  5: { name: 'trigonal-bipyramidal', ideal: '90° und 120°' },
  6: { name: 'oktaedrisch', ideal: '90°' },
};

/** Gestalt nach Bindungspartnern und freien Paaren */
const SHAPE: Record<string, string> = {
  '1/0': 'linear',
  '1/1': 'linear',
  '1/2': 'linear',
  '1/3': 'linear',
  '2/0': 'linear',
  '3/0': 'trigonal-planar',
  '2/1': 'gewinkelt',
  '4/0': 'tetraedrisch',
  '3/1': 'trigonal-pyramidal',
  '2/2': 'gewinkelt',
  '5/0': 'trigonal-bipyramidal',
  '4/1': 'wippenförmig',
  '3/2': 'T-förmig',
  '2/3': 'linear',
  '6/0': 'oktaedrisch',
  '5/1': 'quadratisch-pyramidal',
  '4/2': 'quadratisch-planar',
};

/** Gestalt aus der Zahl der Partner und freien Paare; `null`, wenn es die Kombination nicht gibt */
export function shapeFor(bonded: number, lone: number): ShapeInfo | null {
  const domains = bonded + lone;
  const base = BASE[Math.max(2, domains)];
  const shape = SHAPE[`${bonded}/${lone}`];
  if (!base || !shape || bonded < 1) return null;
  return { domains, bonded, lone, base: base.name, shape, ideal: base.ideal };
}

/** Gestalt um Atom `i` einer Zeichnung */
export function shapeAt(d: Drawing, i: number): ShapeInfo | null {
  const info = atomInfo(d, i);
  const bonded = d.bonds.filter((b) => b.a === i || b.b === i).length;
  return shapeFor(bonded, info.lonePairs + info.unpaired);
}

/** Zentralatome: alle Atome mit mindestens zwei Partnern */
export function centers(d: Drawing): number[] {
  return d.atoms.flatMap((_, i) =>
    d.bonds.filter((b) => b.a === i || b.b === i).length >= 2 ? [i] : [],
  );
}

/** Beispiele für die Luftballons, mit gemessenem Winkel, wo er gesichert ist */
export interface ShapeExample {
  formula: string;
  name: string;
  /** Gemessener Winkel, Text; leer, wo wir keinen nennen */
  angle: string;
  /** Zentralatom und Partner, für die Farben */
  center: string;
  ligand: string;
}

export const SHAPE_EXAMPLES: Record<string, ShapeExample> = {
  '2/0': { formula: 'CO₂', name: 'Kohlenstoffdioxid', angle: '180°', center: 'C', ligand: 'O' },
  '3/0': { formula: 'BF₃', name: 'Bortrifluorid', angle: '120°', center: 'B', ligand: 'F' },
  '2/1': { formula: 'SO₂', name: 'Schwefeldioxid', angle: 'etwa 119°', center: 'S', ligand: 'O' },
  '4/0': { formula: 'CH₄', name: 'Methan', angle: '109,5°', center: 'C', ligand: 'H' },
  '3/1': { formula: 'NH₃', name: 'Ammoniak', angle: 'etwa 107°', center: 'N', ligand: 'H' },
  '2/2': { formula: 'H₂O', name: 'Wasser', angle: '104,5°', center: 'O', ligand: 'H' },
  '5/0': {
    formula: 'PCl₅',
    name: 'Phosphorpentachlorid',
    angle: '90° und 120°',
    center: 'P',
    ligand: 'Cl',
  },
  '4/1': { formula: 'SF₄', name: 'Schwefeltetrafluorid', angle: '', center: 'S', ligand: 'F' },
  '3/2': { formula: 'ClF₃', name: 'Chlortrifluorid', angle: '', center: 'Cl', ligand: 'F' },
  '2/3': { formula: 'XeF₂', name: 'Xenondifluorid', angle: '180°', center: 'Xe', ligand: 'F' },
  '6/0': { formula: 'SF₆', name: 'Schwefelhexafluorid', angle: '90°', center: 'S', ligand: 'F' },
  '5/1': { formula: 'BrF₅', name: 'Brompentafluorid', angle: '', center: 'Br', ligand: 'F' },
  '4/2': { formula: 'XeF₄', name: 'Xenontetrafluorid', angle: '90°', center: 'Xe', ligand: 'F' },
};

type V3 = [number, number, number];

const S = Math.sqrt(2 / 3);
const C = Math.sqrt(1 / 3);
const R3 = Math.sqrt(3) / 2;

/**
 * Richtungen der Bereiche je Grundform, so gedreht, dass ein gewinkeltes Molekül im Bild
 * liegt. Freie Paare nehmen die Plätze vom Ende der Liste: bei fünf Bereichen äquatorial,
 * bei sechs gegenüber (Plan, GE2).
 */
const DIRECTIONS: Record<number, readonly V3[]> = {
  2: [
    [1, 0, 0],
    [-1, 0, 0],
  ],
  3: [
    [R3, -0.5, 0],
    [-R3, -0.5, 0],
    [0, 1, 0],
  ],
  4: [
    [S, -C, 0],
    [-S, -C, 0],
    [0, C, S],
    [0, C, -S],
  ],
  5: [
    [0, 1, 0],
    [0, -1, 0],
    [1, 0, 0],
    [-0.5, 0, -R3],
    [-0.5, 0, R3],
  ],
  6: [
    [1, 0, 0],
    [-1, 0, 0],
    [0, 1, 0],
    [0, -1, 0],
    [0, 0, -1],
    [0, 0, 1],
  ],
};

/** Wie stark ein freies Paar die Bindungen wegdrückt; so ergibt Wasser 104,5° */
export const LONE_PAIR_PUSH = 0.0475;

export interface Domain {
  kind: 'bindung' | 'paar';
  dir: V3;
}

/** Richtungen aller Bereiche, freie Paare zuletzt; Bindungen von den Paaren weggedrückt */
export function domainDirections(bonded: number, lone: number): Domain[] {
  const base = DIRECTIONS[bonded + lone] ?? [];
  const lones = base.slice(base.length - lone);
  const push: V3 = lones.reduce<V3>((s, l) => [s[0] + l[0], s[1] + l[1], s[2] + l[2]], [0, 0, 0]);
  const bonds = base.slice(0, bonded).map((b): Domain => {
    const v: V3 = [
      b[0] - LONE_PAIR_PUSH * push[0],
      b[1] - LONE_PAIR_PUSH * push[1],
      b[2] - LONE_PAIR_PUSH * push[2],
    ];
    const len = Math.hypot(...v) || 1;
    return { kind: 'bindung', dir: [v[0] / len, v[1] / len, v[2] / len] };
  });
  return [...bonds, ...lones.map((l): Domain => ({ kind: 'paar', dir: [...l] as V3 }))];
}

/** Kleinster Winkel zwischen zwei Bindungen, in Grad; `null` bei weniger als zwei */
export function smallestBondAngle(domains: readonly Domain[]): number | null {
  const bonds = domains.filter((d) => d.kind === 'bindung');
  let best: number | null = null;
  for (let i = 0; i < bonds.length; i += 1) {
    for (let j = i + 1; j < bonds.length; j += 1) {
      const a = bonds[i]?.dir ?? [1, 0, 0];
      const b = bonds[j]?.dir ?? [1, 0, 0];
      const cos = Math.max(-1, Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2]));
      const angle = (Math.acos(cos) * 180) / Math.PI;
      if (best === null || angle < best) best = angle;
    }
  }
  return best;
}
