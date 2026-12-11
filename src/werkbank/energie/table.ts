/**
 * Der Reaktionstisch ohne Bild: welche Moleküle wo stehen, welches Atom wohin fliegt, wann
 * welche Bindung bricht oder entsteht und wie das Energiekonto dabei steigt und fällt.
 *
 * Der Ablauf von 0 bis 1:
 * - bis BREAK_END brechen die Bindungen der Edukte nacheinander, die Atome rücken auseinander,
 * - bis MOVE_END fliegen die freien Atome zu ihren Plätzen in den Produkten,
 * - bis 1 entstehen die Bindungen der Produkte nacheinander, die Atome rücken zusammen.
 */
import { type Account, account, bondKey, KONTO_MOLECULES, mapAtoms } from '../../chemistry/energy';
import { reactionById } from '../../chemistry/reactions';
import { galleryMolecule } from '../gallery/data';

export const BREAK_END = 0.4;
export const MOVE_END = 0.6;
/** So weit rücken die Atome auseinander, wenn ihre Bindungen gelöst sind: das Doppelte, aber
 * mindestens um GAP Å, damit auch die Atome kurzer Bindungen sichtbar getrennt sind */
const SPREAD = 1.9;
const GAP = 1.0;

function loosen(offset: Vec): Vec {
  const r = Math.hypot(offset[0], offset[1], offset[2]);
  if (r < 1e-6) return offset;
  const k = Math.max(SPREAD, (r + GAP) / r);
  return [offset[0] * k, offset[1] * k, offset[2] * k];
}

type Vec = [number, number, number];

export interface TableAtom {
  symbol: string;
  /** im Edukt, im Edukt gelöst, im Produkt gelöst, im Produkt */
  start: Vec;
  startLoose: Vec;
  endLoose: Vec;
  end: Vec;
}

export interface TableBond {
  /** Atome als Index in `atoms` */
  a: number;
  b: number;
  order: number;
  key: string;
  /** Wann sie bricht (Edukt) oder entsteht (Produkt): Anfang und Ende im Ablauf */
  from: number;
  to: number;
}

export interface Table {
  account: Account;
  atoms: TableAtom[];
  broken: TableBond[];
  formed: TableBond[];
  /** Halbe Breite und halbe Höhe aller Lagen, für die Kamera */
  reach: { x: number; y: number };
}

interface Placed {
  symbol: string;
  pos: Vec;
  center: Vec;
}

interface PlacedBond {
  a: number;
  b: number;
  order: number;
  key: string;
}

/** Moleküle einer Seite im Raster nebeneinander, Mitte im Ursprung */
function placeSide(side: readonly (readonly [number, string])[]): {
  atoms: Placed[];
  bonds: PlacedBond[];
} {
  const shapes: { symbols: string[]; pos: Vec[]; bonds: PlacedBond[]; radius: number }[] = [];
  for (const [n, id] of side) {
    const info = KONTO_MOLECULES[id];
    const molecule = info ? galleryMolecule(info.molecule) : undefined;
    if (!molecule) throw new Error(`Kein Molekül für ${id}`);
    const symbols = molecule.structure.atoms.map((a) => a.symbol);
    const pos = molecule.oriented.map((p) => [p[0], p[1], p[2]] as Vec);
    const radius = Math.max(0.6, ...pos.map((p) => Math.hypot(...loosen(p))));
    const bonds = molecule.structure.bonds.map((b) => ({
      a: b.a,
      b: b.b,
      order: b.order,
      key: bondKey(symbols[b.a] ?? '', symbols[b.b] ?? '', b.order as 1 | 2 | 3),
    }));
    for (let i = 0; i < n; i += 1) shapes.push({ symbols, pos, bonds, radius });
  }
  const cell = 2 * Math.max(...shapes.map((s) => s.radius)) + 1.2;
  const cols = Math.ceil(Math.sqrt(shapes.length * 1.6));
  const rows = Math.ceil(shapes.length / cols);
  const atoms: Placed[] = [];
  const bonds: PlacedBond[] = [];
  shapes.forEach((shape, k) => {
    const row = Math.floor(k / cols);
    const inRow = row === rows - 1 ? shapes.length - row * cols : cols;
    const col = k - row * cols;
    const center: Vec = [(col - (inRow - 1) / 2) * cell, ((rows - 1) / 2 - row) * cell, 0];
    const offset = atoms.length;
    shape.pos.forEach((p, i) => {
      atoms.push({
        symbol: shape.symbols[i] ?? '',
        pos: [p[0] + center[0], p[1] + center[1], p[2] + center[2]],
        center,
      });
    });
    for (const b of shape.bonds) bonds.push({ ...b, a: b.a + offset, b: b.b + offset });
  });
  return { atoms, bonds };
}

function loose(p: Placed): Vec {
  const o = loosen([p.pos[0] - p.center[0], p.pos[1] - p.center[1], p.pos[2] - p.center[2]]);
  return [p.center[0] + o[0], p.center[1] + o[1], p.center[2] + o[2]];
}

/** Den Tisch für eine Reaktion aufbauen */
export function buildTable(id: string): Table {
  const r = reactionById(id);
  if (!r) throw new Error(`Unbekannte Reaktion ${id}`);
  const left = placeSide(r.reactants);
  const right = placeSide(r.products);
  const map = mapAtoms(
    left.atoms.map((a) => ({ symbol: a.symbol, pos: loose(a) })),
    right.atoms.map((a) => ({ symbol: a.symbol, pos: loose(a) })),
  );
  // Atom k des Tischs ist Atom k der Edukte; wohin es geht, sagt die Umkehrung der Zuordnung
  const target = new Array<number>(left.atoms.length).fill(-1);
  map.forEach((from, to) => {
    target[from] = to;
  });
  const atoms: TableAtom[] = left.atoms.map((a, k) => {
    const p = right.atoms[target[k] ?? -1];
    if (!p) throw new Error('Atome gehen nicht auf');
    return { symbol: a.symbol, start: a.pos, startLoose: loose(a), endLoose: loose(p), end: p.pos };
  });
  const broken = left.bonds.map((b, i) => ({
    ...b,
    from: (BREAK_END * i) / left.bonds.length,
    to: (BREAK_END * (i + 1)) / left.bonds.length,
  }));
  const formed = right.bonds.map((b, i) => ({
    ...b,
    a: map[b.a] ?? -1,
    b: map[b.b] ?? -1,
    from: MOVE_END + ((1 - MOVE_END) * i) / right.bonds.length,
    to: MOVE_END + ((1 - MOVE_END) * (i + 1)) / right.bonds.length,
  }));
  const all = atoms.flatMap((a) => [a.startLoose, a.endLoose]);
  const reach = {
    x: Math.max(1, ...all.map((p) => Math.abs(p[0]))),
    y: Math.max(1, ...all.map((p) => Math.abs(p[1]))),
  };
  return { account: account(id), atoms, broken, formed, reach };
}

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const smooth = (x: number) => {
  const t = clamp01(x);
  return t * t * (3 - 2 * t);
};

/** Wie weit eine Bindung gebrochen (Edukt) oder geknüpft (Produkt) ist, 0 bis 1 */
export function bondShare(bond: TableBond, progress: number): number {
  return clamp01((progress - bond.from) / (bond.to - bond.from));
}

/** Energiekonto beim Stand `progress`, in kJ/mol */
export function energyAt(table: Table, progress: number): number {
  let e = 0;
  for (const b of table.broken) e += bondShare(b, progress) * enthalpyOf(table, b);
  for (const b of table.formed) e -= bondShare(b, progress) * enthalpyOf(table, b);
  return e;
}

function enthalpyOf(table: Table, bond: TableBond): number {
  const list = [...table.account.broken, ...table.account.formed];
  return list.find((x) => x.key === bond.key)?.enthalpy ?? 0;
}

/** Ort eines Atoms beim Stand `progress` */
export function atomAt(atom: TableAtom, progress: number, out: Vec = [0, 0, 0]): Vec {
  let a: Vec;
  let b: Vec;
  let t: number;
  if (progress <= BREAK_END) {
    a = atom.start;
    b = atom.startLoose;
    t = smooth(progress / BREAK_END);
  } else if (progress <= MOVE_END) {
    a = atom.startLoose;
    b = atom.endLoose;
    t = smooth((progress - BREAK_END) / (MOVE_END - BREAK_END));
  } else {
    a = atom.endLoose;
    b = atom.end;
    t = smooth((progress - MOVE_END) / (1 - MOVE_END));
  }
  out[0] = a[0] + (b[0] - a[0]) * t;
  out[1] = a[1] + (b[1] - a[1]) * t;
  out[2] = a[2] + (b[2] - a[2]) * t;
  return out;
}
