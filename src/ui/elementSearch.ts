/**
 * Suche nach Elementen: nach Symbol („Au“), Ordnungszahl („79“), deutschem oder
 * englischem Namen, ohne Rücksicht auf Groß- und Kleinschreibung oder Akzente, mit einem
 * Tippfehler Spielraum. Übernommen aus dem Sonnensystem.
 */
import { type ChemElement, categoryName, categoryOf, elements } from '../data/elements';

export interface SearchEntry {
  z: number;
  symbol: string;
  name: string;
  /** Kurze Einordnung, z. B. „Übergangsmetall“ */
  hint: string;
  color: string;
  /** Namen, normalisiert; der erste ist der deutsche */
  terms: readonly string[];
}

/** Kleinbuchstaben, ohne Akzente, ß als ss, ä als a: „Molybdän“ → „molybdan“ */
export function normalize(text: string): string {
  return text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .replace(/ß/g, 'ss')
    .trim();
}

/** Weitere Namen, unter denen man ein Element sucht */
const ALIASES: Record<number, readonly string[]> = {
  6: ['Carbon'],
  7: ['Nitrogen'],
  8: ['Oxygen'],
  11: ['Sodium'],
  19: ['Potassium'],
  53: ['Jod'],
  55: ['Cäsium'],
  27: ['Kobalt'],
  20: ['Kalzium'],
  14: ['Silizium'],
  40: ['Zirkonium'],
  83: ['Wismut'],
};

function entry(e: ChemElement): SearchEntry {
  return {
    z: e.z,
    symbol: e.symbol,
    name: e.name,
    hint: categoryName(e),
    color: categoryOf(e).color,
    terms: [e.name, e.nameEn, ...(ALIASES[e.z] ?? [])].map(normalize),
  };
}

export const SEARCH_ENTRIES: readonly SearchEntry[] = elements.map(entry);

/** Höchstens ein Buchstabe falsch, zu viel, zu wenig oder mit dem Nachbarn vertauscht? */
function withinOneEdit(a: string, b: string): boolean {
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  let j = 0;
  let edits = 0;
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) {
      i++;
      j++;
      continue;
    }
    if (++edits > 1) return false;
    if (a.length === b.length && a[i] === b[j + 1] && a[i + 1] === b[j]) {
      i += 2;
      j += 2;
    } else if (a.length > b.length) i++;
    else if (a.length < b.length) j++;
    else {
      i++;
      j++;
    }
  }
  return edits + (a.length - i) + (b.length - j) <= 1;
}

/** 0 = bester Treffer, `undefined` = kein Treffer */
function score(query: string, e: SearchEntry): number | undefined {
  if (query === normalize(e.symbol) || query === String(e.z)) return 0;
  let best: number | undefined;
  const take = (s: number) => {
    best = best === undefined ? s : Math.min(best, s);
  };
  e.terms.forEach((term, k) => {
    const main = k === 0 ? 0 : 1;
    if (term === query) take(1 + main);
    else if (term.startsWith(query)) take(3 + main);
    else if (term.includes(query)) take(5);
    // Tippfehler erst ab vier Buchstaben, sonst passt fast alles
    else if (query.length >= 4 && withinOneEdit(query, term.slice(0, query.length))) take(6);
    else if (query.length >= 4 && withinOneEdit(query, term.slice(0, query.length + 1))) take(6);
  });
  return best;
}

/** Treffer für `query`, die besten zuerst, höchstens `limit` */
export function searchElements(
  query: string,
  limit = 8,
  entries: readonly SearchEntry[] = SEARCH_ENTRIES,
): SearchEntry[] {
  const q = normalize(query);
  if (!q) return [];
  return entries
    .map((e, order) => ({ e, order, s: score(q, e) }))
    .filter((r): r is { e: SearchEntry; order: number; s: number } => r.s !== undefined)
    .sort((a, b) => a.s - b.s || a.order - b.order)
    .slice(0, limit)
    .map((r) => r.e);
}
