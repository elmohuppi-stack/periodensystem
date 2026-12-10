/**
 * Geführte Touren: kurze Geschichten in Schritten. Jeder Schritt beschreibt die ganze Szene
 * (Ansicht, Element, Modell, Eigenschaft …), damit man auch rückwärts blättern kann.
 */
import type { ChartMode } from '../atom/chart';
import type { ModelId } from '../atom/models';
import type { CategoryId } from '../data/elements';
import type { SourceId } from '../data/origins';
import type { PropertyId } from '../data/properties';
import type { LayoutId } from '../layout/layouts';
import type { SliderMode, View } from '../store';

export interface TourScene {
  view: View;
  /** Gewähltes Element; `null` = keins */
  z: number | null;
  /** Isotop (Massenzahl) in Kern und Nuklidkarte */
  a?: number;
  layout?: LayoutId;
  property?: PropertyId;
  slider?: SliderMode;
  kelvin?: number;
  year?: number;
  source?: SourceId;
  highlight?: CategoryId;
  model?: ModelId;
  chartMode?: ChartMode;
  chain?: boolean;
  /** Im Kern den Zerfall abspielen, sobald er zu sehen ist */
  decay?: boolean;
}

export interface TourStep {
  title: string;
  text: string;
  scene: TourScene;
}

export type TourId = 'aufbau' | 'gold' | 'radioaktiv' | 'trends' | 'edelgase';

export interface Tour {
  id: TourId;
  title: string;
  teaser: string;
  steps: readonly TourStep[];
}

export const TOURS: readonly Tour[] = [
  {
    id: 'aufbau',
    title: 'Warum sieht das Periodensystem so aus?',
    teaser: 'Von Mendelejews Lücken bis zu den Orbitalen',
    steps: [
      {
        title: '118 Elemente, eine Ordnung',
        text: 'Die Elemente stehen nach ihrer Ordnungszahl: der Zahl der Protonen im Kern. Jede Zeile heißt Periode, jede Spalte Gruppe. Aber warum hat die Tabelle diese seltsame Form?',
        scene: { view: 'table', z: null },
      },
      {
        title: '1869: Mendelejews Lücken',
        text: 'Dmitri Mendelejew ordnete die 63 damals bekannten Elemente nach Gewicht und Eigenschaften. Wo nichts passte, ließ er eine Lücke und sagte voraus: Hier fehlt ein Element, und so wird es sein.',
        scene: { view: 'table', z: null, slider: 'zeit', year: 1869 },
      },
      {
        title: 'Die Lücken füllen sich',
        text: 'Gallium (1875), Scandium (1879) und Germanium (1886) wurden gefunden und passten genau in seine Lücken, mit fast den vorhergesagten Eigenschaften. Damit war das Periodensystem bewiesen.',
        scene: { view: 'table', z: 32, slider: 'zeit', year: 1886 },
      },
      {
        title: 'Familien in den Spalten',
        text: 'Elemente einer Gruppe ähneln sich. Die Alkalimetalle ganz links sind weich und reagieren heftig mit Wasser, von Lithium bis Cäsium immer stärker.',
        scene: { view: 'table', z: 11, highlight: 'alkali' },
      },
      {
        title: 'Der Grund: die äußeren Elektronen',
        text: 'Natrium hat in seiner äußersten Schale nur ein einziges Elektron, genau wie alle Alkalimetalle. Dieses eine Elektron geben sie leicht ab. Was ein Element chemisch tut, bestimmen vor allem seine äußeren Elektronen.',
        scene: { view: 'atom', z: 11, model: 'schalen' },
      },
      {
        title: 'Die Form kommt von den Orbitalen',
        text: 'Elektronen füllen Orbitale: s-Orbitale fassen 2, p-Orbitale 6, d-Orbitale 10 und f-Orbitale 14 Elektronen. Genau so breit sind die Blöcke der Tabelle.',
        scene: { view: 'atom', z: 26, model: 'orbitale' },
      },
      {
        title: 'Die lange Form',
        text: 'Setzt man den f-Block an seinen echten Platz, wird die Tabelle 2 + 14 + 10 + 6 = 32 Spalten breit. Die übliche Form klappt ihn nur nach unten, damit sie aufs Papier passt.',
        scene: { view: 'table', z: null, layout: 'lang' },
      },
      {
        title: 'Oder als Spirale',
        text: 'Man kann das Periodensystem auch als Spirale lesen: Jede Periode ist eine Windung, und Elemente einer Gruppe liegen übereinander. Die Ordnung ist dieselbe, nur anders gezeichnet.',
        scene: { view: 'table', z: null, layout: 'spirale' },
      },
    ],
  },
  {
    id: 'gold',
    title: 'Woher kommt das Gold in deinem Ring?',
    teaser: 'Sterne, Supernovae und Neutronensterne',
    steps: [
      {
        title: 'Gold: 79 Protonen',
        text: 'Jedes Goldatom hat 79 Protonen in seinem Kern. Auf der Erde wurde kein einziges davon gemacht. Woher kommen sie dann?',
        scene: { view: 'table', z: 79 },
      },
      {
        title: 'Jedes Element hat eine Herkunft',
        text: 'Fast alle Atome sind im All entstanden. Die Streifen auf jeder Kachel zeigen, aus welchen Quellen ein Element stammt.',
        scene: { view: 'table', z: null, slider: 'herkunft' },
      },
      {
        title: 'Am Anfang: der Urknall',
        text: 'In den ersten Minuten nach dem Urknall entstanden nur Wasserstoff, Helium und eine Spur Lithium. Alles andere fehlte noch.',
        scene: { view: 'table', z: null, slider: 'herkunft', source: 'urknall' },
      },
      {
        title: 'Sterne schmieden Elemente',
        text: 'In Sternen verschmelzen leichte Kerne zu schwereren: Kohlenstoff, Sauerstoff, Silizium. Schwere Sterne explodieren am Ende als Supernova und verteilen alles im All.',
        scene: { view: 'table', z: null, slider: 'herkunft', source: 'supernova' },
      },
      {
        title: 'Bei Eisen ist Schluss',
        text: 'Eisen und Nickel halten am festesten zusammen: Sie liegen am tiefsten im Tal. Aus ihnen lässt sich durch Verschmelzen keine Energie mehr gewinnen. Ein Stern kann kein Gold schmieden.',
        scene: { view: 'karte', z: 26, a: 56, chartMode: 'bindung' },
      },
      {
        title: 'Kollision von Neutronensternen',
        text: 'Gold entsteht fast nur, wenn zwei Neutronensterne zusammenstoßen. In Sekunden fangen Kerne dabei viele Neutronen ein und werden schwer. 2017 wurde so eine Kollision zum ersten Mal beobachtet.',
        scene: { view: 'table', z: 79, slider: 'herkunft', source: 'neutronensterne' },
      },
      {
        title: 'Älter als die Erde',
        text: 'Goldkerne sind stabil: Gold-197 zerfällt nie. Das Gold in einem Ring stammt also aus einer Sternenkollision lange vor der Entstehung der Sonne.',
        scene: { view: 'kern', z: 79, a: 197 },
      },
    ],
  },
  {
    id: 'radioaktiv',
    title: 'Radioaktivität verstehen',
    teaser: 'Isotope, Zerfall und Halbwertszeit',
    steps: [
      {
        title: 'Ein Kern aus zwei Sorten Teilchen',
        text: 'Ein Atomkern besteht aus Protonen (rot) und Neutronen (grau). Kohlenstoff-12 hat 6 von jedem. Dieser Kern ist stabil: Er bleibt für immer, wie er ist.',
        scene: { view: 'kern', z: 6, a: 12 },
      },
      {
        title: 'Isotope: mehr Neutronen',
        text: 'Kohlenstoff-14 hat zwei Neutronen mehr. Es ist immer noch Kohlenstoff, denn die Protonen bestimmen das Element. Aber zu viele Neutronen machen den Kern instabil.',
        scene: { view: 'kern', z: 6, a: 14 },
      },
      {
        title: 'Beta-Zerfall',
        text: 'Irgendwann wandelt sich ein Neutron in ein Proton um, ein Elektron fliegt heraus. Aus Kohlenstoff wird Stickstoff-14: stabil.',
        scene: { view: 'kern', z: 6, a: 14, decay: true },
      },
      {
        title: 'Alpha-Zerfall',
        text: 'Schwere Kerne wie Uran-238 werden oft ein Alphateilchen los: zwei Protonen und zwei Neutronen auf einmal. Aus Uran wird Thorium.',
        scene: { view: 'kern', z: 92, a: 238, decay: true },
      },
      {
        title: 'Zufall mit Regel',
        text: 'Wann ein einzelner Kern zerfällt, ist reiner Zufall. Aber nach der Halbwertszeit ist immer die Hälfte zerfallen. Bei Kohlenstoff-14 sind das 5700 Jahre; damit bestimmt man das Alter von Funden. Im Infofeld lassen sich 1000 Kerne zerfallen lassen.',
        scene: { view: 'kern', z: 6, a: 14 },
      },
      {
        title: 'Eine ganze Zerfallsreihe',
        text: 'Nach einem Zerfall ist der neue Kern oft wieder instabil. Uran-238 braucht 14 Zerfälle, bis es als Blei-206 zur Ruhe kommt. Der gelbe Pfad zeigt den Weg über die Nuklidkarte.',
        scene: { view: 'karte', z: 92, a: 238, chartMode: 'halbwertszeit', chain: true },
      },
      {
        title: 'Das Tal der Stabilität',
        text: 'Von über 3000 bekannten Kernen sind nur rund 250 stabil. Sie liegen unten im Tal. Je weiter ein Kern davon entfernt ist, desto schneller zerfällt er.',
        scene: { view: 'karte', z: 50, a: 120, chartMode: 'halbwertszeit' },
      },
    ],
  },
  {
    id: 'trends',
    title: 'Trends im Periodensystem',
    teaser: 'Warum Atome nach rechts kleiner werden',
    steps: [
      {
        title: 'Die Größe der Atome',
        text: 'Die Höhe der Säulen zeigt den Atomradius. Innerhalb einer Periode werden die Atome nach rechts kleiner, in einer Gruppe nach unten größer. Seltsam: Rechts haben sie doch mehr Teilchen.',
        scene: { view: 'table', z: null, property: 'atomicRadius' },
      },
      {
        title: 'Lithium: drei Protonen',
        text: 'Lithium hat zwei Schalen. Sein einziges äußeres Elektron wird nur von drei Protonen angezogen und liegt weit draußen.',
        scene: { view: 'atom', z: 3, model: 'schalen' },
      },
      {
        title: 'Neon: zehn Protonen',
        text: 'Neon hat ebenfalls zwei Schalen, aber zehn Protonen im Kern. Sie ziehen alle Elektronen stärker nach innen. Deshalb ist Neon kleiner als Lithium, obwohl es mehr Elektronen hat.',
        scene: { view: 'atom', z: 10, model: 'schalen' },
      },
      {
        title: 'Nach unten: eine Schale mehr',
        text: 'Mit jeder Periode kommt eine Schale dazu. Kalium hat vier, Cäsium sechs. Die äußeren Elektronen liegen immer weiter draußen.',
        scene: { view: 'atom', z: 55, model: 'schalen' },
      },
      {
        title: 'Wie fest die Elektronen sitzen',
        text: 'Die Ionisierungsenergie misst, wie viel Energie man braucht, um ein Elektron abzureißen. Sie verläuft genau umgekehrt: Kleine Atome halten ihre Elektronen fest, große geben sie leicht her.',
        scene: { view: 'table', z: null, property: 'ionizationEnergy' },
      },
      {
        title: 'Wer zieht am stärksten?',
        text: 'Die Elektronegativität sagt, wie stark ein Atom in einer Bindung Elektronen zu sich zieht. Oben rechts ist sie am größten: Fluor ist der Spitzenreiter. Edelgase gehen kaum Bindungen ein und bleiben flach.',
        scene: { view: 'table', z: 9, property: 'electronegativity' },
      },
    ],
  },
  {
    id: 'edelgase',
    title: 'Die Edelgase',
    teaser: 'Warum eine volle Schale zufrieden macht',
    steps: [
      {
        title: 'Die Einzelgänger',
        text: 'Ganz rechts stehen die Edelgase: Helium, Neon, Argon, Krypton, Xenon, Radon. Sie gehen fast keine Verbindungen ein.',
        scene: { view: 'table', z: null, highlight: 'edelgas' },
      },
      {
        title: 'Eine volle Schale',
        text: 'Neon hat in seiner äußeren Schale acht Elektronen: Sie ist voll. Es gibt nichts, was Neon abgeben oder aufnehmen möchte.',
        scene: { view: 'atom', z: 10, model: 'schalen' },
      },
      {
        title: 'Eins zu viel',
        text: 'Natrium steht direkt nach Neon und hat ein Elektron mehr, allein in einer neuen Schale. Es gibt dieses Elektron sehr gern ab.',
        scene: { view: 'atom', z: 11, model: 'schalen' },
      },
      {
        title: 'Eins zu wenig',
        text: 'Fluor steht direkt vor Neon. Ihm fehlt ein einziges Elektron zur vollen Schale, und es nimmt sich gierig eins. Natrium und Fluor reagieren deshalb heftig miteinander.',
        scene: { view: 'atom', z: 9, model: 'schalen' },
      },
      {
        title: 'Am festesten gehalten',
        text: 'Edelgase halten ihre Elektronen fester als alle anderen Elemente ihrer Periode: Ihre Säulen bei der Ionisierungsenergie sind die höchsten. Helium steht ganz oben.',
        scene: { view: 'table', z: 2, property: 'ionizationEnergy' },
      },
      {
        title: 'Leuchtende Gase',
        text: 'Schickt man Strom durch Neon, leuchtet es rot-orange: das Neonlicht. Jedes Gas hat sein eigenes Muster aus Farben; das Infofeld zeigt das Spektrum.',
        scene: { view: 'table', z: 10 },
      },
      {
        title: 'Kälter geht es kaum',
        text: 'Alle Edelgase sind bei Raumtemperatur gasförmig. Helium wird bei normalem Druck nicht einmal am absoluten Nullpunkt fest: Es bleibt flüssig.',
        scene: { view: 'table', z: 2, slider: 'temperatur', kelvin: 0 },
      },
    ],
  },
];

export function tourInfo(id: TourId): Tour {
  const tour = TOURS.find((t) => t.id === id);
  if (!tour) throw new Error(`Unbekannte Tour ${id}`);
  return tour;
}
