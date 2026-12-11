/**
 * Stoffe für die Mol-Waage (Kapitel 7): Formel, Name und was ein Teilchen ist. Die molare
 * Masse rechnet die Werkbank aus den Atommassen des Periodensystems.
 */

export type ParticleKind = 'molekuel' | 'formeleinheit' | 'atom';

export interface WeighSubstance {
  id: string;
  name: string;
  formula: string;
  kind: ParticleKind;
  /** Für den Alltag: wie viel Gramm etwas Bekanntes wiegt */
  everyday?: string;
}

export const WEIGH_SUBSTANCES: readonly WeighSubstance[] = [
  { id: 'wasser', name: 'Wasser', formula: 'H2O', kind: 'molekuel', everyday: 'ein Schluck' },
  {
    id: 'saccharose',
    name: 'Zucker (Saccharose)',
    formula: 'C12H22O11',
    kind: 'molekuel',
    everyday: 'ein Würfelzucker wiegt rund 3 g',
  },
  { id: 'glucose', name: 'Traubenzucker (Glucose)', formula: 'C6H12O6', kind: 'molekuel' },
  { id: 'kochsalz', name: 'Kochsalz', formula: 'NaCl', kind: 'formeleinheit' },
  { id: 'ethanol', name: 'Ethanol', formula: 'C2H5OH', kind: 'molekuel' },
  { id: 'kohlenstoffdioxid', name: 'Kohlenstoffdioxid', formula: 'CO2', kind: 'molekuel' },
  { id: 'sauerstoff', name: 'Sauerstoff', formula: 'O2', kind: 'molekuel' },
  { id: 'wasserstoff', name: 'Wasserstoff', formula: 'H2', kind: 'molekuel' },
  { id: 'ammoniak', name: 'Ammoniak', formula: 'NH3', kind: 'molekuel' },
  { id: 'koffein', name: 'Koffein', formula: 'C8H10N4O2', kind: 'molekuel' },
  { id: 'kalk', name: 'Kalk (Calciumcarbonat)', formula: 'CaCO3', kind: 'formeleinheit' },
  { id: 'eisen', name: 'Eisen', formula: 'Fe', kind: 'atom' },
  { id: 'aluminium', name: 'Aluminium', formula: 'Al', kind: 'atom' },
  { id: 'gold', name: 'Gold', formula: 'Au', kind: 'atom' },
  { id: 'kohlenstoff', name: 'Kohlenstoff (Grafit)', formula: 'C', kind: 'atom' },
];

export function weighById(id: string): WeighSubstance | undefined {
  return WEIGH_SUBSTANCES.find((s) => s.id === id);
}

export const KIND_LABEL: Record<ParticleKind, { one: string; many: string }> = {
  molekuel: { one: 'Molekül', many: 'Moleküle' },
  formeleinheit: { one: 'Formeleinheit', many: 'Formeleinheiten' },
  atom: { one: 'Atom', many: 'Atome' },
};
