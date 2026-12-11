/**
 * Die Bindung als Mulde: Energie zweier Atome über ihrem Abstand, als Morse-Kurve
 *
 *   V(r) = D · (1 − e^(−a (r − rₑ)))² − D
 *
 * Null heißt: Die Atome sind weit getrennt. Die Mulde liegt bei der Bindungslänge rₑ und
 * ist D tief. Ihre Breite a folgt aus der Schwingung des Moleküls: Die Krümmung im
 * Minimum ist die Federkonstante k = 2 D a², und k = μ ω².
 *
 * Quellen:
 * - Bindungslänge rₑ und Schwingung ω̃ₑ: NIST Chemistry WebBook, Konstanten zweiatomiger
 *   Moleküle (nach Huber und Herzberg), für ¹H, ¹⁹F, ³⁵Cl, ¹⁶O und ¹⁴N.
 * - Tiefe D: Bindungsenthalpie aus OpenStax Chemistry 2e, Abschnitt 7.5. Das ist eine
 *   Näherung: Die Tiefe der Mulde liegt etwas tiefer als die Energie, die man zum
 *   Trennen braucht (Nullpunktsenergie), und eine Bindungsenthalpie ist teils ein
 *   Mittelwert. Für den Vergleich der Moleküle reicht das.
 *
 * Einheiten: Abstand in Å, Energie in kJ/mol, Masse in g/mol. Daraus ergibt sich als
 * Zeiteinheit √(g/mol · Å² / (kJ/mol)) = 10⁻¹³ s = 0,1 ps.
 */

/** Lichtgeschwindigkeit in cm je Zeiteinheit (0,1 ps) */
const C_CM_PER_UNIT = 2.99792458e10 * 1e-13;

/** Atommassen der häufigsten Isotope in u (NIST) */
const ISOTOPE_MASS = {
  H: 1.00782503207,
  F: 18.99840316,
  Cl: 34.968852682,
  O: 15.99491461956,
  N: 14.0030740048,
} as const;

type Atom = keyof typeof ISOTOPE_MASS;

export interface Diatomic {
  id: 'H2' | 'HF' | 'HCl' | 'Cl2' | 'O2' | 'N2';
  /** Formel mit tiefgestellten Ziffern */
  formula: string;
  name: string;
  atoms: readonly [Atom, Atom];
  /** 1, 2 oder 3 */
  order: 1 | 2 | 3;
  /** Bindungslänge in Å */
  re: number;
  /** Schwingung in cm⁻¹ */
  we: number;
  /** Tiefe der Mulde (≈ Bindungsenthalpie) in kJ/mol */
  depth: number;
}

export const DIATOMICS: readonly Diatomic[] = [
  {
    id: 'H2',
    formula: 'H₂',
    name: 'Wasserstoff',
    atoms: ['H', 'H'],
    order: 1,
    re: 0.74144,
    we: 4401.213,
    depth: 436,
  },
  {
    id: 'HF',
    formula: 'HF',
    name: 'Fluorwasserstoff',
    atoms: ['H', 'F'],
    order: 1,
    re: 0.916808,
    we: 4138.32,
    depth: 569,
  },
  {
    id: 'HCl',
    formula: 'HCl',
    name: 'Chlorwasserstoff',
    atoms: ['H', 'Cl'],
    order: 1,
    re: 1.274552,
    we: 2990.9463,
    depth: 432,
  },
  {
    id: 'Cl2',
    formula: 'Cl₂',
    name: 'Chlor',
    atoms: ['Cl', 'Cl'],
    order: 1,
    re: 1.9879,
    we: 559.72,
    depth: 243,
  },
  {
    id: 'O2',
    formula: 'O₂',
    name: 'Sauerstoff',
    atoms: ['O', 'O'],
    order: 2,
    re: 1.20752,
    we: 1580.193,
    depth: 498,
  },
  {
    id: 'N2',
    formula: 'N₂',
    name: 'Stickstoff',
    atoms: ['N', 'N'],
    order: 3,
    re: 1.097685,
    we: 2358.57,
    depth: 946,
  },
];

export function diatomicById(id: string): Diatomic | undefined {
  const key = id.toLowerCase();
  return DIATOMICS.find((d) => d.id.toLowerCase() === key);
}

/** Reduzierte Masse in g/mol */
export function reducedMass(d: Diatomic): number {
  const [m1, m2] = d.atoms.map((a) => ISOTOPE_MASS[a]) as [number, number];
  return (m1 * m2) / (m1 + m2);
}

/** Kreisfrequenz der Schwingung je Zeiteinheit (0,1 ps) */
export function angularFrequency(d: Diatomic): number {
  return 2 * Math.PI * C_CM_PER_UNIT * d.we;
}

/** Breite der Mulde a in Å⁻¹ */
export function morseWidth(d: Diatomic): number {
  const omega = angularFrequency(d);
  return Math.sqrt((reducedMass(d) * omega * omega) / (2 * d.depth));
}

/** Schwingungsdauer in Femtosekunden */
export function periodFs(d: Diatomic): number {
  return ((2 * Math.PI) / angularFrequency(d)) * 100;
}

/** Energie in kJ/mol beim Abstand r in Å */
export function morseEnergy(d: Diatomic, r: number): number {
  const e = Math.exp(-morseWidth(d) * (r - d.re));
  return d.depth * (1 - e) * (1 - e) - d.depth;
}

/** Kraft −dV/dr in kJ/(mol·Å); positiv heißt: drückt auseinander */
export function morseForce(d: Diatomic, r: number): number {
  const a = morseWidth(d);
  const e = Math.exp(-a * (r - d.re));
  return -2 * d.depth * a * (1 - e) * e;
}

/** Abstand, ab dem die Atome sich so stark abstoßen, dass die Kurve über `energy` steigt */
export function innerTurningPoint(d: Diatomic, energy: number): number {
  // V = E  ⇔  (1 − e)² = 1 + E/D  ⇔  e = 1 + √(1 + E/D)
  const root = Math.sqrt(Math.max(0, 1 + energy / d.depth));
  return d.re - Math.log(1 + root) / morseWidth(d);
}

export interface Motion {
  /** Abstand in Å */
  r: number;
  /** Geschwindigkeit des Abstands in Å je Zeiteinheit (0,1 ps) */
  v: number;
}

/**
 * Ein Zeitschritt der Bewegung (Velocity-Verlet), dt in Einheiten von 0,1 ps. Die
 * Gesamtenergie bleibt erhalten: Unter null schwingt das Molekül, ab null fliegen die
 * Atome auseinander.
 */
export function morseStep(d: Diatomic, state: Motion, dt: number): Motion {
  const mu = reducedMass(d);
  const a0 = morseForce(d, state.r) / mu;
  const r = state.r + state.v * dt + 0.5 * a0 * dt * dt;
  const a1 = morseForce(d, r) / mu;
  return { r, v: state.v + 0.5 * (a0 + a1) * dt };
}

/** Gesamtenergie in kJ/mol */
export function totalEnergy(d: Diatomic, state: Motion): number {
  return morseEnergy(d, state.r) + 0.5 * reducedMass(d) * state.v * state.v;
}

/**
 * Bindungsenthalpien in kJ/mol für den Vergleich von Einfach-, Doppel- und
 * Dreifachbindung (OpenStax Chemistry 2e, Abschnitt 7.5)
 */
export const BOND_ORDER_ENERGIES = [
  { atom: 'C', bonds: [345, 611, 837] },
  { atom: 'N', bonds: [160, 418, 946] },
] as const;
