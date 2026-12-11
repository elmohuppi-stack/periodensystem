/**
 * Die Regeln der Werkbank (Plan, Abschnitt 7.3): was man bauen darf und was nicht.
 * Reine Rechnung ohne Three.js und ohne OpenChemLib, getestet.
 *
 * Je Atom: Valenzelektronen v aus der Gruppe, Summe der Bindungsordnungen b, Formalladung q.
 * Nichtbindende Elektronen e = v − q − b; sie werden von selbst zu freien Paaren, ein
 * übriges ist ein ungepaartes Elektron. Um das Atom zählen 2 · b + e Elektronen:
 * Wasserstoff höchstens 2, die zweite Periode höchstens 8, ab der dritten höchstens 12.
 *
 * Die Zeichnung ist unveränderlich: Jede Aktion gibt eine neue zurück oder sagt, warum
 * sie nicht geht.
 */
import {
  type Lewis,
  lewisFormula,
  lonePairAngles,
  type Structure,
  valenceElectrons,
} from './structure';

export interface DrawAtom {
  symbol: string;
  /** Lage in der Zeichnung, Bindungslänge 1, y nach unten */
  x: number;
  y: number;
  charge: number;
}

export interface DrawBond {
  a: number;
  b: number;
  order: number;
}

export interface Drawing {
  atoms: readonly DrawAtom[];
  bonds: readonly DrawBond[];
}

export const EMPTY_DRAWING: Drawing = { atoms: [], bonds: [] };

/** Die baubaren Nichtmetalle (Plan, 7.3, Regel 1) */
export const BUILDABLE: readonly string[] = [
  'H',
  'B',
  'C',
  'N',
  'O',
  'F',
  'Si',
  'P',
  'S',
  'Cl',
  'Br',
  'I',
];

const PERIOD: Record<string, number> = {
  H: 1,
  B: 2,
  C: 2,
  N: 2,
  O: 2,
  F: 2,
  Si: 3,
  P: 3,
  S: 3,
  Cl: 3,
  Br: 4,
  I: 5,
};

/** Deutsche Namen für die Meldungen */
const NAME: Record<string, string> = {
  H: 'Wasserstoff',
  B: 'Bor',
  C: 'Kohlenstoff',
  N: 'Stickstoff',
  O: 'Sauerstoff',
  F: 'Fluor',
  Si: 'Silicium',
  P: 'Phosphor',
  S: 'Schwefel',
  Cl: 'Chlor',
  Br: 'Brom',
  I: 'Iod',
};

export function elementName(symbol: string): string {
  return NAME[symbol] ?? symbol;
}

/** Höchstzahl der Elektronen um ein Atom */
export function maxElectrons(symbol: string): number {
  if (symbol === 'H') return 2;
  return (PERIOD[symbol] ?? 2) === 2 ? 8 : 12;
}

/** Was eine volle Schale ist: Duett oder Oktett */
export function targetElectrons(symbol: string): number {
  return symbol === 'H' ? 2 : 8;
}

/**
 * Zustand eines Atoms für die Ampel (WB5):
 *   voll       – Oktett oder Duett
 *   offen      – noch freie Elektronen, an die etwas binden könnte: ein ungepaartes Elektron
 *                (hier fehlt ein Partner, oder es ist ein Radikal) oder eine Schale ohne
 *                Oktett mit einem freien Paar (ein einzelnes C-Atom, C in :C=O)
 *   mangel     – weniger als acht und nichts mehr frei (BF₃, H⁺): Elektronenmangel
 *   erweitert  – mehr als acht, ab der dritten Periode
 */
export type AtomStatus = 'voll' | 'offen' | 'mangel' | 'erweitert';

export interface AtomInfo {
  valence: number;
  bonds: number;
  /** Nichtbindende Elektronen */
  nonbonding: number;
  lonePairs: number;
  unpaired: number;
  electrons: number;
  status: AtomStatus;
}

function bondSum(d: Drawing, i: number): number {
  return d.bonds.reduce((sum, b) => sum + (b.a === i || b.b === i ? b.order : 0), 0);
}

export function atomInfo(d: Drawing, i: number): AtomInfo {
  const atom = d.atoms[i];
  if (!atom) throw new Error(`Atom ${i} fehlt`);
  const valence = valenceElectrons(atom.symbol);
  const bonds = bondSum(d, i);
  const nonbonding = valence - atom.charge - bonds;
  const lonePairs = Math.floor(Math.max(0, nonbonding) / 2);
  const unpaired = Math.max(0, nonbonding) % 2;
  const electrons = 2 * bonds + nonbonding;
  const target = targetElectrons(atom.symbol);
  const status: AtomStatus =
    electrons > target
      ? 'erweitert'
      : unpaired > 0 || (electrons < target && nonbonding >= 2)
        ? 'offen'
        : electrons < target
          ? 'mangel'
          : 'voll';
  return { valence, bonds, nonbonding, lonePairs, unpaired, electrons, status };
}

export type Result = { ok: true; drawing: Drawing } | { ok: false; reason: string };

const fail = (reason: string): Result => ({ ok: false, reason });

function bondIndex(d: Drawing, a: number, b: number): number {
  return d.bonds.findIndex((x) => (x.a === a && x.b === b) || (x.a === b && x.b === a));
}

/** Warum ein Atom keine weitere gewöhnliche Bindung eingehen kann; `null`, wenn es geht */
function whyNoBond(d: Drawing, i: number): string | null {
  const atom = d.atoms[i];
  if (!atom) return 'Dieses Atom gibt es nicht.';
  const info = atomInfo(d, i);
  const name = elementName(atom.symbol);
  if (atom.symbol === 'H' && info.bonds >= 1) {
    return 'Wasserstoff hat schon eine Bindung. Mit zwei Elektronen ist seine Schale voll.';
  }
  if (info.nonbonding < 1) {
    return `${name} hat kein Elektron mehr frei für eine weitere Bindung.`;
  }
  const after = info.electrons + 1;
  if (after > maxElectrons(atom.symbol)) {
    const share =
      info.lonePairs > 0
        ? ' Ein weiterer Partner geht nur über eine koordinative Bindung: Dann teilt es eines seiner freien Paare.'
        : '';
    return (PERIOD[atom.symbol] ?? 2) <= 2
      ? `${name} hätte dann ${after} Elektronen. In der zweiten Periode passen höchstens acht.${share}`
      : `${name} hätte dann ${after} Elektronen. Mehr als zwölf gibt es auch ab der dritten Periode nicht.`;
  }
  return null;
}

/** Eine Bindung setzen oder um eins erhöhen (Regel 3 und 4) */
export function addBond(d: Drawing, a: number, b: number): Result {
  if (a === b) return fail('Ein Atom kann nicht an sich selbst binden.');
  const existing = bondIndex(d, a, b);
  if (existing >= 0 && (d.bonds[existing]?.order ?? 0) >= 3) {
    return fail('Mehr als eine Dreifachbindung gibt es nicht.');
  }
  const why = whyNoBond(d, a) ?? whyNoBond(d, b);
  if (why) return fail(why);
  const bonds =
    existing >= 0
      ? d.bonds.map((x, i) => (i === existing ? { ...x, order: x.order + 1 } : x))
      : [...d.bonds, { a, b, order: 1 }];
  return { ok: true, drawing: { ...d, bonds } };
}

/**
 * Koordinative Bindung (Regel 5): Der Spender teilt ein freies Paar und bekommt +1, der
 * Empfänger −1. Die Gesamtladung bleibt.
 */
export function addCoordinateBond(d: Drawing, donor: number, acceptor: number): Result {
  if (donor === acceptor) return fail('Ein Atom kann nicht an sich selbst binden.');
  const dAtom = d.atoms[donor];
  const aAtom = d.atoms[acceptor];
  if (!dAtom || !aAtom) return fail('Dieses Atom gibt es nicht.');
  const existing = bondIndex(d, donor, acceptor);
  if (existing >= 0 && (d.bonds[existing]?.order ?? 0) >= 3) {
    return fail('Mehr als eine Dreifachbindung gibt es nicht.');
  }
  const di = atomInfo(d, donor);
  const ai = atomInfo(d, acceptor);
  if (di.lonePairs < 1) {
    return fail(
      `${elementName(dAtom.symbol)} hat kein freies Elektronenpaar, das es teilen könnte.`,
    );
  }
  if (aAtom.symbol === 'H' && ai.bonds >= 1) {
    return fail('Wasserstoff hat schon eine Bindung. Mit zwei Elektronen ist seine Schale voll.');
  }
  if (ai.electrons + 2 > maxElectrons(aAtom.symbol)) {
    return fail(
      `${elementName(aAtom.symbol)} hat keinen Platz für ein weiteres Paar: Es hätte dann ${ai.electrons + 2} Elektronen.`,
    );
  }
  const bonds =
    existing >= 0
      ? d.bonds.map((x, i) => (i === existing ? { ...x, order: x.order + 1 } : x))
      : [...d.bonds, { a: donor, b: acceptor, order: 1 }];
  const atoms = d.atoms.map((x, i) =>
    i === donor
      ? { ...x, charge: x.charge + 1 }
      : i === acceptor
        ? { ...x, charge: x.charge - 1 }
        : x,
  );
  return { ok: true, drawing: { atoms, bonds } };
}

/** Ladung setzen (Regel 6): nur, wenn danach keine Elektronen fehlen oder zu viele sind */
export function setCharge(d: Drawing, i: number, charge: number): Result {
  const atom = d.atoms[i];
  if (!atom) return fail('Dieses Atom gibt es nicht.');
  const next: Drawing = {
    ...d,
    atoms: d.atoms.map((x, k) => (k === i ? { ...x, charge } : x)),
  };
  const info = atomInfo(next, i);
  if (info.nonbonding < 0) {
    return fail(`${elementName(atom.symbol)} hat dafür nicht genug Elektronen.`);
  }
  if (info.electrons > maxElectrons(atom.symbol)) {
    return fail(`${elementName(atom.symbol)} hätte dann zu viele Elektronen.`);
  }
  return { ok: true, drawing: next };
}

/** Ladung durchschalten: 0 → +1 → −1 → 0, ungültige Stufen werden übersprungen */
export function cycleCharge(d: Drawing, i: number): Result {
  const now = d.atoms[i]?.charge ?? 0;
  const order = [0, 1, -1];
  const start = order.indexOf(now);
  let first: Result | null = null;
  for (let k = 1; k <= 2; k += 1) {
    const q = order[(Math.max(0, start) + k) % 3] ?? 0;
    const r = setCharge(d, i, q);
    if (r.ok) return r;
    first ??= r;
  }
  return first ?? fail('Ladung lässt sich nicht ändern.');
}

/**
 * Eine Bindung antippen: Ordnung 1 → 2 → 3 → 1. Lässt die Regel keine höhere Ordnung zu,
 * fällt eine Mehrfachbindung auf 1 zurück; eine Einfachbindung bleibt und die Regel sagt warum.
 */
export function cycleBond(d: Drawing, index: number): Result {
  const bond = d.bonds[index];
  if (!bond) return fail('Diese Bindung gibt es nicht.');
  const raised = bond.order < 3 ? addBond(d, bond.a, bond.b) : fail('');
  if (raised.ok) return raised;
  if (bond.order > 1) {
    return {
      ok: true,
      drawing: { ...d, bonds: d.bonds.map((x, i) => (i === index ? { ...x, order: 1 } : x)) },
    };
  }
  return raised;
}

/** Ein Atom in ein anderes Element verwandeln, wenn seine Bindungen dazu passen */
export function changeElement(d: Drawing, i: number, symbol: string): Result {
  const atom = d.atoms[i];
  if (!atom) return fail('Dieses Atom gibt es nicht.');
  const next: Drawing = {
    ...d,
    atoms: d.atoms.map((x, k) => (k === i ? { ...x, symbol, charge: 0 } : x)),
  };
  const info = atomInfo(next, i);
  if (info.nonbonding < 0 || info.electrons > maxElectrons(symbol)) {
    return fail(
      `${elementName(symbol)} kann nicht ${info.bonds === 1 ? 'eine Bindung' : `${info.bonds} Bindungen`} eingehen wie dieses ${elementName(atom.symbol)}-Atom.`,
    );
  }
  return { ok: true, drawing: next };
}

export function removeBond(d: Drawing, index: number): Drawing {
  return { ...d, bonds: d.bonds.filter((_, i) => i !== index) };
}

/** Ein Atom und seine Bindungen entfernen; Wasserstoff daran fällt mit weg */
export function removeAtom(d: Drawing, index: number): Drawing {
  const hydrogens = new Set(
    d.bonds
      .filter((b) => b.a === index || b.b === index)
      .map((b) => (b.a === index ? b.b : b.a))
      .filter((i) => d.atoms[i]?.symbol === 'H' && d.atoms[index]?.symbol !== 'H'),
  );
  const gone = new Set([index, ...hydrogens]);
  const map = new Map<number, number>();
  const atoms: DrawAtom[] = [];
  d.atoms.forEach((a, i) => {
    if (gone.has(i)) return;
    map.set(i, atoms.length);
    atoms.push(a);
  });
  const bonds = d.bonds
    .filter((b) => !gone.has(b.a) && !gone.has(b.b))
    .map((b) => ({ ...b, a: map.get(b.a) ?? 0, b: map.get(b.b) ?? 0 }));
  return { atoms, bonds };
}

export function addAtom(d: Drawing, symbol: string, x: number, y: number): Drawing {
  return { ...d, atoms: [...d.atoms, { symbol, x, y, charge: 0 }] };
}

function neighbors(d: Drawing, i: number): number[] {
  return d.bonds.filter((b) => b.a === i || b.b === i).map((b) => (b.a === i ? b.b : b.a));
}

/** Wohin ein neuer Partner von Atom `i` aus kommt: in die größte Lücke, weg von anderen Atomen */
export function freeSpot(d: Drawing, i: number, length = 1): { x: number; y: number } {
  const atom = d.atoms[i];
  if (!atom) return { x: 0, y: 0 };
  const angles = neighbors(d, i).map((n) => {
    const o = d.atoms[n] ?? atom;
    return Math.atan2(o.y - atom.y, o.x - atom.x);
  });
  const candidates: number[] =
    angles.length === 0
      ? [0, Math.PI, -Math.PI / 2, Math.PI / 2]
      : angles.length === 1
        ? [(angles[0] ?? 0) + (2 * Math.PI) / 3, (angles[0] ?? 0) - (2 * Math.PI) / 3]
        : lonePairAngles(angles, 1);
  for (let k = 0; k < 24; k += 1) candidates.push((k * Math.PI) / 12);
  let best = { x: atom.x + length, y: atom.y };
  let bestScore = -1;
  candidates.forEach((angle, k) => {
    const x = atom.x + Math.cos(angle) * length;
    const y = atom.y + Math.sin(angle) * length;
    const near = Math.min(
      9,
      ...d.atoms.filter((_, j) => j !== i).map((o) => Math.hypot(o.x - x, o.y - y)),
    );
    // Ideale Richtungen zuerst; die Rasterrichtungen nur, wenn sie deutlich mehr Platz haben
    const score = Math.min(near, 0.9) + (k < candidates.length - 24 ? 0.05 : 0) + near * 0.01;
    if (score > bestScore) {
      bestScore = score;
      best = { x, y };
    }
  });
  return best;
}

/** Ein neues Atom setzen und an Atom `from` binden */
export function addBondedAtom(d: Drawing, from: number, symbol: string): Result {
  const atom = d.atoms[from];
  if (!atom) return fail('Dieses Atom gibt es nicht.');
  const length = symbol === 'H' || atom.symbol === 'H' ? 0.75 : 1;
  const spot = freeSpot(d, from, length);
  const grown = addAtom(d, symbol, spot.x, spot.y);
  return addBond(grown, from, grown.atoms.length - 1);
}

/**
 * Wasserstoff auffüllen (Regel 7): an jedes Atom H, solange seine Schale nicht voll ist und
 * es noch ein Elektron frei hat. So bekommt Sauerstoff zwei, Stickstoff drei, N⁺ vier und
 * Bor drei (Elektronenmangel bleibt).
 */
export function fillHydrogens(d: Drawing): Drawing {
  let next = d;
  const count = d.atoms.length;
  for (let i = 0; i < count; i += 1) {
    const symbol = next.atoms[i]?.symbol ?? 'H';
    if (symbol === 'H') continue;
    for (let guard = 0; guard < 8; guard += 1) {
      const info = atomInfo(next, i);
      if (info.electrons >= targetElectrons(symbol) || info.nonbonding < 1) break;
      const r = addBondedAtom(next, i, 'H');
      if (!r.ok) break;
      next = r.drawing;
    }
  }
  return next;
}

export interface Summary {
  formula: string;
  charge: number;
  /** Atome mit ungepaartem Elektron */
  open: number[];
  expanded: number[];
  deficient: number[];
  /** Jedes Atom hat seine Schale voll oder ist bewusst so (Elektronenmangel, erweitert) */
  complete: boolean;
  /** Mehrere getrennte Teile in der Zeichnung */
  parts: number;
}

/** Summenformel nach Hill, wie in structure.ts */
function hill(d: Drawing): string {
  const counts = new Map<string, number>();
  for (const a of d.atoms) counts.set(a.symbol, (counts.get(a.symbol) ?? 0) + 1);
  const symbols = [...counts.keys()].sort();
  const order = counts.has('C')
    ? ['C', ...(counts.has('H') ? ['H'] : []), ...symbols.filter((s) => s !== 'C' && s !== 'H')]
    : symbols;
  return order.map((s) => `${s}${(counts.get(s) ?? 0) > 1 ? counts.get(s) : ''}`).join('');
}

function partsOf(d: Drawing): number {
  const seen = new Set<number>();
  let parts = 0;
  for (let i = 0; i < d.atoms.length; i += 1) {
    if (seen.has(i)) continue;
    parts += 1;
    const stack = [i];
    while (stack.length > 0) {
      const k = stack.pop() as number;
      if (seen.has(k)) continue;
      seen.add(k);
      stack.push(...neighbors(d, k));
    }
  }
  return parts;
}

export function summarize(d: Drawing): Summary {
  const infos = d.atoms.map((_, i) => atomInfo(d, i));
  const pick = (s: AtomStatus) => infos.flatMap((x, i) => (x.status === s ? [i] : []));
  const open = pick('offen');
  return {
    formula: hill(d),
    charge: d.atoms.reduce((s, a) => s + a.charge, 0),
    open,
    expanded: pick('erweitert'),
    deficient: pick('mangel'),
    complete: d.atoms.length > 0 && open.length === 0,
    parts: partsOf(d),
  };
}

/** Die Zeichnung als Struktur, damit die Rechnung aus structure.ts darauf läuft */
export function toStructure(d: Drawing): Structure {
  return {
    atoms: d.atoms.map((a) => ({
      symbol: a.symbol,
      pos: [a.x, -a.y, 0] as const,
      flat: [a.x, -a.y] as const,
      charge: a.charge,
      partial: 0,
    })),
    bonds: d.bonds.map((b) => ({ a: b.a, b: b.b, order: b.order, stereo: 0 })),
  };
}

/** In die strenge Schreibweise gebracht (Oktett, Formalladungen), zum Erkennen */
export function normalized(d: Drawing): Lewis {
  return lewisFormula(toStructure(d), 'ladungen');
}

/**
 * Hinweise zur besten Lewis-Formel (Vertiefung): wo sich Ladungen sparen ließen, ohne die
 * Schreibweise zu verletzen, und wo gleiche Ladungen nebeneinander sitzen.
 */
export function lewisHints(d: Drawing, expandedAllowed: boolean): string[] {
  const hints: string[] = [];
  for (const b of d.bonds) {
    const p = d.atoms[b.a];
    const q = d.atoms[b.b];
    if (!p || !q) continue;
    if (p.charge !== 0 && p.charge === q.charge && Math.sign(p.charge) !== 0) {
      hints.push(
        `${elementName(p.symbol)} und ${elementName(q.symbol)} tragen gleiche Ladungen und sitzen nebeneinander. Das ist ungünstig.`,
      );
      continue;
    }
    if (p.charge === 0 || q.charge === 0 || Math.sign(p.charge) === Math.sign(q.charge)) continue;
    if (b.order >= 3) continue;
    const plus = p.charge > 0 ? b.a : b.b;
    const plusAtom = d.atoms[plus];
    if (!plusAtom) continue;
    const limit = expandedAllowed
      ? maxElectrons(plusAtom.symbol)
      : targetElectrons(plusAtom.symbol);
    if (atomInfo(d, plus).electrons + 2 <= limit) {
      hints.push(
        `Zwischen ${elementName(p.symbol)} und ${elementName(q.symbol)} geht es auch ohne diese Ladungen: mit einer Bindung mehr.`,
      );
    }
  }
  return [...new Set(hints)];
}

/** Ordnung einer Bindung direkt setzen (Tastatur 1, 2, 3); geht nur, wo die Regeln es erlauben */
export function setBondOrder(d: Drawing, index: number, order: number): Result {
  const bond = d.bonds[index];
  if (!bond) return fail('Diese Bindung gibt es nicht.');
  if (order < 1 || order > 3) return fail('Bindungen sind einfach, doppelt oder dreifach.');
  let next: Drawing = {
    ...d,
    bonds: d.bonds.map((x, i) => (i === index ? { ...x, order: 1 } : x)),
  };
  for (let k = 1; k < order; k += 1) {
    const r = addBond(next, bond.a, bond.b);
    if (!r.ok) return r;
    next = r.drawing;
  }
  return { ok: true, drawing: next };
}

const COUNT_WORD = ['kein', 'ein', 'zwei', 'drei', 'vier', 'fünf', 'sechs'];
const ORDER_WORD = ['', '', 'doppelt ', 'dreifach '];

/**
 * Die Zeichnung als Text, Atom für Atom (für Screenreader und zum Nachlesen): „Kohlenstoff,
 * an 3 H und an Sauerstoff. Sauerstoff, an 1 H, zwei freie Paare.“ Wasserstoff steht nur
 * als Partner.
 */
export function describeDrawing(d: Drawing): string[] {
  return d.atoms.flatMap((atom, i) => {
    if (atom.symbol === 'H' && d.atoms.length > 1) return [];
    const info = atomInfo(d, i);
    const bonds = d.bonds.filter((b) => b.a === i || b.b === i);
    const hydrogens = bonds.filter((b) => d.atoms[b.a === i ? b.b : b.a]?.symbol === 'H').length;
    const heavy = bonds
      .filter((b) => d.atoms[b.a === i ? b.b : b.a]?.symbol !== 'H')
      .map((b) => {
        const other = b.a === i ? b.b : b.a;
        return `${ORDER_WORD[b.order] ?? ''}an ${elementName(d.atoms[other]?.symbol ?? '')} ${other + 1}`;
      });
    const parts = [
      ...(hydrogens > 0 ? [`an ${hydrogens} H`] : []),
      ...heavy,
      ...(info.lonePairs > 0
        ? [
            `${COUNT_WORD[info.lonePairs] ?? info.lonePairs} freie${info.lonePairs === 1 ? 's' : ''} Paar${info.lonePairs === 1 ? '' : 'e'}`,
          ]
        : []),
      ...(info.unpaired > 0 ? ['ein ungepaartes Elektron'] : []),
    ];
    const charge =
      atom.charge === 0
        ? ''
        : ` (Ladung ${atom.charge > 0 ? '+' : '−'}${Math.abs(atom.charge) > 1 ? Math.abs(atom.charge) : ''})`;
    return [`${elementName(atom.symbol)} ${i + 1}${charge}: ${parts.join(', ') || 'allein'}.`];
  });
}
