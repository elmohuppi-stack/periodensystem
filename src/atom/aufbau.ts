/**
 * Aufbauprinzip: In welcher Reihenfolge sich die Orbitale mit Elektronen füllen.
 * Madelung-Regel für die Reihenfolge der Unterschalen, Hundsche Regel und Pauli-Prinzip
 * für die Kästchen. Reine Rechnung, ohne Three.js.
 */
import type { Subshell, SubshellType } from './configuration';
import { L_OF, subshellLabel } from './orbitals';

export interface SubshellId {
  n: number;
  type: SubshellType;
}

/** Unterschalen nach steigendem n + l, bei Gleichstand kleineres n zuerst */
export const MADELUNG: readonly SubshellId[] = (() => {
  const all: SubshellId[] = [];
  for (let n = 1; n <= 7; n++) {
    for (const type of ['s', 'p', 'd', 'f'] as const) {
      if (L_OF[type] < n) all.push({ n, type });
    }
  }
  return all
    .filter((s) => s.n + L_OF[s.type] <= 8)
    .sort((a, b) => a.n + L_OF[a.type] - (b.n + L_OF[b.type]) || a.n - b.n);
})();

export function capacity(type: SubshellType): number {
  return 2 * (2 * L_OF[type] + 1);
}

/** Besetzung nach der Madelung-Regel für k Elektronen, in Füllreihenfolge */
export function madelungConfig(k: number): Subshell[] {
  const result: Subshell[] = [];
  let left = k;
  for (const s of MADELUNG) {
    if (left <= 0) break;
    const electrons = Math.min(left, capacity(s.type));
    result.push({ n: s.n, type: s.type, electrons });
    left -= electrons;
  }
  return result;
}

/** Elektronen je Unterschale, Schlüssel „3d“ */
export function countsByLabel(config: readonly Subshell[]): Map<string, number> {
  const map = new Map<string, number>();
  for (const s of config) {
    const key = subshellLabel(s.n, s.type);
    map.set(key, (map.get(key) ?? 0) + s.electrons);
  }
  return map;
}

/** Weicht die echte Konfiguration von der Madelung-Regel ab (z. B. Chrom, Kupfer)? */
export function isException(z: number, actual: readonly Subshell[]): boolean {
  const predicted = countsByLabel(madelungConfig(z));
  const real = countsByLabel(actual);
  const keys = new Set([...predicted.keys(), ...real.keys()]);
  for (const key of keys) if ((predicted.get(key) ?? 0) !== (real.get(key) ?? 0)) return true;
  return false;
}

/**
 * Besetzung der Kästchen einer Unterschale mit k Elektronen nach der Hundschen Regel:
 * Erst bekommt jedes Kästchen ein Elektron (↑), dann das zweite (↓).
 */
export function boxes(type: SubshellType, k: number): number[] {
  const count = 2 * L_OF[type] + 1;
  return Array.from({ length: count }, (_, j) => (j < k ? 1 : 0) + (j < k - count ? 1 : 0));
}

/** Alle Unterschalen, die beim Aufbau vorkommen, in Füllreihenfolge */
export function aufbauShells(z: number, actual: readonly Subshell[]): SubshellId[] {
  const used = new Set([
    ...countsByLabel(madelungConfig(z)).keys(),
    ...countsByLabel(actual).keys(),
  ]);
  return MADELUNG.filter((s) => used.has(subshellLabel(s.n, s.type)));
}

/** Zahl der Schritte: ein Elektron je Schritt, bei Ausnahmen ein letzter Schritt zur echten Besetzung */
export function stepCount(z: number, actual: readonly Subshell[]): number {
  return z + (isException(z, actual) ? 1 : 0);
}

/** Besetzung nach `step` Schritten */
export function configAt(
  z: number,
  actual: readonly Subshell[],
  step: number,
): Map<string, number> {
  if (step > z) return countsByLabel(actual);
  return countsByLabel(madelungConfig(step));
}

export type Rule = 'madelung' | 'hund' | 'pauli' | 'ausnahme';

export interface StepInfo {
  /** Unterschale, in die das Elektron kommt */
  label: string;
  /** Kästchen in dieser Unterschale */
  box: number;
  /** Welche Regel diesen Schritt erklärt */
  rule: Rule;
}

/** Was im Schritt `step` (1 … stepCount) passiert */
export function stepInfo(z: number, step: number): StepInfo | null {
  if (step < 1) return null;
  if (step > z) return { label: '', box: -1, rule: 'ausnahme' };
  const config = madelungConfig(step);
  const last = config[config.length - 1];
  if (!last) return null;
  const count = 2 * L_OF[last.type] + 1;
  const k = last.electrons;
  const box = (k - 1) % count;
  const rule: Rule = k === 1 ? 'madelung' : k > count ? 'pauli' : 'hund';
  return { label: subshellLabel(last.n, last.type), box, rule };
}

/**
 * Was sich bei einer Ausnahme ändert, z. B. Chrom: „4s: 2 → 1, 3d: 4 → 5“.
 * Nur Unterschalen, deren Besetzung sich unterscheidet.
 */
export function exceptionChanges(
  z: number,
  actual: readonly Subshell[],
): { label: string; from: number; to: number }[] {
  const predicted = countsByLabel(madelungConfig(z));
  const real = countsByLabel(actual);
  return aufbauShells(z, actual)
    .map((s) => subshellLabel(s.n, s.type))
    .filter((label) => (predicted.get(label) ?? 0) !== (real.get(label) ?? 0))
    .map((label) => ({ label, from: predicted.get(label) ?? 0, to: real.get(label) ?? 0 }));
}
