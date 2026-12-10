/**
 * Wo steht ein Element im Periodensystem? Reine Rechnung aus der Ordnungszahl, ohne
 * Three.js.
 *
 * Grundlage ist die lange Form mit 32 Spalten:
 *   Spalten 0–1   s-Block (Gruppen 1–2)
 *   Spalten 2–15  f-Block (Lanthanoide, Actinoide)
 *   Spalten 16–25 d-Block (Gruppen 3–12)
 *   Spalten 26–31 p-Block (Gruppen 13–18)
 * Gruppe 3 besteht damit aus Sc, Y, Lu und Lr, wie es die IUPAC 2021 empfiehlt. Die
 * f-Zeilen reichen von La bis Yb und von Ac bis No.
 */

/** Letzte Ordnungszahl jeder Periode */
const PERIOD_ENDS = [2, 10, 18, 36, 54, 86, 118] as const;

export const LONG_COLUMNS = 32;
export const PERIODS = PERIOD_ENDS.length;

export function period(z: number): number {
  const index = PERIOD_ENDS.findIndex((end) => z <= end);
  if (z < 1 || index < 0) throw new RangeError(`Keine Ordnungszahl: ${z}`);
  return index + 1;
}

function periodStart(p: number): number {
  return p === 1 ? 1 : (PERIOD_ENDS[p - 2] as number) + 1;
}

/** Spalte 0–31 in der langen Form */
export function longColumn(z: number): number {
  const p = period(z);
  const i = z - periodStart(p);
  if (p === 1) return z === 1 ? 0 : 31;
  if (p <= 3) return i < 2 ? i : 26 + (i - 2);
  if (p <= 5) return i < 2 ? i : 16 + (i - 2);
  return i;
}

/** Gruppe 1–18, `null` für die f-Block-Elemente La–Yb und Ac–No */
export function group(z: number): number | null {
  const c = longColumn(z);
  if (c < 2) return c + 1;
  if (c < 16) return null;
  return c - 13;
}

export type Block = 's' | 'p' | 'd' | 'f';

export function block(z: number): Block {
  if (z === 2) return 's'; // Helium steht über den Edelgasen, hat aber nur 1s²
  const c = longColumn(z);
  if (c < 2) return 's';
  if (c < 16) return 'f';
  if (c < 26) return 'd';
  return 'p';
}

/**
 * Zelle in der klassischen Form mit 18 Spalten: Zeile 0–6 für die Perioden, darunter
 * nach einer Leerzeile die beiden f-Zeilen (Zeile 8 und 9), eingerückt unter Gruppe 3–16.
 */
export function classicCell(z: number): { row: number; col: number } {
  const p = period(z);
  const c = longColumn(z);
  if (c < 2) return { row: p - 1, col: c };
  if (c < 16) return { row: p + 2, col: c };
  return { row: p - 1, col: c - 14 };
}

export const ELEMENT_COUNT = 118;

export type Direction = 'left' | 'right' | 'up' | 'down';

/**
 * Nachbar für die Pfeiltasten: links und rechts die vorige bzw. nächste Ordnungszahl,
 * oben und unten dieselbe Spalte der langen Form in der Periode darüber bzw. darunter
 * (oder die nächstgelegene, wo die Spalte dort leer ist). `null` am Rand.
 */
export function neighbor(z: number, direction: Direction): number | null {
  if (direction === 'left') return z > 1 ? z - 1 : null;
  if (direction === 'right') return z < ELEMENT_COUNT ? z + 1 : null;
  const p = period(z) + (direction === 'up' ? -1 : 1);
  if (p < 1 || p > PERIODS) return null;
  const col = longColumn(z);
  let best: number | null = null;
  let bestDistance = Infinity;
  for (let other = periodStart(p); other <= (PERIOD_ENDS[p - 1] as number); other++) {
    const distance = Math.abs(longColumn(other) - col);
    if (distance < bestDistance) {
      best = other;
      bestDistance = distance;
    }
  }
  return best;
}
