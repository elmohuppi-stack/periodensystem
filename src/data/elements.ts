/**
 * Die 118 Elemente. Die Werte stammen aus dem PubChem Periodic Table, Namen und Fotos
 * aus Wikidata und Wikimedia Commons; erzeugt von scripts/fetch-elements.py.
 */
import raw from './elements.json';

export type CategoryId =
  | 'alkali'
  | 'erdalkali'
  | 'f-block'
  | 'uebergang'
  | 'hauptgruppenmetall'
  | 'halbmetall'
  | 'nichtmetall'
  | 'edelgas';

/** Aggregatzustand unter Normalbedingungen; „erwartet“ heißt: nie beobachtet, nur berechnet. */
export type StateId = 'fest' | 'fluessig' | 'gas' | 'fest-erwartet' | 'gas-erwartet';

export interface ElementImage {
  /** Pfad relativ zur Seite, z. B. `images/elements/79.jpg` */
  src: string;
  width: number;
  height: number;
  author: string;
  license: string;
  licenseUrl: string | null;
  /** Seite der Datei auf Wikimedia Commons */
  page: string;
  /** Bildunterschrift, wo das Foto nicht einfach ein Stück des Elements zeigt */
  caption?: string;
}

export interface ChemElement {
  /** Ordnungszahl */
  z: number;
  symbol: string;
  name: string;
  nameEn: string;
  /** Atommasse in u */
  mass: number;
  category: CategoryId;
  halogen: boolean;
  series: 'lanthanoid' | 'actinoid' | null;
  electronConfiguration: string;
  /** nach Pauling */
  electronegativity: number | null;
  /** Van-der-Waals-Radius in pm */
  atomicRadius: number | null;
  /** erste Ionisierungsenergie in eV */
  ionizationEnergy: number | null;
  /** in eV */
  electronAffinity: number | null;
  oxidationStates: string | null;
  state: StateId;
  /** in K */
  meltingPoint: number | null;
  /** in K */
  boilingPoint: number | null;
  /** in g/cm³ */
  density: number | null;
  /** Jahr der Entdeckung, `null` = seit der Antike bekannt */
  discovered: number | null;
  image: ElementImage | null;
}

export const elements = raw as readonly ChemElement[];

export function elementByZ(z: number): ChemElement | undefined {
  return elements[z - 1];
}

export interface Category {
  id: CategoryId;
  /** Mehrzahl, für die Legende */
  label: string;
  /** Einzahl, für das Infofeld */
  singular: string;
  color: string;
}

/**
 * Kategorien in der Reihenfolge, in der sie im Periodensystem von links nach rechts
 * auftauchen. Die Farben sind die acht Farben der Datenvisualisierungs-Palette für den
 * dunklen Hintergrund. Welche Kategorie welche Farbe trägt, ist so berechnet, dass alle
 * Kategorien, die sich in einem Layout berühren, auch bei Rot-Grün-Schwäche gut
 * unterscheidbar bleiben (ΔE in OKLab mindestens 11).
 * Halogene zählen zu den Nichtmetallen, Lanthanoide und Actinoide teilen sich eine Farbe:
 * Mehr als acht Farben lassen sich nicht sicher auseinanderhalten.
 */
export const CATEGORIES: readonly Category[] = [
  { id: 'alkali', label: 'Alkalimetalle', singular: 'Alkalimetall', color: '#eb6263' },
  { id: 'erdalkali', label: 'Erdalkalimetalle', singular: 'Erdalkalimetall', color: '#9887ef' },
  {
    id: 'f-block',
    label: 'Lanthanoide und Actinoide',
    singular: 'Lanthanoid',
    color: '#e76624',
  },
  { id: 'uebergang', label: 'Übergangsmetalle', singular: 'Übergangsmetall', color: '#00a888' },
  {
    id: 'hauptgruppenmetall',
    label: 'Hauptgruppenmetalle',
    singular: 'Hauptgruppenmetall',
    color: '#d28e05',
  },
  { id: 'halbmetall', label: 'Halbmetalle', singular: 'Halbmetall', color: '#e24d8b' },
  {
    id: 'nichtmetall',
    label: 'Nichtmetalle und Halogene',
    singular: 'Nichtmetall',
    color: '#338ced',
  },
  { id: 'edelgas', label: 'Edelgase', singular: 'Edelgas', color: '#0aac23' },
];

const CATEGORY_BY_ID = new Map(CATEGORIES.map((c) => [c.id, c]));

export function categoryOf(element: ChemElement): Category {
  const category = CATEGORY_BY_ID.get(element.category);
  if (!category) throw new Error(`Unbekannte Kategorie ${element.category}`);
  return category;
}

/** „Halogen“, „Actinoid“, „Übergangsmetall“ … */
export function categoryName(element: ChemElement): string {
  if (element.series === 'actinoid') return 'Actinoid';
  if (element.series === 'lanthanoid') return 'Lanthanoid';
  if (element.halogen) return 'Halogen';
  return categoryOf(element).singular;
}

export const STATE_LABEL: Record<StateId, string> = {
  fest: 'fest',
  fluessig: 'flüssig',
  gas: 'gasförmig',
  'fest-erwartet': 'vermutlich fest',
  'gas-erwartet': 'vermutlich gasförmig',
};

export interface Credit {
  name: string;
  url: string;
}

export const PUBCHEM: Credit = {
  name: 'PubChem (NIH)',
  url: 'https://pubchem.ncbi.nlm.nih.gov/periodic-table/',
};
