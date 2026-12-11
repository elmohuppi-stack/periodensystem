import { ChapterQuiz, type QuizSetup } from '../ChapterQuiz';
import { CHAPTER_QUIZ4_LENGTH, chapterQuiz4 } from '../check8';

const SETUP: QuizSetup = {
  make: chapterQuiz4,
  length: CHAPTER_QUIZ4_LENGTH,
  storeKey: 'periodensystem.werkbank.quiz4',
  chapters: 'Kapitel 8 und 9',
};

/** Quiz zu Kapitel 8 und 9, lädt erst mit diesem Quiz */
export function Quiz4Stage() {
  return (
    <div className="h-full overflow-y-auto">
      <ChapterQuiz setup={SETUP} />
    </div>
  );
}

/** Das Wichtigste aus Kapitel 8 und 9, zum Wiederholen neben dem Quiz */
export function Quiz4Panel() {
  return (
    <div className="space-y-2 text-sm text-gray-200">
      <h3 className="font-semibold text-white">Das Wichtigste aus Kapitel 8 und 9</h3>
      <ul className="list-disc space-y-1.5 pl-5">
        <li>Bindungen brechen kostet Energie, Bindungen knüpfen bringt Energie.</li>
        <li>
          Energiekonto: ΔᵣH ≈ Σ E(gebrochen) − Σ E(geknüpft). Mittlere Bindungsenthalpien geben eine
          Schätzung.
        </li>
        <li>Exotherm: ΔᵣH &lt; 0, es wird warm. Was das System abgibt, zählt negativ.</li>
        <li>
          Vor jeder Reaktion liegt ein Berg, die Aktivierungsenergie. Exotherm heißt nicht schnell.
        </li>
        <li>Ein Katalysator senkt den Berg; Start, Ziel und ΔᵣH bleiben gleich.</li>
        <li>10 °C wärmer: oft zwei- bis dreimal so schnell (RGT-Regel).</li>
        <li>
          Von selbst läuft, was ΔG = ΔH − TΔS &lt; 0 hat. So kann auch etwas laufen, das Wärme
          schluckt, wenn die Unordnung stark wächst.
        </li>
        <li>
          Im Gleichgewicht laufen Hin- und Rückreaktion gleich schnell. Die Mengen bleiben gleich,
          die Teilchen reagieren weiter.
        </li>
        <li>
          Le Chatelier: Das Gleichgewicht weicht einem Zwang aus. Wärme begünstigt die Seite, die
          Wärme schluckt; Druck die Seite mit weniger Gasteilchen; ein nachgefüllter Stoff wird zum
          Teil umgesetzt.
        </li>
        <li>
          Haber-Bosch: Kälte gäbe mehr Ammoniak, aber zu langsam. Die Technik nimmt etwa 400 bis 500
          °C, hohen Druck, einen Katalysator und führt das Gas im Kreis.
        </li>
      </ul>
    </div>
  );
}
