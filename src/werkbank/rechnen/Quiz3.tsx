import { ChapterQuiz, type QuizSetup } from '../ChapterQuiz';
import { CHAPTER_QUIZ3_LENGTH, chapterQuiz3 } from '../check7';

const SETUP: QuizSetup = {
  make: chapterQuiz3,
  length: CHAPTER_QUIZ3_LENGTH,
  storeKey: 'periodensystem.werkbank.quiz3',
  chapters: 'Kapitel 7',
};

/** Quiz zu Kapitel 7, lädt erst mit diesem Kapitel */
export function Quiz3Stage() {
  return (
    <div className="h-full overflow-y-auto">
      <ChapterQuiz setup={SETUP} />
    </div>
  );
}

/** Das Wichtigste aus Kapitel 7, zum Wiederholen neben dem Quiz */
export function Quiz3Panel() {
  return (
    <div className="space-y-2 text-sm text-gray-200">
      <h3 className="font-semibold text-white">Das Wichtigste aus Kapitel 7</h3>
      <ul className="list-disc space-y-1.5 pl-5">
        <li>Ein Mol sind 6,022 · 10²³ Teilchen, bei jedem Stoff (Avogadro-Konstante).</li>
        <li>
          Molare Masse M: Summe der Atommassen in g/mol. H₂O: 2 · 1 + 16 = 18 g/mol (gerundet).
        </li>
        <li>Stoffmenge n = m : M. 36 g Wasser sind 36 g : 18 g/mol = 2 mol.</li>
        <li>Gleiche Masse heißt nicht gleich viele Teilchen: Leichte Teilchen sind mehr.</li>
        <li>Konzentration c = n : V, in mol/l.</li>
        <li>
          Ausgleichen: nur die Zahlen vor den Formeln ändern. Mit dem Element anfangen, das links
          und rechts in nur einem Stoff steckt; O₂ und H₂ zuletzt.
        </li>
        <li>Bei einer Reaktion bleiben Atome und Masse erhalten. Sie ordnen sich nur neu.</li>
      </ul>
    </div>
  );
}
