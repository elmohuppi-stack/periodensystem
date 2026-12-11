/**
 * Wie aus Metall und Nichtmetall ein Salz wird: die Energietreppe (Born-Haber-Kreisprozess).
 *
 * Vom Metall und dem Gas aus Molekülen geht es in Schritten zu einzelnen Ionen und dann ins
 * Gitter. Jeder Schritt hat eine gemessene Enthalpie, nur die Gitterenergie nicht: Man kann
 * sie nicht direkt messen. Sie ergibt sich aus der Treppe, weil der ganze Weg genauso viel
 * Energie bringt wie die direkte Bildung des Salzes (Satz von Hess).
 *
 * Quellen:
 * - Kochsalz: NIST Chemistry WebBook. Bildungsenthalpien von Na(g) 107,5 kJ/mol (CODATA),
 *   Cl(g) 121,301 kJ/mol (CODATA), NaCl(s) −411,12 kJ/mol (Chase 1998); Ionisierungsenergie
 *   von Na 5,13908 eV, Elektronenaffinität von Cl 3,6131 eV. Die Energien in eV gelten bei
 *   0 K; die kleinen Wärmekorrekturen auf 25 °C (wenige kJ/mol) lassen wir weg, wie die
 *   Schulbücher.
 * - Caesiumfluorid: OpenStax Chemistry 2e, Abschnitt 7.5 (dort durchgerechnet).
 */

/** 1 eV je Teilchen in kJ/mol */
export const EV_IN_KJ_PER_MOL = 96.485332;

export type StepId = 'sublimation' | 'ionisierung' | 'spaltung' | 'affinitaet';

export interface CycleStep {
  id: StepId;
  /** Enthalpie des Schritts in kJ/mol; positiv kostet, negativ bringt Energie */
  value: number;
}

export interface Salt {
  id: 'NaCl' | 'CsF';
  formula: string;
  name: string;
  metal: string;
  nonmetal: string;
  /** Molekülformel des Nichtmetalls als Gas */
  gas: string;
  steps: readonly CycleStep[];
  /** Bildungsenthalpie des Salzes aus den Elementen, kJ/mol */
  formation: number;
  /** Ionenradien von Kation und Anion in pm (Shannon 1976, Koordinationszahl 6) */
  ionRadii: readonly [number, number];
  source: string;
}

export const SALTS: readonly Salt[] = [
  {
    id: 'NaCl',
    formula: 'NaCl',
    name: 'Natriumchlorid (Kochsalz)',
    metal: 'Na',
    nonmetal: 'Cl',
    gas: 'Cl₂',
    steps: [
      { id: 'sublimation', value: 107.5 },
      { id: 'ionisierung', value: 5.13908 * EV_IN_KJ_PER_MOL },
      { id: 'spaltung', value: 121.301 },
      { id: 'affinitaet', value: -3.6131 * EV_IN_KJ_PER_MOL },
    ],
    formation: -411.12,
    ionRadii: [102, 181],
    source: 'NIST Chemistry WebBook',
  },
  {
    id: 'CsF',
    formula: 'CsF',
    name: 'Caesiumfluorid',
    metal: 'Cs',
    nonmetal: 'F',
    gas: 'F₂',
    steps: [
      { id: 'sublimation', value: 76.5 },
      { id: 'ionisierung', value: 375.7 },
      { id: 'spaltung', value: 79.4 },
      { id: 'affinitaet', value: -328.2 },
    ],
    formation: -553.5,
    ionRadii: [167, 133],
    source: 'OpenStax Chemistry 2e, Abschnitt 7.5',
  },
];

export function saltById(id: string): Salt | undefined {
  const key = id.toLowerCase();
  return SALTS.find((s) => s.id.toLowerCase() === key);
}

/** Gitterenergie in kJ/mol (positiv): so viel bringt es, wenn die Ionen das Gitter bilden */
export function latticeEnergy(salt: Salt): number {
  const up = salt.steps.reduce((sum, s) => sum + s.value, 0);
  return up - salt.formation;
}

/**
 * Höhe der Treppe nach jedem Schritt, ausgehend von 0 für Metall und Gas. Das letzte Glied
 * ist das Gitter; es endet bei der Bildungsenthalpie.
 */
export function levels(salt: Salt): number[] {
  const out = [0];
  let level = 0;
  for (const step of salt.steps) {
    level += step.value;
    out.push(level);
  }
  out.push(level - latticeEnergy(salt));
  return out;
}

/** Energie, die nötig ist, um aus Metall und Gas einzelne Ionen zu machen */
export function costOfIons(salt: Salt): number {
  return salt.steps.reduce((sum, s) => sum + s.value, 0);
}
