/**
 * Woher die Elemente kommen: Anteil jeder kosmischen Quelle am heutigen Vorkommen im
 * Sonnensystem. Daten von Jennifer Johnson (Ohio State University), übernommen aus der
 * Grafik von Cmglee auf Wikimedia Commons (CC BY-SA 3.0), erzeugt von
 * scripts/fetch-origins.py.
 */
import { elements } from './elements';
import raw from './origins.json';

export type SourceId =
  | 'urknall'
  | 'kosmisch'
  | 'sterbende'
  | 'supernova'
  | 'weisse-zwerge'
  | 'neutronensterne'
  | 'labor';

export interface Source {
  id: SourceId;
  label: string;
  /** Kurz genug für die Kachel */
  short: string;
  color: string;
  /** Wann und wo, in einem Satz */
  when: string;
  text: string;
  /** Bekannte Elemente, die aus dieser Quelle stammen */
  examples: readonly string[];
}

/**
 * Die Quellen in fester Reihenfolge: grob vom Anfang des Universums bis heute. Die Farben
 * sind als Palette auf dunklem Grund geprüft, auch für Farbenblinde; das Labor ist grau,
 * weil es keine Quelle im All ist.
 */
export const SOURCES: readonly Source[] = [
  {
    id: 'urknall',
    examples: ['H', 'He'],
    label: 'Urknall',
    short: 'Urknall',
    color: '#9887ef',
    when: 'vor 13,8 Milliarden Jahren, in den ersten Minuten',
    text: 'Kurz nach dem Urknall war das ganze Universum so heiß wie das Innere eines Sterns. In wenigen Minuten verschmolzen Protonen und Neutronen zu Wasserstoff, Helium und etwas Lithium. Dann war es zu kalt dafür.',
  },
  {
    id: 'kosmisch',
    examples: ['Be', 'B'],
    label: 'Kosmische Strahlung',
    short: 'Strahlung',
    color: '#00a888',
    when: 'seit es Sterne gibt, überall im All',
    text: 'Sehr schnelle Teilchen rasen durch das All. Treffen sie einen Kern von Kohlenstoff, Stickstoff oder Sauerstoff, zerbricht er in kleinere Stücke. So entsteht fast alles Beryllium und Bor und ein Teil des Lithiums.',
  },
  {
    id: 'sterbende',
    examples: ['C', 'N', 'Sr', 'Ba', 'Pb'],
    label: 'Sterbende leichte Sterne',
    short: 'Riesen',
    color: '#e76624',
    when: 'am Ende von Sternen wie der Sonne',
    text: 'Sterne wie unsere Sonne blähen sich am Ende zu Roten Riesen auf. Darin fangen Kerne nach und nach Neutronen ein und werden schwerer. Die Sterne stoßen ihre Hülle ab und verteilen so Kohlenstoff, Stickstoff, Strontium, Barium, Blei und das meiste Lithium.',
  },
  {
    id: 'supernova',
    examples: ['O', 'Ne', 'Mg', 'Si', 'S', 'Ca'],
    label: 'Explodierende massereiche Sterne',
    short: 'Supernova',
    color: '#338ced',
    when: 'wenn Sterne über acht Sonnenmassen sterben',
    text: 'Schwere Sterne brennen schnell. In ihrem Inneren verschmelzen leichte Kerne zu Sauerstoff, Neon, Magnesium und Silizium. Am Ende stürzt der Kern ein und der Stern explodiert als Supernova. Die Explosion schleudert alles ins All.',
  },
  {
    id: 'weisse-zwerge',
    examples: ['Fe', 'Ni', 'Mn', 'Cr'],
    label: 'Explodierende Weiße Zwerge',
    short: 'Zwerge',
    color: '#d28e05',
    when: 'wenn ein Weißer Zwerg zu viel Masse bekommt',
    text: 'Ein Weißer Zwerg ist der heiße Rest eines Sterns, etwa so groß wie die Erde. Saugt er Gas von einem Nachbarstern ab, wird er zu schwer und explodiert ganz. Dabei entstehen große Mengen Eisen, Nickel und Mangan.',
  },
  {
    id: 'neutronensterne',
    examples: ['Au', 'Pt', 'I', 'Eu', 'U'],
    label: 'Verschmelzende Neutronensterne',
    short: 'N-Sterne',
    color: '#e24d8b',
    when: 'wenn zwei Neutronensterne zusammenstoßen; 2017 zum ersten Mal beobachtet',
    text: 'Neutronensterne sind winzig und unglaublich dicht. Kreisen zwei umeinander, stoßen sie irgendwann zusammen. In Sekunden fangen Kerne dabei sehr viele Neutronen ein. So entstehen Gold, Platin, Iod und Uran.',
  },
  {
    id: 'labor',
    examples: ['Tc', 'Pm', 'Am', 'Og'],
    label: 'Im Labor hergestellt',
    short: 'Labor',
    color: '#8a8f98',
    when: 'seit 1937, in Reaktoren und Beschleunigern',
    text: 'Diese Elemente haben keine stabilen Isotope. Was im All einmal entstand, ist längst zerfallen. Wir kennen sie, weil Menschen sie in Kernreaktoren und Teilchenbeschleunigern herstellen, oft nur wenige Atome.',
  },
];

const BY_ID = new Map(SOURCES.map((s) => [s.id, s]));

export function sourceInfo(id: SourceId): Source {
  const source = BY_ID.get(id);
  if (!source) throw new Error(`Unbekannte Quelle ${id}`);
  return source;
}

export const ORIGIN_CREDIT = {
  text: 'Daten: Jennifer Johnson (Ohio State University), Grafik von Cmglee, CC BY-SA 3.0',
  url: raw.url,
};

type RawOrigins = Record<string, Partial<Record<SourceId, number>>>;
const ORIGINS = raw.origins as RawOrigins;

/** Anteile je Quelle in Prozent, in der Reihenfolge von SOURCES; die Summe ist 100 */
export function originOf(z: number): readonly number[] {
  const parts = ORIGINS[String(z)] ?? { labor: 100 };
  return SOURCES.map((s) => parts[s.id] ?? 0);
}

/** Quelle mit dem größten Anteil */
export function mainSource(z: number): Source {
  const shares = originOf(z);
  let best = 0;
  shares.forEach((share, i) => {
    if (share > (shares[best] ?? 0)) best = i;
  });
  return SOURCES[best] as Source;
}

/** Anteil einer Quelle am Element in Prozent */
export function shareOf(z: number, source: SourceId): number {
  return ORIGINS[String(z)]?.[source] ?? 0;
}

/** Elemente, die überwiegend aus einer Quelle stammen, nach Anteil absteigend */
export function elementsFrom(source: SourceId, min = 50): { symbol: string; share: number }[] {
  return elements
    .map((e) => ({ symbol: e.symbol, share: shareOf(e.z, source) }))
    .filter((e) => e.share >= min)
    .sort((a, b) => b.share - a.share);
}

/** Prozent ohne unnötige Nachkommastellen, nicht umbrochen */
export function percentLabel(share: number): string {
  return `${Number.isInteger(share) ? share : share.toFixed(1).replace('.', ',')}\u00a0%`;
}
