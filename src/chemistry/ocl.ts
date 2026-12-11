/**
 * Brücke zu OpenChemLib (BSD-3): Schlüssel zum Erkennen, SMILES für die Adresse,
 * Zeichnung aus SMILES, Aufräumen und Falten in 3D (Plan, Abschnitt 7.3).
 *
 * Das Modul bekommt OpenChemLib übergeben, statt es zu importieren: Die Bibliothek ist
 * groß und lädt nur im Worker der Szene „Bauen“. Die Tests geben sie direkt hinein.
 */
import { addBond, addBondedAtom, type Drawing, normalized } from './builder';

export type OclModule = typeof import('openchemlib');
type OclMolecule = InstanceType<OclModule['Molecule']>;

/** Die gemeinsame Form: Atome mit Symbol und Ladung, Bindungen mit Ordnung */
interface Graph {
  atoms: readonly { symbol: string; charge: number }[];
  bonds: readonly { a: number; b: number; order: number }[];
}

const BOND_TYPE = (OCL: OclModule, order: number) =>
  order === 3
    ? OCL.Molecule.cBondTypeTriple
    : order === 2
      ? OCL.Molecule.cBondTypeDouble
      : OCL.Molecule.cBondTypeSingle;

/**
 * Baut ein Molekül mit allen Atomen, auch Wasserstoff. Atome mit einem ungepaarten Elektron
 * bekommen die Radikal-Markierung; sonst hielte OpenChemLib ein gezeichnetes CH₃ für Methan.
 * Ebenso Atome ohne Oktett mit einem freien Paar (Singulett): sonst wäre :C=O Methanal.
 */
export function toMolecule(
  OCL: OclModule,
  graph: Graph,
  coordinates?: readonly (readonly [number, number])[],
): OclMolecule {
  const m = new OCL.Molecule(graph.atoms.length, graph.bonds.length);
  graph.atoms.forEach((atom, i) => {
    const index = m.addAtom(OCL.Molecule.getAtomicNoFromLabel(atom.symbol));
    if (atom.charge) m.setAtomCharge(index, atom.charge);
    const xy = coordinates?.[i];
    if (xy) {
      m.setAtomX(index, xy[0]);
      m.setAtomY(index, xy[1]);
    }
  });
  for (const b of graph.bonds) {
    const bond = m.addBond(b.a, b.b);
    m.setBondType(bond, BOND_TYPE(OCL, b.order));
  }
  // Ungepaarte Elektronen: Valenzelektronen minus Ladung minus Bindungen, ungerade
  graph.atoms.forEach((atom, i) => {
    const bonds = graph.bonds.reduce((s, b) => s + (b.a === i || b.b === i ? b.order : 0), 0);
    const valence = VALENCE[atom.symbol];
    if (valence === undefined) return;
    const nonbonding = valence - atom.charge - bonds;
    if (nonbonding > 0 && nonbonding % 2 === 1) {
      m.setAtomRadical(i, OCL.Molecule.cAtomRadicalStateD);
    } else if (nonbonding >= 2 && 2 * bonds + nonbonding < (atom.symbol === 'H' ? 2 : 8)) {
      m.setAtomRadical(i, OCL.Molecule.cAtomRadicalStateS);
    }
  });
  return m;
}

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

/** Schlüssel ohne Stereo, nach der strengen Schreibweise: gleiche Moleküle, gleicher Schlüssel */
export function keyOf(OCL: OclModule, graph: Graph): string {
  const drawing: Drawing = {
    atoms: graph.atoms.map((a) => ({ ...a, x: 0, y: 0 })),
    bonds: graph.bonds,
  };
  const lewis = normalized(drawing);
  const strict: Graph = {
    atoms: graph.atoms.map((a, i) => ({ symbol: a.symbol, charge: lewis.charges[i] ?? 0 })),
    bonds: lewis.bonds,
  };
  return OCL.CanonizerUtil.getIDCode(toMolecule(OCL, strict), OCL.CanonizerUtil.NOSTEREO);
}

export function smilesOf(OCL: OclModule, graph: Graph): string {
  return toMolecule(OCL, graph).toIsomericSmiles();
}

/** Mittlere Bindungslänge auf 1 bringen, y nach unten wie in der Zeichnung */
function scaled(m: OclMolecule): [number, number][] {
  const n = m.getAllAtoms();
  let sum = 0;
  let count = 0;
  for (let b = 0; b < m.getAllBonds(); b += 1) {
    const p = m.getBondAtom(0, b);
    const q = m.getBondAtom(1, b);
    sum += Math.hypot(m.getAtomX(p) - m.getAtomX(q), m.getAtomY(p) - m.getAtomY(q));
    count += 1;
  }
  const k = count > 0 && sum > 0 ? count / sum : 1;
  return Array.from({ length: n }, (_, i) => [m.getAtomX(i) * k, m.getAtomY(i) * k]);
}

/**
 * Zeichnung aus SMILES: schwere Atome und Bindungen aus OpenChemLib, aufgeräumt, dann
 * Wasserstoff nach unseren Regeln angehängt, so viele, wie OpenChemLib je Atom annimmt.
 * `null`, wenn der SMILES nicht lesbar ist oder Elemente enthält, die man nicht bauen kann.
 */
export function drawingFromSmiles(OCL: OclModule, smiles: string): Drawing | null {
  let m: OclMolecule;
  try {
    m = OCL.Molecule.fromSmiles(smiles);
  } catch {
    return null;
  }
  m.inventCoordinates();
  const xy = scaled(m);
  const heavy = m.getAllAtoms();
  let d: Drawing = {
    atoms: Array.from({ length: heavy }, (_, i) => ({
      symbol: m.getAtomLabel(i),
      x: xy[i]?.[0] ?? 0,
      y: xy[i]?.[1] ?? 0,
      charge: m.getAtomCharge(i),
    })),
    bonds: [],
  };
  if (d.atoms.some((a) => VALENCE[a.symbol] === undefined)) return null;
  for (let b = 0; b < m.getAllBonds(); b += 1) {
    const p = m.getBondAtom(0, b);
    const q = m.getBondAtom(1, b);
    for (let k = 0; k < m.getBondOrder(b); k += 1) {
      const r = addBond(d, p, q);
      if (!r.ok) return null;
      d = r.drawing;
    }
  }
  for (let i = 0; i < heavy; i += 1) {
    for (let k = 0; k < m.getImplicitHydrogens(i); k += 1) {
      const r = addBondedAtom(d, i, 'H');
      if (!r.ok) return null;
      d = r.drawing;
    }
  }
  return d;
}

/** Zeichnung neu ordnen (Knopf „Aufräumen“) */
export function tidy(OCL: OclModule, d: Drawing): Drawing {
  const m = toMolecule(OCL, d);
  m.inventCoordinates();
  const xy = scaled(m);
  return {
    ...d,
    atoms: d.atoms.map((a, i) => ({ ...a, x: xy[i]?.[0] ?? a.x, y: xy[i]?.[1] ?? a.y })),
  };
}

export interface Folded {
  atoms: { symbol: string; pos: [number, number, number] }[];
  bonds: { a: number; b: number; order: number }[];
}

/**
 * Falten in 3D: ein Konformer, danach mit dem Kraftfeld MMFF94 entspannt. Braucht die
 * Ressourcen von OpenChemLib. `null`, wenn es nicht gelingt.
 */
export function fold(OCL: OclModule, d: Drawing, seed = 7): Folded | null {
  const m = toMolecule(OCL, d);
  const c = new OCL.ConformerGenerator(seed).getOneConformerAsMolecule(m);
  if (!c) return null;
  try {
    new OCL.ForceFieldMMFF94(c, OCL.ForceFieldMMFF94.MMFF94SPLUS).minimise();
  } catch {
    // Für manche Teilchen (Radikale, Bor) fehlen Parameter; dann bleibt der Konformer
  }
  const atoms = Array.from({ length: c.getAllAtoms() }, (_, i) => ({
    symbol: c.getAtomLabel(i),
    pos: [c.getAtomX(i), c.getAtomY(i), c.getAtomZ(i)] as [number, number, number],
  }));
  const bonds = Array.from({ length: c.getAllBonds() }, (_, b) => ({
    a: c.getBondAtom(0, b),
    b: c.getBondAtom(1, b),
    order: c.getBondOrder(b),
  }));
  return { atoms, bonds };
}
