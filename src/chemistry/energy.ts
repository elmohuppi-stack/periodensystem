/**
 * Energie bei Reaktionen (Phase F2, Kapitel 8): das Energiekonto aus mittleren
 * Bindungsenthalpien, der Berg dazwischen (Aktivierungsenergie, Arrhenius) und das Lösen von
 * Salzen (ΔG = ΔH − TΔS). Reine Rechnung, getestet.
 *
 * Quellen:
 * - Bindungsenthalpien: OpenStax Chemistry 2e, Abschnitt 7.5, Tabelle 7.2 (mittlere Werte
 *   für Gase, in kJ/mol).
 * - Reaktionsenthalpien zum Vergleich: aus den Bildungsenthalpien in reactions.ts.
 * - Aktivierungsenergien der Zersetzung von H₂O₂: LibreTexts, Physical and Theoretical
 *   Chemistry, Kinetics 4.4 „Catalysts and Energy of Activation“. Lehrbuchwerte; die Seite
 *   nennt keine Originalmessung, und Messungen streuen, besonders beim Enzym.
 */
import type { CatalystId } from './ids';
import { type Reaction, reactionById, reactionEnthalpy, reactionEntropy } from './reactions';
import { molarMassOf } from './stoich';

/** Gaskonstante in J/(mol·K) */
export const GAS_CONSTANT = 8.314462618;

/** 25 °C in Kelvin */
export const STANDARD_T = 298.15;

export const BOND_SOURCE = 'OpenStax Chemistry 2e, Abschnitt 7.5, Tabelle 7.2';

/** OpenStax Tabelle 7.2, wie dort geschrieben: „-“ einfach, „=“ doppelt, „#“ dreifach */
const OPENSTAX_BONDS: readonly (readonly [string, number])[] = [
  ['H-H', 436],
  ['H-C', 415],
  ['H-N', 390],
  ['H-O', 464],
  ['H-F', 569],
  ['H-Si', 395],
  ['H-P', 320],
  ['H-S', 340],
  ['H-Cl', 432],
  ['H-Br', 370],
  ['H-I', 295],
  ['C-C', 345],
  ['C=C', 611],
  ['C#C', 837],
  ['C-N', 290],
  ['C=N', 615],
  ['C#N', 891],
  ['C-O', 350],
  ['C=O', 741],
  ['C#O', 1080],
  ['C-F', 439],
  ['C-Si', 360],
  ['C-P', 265],
  ['C-S', 260],
  ['C-Cl', 330],
  ['C-Br', 275],
  ['C-I', 240],
  ['N-N', 160],
  ['N=N', 418],
  ['N#N', 946],
  ['N-O', 200],
  ['N-F', 270],
  ['N-P', 210],
  ['N-Cl', 200],
  ['N-Br', 245],
  ['O-O', 140],
  ['O=O', 498],
  ['O-F', 160],
  ['O-Si', 370],
  ['O-P', 350],
  ['O-Cl', 205],
  ['O-I', 200],
  ['F-F', 160],
  ['F-Si', 540],
  ['F-P', 489],
  ['F-S', 285],
  ['F-Cl', 255],
  ['F-Br', 235],
  ['Si-Si', 230],
  ['Si-P', 215],
  ['Si-S', 225],
  ['Si-Cl', 359],
  ['Si-Br', 290],
  ['Si-I', 215],
  ['P-P', 215],
  ['P-S', 230],
  ['P-Cl', 330],
  ['P-Br', 270],
  ['P-I', 215],
  ['S-S', 215],
  ['S-Cl', 250],
  ['S-Br', 215],
  ['Cl-Cl', 243],
  ['Cl-Br', 220],
  ['Cl-I', 210],
  ['Br-Br', 190],
  ['Br-I', 180],
  ['I-I', 150],
];

const ORDER_MARK = { 1: '-', 2: '=', 3: '#' } as const;
export type BondOrder = keyof typeof ORDER_MARK;

/** Schlüssel unabhängig von der Reihenfolge der Atome: „C=O“, „Cl-H“ */
export function bondKey(a: string, b: string, order: BondOrder): string {
  const [x, y] = [a, b].sort();
  return `${x}${ORDER_MARK[order]}${y}`;
}

function splitKey(key: string): { a: string; b: string; order: BondOrder } {
  const match = /^([A-Z][a-z]?)([-=#])([A-Z][a-z]?)$/.exec(key);
  if (!match) throw new Error(`Unbekannte Bindung ${key}`);
  const order = match[2] === '-' ? 1 : match[2] === '=' ? 2 : 3;
  return { a: match[1] as string, b: match[3] as string, order };
}

export const BOND_ENTHALPY: ReadonlyMap<string, number> = new Map(
  OPENSTAX_BONDS.map(([key, value]) => {
    const { a, b, order } = splitKey(key);
    return [bondKey(a, b, order), value];
  }),
);

export function bondEnthalpy(key: string): number {
  const value = BOND_ENTHALPY.get(key);
  if (value === undefined) throw new Error(`Keine Bindungsenthalpie für ${key}`);
  return value;
}

const HALOGENS = new Set(['F', 'Cl', 'Br', 'I']);

/** Wie im Schulbuch: „O–H“, „C–H“, „H–Cl“, „C=O“, „N≡N“ */
export function bondLabel(key: string): string {
  const { a, b, order } = splitKey(key);
  const line = order === 1 ? '–' : order === 2 ? '=' : '≡';
  if (a === 'H' && b !== 'H' && !HALOGENS.has(b)) return `${b}${line}H`;
  if (b === 'H' && a !== 'H' && !HALOGENS.has(a)) return `${a}${line}H`;
  if (HALOGENS.has(a) && b === 'H') return `H${line}${a}`;
  return `${a}${line}${b}`;
}

/**
 * Die Moleküle des Energiekontos: welcher Stoff aus reactions.ts, welches Molekül der Galerie
 * und welche Bindungen. Ein Test vergleicht die Bindungen mit den Strukturen der Galerie.
 * Stickstoffmonoxid fehlt, weil OpenStax keinen Wert für N=O nennt.
 */
export const KONTO_MOLECULES: Record<
  string,
  { molecule: string; bonds: readonly (readonly [string, number])[] }
> = {
  H2: { molecule: 'wasserstoff', bonds: [['H-H', 1]] },
  O2: { molecule: 'sauerstoff', bonds: [['O=O', 1]] },
  N2: { molecule: 'stickstoff', bonds: [['N#N', 1]] },
  Cl2: { molecule: 'chlor', bonds: [['Cl-Cl', 1]] },
  'H2O(l)': { molecule: 'wasser', bonds: [['H-O', 2]] },
  CO2: { molecule: 'kohlenstoffdioxid', bonds: [['C=O', 2]] },
  CO: { molecule: 'kohlenstoffmonoxid', bonds: [['C#O', 1]] },
  NH3: { molecule: 'ammoniak', bonds: [['H-N', 3]] },
  HCl: { molecule: 'chlorwasserstoff', bonds: [['Cl-H', 1]] },
  CH4: { molecule: 'methan', bonds: [['C-H', 4]] },
  C2H4: {
    molecule: 'ethen',
    bonds: [
      ['C=C', 1],
      ['C-H', 4],
    ],
  },
  C2H6: {
    molecule: 'ethan',
    bonds: [
      ['C-C', 1],
      ['C-H', 6],
    ],
  },
  C3H8: {
    molecule: 'propan',
    bonds: [
      ['C-C', 2],
      ['C-H', 8],
    ],
  },
};

/** Die Reaktionen des Reaktionstischs, alle Stoffe als Gas gerechnet */
export const KONTO_IDS = [
  'knallgas',
  'chlorwasserstoff',
  'ammoniak',
  'hydrierung',
  'elektrolyse',
  'methan',
  'propan',
  'kohlenmonoxid',
] as const;

export interface Booking {
  key: string;
  /** wie oft diese Bindung bricht oder entsteht */
  count: number;
  /** je Bindung in kJ/mol */
  enthalpy: number;
}

export interface Account {
  reaction: Reaction;
  /** gebrochen: Kosten (+) */
  broken: Booking[];
  /** geknüpft: Gewinn (−) */
  formed: Booking[];
  /** Summe aller gebrochenen Bindungen, kJ/mol */
  cost: number;
  /** Summe aller geknüpften Bindungen, kJ/mol */
  gain: number;
  /** Konto: cost − gain */
  estimate: number;
  /** gemessen, alle Stoffe als Gas (Wasser als Dampf) */
  measured: number;
  /** gemessen mit flüssigem Wasser, wenn Wasser entsteht */
  measuredLiquid: number | null;
}

function bookings(side: Reaction['reactants']): Booking[] {
  const counts = new Map<string, number>();
  for (const [n, id] of side) {
    const molecule = KONTO_MOLECULES[id];
    if (!molecule) throw new Error(`Kein Molekül für ${id}`);
    for (const [key, k] of molecule.bonds) counts.set(key, (counts.get(key) ?? 0) + n * k);
  }
  return [...counts].map(([key, count]) => ({ key, count, enthalpy: bondEnthalpy(key) }));
}

const sum = (list: Booking[]) => list.reduce((s, b) => s + b.count * b.enthalpy, 0);

/** Dieselbe Reaktion mit Wasserdampf statt flüssigem Wasser */
export function asGas(r: Reaction): Reaction {
  const gas = (side: Reaction['reactants']) =>
    side.map(([n, id]) => [n, id === 'H2O(l)' ? 'H2O(g)' : id] as const);
  return { ...r, reactants: gas(r.reactants), products: gas(r.products) };
}

export function account(id: string): Account {
  const reaction = reactionById(id);
  if (!reaction) throw new Error(`Unbekannte Reaktion ${id}`);
  const broken = bookings(reaction.reactants);
  const formed = bookings(reaction.products);
  const cost = sum(broken);
  const gain = sum(formed);
  const water = [...reaction.reactants, ...reaction.products].some(([, s]) => s === 'H2O(l)');
  return {
    reaction,
    broken,
    formed,
    cost,
    gain,
    estimate: cost - gain,
    measured: reactionEnthalpy(asGas(reaction)),
    measuredLiquid: water ? reactionEnthalpy(reaction) : null,
  };
}

/**
 * Welches Atom wohin geht: Zu jedem Atom der Produkte ein Atom der Edukte mit demselben Symbol,
 * so gewählt, dass die Wege kurz bleiben (gierig, kürzestes Paar zuerst). Liefert für jedes
 * Produktatom den Index des Eduktatoms.
 */
export function mapAtoms(
  from: readonly { symbol: string; pos: readonly [number, number, number] }[],
  to: readonly { symbol: string; pos: readonly [number, number, number] }[],
): number[] {
  if (from.length !== to.length) throw new Error('Atome gehen nicht auf');
  const pairs: { i: number; j: number; d: number }[] = [];
  for (let j = 0; j < to.length; j += 1) {
    for (let i = 0; i < from.length; i += 1) {
      const a = from[i];
      const b = to[j];
      if (!a || !b || a.symbol !== b.symbol) continue;
      const d = Math.hypot(a.pos[0] - b.pos[0], a.pos[1] - b.pos[1], a.pos[2] - b.pos[2]);
      pairs.push({ i, j, d });
    }
  }
  pairs.sort((p, q) => p.d - q.d || p.j - q.j || p.i - q.i);
  const result: number[] = new Array(to.length).fill(-1);
  const used = new Set<number>();
  for (const { i, j } of pairs) {
    if (result[j] !== -1 || used.has(i)) continue;
    result[j] = i;
    used.add(i);
  }
  if (result.includes(-1)) throw new Error('Atome gehen nicht auf');
  return result;
}

// ---------------------------------------------------------------- Der Berg dazwischen (RE3)

export interface Barrier {
  id: CatalystId;
  label: string;
  /** Aktivierungsenergie in kJ/mol */
  ea: number;
}

export const PEROXIDE_SOURCE =
  'LibreTexts, Physical and Theoretical Chemistry, Kinetics 4.4 „Catalysts and Energy of Activation“';

/** Zersetzung von Wasserstoffperoxid: Lehrbuchwerte, siehe Kopf dieser Datei */
export const PEROXIDE_BARRIERS: readonly Barrier[] = [
  { id: 'ohne', label: 'ohne Katalysator', ea: 75.3 },
  { id: 'iodid', label: 'mit Iodid (I⁻)', ea: 56.5 },
  { id: 'katalase', label: 'mit Katalase', ea: 8.4 },
];

export function barrierById(id: string): Barrier {
  return PEROXIDE_BARRIERS.find((b) => b.id === id) ?? (PEROXIDE_BARRIERS[0] as Barrier);
}

/** Die Reaktionen am Berg. Nur Wasserstoffperoxid hat belegte Zahlen für den Pass */
export interface Hill {
  id: string;
  /** Reaktion aus reactions.ts */
  reaction: string;
  /** Teiler: H₂O₂ je Molekül statt je Formelumsatz */
  per: number;
  /** Text auf dem Weg nach oben: was den Anstoß gibt */
  spark: string;
  /** Aktivierungsenergien belegt? */
  measured: boolean;
}

export const HILLS: readonly Hill[] = [
  {
    id: 'wasserstoffperoxid',
    reaction: 'wasserstoffperoxid',
    per: 2,
    spark: 'Ein Katalysator senkt den Pass',
    measured: true,
  },
  {
    id: 'knallgas',
    reaction: 'knallgas',
    per: 1,
    spark: 'Ein Funke bringt die ersten Teilchen über den Pass',
    measured: false,
  },
  {
    id: 'methan',
    reaction: 'methan',
    per: 1,
    spark: 'Ein Streichholz bringt die ersten Teilchen über den Pass',
    measured: false,
  },
  {
    id: 'stickstoffmonoxid',
    reaction: 'stickstoffmonoxid',
    per: 1,
    spark: 'Nur im Blitz oder im heißen Motor',
    measured: false,
  },
];

export function hillById(id: string): Hill {
  return HILLS.find((h) => h.id === id) ?? (HILLS[0] as Hill);
}

/** Reaktionsenthalpie am Berg, je Teilchen der Reaktion (H₂O₂: je Molekül) */
export function hillEnthalpy(hill: Hill): number {
  const r = reactionById(hill.reaction);
  if (!r) throw new Error(`Unbekannte Reaktion ${hill.reaction}`);
  return reactionEnthalpy(r) / hill.per;
}

/**
 * Wievielmal so schnell mit kleinerem Pass (Arrhenius, gleicher Vorfaktor):
 * k₂ : k₁ = e^((Ea₁ − Ea₂)/RT)
 */
export function rateFactor(eaFrom: number, eaTo: number, t = STANDARD_T): number {
  return Math.exp(((eaFrom - eaTo) * 1000) / (GAS_CONSTANT * t));
}

/** Wievielmal so schnell bei Temperatur t2 statt t1 (Kelvin), gleiche Aktivierungsenergie */
export function warmerFactor(ea: number, t1: number, t2: number): number {
  return Math.exp(((ea * 1000) / GAS_CONSTANT) * (1 / t1 - 1 / t2));
}

/** Anteil der Stöße mit genug Energie, nach Boltzmann: e^(−Ea/RT) */
export function boltzmannShare(ea: number, t = STANDARD_T): number {
  return Math.exp(-(ea * 1000) / (GAS_CONSTANT * t));
}

// ------------------------------------------------------------------ Die Kühlkompresse (RE6)

export interface Solute {
  id: string;
  name: string;
  formula: string;
  /** Lösen als Reaktion aus reactions.ts */
  reaction: string;
  /** Wo man es findet */
  use: string;
}

export const SOLUTES: readonly Solute[] = [
  {
    id: 'ammoniumnitrat',
    name: 'Ammoniumnitrat',
    formula: 'NH4NO3',
    reaction: 'kuehlkompresse',
    use: 'Kühlkompresse aus dem Erste-Hilfe-Kasten',
  },
  {
    id: 'calciumchlorid',
    name: 'Calciumchlorid',
    formula: 'CaCl2',
    reaction: 'calciumchlorid',
    use: 'Streusalz, Wärmepackungen',
  },
  {
    id: 'kochsalz',
    name: 'Kochsalz',
    formula: 'NaCl',
    reaction: 'kochsalz-loesen',
    use: 'in jeder Küche',
  },
  {
    id: 'natriumhydroxid',
    name: 'Natriumhydroxid',
    formula: 'NaOH',
    reaction: 'natronlauge',
    use: 'Abflussreiniger',
  },
];

export function soluteById(id: string): Solute {
  return SOLUTES.find((s) => s.id === id) ?? (SOLUTES[0] as Solute);
}

export interface Dissolving {
  solute: Solute;
  /** kJ/mol */
  dH: number;
  /** J/(mol·K) */
  dS: number;
  /** g/mol */
  M: number;
}

export function dissolving(id: string, massOf: (symbol: string) => number): Dissolving {
  const solute = soluteById(id);
  const r = reactionById(solute.reaction);
  if (!r) throw new Error(`Unbekannte Reaktion ${solute.reaction}`);
  const dS = reactionEntropy(r);
  if (dS === null) throw new Error(`Keine Entropie für ${solute.reaction}`);
  return { solute, dH: reactionEnthalpy(r), dS, M: molarMassOf(solute.formula, massOf) };
}

/** Spezifische Wärmekapazität von Wasser in J/(g·K) */
export const WATER_HEAT_CAPACITY = 4.18;

/**
 * Wie stark sich Wasser erwärmt (+) oder abkühlt (−), wenn `grams` des Salzes sich in `water`
 * Gramm Wasser lösen. Näherung: keine Wärme geht verloren, die Lösung speichert Wärme wie
 * Wasser, ΔH wie bei unendlicher Verdünnung.
 */
export function temperatureChange(d: Dissolving, grams: number, water = 100): number {
  const heat = -(grams / d.M) * d.dH * 1000;
  return heat / ((water + grams) * WATER_HEAT_CAPACITY);
}

/** Freie Enthalpie ΔG = ΔH − TΔS in kJ/mol, ΔH und ΔS als unabhängig von T angenommen */
export function gibbs(dH: number, dS: number, t = STANDARD_T): number {
  return dH - (t * dS) / 1000;
}

/** Temperatur in Kelvin, bei der ΔG das Vorzeichen wechselt, oder null, wenn es nie wechselt */
export function turningPoint(dH: number, dS: number): number | null {
  if (dS === 0 || Math.sign(dH) !== Math.sign(dS)) return null;
  return (dH * 1000) / dS;
}
