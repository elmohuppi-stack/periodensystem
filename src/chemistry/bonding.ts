/**
 * Welche Bindung gehen zwei Elemente ein? Reine Rechnung ohne Three.js.
 *
 * Das Urteil folgt der Regel des Schulbuchs:
 *   Metall + Metall           → Metallbindung
 *   Metall + Nichtmetall      → Ionenbindung
 *   Nichtmetall + Nichtmetall → Elektronenpaarbindung, polar oder unpolar nach der
 *                               Differenz der Elektronegativitäten
 * Halbmetalle binden mit Nichtmetallen und untereinander wie Nichtmetalle, mit Metallen
 * liegen sie zwischen Metall- und Elektronenpaarbindung. Dorthin gehört auch ein Metall
 * mit einem Nichtmetall fast gleicher Elektronegativität (Wolframcarbid).
 *
 * Daneben steht die Faustregel der Elektronegativität (unter etwa 0,4 unpolar, über etwa
 * 1,7 ionisch). Wo beide Regeln verschieden urteilen, sagt das Ergebnis es, statt es zu
 * verstecken: Fluorwasserstoff liegt über 1,7 und ist trotzdem kovalent, Natriumhydrid
 * liegt darunter und ist trotzdem ein Salz.
 *
 * Das Bindungsdreieck (Van Arkel und Ketelaar) trägt den Mittelwert gegen die Differenz
 * der Elektronegativität auf. Mit den Pauling-Werten trennt es manche Paare nicht (Gold
 * 2,54 und Kohlenstoff 2,55), darum zeigt es nur den fließenden Übergang, das Urteil
 * kommt aus der Regel oben.
 */
import type { CategoryId, ChemElement } from '../data/elements';

/** Grenzen der Faustregel; die Bücher nennen leicht verschiedene Werte */
export const UNPOLAR_BELOW = 0.4;
export const IONIC_ABOVE = 1.7;

export type ElementKind = 'metall' | 'halbmetall' | 'nichtmetall' | 'edelgas';

const KIND_OF: Record<CategoryId, ElementKind> = {
  alkali: 'metall',
  erdalkali: 'metall',
  'f-block': 'metall',
  uebergang: 'metall',
  hauptgruppenmetall: 'metall',
  halbmetall: 'halbmetall',
  nichtmetall: 'nichtmetall',
  edelgas: 'edelgas',
};

export function elementKind(element: Pick<ChemElement, 'category'>): ElementKind {
  return KIND_OF[element.category];
}

export type BondKind =
  | 'metallisch'
  | 'ionisch'
  | 'polar'
  | 'unpolar'
  /** Elektronenpaarbindung, deren Polarität sich mangels Elektronegativität nicht angeben lässt */
  | 'kovalent'
  /** Halbmetall mit Metall: zwischen Metall- und Elektronenpaarbindung */
  | 'uebergang'
  | 'edelgas';

export type Zone = 'unpolar' | 'polar' | 'ionisch';

type Bondable = Pick<ChemElement, 'symbol' | 'name' | 'category' | 'electronegativity'>;

export interface BondVerdict {
  kind: BondKind;
  /** Betrag der Differenz der Elektronegativitäten; `null`, wenn ein Wert fehlt */
  deltaEN: number | null;
  /** Mittelwert der Elektronegativitäten, für das Dreieck */
  meanEN: number | null;
  /** Zone nach der Faustregel, `null` ohne Differenz */
  zone: Zone | null;
  /** Das Atom, das die Bindungselektronen stärker anzieht (δ−); `null` bei Gleichstand */
  negative: 0 | 1 | null;
  /** Ionischer Anteil nach Pauling, 0 bis 1 */
  ionicCharacter: number | null;
  /** Wenn die Faustregel anders urteilt als die Regel nach Metall und Nichtmetall */
  ruleConflict: boolean;
}

export function zoneOf(deltaEN: number): Zone {
  if (deltaEN < UNPOLAR_BELOW) return 'unpolar';
  if (deltaEN > IONIC_ABOVE) return 'ionisch';
  return 'polar';
}

/** Ionischer Anteil einer Bindung nach Pauling: 1 − e^(−ΔEN²/4) */
export function ionicCharacter(deltaEN: number): number {
  return 1 - Math.exp(-(deltaEN * deltaEN) / 4);
}

function round2(value: number): number {
  return Math.round(value * 100) / 100;
}

export function bondVerdict(a: Bondable, b: Bondable): BondVerdict {
  const ka = elementKind(a);
  const kb = elementKind(b);
  const enA = a.electronegativity;
  const enB = b.electronegativity;
  const known = enA !== null && enB !== null;
  // Auf zwei Stellen gerundet wie die Tabellenwerte, damit 3,16 − 2,2 nicht 0,9600000001 ist
  const deltaEN = known ? round2(Math.abs(enA - enB)) : null;
  const meanEN = known ? round2((enA + enB) / 2) : null;
  const zone = deltaEN === null ? null : zoneOf(deltaEN);
  const negative = !known || enA === enB ? null : enA > enB ? 0 : 1;

  let kind: BondKind;
  const kinds = new Set([ka, kb]);
  if (kinds.has('edelgas')) kind = 'edelgas';
  else if (ka === 'metall' && kb === 'metall') kind = 'metallisch';
  // Metall und Nichtmetall mit fast gleicher Elektronegativität (Wolfram und Kohlenstoff):
  // kein Salz, sondern ein Übergang
  else if (kinds.has('metall') && kinds.has('nichtmetall'))
    kind = zone === 'unpolar' ? 'uebergang' : 'ionisch';
  else if (kinds.has('metall')) kind = 'uebergang';
  else if (zone === null) kind = 'kovalent';
  else kind = zone === 'unpolar' ? 'unpolar' : 'polar';

  // Die Faustregel spricht nur über Paare aus Metall und Nichtmetall oder zwei Nichtmetallen
  const ruleConflict =
    zone !== null &&
    ((kind === 'ionisch' && zone !== 'ionisch') ||
      ((kind === 'polar' || kind === 'unpolar') && zone === 'ionisch'));

  return {
    kind,
    deltaEN,
    meanEN,
    zone,
    negative,
    ionicCharacter: deltaEN === null ? null : ionicCharacter(deltaEN),
    ruleConflict,
  };
}

export const BOND_LABEL: Record<BondKind, string> = {
  metallisch: 'Metallbindung',
  ionisch: 'Ionenbindung',
  polar: 'polare Elektronenpaarbindung',
  unpolar: 'unpolare Elektronenpaarbindung',
  kovalent: 'Elektronenpaarbindung',
  uebergang: 'Übergang zwischen Metall- und Elektronenpaarbindung',
  edelgas: 'keine feste Bindung',
};

/**
 * Wo die Bindungselektronen sitzen, von −1 (ganz beim ersten Atom) über 0 (Mitte) bis +1
 * (ganz beim zweiten). Folgt dem ionischen Anteil; bei einer Ionenbindung sitzen sie
 * mindestens zu 85 % beim Anion, auch wenn die Faustregel weniger sagt.
 */
export function cloudShift(verdict: BondVerdict): number {
  if (verdict.negative === null || verdict.ionicCharacter === null) return 0;
  let share = verdict.ionicCharacter;
  if (verdict.kind === 'ionisch') share = Math.max(share, 0.85);
  if (verdict.kind === 'polar' || verdict.kind === 'unpolar' || verdict.kind === 'kovalent') {
    share = Math.min(share, 0.7);
  }
  return verdict.negative === 0 ? -share : share;
}

/**
 * Ein Partner, der zu einem Element passt, wenn nur eines verlinkt ist: Metalle mit
 * Chlor (ein Salz), Nichtmetalle und Halbmetalle mit Wasserstoff, Wasserstoff und
 * Edelgase mit Chlor bzw. sich selbst.
 */
export function defaultPartner(element: Pick<ChemElement, 'symbol' | 'category'>): string {
  const kind = elementKind(element);
  if (kind === 'edelgas') return element.symbol;
  if (kind === 'metall') return 'Cl';
  if (element.symbol === 'H') return 'Cl';
  return 'H';
}

/** Ecken des Bindungsdreiecks: Caesium, Fluor und Caesiumfluorid */
export const TRIANGLE = {
  metallisch: { mean: 0.79, delta: 0 },
  kovalent: { mean: 3.98, delta: 0 },
  ionisch: { mean: 2.385, delta: 3.19 },
} as const;

/**
 * Anteile der drei Ecken an einem Punkt des Dreiecks (baryzentrische Koordinaten), auf
 * das Dreieck beschnitten. Für die stufenlose Färbung.
 */
export function triangleWeights(
  mean: number,
  delta: number,
): { metallisch: number; ionisch: number; kovalent: number } {
  const { metallisch: m, kovalent: k, ionisch: i } = TRIANGLE;
  const ionisch = Math.min(1, Math.max(0, delta / i.delta));
  // Auf der Höhe `delta` reicht das Dreieck von links nach rechts …
  const left = m.mean + (i.mean - m.mean) * ionisch;
  const right = k.mean + (i.mean - k.mean) * ionisch;
  const rest = 1 - ionisch;
  const t = right > left ? Math.min(1, Math.max(0, (mean - left) / (right - left))) : 0.5;
  return { metallisch: rest * (1 - t), kovalent: rest * t, ionisch };
}
