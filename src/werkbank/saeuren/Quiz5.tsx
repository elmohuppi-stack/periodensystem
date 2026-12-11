import { ChapterQuiz, type QuizSetup } from '../ChapterQuiz';
import { CHAPTER_QUIZ5_LENGTH, chapterQuiz5 } from '../check10';

const SETUP: QuizSetup = {
  make: chapterQuiz5,
  length: CHAPTER_QUIZ5_LENGTH,
  storeKey: 'periodensystem.werkbank.quiz5',
  chapters: 'Kapitel 10',
};

/** Quiz zu Kapitel 10, lädt erst mit diesem Quiz */
export function Quiz5Stage() {
  return (
    <div className="h-full overflow-y-auto">
      <ChapterQuiz setup={SETUP} />
    </div>
  );
}

/** Das Wichtigste aus Kapitel 10, zum Wiederholen neben dem Quiz */
export function Quiz5Panel() {
  return (
    <div className="space-y-2 text-sm text-gray-200">
      <h3 className="font-semibold text-white">Das Wichtigste aus Kapitel 10</h3>
      <ul className="list-disc space-y-1.5 pl-5">
        <li>Säuren geben Protonen ab, Basen nehmen sie auf (Brønsted). Wasser kann beides.</li>
        <li>
          pH = −lg c(H₃O⁺). Jede Stufe ist ein Faktor zehn: pH 2 hat hundertmal so viele
          Oxonium-Ionen wie pH 4.
        </li>
        <li>Neutral: c(H₃O⁺) = c(OH⁻) = 10⁻⁷ mol/L bei 25 °C, denn K_W = 10⁻¹⁴.</li>
        <li>
          Stark heißt: gibt das Proton fast ganz ab. Konzentriert heißt: viel davon. Das eine sagt
          nichts über das andere.
        </li>
        <li>Schwache Säure: pH ≈ ½ · (pK_S − lg c). Je kleiner pK_S, desto stärker die Säure.</li>
        <li>
          Titration: Am Äquivalenzpunkt sind Säure und Lauge gleich viel. Bei schwacher Säure liegt
          er über 7; der Indikator muss dort umschlagen.
        </li>
        <li>
          Puffer: schwache Säure und ihre Base. Er hält den pH-Wert nahe pK_S, bis ein Teil
          verbraucht ist.
        </li>
      </ul>
    </div>
  );
}
