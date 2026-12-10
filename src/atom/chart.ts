/**
 * Nuklidkarte als Landschaft: jeder bekannte Atomkern eine Säule, Neutronen nach rechts,
 * Protonen nach oben. Je stabiler ein Kern, desto tiefer liegt er; so wird das Tal der
 * Stabilität sichtbar. Reine Rechnung, ohne Three.js.
 */
import type { Isotope, IsotopeTable } from '../data/isotopes';
import { daughter, decayKind } from '../data/isotopes';

/** Kantenlänge einer Zelle in Szeneneinheiten */
export const CHART_CELL = 0.5;
/** Höhe der kürzestlebigen bzw. am schwächsten gebundenen Kerne */
export const CHART_MAX_HEIGHT = 3.5;
/** Boden des Tals: auch die stabilsten Kerne sind etwas zu sehen */
export const CHART_FLOOR = 0.1;
/** Mitte der Karte (Neutronen, Protonen), damit sie um den Ursprung liegt */
export const CHART_CENTER = { n: 89, z: 59 } as const;

/** Magische Zahlen: Kerne mit so vielen Protonen oder Neutronen sind besonders fest */
export const MAGIC_NUMBERS = [2, 8, 20, 28, 50, 82, 126] as const;

/** Vorhergesagte Insel der Stabilität: Flerovium-298, noch nie erzeugt */
export const ISLAND = { z: 114, n: 184 } as const;

export type ChartMode = 'halbwertszeit' | 'bindung';

export type DecayGroupId =
  | 'stabil'
  | 'beta-'
  | 'beta+'
  | 'alpha'
  | 'spaltung'
  | 'teilchen'
  | 'sonst';

export interface DecayGroup {
  id: DecayGroupId;
  label: string;
  /** Kurzzeichen für die Legende */
  symbol: string;
  color: string;
}

/**
 * Farben wie auf gedruckten Nuklidkarten, wo es geht. Jedes Paar, das auf der Karte
 * aneinanderstößt, ist auf dunklem Grund auch bei Farbschwäche unterscheidbar geprüft.
 */
export const DECAY_GROUPS: readonly DecayGroup[] = [
  { id: 'stabil', label: 'stabil', symbol: '●', color: '#f2f2f2' },
  { id: 'beta-', label: 'Beta-minus', symbol: 'β⁻', color: '#338ced' },
  { id: 'beta+', label: 'Beta-plus, Elektroneneinfang', symbol: 'β⁺', color: '#e24d8b' },
  { id: 'alpha', label: 'Alpha', symbol: 'α', color: '#d28e05' },
  { id: 'spaltung', label: 'Spaltung', symbol: 'SF', color: '#9887ef' },
  { id: 'teilchen', label: 'Proton oder Neutron fliegt heraus', symbol: 'p n', color: '#0aac23' },
  { id: 'sonst', label: 'unbekannt oder selten', symbol: '?', color: '#6b7280' },
];

const GROUP_BY_ID = new Map(DECAY_GROUPS.map((g) => [g.id, g]));

export function decayGroupInfo(id: DecayGroupId): DecayGroup {
  return GROUP_BY_ID.get(id) as DecayGroup;
}

/** Häufigste Zerfallsart; ohne Anteile die erste, wie die IAEA sie nennt */
export function mainDecay(iso: Isotope): string | null {
  let best: { mode: string; percent: number | null } | undefined;
  for (const d of iso.decays) {
    if (!best || (d.percent ?? -1) > (best.percent ?? -1)) best = d;
  }
  return best?.mode ?? null;
}

export function decayGroup(iso: Isotope): DecayGroupId {
  if (iso.stable) return 'stabil';
  const mode = mainDecay(iso)?.toUpperCase();
  if (!mode) return 'sonst';
  if (mode === 'SF' || mode.endsWith('SF')) return 'spaltung';
  if (mode === 'A') return 'alpha';
  if (['P', '2P', 'N', '2N'].includes(mode)) return 'teilchen';
  const change = decayKind(mode).change;
  if (!change) return 'sonst';
  if (mode.startsWith('B-') || mode === '2B-') return 'beta-';
  if (change.dz < 0) return 'beta+';
  return 'sonst';
}

/** Kürzeste und längste Halbwertszeit der Skala (s): eine Nanosekunde bis 10¹⁸ s */
const LOG_MIN = -9;
const LOG_MAX = 18;

/**
 * Stabilität 0 bis 1 nach Halbwertszeit, logarithmisch: 1 = stabil oder länger als das
 * Alter des Universums, 0 = kürzer als eine Nanosekunde oder unbekannt
 */
export function halfLifeLevel(iso: Isotope): number {
  if (iso.stable) return 1;
  if (iso.halfLife === null || iso.halfLife <= 0) return 0;
  const t = (Math.log10(iso.halfLife) - LOG_MIN) / (LOG_MAX - LOG_MIN);
  return Math.min(1, Math.max(0, t));
}

/**
 * Skala der Bindungsenergie je Nukleon (keV). Fast alle Kerne liegen zwischen 7 und 8,8 MeV;
 * darunter wird nicht mehr unterschieden, damit die Unterschiede im Tal sichtbar bleiben.
 */
export const BINDING_RANGE = { min: 6500, max: 8800 } as const;

/** Bindungsenergie je Nukleon von 0 (6,5 MeV und weniger) bis 1 (8,8 MeV); 0 ohne Messwert */
export function bindingLevel(iso: Isotope): number {
  if (iso.a === 1 || iso.binding === null) return 0;
  const t = (iso.binding - BINDING_RANGE.min) / (BINDING_RANGE.max - BINDING_RANGE.min);
  return Math.min(1, Math.max(0, t));
}

export function levelOf(iso: Isotope, mode: ChartMode): number {
  return mode === 'halbwertszeit' ? halfLifeLevel(iso) : bindingLevel(iso);
}

/** Säulenhöhe: je stabiler bzw. fester gebunden, desto tiefer. So entsteht das Tal. */
export function chartHeight(level: number): number {
  return CHART_FLOOR + (1 - level) * (CHART_MAX_HEIGHT - CHART_FLOOR);
}

/** Mitte einer Zelle in der Ebene der Karte: x nach rechts mit N, y nach oben mit Z */
export function chartPosition(z: number, n: number): [number, number] {
  return [(n - CHART_CENTER.n) * CHART_CELL, (z - CHART_CENTER.z) * CHART_CELL];
}

/** Alle Kerne der Tabelle in fester Reihenfolge: nach Z, dann nach N */
export function chartNuclides(table: IsotopeTable): Isotope[] {
  return [...table.keys()]
    .sort((a, b) => a - b)
    .flatMap((z) => [...(table.get(z) ?? [])].sort((a, b) => a.n - b.n));
}

export function findNuclide(table: IsotopeTable, z: number, n: number): Isotope | undefined {
  return table.get(z)?.find((i) => i.n === n);
}

export interface ChainStep {
  iso: Isotope;
  /** Zerfallsart, mit der es zum nächsten Kern weitergeht; `null` am Ende */
  mode: string | null;
}

/**
 * Zerfallsreihe: Vom Kern aus immer der häufigsten Zerfallsart folgen, bis ein stabiler
 * Kern erreicht ist, die Daten enden oder der Kern sich spaltet
 */
export function decayChain(table: IsotopeTable, start: Isotope, limit = 40): ChainStep[] {
  const steps: ChainStep[] = [];
  let iso: Isotope | undefined = start;
  while (iso && steps.length < limit) {
    const mode: string | null = iso.stable ? null : mainDecay(iso);
    const next: { z: number; n: number } | null = mode ? daughter(iso, mode) : null;
    const found: Isotope | undefined = next ? findNuclide(table, next.z, next.n) : undefined;
    steps.push({ iso, mode: found ? mode : null });
    iso = found;
  }
  return steps;
}

/** Nachbarkern beim Wandern mit den Pfeiltasten: gleiche Neutronenzahl, sonst der nächste */
export function neighborNuclide(
  table: IsotopeTable,
  from: Isotope,
  dz: number,
  dn: number,
): Isotope | undefined {
  if (dz === 0) return findNuclide(table, from.z, from.n + dn);
  const list = table.get(from.z + dz);
  if (!list || list.length === 0) return undefined;
  return list.reduce((best, i) => (Math.abs(i.n - from.n) < Math.abs(best.n - from.n) ? i : best));
}
