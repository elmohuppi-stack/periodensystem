import { ChapterQuiz, type QuizSetup } from '../ChapterQuiz';
import { CHAPTER_QUIZ6_LENGTH, chapterQuiz6 } from '../check11';

const SETUP: QuizSetup = {
  make: chapterQuiz6,
  length: CHAPTER_QUIZ6_LENGTH,
  storeKey: 'periodensystem.werkbank.quiz6',
  chapters: 'Kapitel 11',
};

/** Quiz zu Kapitel 11, lädt erst mit diesem Quiz */
export function Quiz6Stage() {
  return (
    <div className="h-full overflow-y-auto">
      <ChapterQuiz setup={SETUP} />
    </div>
  );
}

/** Das Wichtigste aus Kapitel 11, zum Wiederholen neben dem Quiz */
export function Quiz6Panel() {
  return (
    <div className="space-y-2 text-sm text-gray-200">
      <h3 className="font-semibold text-white">Das Wichtigste aus Kapitel 11</h3>
      <ul className="list-disc space-y-1.5 pl-5">
        <li>
          Oxidation heißt Elektronen abgeben, Reduktion aufnehmen. Beides geschieht immer zusammen,
          auch ganz ohne Sauerstoff.
        </li>
        <li>
          Oxidationszahl: Die Elektronen jeder Bindung bekommt der elektronegativere Partner. Die
          Summe ist die Ladung des Teilchens. Elemente haben 0.
        </li>
        <li>
          Redoxgleichung: Teilgleichungen aufstellen, Elektronen auf das kleinste gemeinsame
          Vielfache bringen, addieren, kürzen, Atome und Ladungen prüfen.
        </li>
        <li>
          Spannungsreihe: Je weiter oben, desto leichter gibt ein Metall Elektronen ab. ΔE =
          E°(Kathode) − E°(Anode); Zink und Kupfer: 1,10 V.
        </li>
        <li>
          Anode = Oxidation, Kathode = Reduktion. In der Batterie ist die Anode der Minuspol, bei
          der Elektrolyse der Pluspol.
        </li>
        <li>Im Draht fließen Elektronen, in Lösung und Salzbrücke wandern Ionen.</li>
        <li>Elektrolyse: m = I · t · M / (z · F), F = 96 485 C/mol.</li>
        <li>Zink schützt Eisen als Opferanode; Kupfer daneben lässt es schneller rosten.</li>
      </ul>
    </div>
  );
}
