/**
 * Moleküle für Pfeile und Ladungsfläche. Alle Moleküle der Galerie gehen; für die Pfeile
 * kommen drei Teilchen dazu, die der Plan als Prüfstein nennt und die nicht in der Galerie
 * stehen. Sie faltet OpenChemLib im Worker.
 */
export interface ExtraProbe {
  id: string;
  name: string;
  formula: string;
  smiles: string;
}

export const EXTRA_PROBES: readonly ExtraProbe[] = [
  { id: 'tetrachlormethan', name: 'Tetrachlormethan', formula: 'CCl₄', smiles: 'ClC(Cl)(Cl)Cl' },
  { id: 'dichlormethan', name: 'Dichlormethan', formula: 'CH₂Cl₂', smiles: 'ClCCl' },
  { id: 'bortrifluorid', name: 'Bortrifluorid', formula: 'BF₃', smiles: 'FB(F)F' },
];

export function extraProbe(id: string): ExtraProbe | undefined {
  return EXTRA_PROBES.find((p) => p.id === id);
}

/** Vorschläge oben in der Auswahl, in dieser Reihenfolge */
export const PROBE_SUGGESTIONS: readonly string[] = [
  'kohlenstoffdioxid',
  'wasser',
  'ammoniak',
  'methan',
  'chlorwasserstoff',
  'tetrachlormethan',
  'dichlormethan',
  'bortrifluorid',
  'schwefeldioxid',
  'methanal',
  'ethanol',
  'kohlenstoffmonoxid',
];

export const SURFACE_SUGGESTIONS: readonly string[] = [
  'wasser',
  'ammoniak',
  'methan',
  'chlorwasserstoff',
  'ethanol',
  'essigsaeure',
  'aceton',
  'harnstoff',
  'schwefelsaeure',
  'benzol',
  'glycin',
  'kohlenstoffmonoxid',
];
