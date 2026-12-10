/**
 * Zeitreise durch die Entdeckung der Elemente: Ereignisse, die zeigen, warum sie in
 * Schüben gefunden wurden. Reine Daten, ohne Three.js.
 */
import { type ChemElement, elements } from './elements';

/** Erstes Jahr der Zeitleiste; alles davor heißt „Antike“ */
export const TIMELINE_START = 1660;
export const TIMELINE_END = 2020;
/** Wert der Zeitleiste für „seit der Antike“ */
export const ANTIQUITY = TIMELINE_START - 1;

export interface HistoryEvent {
  year: number;
  title: string;
  text: string;
}

export const EVENTS: HistoryEvent[] = [
  {
    year: ANTIQUITY,
    title: 'Antike',
    text: 'Gold, Silber, Kupfer, Eisen, Zinn, Blei und Quecksilber kennt man seit Jahrtausenden, dazu Kohlenstoff, Schwefel, Arsen und Antimon. Niemand weiß, wer sie entdeckt hat.',
  },
  {
    year: 1669,
    title: 'Phosphor aus Urin',
    text: 'Der Alchemist Hennig Brand sucht den Stein der Weisen und findet einen Stoff, der im Dunkeln leuchtet. Es ist das erste Element mit bekanntem Entdecker.',
  },
  {
    year: 1789,
    title: 'Lavoisier ordnet',
    text: 'Antoine Lavoisier stellt eine Liste von 33 Grundstoffen auf. Einige davon, etwa Licht und Wärme, sind gar keine Elemente.',
  },
  {
    year: 1807,
    title: 'Strom zerlegt Stoffe',
    text: 'Humphry Davy schickt Strom durch geschmolzene Salze und gewinnt Kalium und Natrium. Bis 1808 folgen Calcium, Magnesium, Strontium und Barium.',
  },
  {
    year: 1860,
    title: 'Fingerabdruck aus Licht',
    text: 'Robert Bunsen und Gustav Kirchhoff zerlegen das Licht einer Flamme in Farben. So finden sie Caesium und Rubidium, ohne sie je in der Hand zu haben.',
  },
  {
    year: 1869,
    title: 'Mendelejews Tabelle',
    text: 'Dmitri Mendelejew ordnet 63 Elemente nach Masse und Eigenschaften und lässt Lücken. Er sagt voraus, dass dort Elemente fehlen. Man sieht sie hier als kleine Kacheln bei Sc, Ga und Ge: Bis 1886 werden alle drei gefunden.',
  },
  {
    year: 1894,
    title: 'Eine ganze Gruppe fehlte',
    text: 'William Ramsay und Lord Rayleigh finden Argon in der Luft. Bis 1898 kommen Neon, Krypton und Xenon dazu, und Helium, bis dahin nur aus dem Licht der Sonne bekannt, wird auf der Erde gefunden. Die Edelgase sind eine ganz neue Spalte im Periodensystem.',
  },
  {
    year: 1898,
    title: 'Radioaktivität',
    text: 'Marie und Pierre Curie finden in Uranerz zwei neue Elemente, die von selbst strahlen: Polonium und Radium.',
  },
  {
    year: 1913,
    title: 'Die Ordnungszahl',
    text: 'Henry Moseley zeigt mit Röntgenstrahlen: Jedes Element hat eine feste Nummer, die Zahl seiner Protonen. Jetzt weiß man genau, welche Lücken noch offen sind.',
  },
  {
    year: 1937,
    title: 'Das erste künstliche Element',
    text: 'Technetium wird im Teilchenbeschleuniger hergestellt. Auf der Erde kommt es so gut wie nicht vor, denn alle seine Isotope zerfallen.',
  },
  {
    year: 1940,
    title: 'Jenseits des Urans',
    text: 'Neptunium und Plutonium entstehen im Labor. Im Krieg arbeitet das Manhattan-Projekt an der Atombombe, dabei werden bis 1944 auch Americium und Curium gefunden.',
  },
  {
    year: 1952,
    title: 'Aus dem Staub einer Bombe',
    text: 'Im Fallout des ersten Wasserstoffbombentests „Ivy Mike“ finden Forscher zwei neue Elemente: Einsteinium und Fermium.',
  },
  {
    year: 1955,
    title: 'Atom für Atom',
    text: 'Von Mendelevium entstehen anfangs nur 17 Atome. Ab hier werden neue Elemente einzeln gezählt.',
  },
  {
    year: 1981,
    title: 'Darmstadt',
    text: 'Am GSI in Darmstadt entstehen bis 1996 sechs neue Elemente, von Bohrium bis Copernicium. Eines heißt nach der Stadt: Darmstadtium.',
  },
  {
    year: 2010,
    title: 'Die siebte Periode ist voll',
    text: 'Mit Tenness ist jedes Feld bis 118 gefunden. 2016 bekommen die letzten vier ihre Namen: Nihonium, Moscovium, Tenness und Oganesson.',
  },
];

/** Ist das Element im Jahr `year` schon bekannt? */
export function knownIn(e: ChemElement, year: number): boolean {
  return e.discovered === null || e.discovered <= year;
}

export function knownCount(year: number): number {
  return elements.filter((e) => knownIn(e, year)).length;
}

/** Das letzte Ereignis bis zum Jahr `year` */
export function eventAt(year: number): HistoryEvent {
  let current = EVENTS[0] as HistoryEvent;
  for (const event of EVENTS) if (event.year <= year) current = event;
  return current;
}

export function yearLabel(year: number): string {
  return year <= ANTIQUITY ? 'Antike' : String(year);
}
