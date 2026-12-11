/**
 * Ionen und Salzformeln, wie man sie in der Mittelstufe aus dem Periodensystem abliest:
 * Gruppe 1 gibt ein Elektron ab, Gruppe 2 zwei, Aluminium drei; Gruppe 17 nimmt eines auf,
 * Gruppe 16 zwei, Stickstoff drei. Die Formel ist das kleinste Verhältnis, in dem sich die
 * Ladungen aufheben.
 */
import { elements } from '../data/elements';
import { group } from '../layout/grid';

/** Metalle, deren Ionenladung die Gruppe verrät */
export const CATIONS: readonly number[] = [3, 11, 19, 12, 20, 56, 13];
/** Nichtmetalle, deren Ionenladung die Gruppe verrät */
export const ANIONS: readonly number[] = [9, 17, 35, 53, 8, 16, 7];

const ANION_NAME: Record<number, string> = {
  9: 'fluorid',
  17: 'chlorid',
  35: 'bromid',
  53: 'iodid',
  8: 'oxid',
  16: 'sulfid',
  7: 'nitrid',
};

/** Ladung des typischen Ions, `null`, wo die Gruppe sie nicht eindeutig sagt */
export function ionCharge(z: number): number | null {
  if (!CATIONS.includes(z) && !ANIONS.includes(z)) return null;
  const g = group(z);
  if (g === 1 || g === 2) return g;
  if (g === 13) return 3;
  if (g === 15) return -3;
  if (g === 16) return -2;
  if (g === 17) return -1;
  return null;
}

function gcd(a: number, b: number): number {
  return b === 0 ? a : gcd(b, a % b);
}

/** Wie viele Kationen und Anionen ergeben zusammen die Ladung null? Kleinstes Verhältnis */
export function saltRatio(cation: number, anion: number): [number, number] {
  const c = ionCharge(cation);
  const a = ionCharge(anion);
  if (c === null || a === null || c <= 0 || a >= 0)
    throw new Error(`Kein Salz: ${cation}/${anion}`);
  const g = gcd(c, -a);
  return [-a / g, c / g];
}

const SUB = '₀₁₂₃₄₅₆₇₈₉';
const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹';

function subscript(n: number): string {
  return n === 1 ? '' : [...String(n)].map((d) => SUB[Number(d)]).join('');
}

function symbol(z: number): string {
  return elements[z - 1]?.symbol ?? '?';
}

/** Formel mit tiefgestellten Ziffern, z. B. Al₂O₃ */
export function formulaOf(cation: number, nCation: number, anion: number, nAnion: number): string {
  return `${symbol(cation)}${subscript(nCation)}${symbol(anion)}${subscript(nAnion)}`;
}

export function saltFormula(cation: number, anion: number): string {
  const [nc, na] = saltRatio(cation, anion);
  return formulaOf(cation, nc, anion, na);
}

/** Name des Salzes, z. B. Aluminiumoxid */
export function saltName(cation: number, anion: number): string {
  return `${elements[cation - 1]?.name ?? '?'}${ANION_NAME[anion] ?? '?'}`;
}

/** Ion mit hochgestellter Ladung, z. B. Al³⁺ oder Cl⁻ */
export function ionLabel(z: number): string {
  const q = ionCharge(z);
  if (q === null) return symbol(z);
  const n = Math.abs(q);
  return `${symbol(z)}${n === 1 ? '' : SUP[n]}${q > 0 ? '⁺' : '⁻'}`;
}
