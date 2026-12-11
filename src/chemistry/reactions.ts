/**
 * Die Reaktionen der Werkbank (Phase F): eine handgepflegte Liste, jede Gleichung mit
 * Reaktionsenthalpie aus Standardbildungsenthalpien bei 25 °C und 1 bar. Die Liste steht auch
 * im Plan (Abschnitt 7.4); ein Test rechnet jede Enthalpie aus den Bildungsenthalpien nach.
 */
import type { Equation, Species } from './stoich';

/** Woher eine Bildungsenthalpie stammt */
export type ThermoSource = 'codata' | 'nist' | 'openstax' | 'element';

export const THERMO_SOURCES: Record<ThermoSource, string> = {
  codata: 'CODATA Key Values for Thermodynamics (Cox, Wagman, Medvedev 1989)',
  nist: 'NIST Chemistry WebBook',
  openstax: 'OpenStax Chemistry 2e, Anhang G',
  element: 'Element im Standardzustand: null nach Festlegung',
};

export type Phase = 's' | 'l' | 'g' | 'aq';

export interface Substance extends Species {
  id: string;
  phase: Phase;
  /** Standardbildungsenthalpie in kJ/mol */
  dHf: number;
  /** Standardentropie in J/(mol·K), wo belegt */
  s?: number;
  source: ThermoSource;
  /** Genauere Angabe zur Quelle, wenn es mehrere Werte gibt */
  note?: string;
}

const el = (id: string, formula: string, phase: Phase, s?: number): Substance => ({
  id,
  formula,
  charge: 0,
  phase,
  dHf: 0,
  ...(s !== undefined ? { s } : {}),
  source: 'element',
});

// S° der Elemente: CODATA, nur Eisen aus OpenStax (CODATA führt Eisen nicht)
export const SUBSTANCES: readonly Substance[] = [
  el('H2', 'H2', 'g', 130.68),
  el('O2', 'O2', 'g', 205.152),
  el('N2', 'N2', 'g', 191.609),
  el('Cl2', 'Cl2', 'g', 223.081),
  el('C', 'C', 's', 5.74),
  el('S', 'S', 's', 32.054),
  el('Mg', 'Mg', 's', 32.67),
  el('Al', 'Al', 's', 28.3),
  el('Fe', 'Fe', 's', 27.3),
  el('Na', 'Na', 's', 51.3),
  { id: 'H2O(l)', formula: 'H2O', charge: 0, phase: 'l', dHf: -285.83, s: 69.95, source: 'codata' },
  {
    id: 'H2O(g)',
    formula: 'H2O',
    charge: 0,
    phase: 'g',
    dHf: -241.826,
    s: 188.835,
    source: 'codata',
  },
  { id: 'CO2', formula: 'CO2', charge: 0, phase: 'g', dHf: -393.51, s: 213.785, source: 'codata' },
  { id: 'CO', formula: 'CO', charge: 0, phase: 'g', dHf: -110.53, s: 197.66, source: 'codata' },
  { id: 'NH3', formula: 'NH3', charge: 0, phase: 'g', dHf: -45.94, s: 192.77, source: 'codata' },
  { id: 'HCl', formula: 'HCl', charge: 0, phase: 'g', dHf: -92.31, s: 186.902, source: 'codata' },
  { id: 'SO2', formula: 'SO2', charge: 0, phase: 'g', dHf: -296.81, s: 248.223, source: 'codata' },
  { id: 'MgO', formula: 'MgO', charge: 0, phase: 's', dHf: -601.6, s: 26.95, source: 'codata' },
  {
    id: 'Al2O3',
    formula: 'Al2O3',
    charge: 0,
    phase: 's',
    dHf: -1675.7,
    s: 50.92,
    source: 'codata',
  },
  { id: 'I2(g)', formula: 'I2', charge: 0, phase: 'g', dHf: 62.42, s: 260.687, source: 'codata' },
  { id: 'AgCl', formula: 'AgCl', charge: 0, phase: 's', dHf: -127.01, s: 96.25, source: 'codata' },
  { id: 'Na+', formula: 'Na', charge: 1, phase: 'aq', dHf: -240.34, s: 58.45, source: 'codata' },
  { id: 'Cl-', formula: 'Cl', charge: -1, phase: 'aq', dHf: -167.08, s: 56.6, source: 'codata' },
  { id: 'OH-', formula: 'OH', charge: -1, phase: 'aq', dHf: -230.015, s: -10.9, source: 'codata' },
  { id: 'H+', formula: 'H', charge: 1, phase: 'aq', dHf: 0, s: 0, source: 'codata' },
  { id: 'Ag+', formula: 'Ag', charge: 1, phase: 'aq', dHf: 105.79, s: 73.45, source: 'codata' },
  { id: 'Ca2+', formula: 'Ca', charge: 2, phase: 'aq', dHf: -543.0, s: -56.2, source: 'codata' },
  {
    id: 'CH4',
    formula: 'CH4',
    charge: 0,
    phase: 'g',
    dHf: -74.87,
    s: 186.25,
    source: 'nist',
    note: 'Chase 1998',
  },
  {
    id: 'C2H4',
    formula: 'C2H4',
    charge: 0,
    phase: 'g',
    dHf: 52.47,
    s: 219.32,
    source: 'nist',
    note: 'Chase 1998',
  },
  {
    id: 'C2H6',
    formula: 'C2H6',
    charge: 0,
    phase: 'g',
    dHf: -84.0,
    source: 'nist',
    note: 'Manion 2002',
  },
  {
    id: 'C3H8',
    formula: 'C3H8',
    charge: 0,
    phase: 'g',
    dHf: -104.7,
    source: 'nist',
    note: 'Pittam und Pilcher 1972',
  },
  {
    id: 'C8H18(l)',
    formula: 'C8H18',
    charge: 0,
    phase: 'l',
    dHf: -250.0,
    source: 'nist',
    note: 'Prosen und Rossini 1945',
  },
  {
    id: 'SO3',
    formula: 'SO3',
    charge: 0,
    phase: 'g',
    dHf: -395.77,
    s: 256.77,
    source: 'nist',
    note: 'Chase 1998',
  },
  {
    id: 'NO',
    formula: 'NO',
    charge: 0,
    phase: 'g',
    dHf: 90.29,
    s: 210.76,
    source: 'nist',
    note: 'Chase 1998',
  },
  {
    id: 'NO2',
    formula: 'NO2',
    charge: 0,
    phase: 'g',
    dHf: 33.1,
    s: 240.04,
    source: 'nist',
    note: 'Chase 1998',
  },
  {
    id: 'N2O4',
    formula: 'N2O4',
    charge: 0,
    phase: 'g',
    dHf: 9.08,
    s: 304.38,
    source: 'nist',
    note: 'Chase 1998',
  },
  {
    id: 'HI',
    formula: 'HI',
    charge: 0,
    phase: 'g',
    dHf: 26.5,
    s: 206.59,
    source: 'nist',
    note: 'ΔfH° CODATA-Wert (Cox, Wagman 1984), S° Chase 1998',
  },
  {
    id: 'Fe2O3',
    formula: 'Fe2O3',
    charge: 0,
    phase: 's',
    dHf: -825.5,
    s: 87.4,
    source: 'nist',
    note: 'ΔfH° Chase 1998 (Hämatit), S° OpenStax',
  },
  {
    id: 'CaCl2',
    formula: 'CaCl2',
    charge: 0,
    phase: 's',
    dHf: -795.8,
    s: 104.62,
    source: 'nist',
    note: 'Chase 1998',
  },
  {
    id: 'NaOH',
    formula: 'NaOH',
    charge: 0,
    phase: 's',
    dHf: -425.93,
    s: 64.46,
    source: 'nist',
    note: 'Chase 1998',
  },
  {
    id: 'NaCl',
    formula: 'NaCl',
    charge: 0,
    phase: 's',
    dHf: -411.12,
    s: 72.11,
    source: 'nist',
    note: 'Chase 1998',
  },
  {
    id: 'C2H5OH(l)',
    formula: 'C2H5OH',
    charge: 0,
    phase: 'l',
    dHf: -277.6,
    s: 160.7,
    source: 'openstax',
  },
  {
    id: 'CH3OH(l)',
    formula: 'CH3OH',
    charge: 0,
    phase: 'l',
    dHf: -239.2,
    s: 126.8,
    source: 'openstax',
  },
  {
    id: 'H2O2(l)',
    formula: 'H2O2',
    charge: 0,
    phase: 'l',
    dHf: -187.78,
    s: 109.6,
    source: 'openstax',
  },
  {
    id: 'NH4NO3',
    formula: 'NH4NO3',
    charge: 0,
    phase: 's',
    dHf: -365.56,
    s: 151.08,
    source: 'openstax',
  },
  // Für die Kühlkompresse durchgehend OpenStax, damit Salz und Ionen aus einer Quelle stammen
  {
    id: 'NH4+',
    formula: 'NH4',
    charge: 1,
    phase: 'aq',
    dHf: -132.5,
    s: 113.4,
    source: 'openstax',
  },
  {
    id: 'NO3-',
    formula: 'NO3',
    charge: -1,
    phase: 'aq',
    dHf: -205.0,
    s: 146.4,
    source: 'openstax',
  },
];

export function substanceById(id: string): Substance {
  const hit = SUBSTANCES.find((s) => s.id === id);
  if (!hit) throw new Error(`Unbekannter Stoff ${id}`);
  return hit;
}

export type ReactionGroup =
  | 'verbrennung'
  | 'synthese'
  | 'gleichgewicht'
  | 'zersetzung'
  | 'wasser'
  | 'organik';

export const REACTION_GROUPS: Record<ReactionGroup, string> = {
  verbrennung: 'Verbrennung',
  synthese: 'Synthese',
  gleichgewicht: 'Gleichgewicht',
  zersetzung: 'Zersetzung',
  wasser: 'In Wasser',
  organik: 'Organik',
};

export interface Reaction {
  id: string;
  name: string;
  group: ReactionGroup;
  /** Zahl und Stoff je Seite, ausgeglichen mit den kleinsten ganzen Zahlen */
  reactants: readonly (readonly [number, string])[];
  products: readonly (readonly [number, string])[];
  /** ⇌ für Gleichgewichte */
  equilibrium?: boolean;
  /** Reaktionsenthalpie in kJ/mol für die Gleichung, wie sie dasteht (Plan 7.4) */
  dH: number;
  /** Wo man der Reaktion begegnet */
  use: string;
  /** Wie schwer sie auszugleichen ist */
  depth: 'einstieg' | 'vertiefung';
}

export const REACTIONS: readonly Reaction[] = [
  {
    id: 'knallgas',
    name: 'Wasserstoff verbrennt',
    group: 'verbrennung',
    reactants: [
      [2, 'H2'],
      [1, 'O2'],
    ],
    products: [[2, 'H2O(l)']],
    dH: -571.66,
    use: 'Knallgas, Brennstoffzelle',
    depth: 'einstieg',
  },
  {
    id: 'methan',
    name: 'Erdgas verbrennt',
    group: 'verbrennung',
    reactants: [
      [1, 'CH4'],
      [2, 'O2'],
    ],
    products: [
      [1, 'CO2'],
      [2, 'H2O(l)'],
    ],
    dH: -890.3,
    use: 'Gasherd, Heizung',
    depth: 'einstieg',
  },
  {
    id: 'propan',
    name: 'Campinggas verbrennt',
    group: 'verbrennung',
    reactants: [
      [1, 'C3H8'],
      [5, 'O2'],
    ],
    products: [
      [3, 'CO2'],
      [4, 'H2O(l)'],
    ],
    dH: -2219.15,
    use: 'Campingkocher, Grill',
    depth: 'vertiefung',
  },
  {
    id: 'octan',
    name: 'Benzin verbrennt',
    group: 'verbrennung',
    reactants: [
      [2, 'C8H18(l)'],
      [25, 'O2'],
    ],
    products: [
      [16, 'CO2'],
      [18, 'H2O(l)'],
    ],
    dH: -10941.1,
    use: 'Automotor (Octan als Beispiel für Benzin)',
    depth: 'vertiefung',
  },
  {
    id: 'ethanol',
    name: 'Spiritus verbrennt',
    group: 'verbrennung',
    reactants: [
      [1, 'C2H5OH(l)'],
      [3, 'O2'],
    ],
    products: [
      [2, 'CO2'],
      [3, 'H2O(l)'],
    ],
    dH: -1366.91,
    use: 'Spirituskocher, Fondue',
    depth: 'vertiefung',
  },
  {
    id: 'kohle',
    name: 'Kohle verbrennt',
    group: 'verbrennung',
    reactants: [
      [1, 'C'],
      [1, 'O2'],
    ],
    products: [[1, 'CO2']],
    dH: -393.51,
    use: 'Grillkohle',
    depth: 'einstieg',
  },
  {
    id: 'kohlenmonoxid',
    name: 'Kohlenstoffmonoxid verbrennt',
    group: 'verbrennung',
    reactants: [
      [2, 'CO'],
      [1, 'O2'],
    ],
    products: [[2, 'CO2']],
    dH: -565.96,
    use: 'Katalysator im Auto',
    depth: 'einstieg',
  },
  {
    id: 'schwefel',
    name: 'Schwefel verbrennt',
    group: 'verbrennung',
    reactants: [
      [1, 'S'],
      [1, 'O2'],
    ],
    products: [[1, 'SO2']],
    dH: -296.81,
    use: 'Schwefel verbrennen, Weinfässer ausschwefeln',
    depth: 'einstieg',
  },
  {
    id: 'magnesium',
    name: 'Magnesium verbrennt',
    group: 'verbrennung',
    reactants: [
      [2, 'Mg'],
      [1, 'O2'],
    ],
    products: [[2, 'MgO']],
    dH: -1203.2,
    use: 'Magnesiumband, Blitzlicht',
    depth: 'einstieg',
  },
  {
    id: 'rost',
    name: 'Eisen rostet',
    group: 'verbrennung',
    reactants: [
      [4, 'Fe'],
      [3, 'O2'],
    ],
    products: [[2, 'Fe2O3']],
    dH: -1651.0,
    use: 'Rost, Wärmepflaster',
    depth: 'einstieg',
  },
  {
    id: 'thermit',
    name: 'Thermit',
    group: 'verbrennung',
    reactants: [
      [2, 'Al'],
      [1, 'Fe2O3'],
    ],
    products: [
      [1, 'Al2O3'],
      [2, 'Fe'],
    ],
    dH: -850.2,
    use: 'Schienen schweißen',
    depth: 'vertiefung',
  },
  {
    id: 'ammoniak',
    name: 'Ammoniak entsteht',
    group: 'synthese',
    reactants: [
      [1, 'N2'],
      [3, 'H2'],
    ],
    products: [[2, 'NH3']],
    equilibrium: true,
    dH: -91.88,
    use: 'Haber-Bosch-Verfahren, Dünger',
    depth: 'einstieg',
  },
  {
    id: 'chlorwasserstoff',
    name: 'Chlorknallgas',
    group: 'synthese',
    reactants: [
      [1, 'H2'],
      [1, 'Cl2'],
    ],
    products: [[2, 'HCl']],
    dH: -184.62,
    use: 'Salzsäure herstellen',
    depth: 'einstieg',
  },
  {
    id: 'kochsalz',
    name: 'Natrium und Chlor',
    group: 'synthese',
    reactants: [
      [2, 'Na'],
      [1, 'Cl2'],
    ],
    products: [[2, 'NaCl']],
    dH: -822.24,
    use: 'Verbindung zu Kapitel 2',
    depth: 'einstieg',
  },
  {
    id: 'kontakt',
    name: 'Schwefeltrioxid entsteht',
    group: 'synthese',
    reactants: [
      [2, 'SO2'],
      [1, 'O2'],
    ],
    products: [[2, 'SO3']],
    equilibrium: true,
    dH: -197.92,
    use: 'Kontaktverfahren, Schwefelsäure',
    depth: 'einstieg',
  },
  {
    id: 'stickstoffmonoxid',
    name: 'Luft im Blitz',
    group: 'synthese',
    reactants: [
      [1, 'N2'],
      [1, 'O2'],
    ],
    products: [[2, 'NO']],
    dH: 180.58,
    use: 'Blitz und Motor: endotherm',
    depth: 'einstieg',
  },
  {
    id: 'stickstoffdioxid',
    name: 'Braunes Gas',
    group: 'synthese',
    reactants: [
      [2, 'NO'],
      [1, 'O2'],
    ],
    products: [[2, 'NO2']],
    dH: -114.38,
    use: 'Abgase, Smog',
    depth: 'einstieg',
  },
  {
    id: 'distickstofftetroxid',
    name: 'NO₂ und N₂O₄',
    group: 'gleichgewicht',
    reactants: [[2, 'NO2']],
    products: [[1, 'N2O4']],
    equilibrium: true,
    dH: -57.12,
    use: 'Farbe zeigt die Lage des Gleichgewichts',
    depth: 'einstieg',
  },
  {
    id: 'iodwasserstoff',
    name: 'Iodwasserstoff',
    group: 'gleichgewicht',
    reactants: [
      [1, 'H2'],
      [1, 'I2(g)'],
    ],
    products: [[2, 'HI']],
    equilibrium: true,
    dH: -9.42,
    use: 'Druck ändert nichts an der Lage',
    depth: 'einstieg',
  },
  {
    id: 'wasserstoffperoxid',
    name: 'Wasserstoffperoxid zerfällt',
    group: 'zersetzung',
    reactants: [[2, 'H2O2(l)']],
    products: [
      [2, 'H2O(l)'],
      [1, 'O2'],
    ],
    dH: -196.1,
    use: 'Katalysator, Elefantenzahnpasta',
    depth: 'einstieg',
  },
  {
    id: 'elektrolyse',
    name: 'Wasser zerlegen',
    group: 'zersetzung',
    reactants: [[2, 'H2O(l)']],
    products: [
      [2, 'H2'],
      [1, 'O2'],
    ],
    dH: 571.66,
    use: 'Elektrolyse, grüner Wasserstoff',
    depth: 'einstieg',
  },
  {
    id: 'neutralisation',
    name: 'Neutralisation',
    group: 'wasser',
    reactants: [
      [1, 'H+'],
      [1, 'OH-'],
    ],
    products: [[1, 'H2O(l)']],
    dH: -55.815,
    use: 'Säure trifft Lauge',
    depth: 'vertiefung',
  },
  {
    id: 'silberchlorid',
    name: 'Silberchlorid fällt aus',
    group: 'wasser',
    reactants: [
      [1, 'Ag+'],
      [1, 'Cl-'],
    ],
    products: [[1, 'AgCl']],
    dH: -65.72,
    use: 'Nachweis von Chlorid',
    depth: 'vertiefung',
  },
  {
    id: 'kuehlkompresse',
    name: 'Ammoniumnitrat löst sich',
    group: 'wasser',
    reactants: [[1, 'NH4NO3']],
    products: [
      [1, 'NH4+'],
      [1, 'NO3-'],
    ],
    dH: 28.06,
    use: 'Kühlkompresse',
    depth: 'vertiefung',
  },
  {
    id: 'calciumchlorid',
    name: 'Calciumchlorid löst sich',
    group: 'wasser',
    reactants: [[1, 'CaCl2']],
    products: [
      [1, 'Ca2+'],
      [2, 'Cl-'],
    ],
    dH: -81.36,
    use: 'wird warm, Gegenstück zur Kühlkompresse',
    depth: 'vertiefung',
  },
  {
    id: 'kochsalz-loesen',
    name: 'Kochsalz löst sich',
    group: 'wasser',
    reactants: [[1, 'NaCl']],
    products: [
      [1, 'Na+'],
      [1, 'Cl-'],
    ],
    dH: 3.7,
    use: 'fast keine Wärme',
    depth: 'vertiefung',
  },
  {
    id: 'natronlauge',
    name: 'Natriumhydroxid löst sich',
    group: 'wasser',
    reactants: [[1, 'NaOH']],
    products: [
      [1, 'Na+'],
      [1, 'OH-'],
    ],
    dH: -44.425,
    use: 'wird heiß',
    depth: 'vertiefung',
  },
  {
    id: 'hydrierung',
    name: 'Ethen wird hydriert',
    group: 'organik',
    reactants: [
      [1, 'C2H4'],
      [1, 'H2'],
    ],
    products: [[1, 'C2H6']],
    dH: -136.47,
    use: 'Fetthärtung, Katalysator',
    depth: 'einstieg',
  },
  {
    id: 'methanol',
    name: 'Methanol aus Synthesegas',
    group: 'organik',
    reactants: [
      [1, 'CO'],
      [2, 'H2'],
    ],
    products: [[1, 'CH3OH(l)']],
    dH: -128.67,
    use: 'Grundstoff der Chemie',
    depth: 'einstieg',
  },
];

export function reactionById(id: string): Reaction | undefined {
  return REACTIONS.find((r) => r.id === id);
}

/** Reaktionsenthalpie aus den Bildungsenthalpien: Produkte minus Edukte */
export function reactionEnthalpy(r: Reaction): number {
  const sum = (side: Reaction['reactants']) =>
    side.reduce((s, [n, id]) => s + n * substanceById(id).dHf, 0);
  return sum(r.products) - sum(r.reactants);
}

/** Reaktionsentropie in J/(mol·K), wenn für alle Stoffe belegt */
export function reactionEntropy(r: Reaction): number | null {
  let total = 0;
  for (const [sign, side] of [
    [1, r.products],
    [-1, r.reactants],
  ] as const) {
    for (const [n, id] of side) {
      const s = substanceById(id).s;
      if (s === undefined) return null;
      total += sign * n * s;
    }
  }
  return total;
}

/** Die Gleichung ohne Zahlen, zum Ausgleichen */
export function equationOf(r: Reaction): Equation {
  const species = (side: Reaction['reactants']) =>
    side.map(([, id]) => {
      const s = substanceById(id);
      return { formula: s.formula, charge: s.charge };
    });
  return { reactants: species(r.reactants), products: species(r.products) };
}
