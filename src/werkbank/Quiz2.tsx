import { ChapterQuiz, type QuizSetup } from './ChapterQuiz';
import { CHAPTER_QUIZ2_LENGTH, chapterQuiz2 } from './check2';

const SETUP: QuizSetup = {
  make: chapterQuiz2,
  length: CHAPTER_QUIZ2_LENGTH,
  storeKey: 'periodensystem.werkbank.quiz2',
  chapters: 'Kapitel 3 und 4',
};

/** Quiz zu Kapitel 3 und 4, lädt erst mit diesen Kapiteln */
export function Quiz2Stage() {
  return (
    <div className="h-full overflow-y-auto">
      <ChapterQuiz setup={SETUP} />
    </div>
  );
}

/** Das Wichtigste aus Kapitel 3 und 4, zum Wiederholen neben dem Quiz */
export function Quiz2Panel() {
  return (
    <div className="space-y-2 text-sm text-gray-200">
      <h3 className="font-semibold text-white">Das Wichtigste aus Kapitel 3 und 4</h3>
      <ul className="list-disc space-y-1.5 pl-5">
        <li>
          Bindungen eines ungeladenen Atoms mit vollem Oktett: acht minus Valenzelektronen (C 4, N
          3, O 2, Halogene 1). Wasserstoff bindet einmal.
        </li>
        <li>
          Lewis-Formel in sechs Schritten: Elektronen zählen, Gerüst (kleinste Elektronegativität in
          die Mitte, H außen), Einfachbindungen, freie Paare außen zuerst, Oktett über
          Mehrfachbindungen, Formalladungen.
        </li>
        <li>
          Formalladung: Valenzelektronen minus freie Elektronen minus halbe Bindungselektronen. Eine
          Buchführung, keine echte Ladung.
        </li>
        <li>
          Koordinative Bindung: Ein Atom teilt ein freies Paar (NH₄⁺, H₃O⁺, CO). Der Spender bekommt
          +, der Empfänger −.
        </li>
        <li>
          Gestalt: Bindungspartner und freie Paare stoßen sich ab. 2 Bereiche linear, 3
          trigonal-planar, 4 tetraedrisch. Freie Paare brauchen mehr Platz (Wasser 104,5°).
        </li>
        <li>
          Polar ist ein Molekül, wenn sich die Pfeile der Bindungen nicht aufheben: Wasser ja, CO₂
          nein.
        </li>
      </ul>
    </div>
  );
}
