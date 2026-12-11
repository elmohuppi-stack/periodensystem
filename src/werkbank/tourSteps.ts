/**
 * Tour „Warum halten Atome zusammen?“ durch Kapitel 1 und 2. Jeder Schritt beginnt mit
 * einer Frage zum Vermuten; die Antwort erscheint erst auf Wunsch.
 */
import type { Route } from './state';

export interface TourStep {
  title: string;
  question: string;
  answer: string;
  route: Partial<Route> & Pick<Route, 'scene'>;
  /** Für die Energietreppe: bei welchem Schritt sie steht */
  ladderStep?: number;
}

export const TOUR: readonly TourStep[] = [
  {
    title: 'Zwei gleiche Atome',
    question: 'Zwei Wasserstoffatome teilen sich ihre Elektronen. Wo sitzt das gemeinsame Paar?',
    answer:
      'Genau in der Mitte. Beide ziehen gleich stark: eine unpolare Elektronenpaarbindung. So halten auch Stickstoff und Sauerstoff in der Luft zusammen.',
    route: { scene: 'bindung', pair: [1, 1] },
  },
  {
    title: 'Ungleiche Partner',
    question: 'Jetzt Wasserstoff und Chlor. Was ändert sich an der Wolke?',
    answer:
      'Chlor zieht stärker. Das Paar rutscht zum Chlor, es entstehen Teilladungen δ+ und δ−: eine polare Bindung.',
    route: { scene: 'bindung', pair: [1, 17] },
  },
  {
    title: 'Einer gewinnt',
    question: 'Natrium und Chlor: Wer gewinnt das Tauziehen, und wie deutlich?',
    answer:
      'Chlor bekommt das Elektron ganz. Aus den Atomen werden Ionen, Na⁺ und Cl⁻. Zwischen ihnen wirkt die Ionenbindung.',
    route: { scene: 'bindung', pair: [11, 17] },
  },
  {
    title: 'Warum gerade so weit?',
    question: 'Warum kleben zwei Atome nicht einfach ganz aufeinander?',
    answer:
      'Zu nah stoßen sich die Kerne ab, zu weit hält nichts mehr. Dazwischen liegt eine Mulde: Dort sitzt die Bindung, mit fester Länge. Zieh am Regler und lass los.',
    route: { scene: 'mulde', molecule: 'H2' },
  },
  {
    title: 'Ionen kosten Energie',
    question:
      'Bis hierher hat es Energie gekostet, aus Natrium und Chlor Ionen zu machen. Woher kommt der Gewinn?',
    answer:
      'Aus dem Gitter. Erst wenn sich die Ionen zum Kristall ordnen, wird viel Energie frei. Klick auf „Weiter“ unter der Treppe.',
    route: { scene: 'salz', salt: 'NaCl' },
    ladderStep: 4,
  },
  {
    title: 'Der Elektronensee',
    question: 'Und wenn zwei Metallatome binden? Keines von beiden will Elektronen haben.',
    answer:
      'Dann gehören sie allen. Die Atomrümpfe schwimmen in einem See aus Elektronen. Darum leiten Metalle Strom und lassen sich biegen. Probier „Draufschlagen“.',
    route: { scene: 'metall' },
  },
  {
    title: 'Ladungen ausgleichen',
    question: 'Aluminium bildet Al³⁺, Sauerstoff O²⁻. Wie viele Ionen von jeder Sorte braucht es?',
    answer: 'Zwei Al³⁺ und drei O²⁻: sechs Plus, sechs Minus. Die Formel ist Al₂O₃.',
    route: { scene: 'formel', ions: [13, 8] },
  },
  {
    title: 'Faustregeln haben Grenzen',
    question:
      'Natrium und Wasserstoff unterscheiden sich in der Elektronegativität nur um 1,27. Ist ihre Verbindung ein Salz?',
    answer:
      'Ja. Natriumhydrid besteht aus Na⁺ und H⁻. Die Faustregel der Elektronegativität hilft oft, aber nicht immer. Zum Schluss: das Quiz.',
    route: { scene: 'bindung', pair: [11, 1] },
  },
];
