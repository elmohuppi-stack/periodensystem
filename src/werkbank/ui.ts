/** Gemeinsame Klassen der Werkbank, im Stil des Periodensystems */
const focus = 'focus-visible:outline-2 focus-visible:outline-blue-400';

export const chip = `rounded-lg bg-white/10 px-2.5 py-1 text-xs font-semibold text-gray-200 transition-colors hover:bg-white/20 ${focus}`;
export const chipActive = `rounded-lg bg-sky-500/30 px-2.5 py-1 text-xs font-semibold text-sky-50 ring-1 ring-sky-300/60 ${focus}`;
export const panel = 'rounded-2xl border border-white/10 bg-[#0f0f2e]/80 p-3 backdrop-blur-xl';

/** Farben der drei Ecken des Bindungsdreiecks (Palette des Periodensystems, dunkel geprüft) */
export const BOND_COLORS = {
  metallisch: '#d28e05',
  ionisch: '#e24d8b',
  kovalent: '#338ced',
} as const;

/** Farbe der Elektronenwolke */
export const CLOUD_COLOR = '#9fd4ff';

/**
 * Atomfarben wie im Schulbuch (Wasserstoff weiß, Kohlenstoff grau, Sauerstoff rot,
 * Stickstoff blau, Chlor grün), angelehnt an das Farbschema von Jmol. Andere Elemente
 * tragen die Farbe ihrer Gruppe aus dem Periodensystem.
 */
export const ATOM_COLORS: Record<string, string> = {
  H: '#f2f2f2',
  C: '#7a7a7a',
  N: '#3b6fe0',
  O: '#e8413c',
  F: '#9be37a',
  Cl: '#38c25a',
  Br: '#a62929',
  I: '#940094',
  S: '#e6c829',
  P: '#ff8000',
  Li: '#cc80ff',
  Na: '#ab5cf2',
  K: '#8f40d4',
  Cs: '#7a3fbf',
  Fe: '#e06633',
  Cu: '#c88033',
  Zn: '#7d80b0',
  Ag: '#c0c0c0',
  Au: '#ffd123',
  He: '#d9ffff',
  Ne: '#b3e3f5',
};

/** Kovalenzradien in Å, für die Größe der Kugeln in der Mulde */
export const COVALENT_RADIUS: Record<string, number> = {
  H: 0.31,
  O: 0.66,
  N: 0.71,
  F: 0.57,
  Cl: 1.02,
};
