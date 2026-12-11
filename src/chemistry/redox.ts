/**
 * Redox und Strom (Phase G2, Kapitel 11): Oxidationszahlen, Halbgleichungen, Zellspannung,
 * Nernst-Gleichung, Elektrolyse und Faraday. Reine Rechnung, getestet.
 *
 * Standardpotenziale: OpenStax Chemistry 2e, Anhang L (Tabelle L1), gegen die
 * Standard-Wasserstoffelektrode. Wo OpenStax H⁺ schreibt, steht hier H₃O⁺ mit dem nötigen
 * Wasser; das ändert E° nicht. Zellspannung ΔE = E°(Kathode) − E°(Anode).
 *
 * Oxidationszahlen kommen aus der Lewis-Formel: Die Elektronen jeder Bindung bekommt der Partner
 * mit der höheren Elektronegativität (Pauling), bei gleicher Elektronegativität jeder die Hälfte.
 */

import { type Equation, isBalanced, parseFormula, type Species } from './stoich';
import { PAULING } from './trainer';

export const POTENTIAL_SOURCE =
  'OpenStax Chemistry 2e, Anhang L (Tabelle L1), gegen die Standard-Wasserstoffelektrode';

/** Faraday-Konstante F = N_A · e in C/mol, seit 2019 exakt (SI) */
export const FARADAY = 96485.33212;
/** Gaskonstante R = N_A · k in J/(mol·K), seit 2019 exakt (SI) */
export const GAS_CONSTANT = 8.314462618;
/** 25 °C in Kelvin */
export const STANDARD_T = 298.15;
/** Faktor der Nernst-Gleichung bei 25 °C: RT · ln 10 / F ≈ 0,05916 V */
export const NERNST = (GAS_CONSTANT * STANDARD_T * Math.LN10) / FARADAY;

// ---------------------------------------------------------------------------------------------
// Oxidationszahlen

/** Elektronegativität nach Pauling; ohne Eintrag gilt das Atom als gleich stark wie sein Partner */
const en = (symbol: string): number | undefined => PAULING[symbol];

/**
 * Wer bekommt die Elektronen einer Bindung? Der Index des Partners mit der höheren
 * Elektronegativität, `null` bei gleicher.
 */
export function bondOwner(symbols: readonly string[], a: number, b: number): number | null {
  const ea = en(symbols[a] ?? '');
  const eb = en(symbols[b] ?? '');
  if (ea === undefined || eb === undefined || ea === eb) return null;
  return ea > eb ? a : b;
}

/**
 * Oxidationszahlen aus der Lewis-Formel: Formalladung plus je Bindung die Bindungsordnung, wenn
 * der Partner die Elektronen bekommt, minus die Bindungsordnung, wenn man sie selbst bekommt.
 * Das ist dasselbe wie „Valenzelektronen minus die Elektronen, die man nach der Regel hat“, und
 * hängt deshalb nicht von der Schreibweise der Lewis-Formel ab.
 */
export function oxidationNumbers(
  symbols: readonly string[],
  lewis: {
    bonds: readonly { a: number; b: number; order: number }[];
    charges: readonly number[];
  },
): number[] {
  const on = symbols.map((_, i) => lewis.charges[i] ?? 0);
  for (const bond of lewis.bonds) {
    const owner = bondOwner(symbols, bond.a, bond.b);
    if (owner === null) continue;
    const other = owner === bond.a ? bond.b : bond.a;
    on[owner] = (on[owner] ?? 0) - bond.order;
    on[other] = (on[other] ?? 0) + bond.order;
  }
  return on;
}

const ROMAN = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'];

/** Oxidationszahl wie im Schulbuch: +II, −I, 0 */
export function roman(n: number): string {
  if (n === 0) return '0';
  return `${n > 0 ? '+' : '−'}${ROMAN[Math.abs(n)] ?? String(Math.abs(n))}`;
}

/** Feste Oxidationszahlen der Schulregeln für den Rest eines Teilchens */
const FIXED: Record<string, number> = { H: 1, O: -2, F: -1, Li: 1, Na: 1, K: 1 };

/**
 * Oxidationszahl eines Elements in einer Formel nach den Schulregeln: Elemente 0, einatomige
 * Ionen ihre Ladung, sonst Wasserstoff +I, Sauerstoff −II (ohne Peroxide), Fluor −I,
 * Alkalimetalle +I; eine Sulfatgruppe zählt als Ganzes −2. Für Teilchen mit einem
 * unbekannten Element; die Lewis-Rechnung oben braucht keine Regeln.
 */
export function ruleOxidationNumber(formula: string, charge: number, element: string): number {
  let rest = formula;
  let known = 0;
  if (element !== 'S' && element !== 'O' && /SO4/.test(rest)) {
    rest = rest.replace('SO4', '');
    known += -2;
  }
  const counts = parseFormula(rest);
  const n = counts.get(element);
  if (!n) throw new Error(`${element} steckt nicht in ${formula}`);
  if (counts.size === 1) return (charge - known) / n;
  for (const [symbol, count] of counts) {
    if (symbol === element) continue;
    const fixed = FIXED[symbol];
    if (fixed === undefined) throw new Error(`Keine Regel für ${symbol} in ${formula}`);
    known += fixed * count;
  }
  return (charge - known) / n;
}

/** Teilchen für den Oxidationszahlen-Trainer (UE3); die Zahlen rechnet der Code aus dem SMILES */
export interface OxParticle {
  id: string;
  name: string;
  formula: string;
  smiles: string;
  charge: number;
  depth: 'einstieg' | 'vertiefung';
}

const ox = (
  id: string,
  name: string,
  formula: string,
  smiles: string,
  charge: number,
  depth: OxParticle['depth'],
): OxParticle => ({ id, name, formula, smiles, charge, depth });

export const OX_PARTICLES: readonly OxParticle[] = [
  ox('wasser', 'Wasser', 'H₂O', 'O', 0, 'einstieg'),
  ox('sauerstoff', 'Sauerstoff', 'O₂', 'O=O', 0, 'einstieg'),
  ox('ammoniak', 'Ammoniak', 'NH₃', 'N', 0, 'einstieg'),
  ox('methan', 'Methan', 'CH₄', 'C', 0, 'einstieg'),
  ox('chlorwasserstoff', 'Chlorwasserstoff', 'HCl', 'Cl', 0, 'einstieg'),
  ox('kohlenstoffdioxid', 'Kohlenstoffdioxid', 'CO₂', 'O=C=O', 0, 'einstieg'),
  ox('kohlenstoffmonoxid', 'Kohlenstoffmonoxid', 'CO', '[C-]#[O+]', 0, 'einstieg'),
  ox('wasserstoffperoxid', 'Wasserstoffperoxid', 'H₂O₂', 'OO', 0, 'einstieg'),
  ox('methanol', 'Methanol', 'CH₃OH', 'CO', 0, 'einstieg'),
  ox('ethanol', 'Ethanol', 'C₂H₅OH', 'CCO', 0, 'einstieg'),
  ox('hydroxid', 'Hydroxid-Ion', 'OH⁻', '[OH-]', -1, 'einstieg'),
  ox('ammonium', 'Ammonium-Ion', 'NH₄⁺', '[NH4+]', 1, 'einstieg'),
  ox('schwefeldioxid', 'Schwefeldioxid', 'SO₂', 'O=S=O', 0, 'einstieg'),
  ox('schwefelwasserstoff', 'Schwefelwasserstoff', 'H₂S', 'S', 0, 'einstieg'),
  ox('stickstoff', 'Stickstoff', 'N₂', 'N#N', 0, 'vertiefung'),
  ox('methanal', 'Methanal', 'HCHO', 'C=O', 0, 'vertiefung'),
  ox('ameisensaeure', 'Ameisensäure', 'HCOOH', 'OC=O', 0, 'vertiefung'),
  ox('essigsaeure', 'Essigsäure', 'CH₃COOH', 'CC(=O)O', 0, 'vertiefung'),
  ox('ethin', 'Ethin', 'C₂H₂', 'C#C', 0, 'vertiefung'),
  ox('blausaeure', 'Blausäure', 'HCN', 'C#N', 0, 'vertiefung'),
  ox('hydrazin', 'Hydrazin', 'N₂H₄', 'NN', 0, 'vertiefung'),
  ox('stickstoffmonoxid', 'Stickstoffmonoxid', 'NO', '[N]=O', 0, 'vertiefung'),
  ox('salpetersaeure', 'Salpetersäure', 'HNO₃', 'O[N+](=O)[O-]', 0, 'vertiefung'),
  ox('nitrat', 'Nitrat-Ion', 'NO₃⁻', '[O-][N+](=O)[O-]', -1, 'vertiefung'),
  ox('carbonat', 'Carbonat-Ion', 'CO₃²⁻', '[O-]C(=O)[O-]', -2, 'vertiefung'),
  ox('schwefelsaeure', 'Schwefelsäure', 'H₂SO₄', 'OS(=O)(=O)O', 0, 'vertiefung'),
  ox('sulfat', 'Sulfat-Ion', 'SO₄²⁻', '[O-]S(=O)(=O)[O-]', -2, 'vertiefung'),
];

export function oxParticleById(id: string): OxParticle | undefined {
  return OX_PARTICLES.find((p) => p.id === id);
}

// ---------------------------------------------------------------------------------------------
// Halbgleichungen und Standardpotenziale

/** Ein Teilchen mit seiner Zahl in einer Gleichung */
export interface Term {
  s: Species;
  n: number;
}

/** Das Elektron als Teilchen: keine Atome, Ladung −1 */
export const ELECTRON: Species = { formula: '', charge: -1 };

const SUB = '₀₁₂₃₄₅₆₇₈₉';
const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹';

/** „SO4“ mit −2 → „SO₄²⁻“, das Elektron → „e⁻“ */
export function speciesText(s: Species): string {
  if (s.formula === '') return 'e⁻';
  const body = s.formula.replace(/\d/g, (d) => SUB[Number(d)] ?? d);
  if (s.charge === 0) return body;
  const size =
    Math.abs(s.charge) === 1
      ? ''
      : [...String(Math.abs(s.charge))].map((d) => SUP[Number(d)]).join('');
  return `${body}${size}${s.charge > 0 ? '⁺' : '⁻'}`;
}

const sp = (formula: string, charge = 0): Species => ({ formula, charge });
const t = (n: number, formula: string, charge = 0): Term => ({ n, s: sp(formula, charge) });

/**
 * Ein Redoxpaar als Reduktion geschrieben: `left` + z e⁻ → `right`. `ox` und `red` sind die
 * Teilchen, deren Oxidationszahl sich ändert; `metal` ist das Elektrodenmetall.
 */
export interface Couple {
  id: string;
  /** „Zn²⁺/Zn“ */
  label: string;
  /** „Zink“ */
  name: string;
  e0: number;
  z: number;
  element: string;
  ox: Species;
  red: Species;
  left: readonly Term[];
  right: readonly Term[];
  metal?: string;
}

const metal = (id: string, name: string, symbol: string, z: number, e0: number): Couple => {
  const ion = sp(symbol, z);
  const atom = sp(symbol);
  return {
    id,
    label: `${speciesText(ion)}/${symbol}`,
    name,
    e0,
    z,
    element: symbol,
    ox: ion,
    red: atom,
    left: [{ n: 1, s: ion }],
    right: [{ n: 1, s: atom }],
    metal: symbol,
  };
};

/** Tabelle L1, nur die Paare, die die Werkbank braucht, nach E° geordnet */
export const COUPLES: readonly Couple[] = [
  metal('li', 'Lithium', 'Li', 1, -3.04),
  metal('k', 'Kalium', 'K', 1, -2.931),
  metal('ca', 'Calcium', 'Ca', 2, -2.868),
  metal('na', 'Natrium', 'Na', 1, -2.71),
  metal('mg', 'Magnesium', 'Mg', 2, -2.372),
  metal('al', 'Aluminium', 'Al', 3, -1.662),
  {
    id: 'wasser',
    label: 'H₂O/H₂',
    name: 'Wasser (basisch)',
    e0: -0.8277,
    z: 2,
    element: 'H',
    ox: sp('H2O'),
    red: sp('H2'),
    left: [t(2, 'H2O')],
    right: [t(1, 'H2'), t(2, 'OH', -1)],
  },
  metal('zn', 'Zink', 'Zn', 2, -0.7618),
  metal('fe', 'Eisen', 'Fe', 2, -0.447),
  {
    id: 'pbso4',
    label: 'PbSO₄/Pb',
    name: 'Blei (Minuspol im Bleiakku)',
    e0: -0.3505,
    z: 2,
    element: 'Pb',
    ox: sp('PbSO4'),
    red: sp('Pb'),
    left: [t(1, 'PbSO4')],
    right: [t(1, 'Pb'), t(1, 'SO4', -2)],
    metal: 'Pb',
  },
  metal('ni', 'Nickel', 'Ni', 2, -0.257),
  metal('sn', 'Zinn', 'Sn', 2, -0.1375),
  metal('pb', 'Blei', 'Pb', 2, -0.1262),
  {
    id: 'h2',
    label: 'H₃O⁺/H₂',
    name: 'Wasserstoff',
    e0: 0,
    z: 2,
    element: 'H',
    ox: sp('H3O', 1),
    red: sp('H2'),
    left: [t(2, 'H3O', 1)],
    right: [t(1, 'H2'), t(2, 'H2O')],
    // Standard-Wasserstoffelektrode: Wasserstoff umspült ein Platinblech
    metal: 'Pt',
  },
  metal('cu', 'Kupfer', 'Cu', 2, 0.337),
  {
    id: 'o2-basisch',
    label: 'O₂/OH⁻',
    name: 'Sauerstoff (neutral, basisch)',
    e0: 0.401,
    z: 4,
    element: 'O',
    ox: sp('O2'),
    red: sp('OH', -1),
    left: [t(1, 'O2'), t(2, 'H2O')],
    right: [t(4, 'OH', -1)],
  },
  {
    id: 'i2',
    label: 'I₂/I⁻',
    name: 'Iod',
    e0: 0.5355,
    z: 2,
    element: 'I',
    ox: sp('I2'),
    red: sp('I', -1),
    left: [t(1, 'I2')],
    right: [t(2, 'I', -1)],
  },
  {
    id: 'fe3',
    label: 'Fe³⁺/Fe²⁺',
    name: 'Eisen(III)',
    e0: 0.771,
    z: 1,
    element: 'Fe',
    ox: sp('Fe', 3),
    red: sp('Fe', 2),
    left: [t(1, 'Fe', 3)],
    right: [t(1, 'Fe', 2)],
  },
  metal('ag', 'Silber', 'Ag', 1, 0.7996),
  {
    id: 'br2',
    label: 'Br₂/Br⁻',
    name: 'Brom',
    e0: 1.0873,
    z: 2,
    element: 'Br',
    ox: sp('Br2'),
    red: sp('Br', -1),
    left: [t(1, 'Br2')],
    right: [t(2, 'Br', -1)],
  },
  {
    id: 'o2',
    label: 'O₂/H₂O',
    name: 'Sauerstoff (sauer)',
    e0: 1.229,
    z: 4,
    element: 'O',
    ox: sp('O2'),
    red: sp('H2O'),
    left: [t(1, 'O2'), t(4, 'H3O', 1)],
    right: [t(6, 'H2O')],
  },
  {
    id: 'cl2',
    label: 'Cl₂/Cl⁻',
    name: 'Chlor',
    e0: 1.35827,
    z: 2,
    element: 'Cl',
    ox: sp('Cl2'),
    red: sp('Cl', -1),
    left: [t(1, 'Cl2')],
    right: [t(2, 'Cl', -1)],
  },
  metal('au', 'Gold', 'Au', 3, 1.498),
  {
    id: 'mno4',
    label: 'MnO₄⁻/Mn²⁺',
    name: 'Permanganat (sauer)',
    e0: 1.507,
    z: 5,
    element: 'Mn',
    ox: sp('MnO4', -1),
    red: sp('Mn', 2),
    left: [t(1, 'MnO4', -1), t(8, 'H3O', 1)],
    right: [t(1, 'Mn', 2), t(12, 'H2O')],
  },
  {
    id: 'pbo2',
    label: 'PbO₂/PbSO₄',
    name: 'Bleidioxid (Pluspol im Bleiakku)',
    e0: 1.69,
    z: 2,
    element: 'Pb',
    ox: sp('PbO2'),
    red: sp('PbSO4'),
    left: [t(1, 'PbO2'), t(1, 'SO4', -2), t(4, 'H3O', 1)],
    right: [t(1, 'PbSO4'), t(6, 'H2O')],
    metal: 'Pb',
  },
  {
    id: 'f2',
    label: 'F₂/F⁻',
    name: 'Fluor',
    e0: 2.866,
    z: 2,
    element: 'F',
    ox: sp('F2'),
    red: sp('F', -1),
    left: [t(1, 'F2')],
    right: [t(2, 'F', -1)],
  },
];

export function coupleById(id: string): Couple | undefined {
  return COUPLES.find((c) => c.id === id);
}

/** Eine Seite als Text: „2 H₃O⁺ + 2 e⁻“ */
export function sideText(terms: readonly Term[]): string {
  return terms.map((x) => `${x.n === 1 ? '' : `${x.n} `}${speciesText(x.s)}`).join(' + ');
}

/** Eine Halbgleichung mit Elektronen */
export interface Half {
  left: readonly Term[];
  right: readonly Term[];
}

/** Das Paar als Reduktion: Oxidierte Form + z e⁻ → reduzierte Form */
export function reduction(c: Couple): Half {
  return { left: [...c.left, { n: c.z, s: ELECTRON }], right: c.right };
}

/** Das Paar als Oxidation: rückwärts gelesen, die Elektronen rechts */
export function oxidation(c: Couple): Half {
  return { left: c.right, right: [...c.left, { n: c.z, s: ELECTRON }] };
}

export function halfText(h: Half): string {
  return `${sideText(h.left)} → ${sideText(h.right)}`;
}

/** Als Gleichung des Ausgleichers aus Kapitel 7 (das Elektron hat keine Atome) */
export function asEquation(h: Half): Equation {
  return { reactants: h.left.map((x) => x.s), products: h.right.map((x) => x.s) };
}

/** Geht eine Halbgleichung mit diesen Zahlen in Atomen und Ladung auf? */
export function halfBalanced(h: Half, left: readonly number[], right: readonly number[]): boolean {
  return isBalanced(asEquation(h), left, right);
}

const key = (s: Species) => `${s.formula}|${s.charge}`;

function gcd(a: number, b: number): number {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y) [x, y] = [y, x % y];
  return x;
}

export const lcm = (a: number, b: number) => (a * b) / gcd(a, b);

/**
 * Zwei Halbgleichungen zur Gesamtgleichung: jede mit ihrem Faktor malnehmen, addieren und
 * kürzen, was auf beiden Seiten steht (Elektronen, Wasser, H₃O⁺). Die Reihenfolge der Teilchen
 * folgt der Oxidation, dann der Reduktion.
 */
export function combine(oxHalf: Half, fOx: number, redHalf: Half, fRed: number): Half {
  const net = new Map<string, { s: Species; n: number }>();
  const add = (terms: readonly Term[], f: number) => {
    for (const x of terms) {
      const k = key(x.s);
      const e = net.get(k) ?? { s: x.s, n: 0 };
      e.n += f * x.n;
      net.set(k, e);
    }
  };
  add(oxHalf.left, fOx);
  add(redHalf.left, fRed);
  add(oxHalf.right, -fOx);
  add(redHalf.right, -fRed);
  const all = [...net.values()];
  return {
    left: all.filter((x) => x.n > 0).map((x) => ({ s: x.s, n: x.n })),
    right: all.filter((x) => x.n < 0).map((x) => ({ s: x.s, n: -x.n })),
  };
}

// ---------------------------------------------------------------------------------------------
// Redoxreaktionen

export interface RedoxReaction {
  id: string;
  name: string;
  /** Wo man sie kennt */
  use: string;
  depth: 'einstieg' | 'vertiefung';
  /** Ort der Oxidation und der Reduktion */
  anode: string;
  cathode: string;
  /** Die Gesamtgleichung, wie sie im Plan steht */
  left: readonly Term[];
  right: readonly Term[];
}

const r = (
  id: string,
  name: string,
  use: string,
  depth: RedoxReaction['depth'],
  anode: string,
  cathode: string,
  left: Term[],
  right: Term[],
): RedoxReaction => ({ id, name, use, depth, anode, cathode, left, right });

/** Plan 7.5, „Redoxreaktionen“; ΔE folgt aus Tabelle L1 */
export const REDOX_REACTIONS: readonly RedoxReaction[] = [
  r(
    'daniell',
    'Zink in Kupfersulfatlösung',
    'Daniell-Element',
    'einstieg',
    'zn',
    'cu',
    [t(1, 'Zn'), t(1, 'Cu', 2)],
    [t(1, 'Zn', 2), t(1, 'Cu')],
  ),
  r(
    'eisennagel',
    'Eisennagel in Kupfersulfatlösung',
    'Der Nagel wird kupferrot',
    'einstieg',
    'fe',
    'cu',
    [t(1, 'Fe'), t(1, 'Cu', 2)],
    [t(1, 'Fe', 2), t(1, 'Cu')],
  ),
  r(
    'silberbaum',
    'Kupfer in Silbernitratlösung',
    'Silberbaum',
    'einstieg',
    'cu',
    'ag',
    [t(1, 'Cu'), t(2, 'Ag', 1)],
    [t(1, 'Cu', 2), t(2, 'Ag')],
  ),
  r(
    'magnesium',
    'Magnesium in Salzsäure',
    'Unedles Metall in Säure',
    'einstieg',
    'mg',
    'h2',
    [t(1, 'Mg'), t(2, 'H3O', 1)],
    [t(1, 'Mg', 2), t(1, 'H2'), t(2, 'H2O')],
  ),
  r(
    'natrium',
    'Natrium in Wasser',
    'Die Kugel saust über das Wasser',
    'einstieg',
    'na',
    'wasser',
    [t(2, 'Na'), t(2, 'H2O')],
    [t(2, 'Na', 1), t(1, 'H2'), t(2, 'OH', -1)],
  ),
  r(
    'halogene',
    'Chlor in Kaliumiodidlösung',
    'Halogene verdrängen sich',
    'einstieg',
    'i2',
    'cl2',
    [t(1, 'Cl2'), t(2, 'I', -1)],
    [t(1, 'I2'), t(2, 'Cl', -1)],
  ),
  r(
    'brennstoffzelle',
    'Wasserstoff und Sauerstoff',
    'Brennstoffzelle',
    'einstieg',
    'h2',
    'o2',
    [t(2, 'H2'), t(1, 'O2')],
    [t(2, 'H2O')],
  ),
  r(
    'rost',
    'Eisen rostet',
    'Rost im Wassertropfen',
    'vertiefung',
    'fe',
    'o2-basisch',
    [t(2, 'Fe'), t(1, 'O2'), t(2, 'H2O')],
    [t(2, 'Fe', 2), t(4, 'OH', -1)],
  ),
  r(
    'permanganat',
    'Permanganat und Eisen(II)',
    'Manganometrie',
    'vertiefung',
    'fe3',
    'mno4',
    [t(5, 'Fe', 2), t(1, 'MnO4', -1), t(8, 'H3O', 1)],
    [t(5, 'Fe', 3), t(1, 'Mn', 2), t(12, 'H2O')],
  ),
  r(
    'bleiakku',
    'Der Bleiakku entlädt sich',
    'Autobatterie, sechs Zellen für 12 V',
    'vertiefung',
    'pbso4',
    'pbo2',
    [t(1, 'Pb'), t(1, 'PbO2'), t(2, 'SO4', -2), t(4, 'H3O', 1)],
    [t(2, 'PbSO4'), t(6, 'H2O')],
  ),
  r(
    'kupferchlorid',
    'Elektrolyse von Kupferchlorid',
    'Braucht Strom von außen',
    'vertiefung',
    'cl2',
    'cu',
    [t(1, 'Cu', 2), t(2, 'Cl', -1)],
    [t(1, 'Cu'), t(1, 'Cl2')],
  ),
  r(
    'wasser-elektrolyse',
    'Elektrolyse von Wasser',
    'Wasserstoff aus Strom',
    'vertiefung',
    'o2',
    'h2',
    [t(2, 'H2O')],
    [t(2, 'H2'), t(1, 'O2')],
  ),
];

export function reactionById(id: string): RedoxReaction | undefined {
  return REDOX_REACTIONS.find((x) => x.id === id);
}

const must = (id: string): Couple => {
  const c = coupleById(id);
  if (!c) throw new Error(`Redoxpaar ${id} fehlt`);
  return c;
};

/** Zellspannung ΔE° = E°(Kathode) − E°(Anode); negativ heißt: läuft nur mit Strom von außen */
export function reactionVoltage(x: RedoxReaction): number {
  return must(x.cathode).e0 - must(x.anode).e0;
}

/** Die Halbgleichungen einer Reaktion, ihre Faktoren und die Zahl der übertragenen Elektronen */
export function halvesOf(x: RedoxReaction) {
  const anode = must(x.anode);
  const cathode = must(x.cathode);
  const n = lcm(anode.z, cathode.z);
  return {
    anode,
    cathode,
    oxidation: oxidation(anode),
    reduction: reduction(cathode),
    fOx: n / anode.z,
    fRed: n / cathode.z,
    electrons: n,
  };
}

// ---------------------------------------------------------------------------------------------
// Zellen, Nernst, Elektrolyse

/**
 * Potenzial eines Paares bei der Konzentration c (mol/L) des Ions in der Lösung, Nernst bei
 * 25 °C. Metall: E = E° + 0,05916 V / z · lg c. Wasserstoff (1 bar): E = 0,05916 V · lg c(H₃O⁺).
 * Andere Paare bleiben bei E°.
 */
export function potentialAt(c: Couple, conc = 1): number {
  if (c.id === 'h2') return c.e0 + NERNST * Math.log10(conc);
  if (c.metal === c.element && c.left.length === 1 && c.ox.charge > 0)
    return c.e0 + (NERNST / c.z) * Math.log10(conc);
  return c.e0;
}

/** Hängt das Potenzial dieser Halbzelle an einer Konzentration, die man einstellen kann? */
export function hasConcentration(c: Couple): boolean {
  return c.id === 'h2' || (c.metal === c.element && c.left.length === 1 && c.ox.charge > 0);
}

export interface Cell {
  anode: Couple;
  cathode: Couple;
  /** Potenziale bei den gegebenen Konzentrationen */
  eAnode: number;
  eCathode: number;
  voltage: number;
}

/**
 * Eine galvanische Zelle aus zwei Halbzellen: Die mit dem niedrigeren Potenzial ist die Anode
 * (Oxidation, Minuspol), die andere die Kathode (Reduktion, Pluspol). Bei gleichem Potenzial
 * gilt die erste als Anode, die Spannung ist dann null.
 */
export function cellOf(a: Couple, b: Couple, ca = 1, cb = 1): Cell {
  const ea = potentialAt(a, ca);
  const eb = potentialAt(b, cb);
  return ea <= eb
    ? { anode: a, cathode: b, eAnode: ea, eCathode: eb, voltage: eb - ea }
    : { anode: b, cathode: a, eAnode: eb, eCathode: ea, voltage: ea - eb };
}

/** Kann dieses Metall in Wasser als Elektrode stehen, ohne mit dem Wasser zu reagieren? */
export function reactsWithWater(c: Couple): boolean {
  return ['li', 'k', 'ca', 'na'].includes(c.id);
}

/** Abgeschiedene Masse in g: m = I · t · M / (z · F) */
export function depositedMass(current: number, seconds: number, molarMass: number, z: number) {
  return (current * seconds * molarMass) / (z * FARADAY);
}

/**
 * Elektrolyse in der Werkbank: Ab der Zersetzungsspannung fließt Strom, darüber steigt er
 * gleichmäßig. Der Widerstand der Zelle ist eine Annahme der Werkbank, keine Messung.
 */
export const CELL_RESISTANCE = 2;

export function electrolysisCurrent(voltage: number, minimum: number): number {
  return Math.max(0, voltage - minimum) / CELL_RESISTANCE;
}
