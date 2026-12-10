/**
 * Elektronenkonfiguration als Daten: Unterschalen (1s, 2p …) und Schalen (K, L, M …).
 * Reine Rechnung, ohne Three.js.
 */
import { elements } from '../data/elements';

export type SubshellType = 's' | 'p' | 'd' | 'f';

export interface Subshell {
  /** Hauptquantenzahl, Schale 1 = K */
  n: number;
  type: SubshellType;
  electrons: number;
}

const SYMBOL_TO_CONFIG = new Map(elements.map((e) => [e.symbol, e.electronConfiguration]));

/**
 * Vollständige Konfiguration, Edelgaskern aufgelöst und nach Schalen sortiert:
 * „[Ne]3s2 3p1“ → 1s² 2s² 2p⁶ 3s² 3p¹. Zusätze wie „(predicted)“ fallen weg.
 */
export function subshells(config: string): Subshell[] {
  const cleaned = config.replace(/\(.*?\)/g, '').trim();
  const core = /^\[([A-Z][a-z]?)\]/.exec(cleaned);
  const result: Subshell[] = [];
  if (core) {
    const coreConfig = SYMBOL_TO_CONFIG.get(core[1] as string);
    if (!coreConfig) throw new Error(`Unbekannter Kern ${core[1]}`);
    result.push(...subshells(coreConfig));
  }
  for (const m of cleaned.slice(core ? core[0].length : 0).matchAll(/(\d)([spdf])(\d+)/g)) {
    result.push({ n: Number(m[1]), type: m[2] as SubshellType, electrons: Number(m[3]) });
  }
  return result.sort((a, b) => a.n - b.n || 'spdf'.indexOf(a.type) - 'spdf'.indexOf(b.type));
}

/** Elektronen je Schale, Index 0 = K-Schale: Eisen → [2, 8, 14, 2] */
export function shellCounts(config: string): number[] {
  const counts: number[] = [];
  for (const s of subshells(config)) {
    while (counts.length < s.n) counts.push(0);
    counts[s.n - 1] = (counts[s.n - 1] as number) + s.electrons;
  }
  return counts;
}

export const SHELL_LETTERS = ['K', 'L', 'M', 'N', 'O', 'P', 'Q'] as const;

/** Fassungsvermögen der Schale n: 2n² */
export function shellCapacity(n: number): number {
  return 2 * n * n;
}

/**
 * Schale je Elektron, von innen nach außen: Eisen → 1, 1, 2, 2, 2, … 4, 4.
 * Das letzte Elektron sitzt damit immer in der äußersten Schale.
 */
export function electronShells(counts: readonly number[]): number[] {
  return counts.flatMap((count, k) => Array.from({ length: count }, () => k + 1));
}
