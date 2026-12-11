/**
 * Was der Kopf der Werkbank über die Touren wissen muss: Titel, Kapitel und Quiz. Die Schritte
 * selbst (tourSteps.ts) laden erst, wenn man eine Tour startet. Ein Test hält beide gleich.
 */
import type { ChapterNumber, QuizId, TourId } from './state';

export interface TourMeta {
  id: TourId;
  title: string;
  /** Zu diesen Kapiteln startet der Knopf „Tour“ diese Tour */
  chapters: readonly ChapterNumber[];
  /** Am Ende geht es zu diesem Quiz */
  quiz: QuizId;
}

export const TOUR_META: readonly TourMeta[] = [
  { id: 'bindung', title: 'Warum halten Atome zusammen?', chapters: [1, 2], quiz: 'quiz' },
  {
    id: 'molekuele',
    title: 'Wie liest und schreibt man ein Molekül?',
    chapters: [3],
    quiz: 'quiz2',
  },
  { id: 'gestalt', title: 'Warum ist Wasser gewinkelt?', chapters: [4], quiz: 'quiz2' },
  { id: 'rechnen', title: 'Wie viele Teilchen sind das?', chapters: [7], quiz: 'quiz3' },
  { id: 'energie', title: 'Woher kommt die Wärme einer Reaktion?', chapters: [8], quiz: 'quiz4' },
  {
    id: 'gleichgewicht',
    title: 'Warum hört eine Reaktion nicht einfach auf?',
    chapters: [9],
    quiz: 'quiz4',
  },
  { id: 'saeuren', title: 'Was misst der pH-Wert?', chapters: [10], quiz: 'quiz5' },
  { id: 'strom', title: 'Wie kommt Strom aus Chemie?', chapters: [11], quiz: 'quiz6' },
];

export function tourMetaForChapter(chapter: ChapterNumber): TourMeta {
  return TOUR_META.find((t) => t.chapters.includes(chapter)) ?? (TOUR_META[0] as TourMeta);
}
