/**
 * Texte der Szenen in Kapitel 11 („Wie kommt Strom aus Chemie?“), in zwei Tiefen. Ein eigenes
 * Modul, das mit den Szenen lädt.
 */
import type { Scene11, SceneText } from './texts';

export const SCENE_TEXT_11: Record<Scene11, SceneText> = {
  oxzahl: {
    leitfrage: 'Braucht eine Oxidation Sauerstoff?',
    predict: {
      question:
        'Magnesium verbrennt mit Sauerstoff zu Magnesiumoxid, Natrium reagiert mit Chlor zu Kochsalz. Welche der beiden Reaktionen ist eine Oxidation?',
      options: [
        { label: 'beide', correct: true },
        { label: 'nur die mit Sauerstoff', correct: false },
        { label: 'keine, es sind Salzbildungen', correct: false },
      ],
      reveal:
        'Beide. Magnesium und Natrium geben Elektronen ab, ihre Oxidationszahl steigt von 0 auf +II und +I. Oxidation heißt: Elektronen abgeben. Der Name stammt aus der Zeit, als man nur Reaktionen mit Sauerstoff kannte.',
    },
    tryIt: {
      einstieg:
        'Tippe ein Atom an und gib ihm seine Oxidationszahl. Wenn du nicht weiterweißt, lass die Elektronen jeder Bindung zum Partner mit der höheren Elektronegativität wandern und zähle nach.',
      vertiefung:
        'Vergleiche Methan, Methanol, Methanal, Ameisensäure und Kohlenstoffdioxid: Wie steigt die Oxidationszahl des Kohlenstoffs? In Ethanol und Essigsäure haben die beiden C-Atome verschiedene Zahlen. Woran liegt das?',
    },
  },
  redox: {
    leitfrage: 'Wie gleicht man eine Redoxgleichung aus?',
    predict: {
      question:
        'Permanganat (MnO₄⁻) oxidiert Eisen(II)-Ionen zu Eisen(III)-Ionen. Wie viele Elektronen gibt dabei ein Fe²⁺ ab?',
      options: [
        { label: 'eines', correct: true },
        { label: 'fünf', correct: false },
        { label: 'zwei', correct: false },
      ],
      reveal:
        'Eines: Aus Fe²⁺ wird Fe³⁺. Das Permanganat nimmt dagegen fünf auf, das Mangan geht von +VII auf +II. Darum braucht ein MnO₄⁻ fünf Fe²⁺.',
    },
    tryIt: {
      einstieg:
        'Arbeite die Schritte nacheinander ab: Oxidationszahlen bestimmen, Oxidation und Reduktion getrennt aufschreiben, die Elektronen auf gleiche Zahl bringen, zusammenzählen. Die Tabelle zeigt nach jedem Schritt, ob Atome und Ladungen aufgehen.',
      vertiefung:
        'Nimm Permanganat oder den Bleiakku: Dort gleichen erst H₃O⁺ die Ladungen aus, dann Wasser den Sauerstoff. Warum kürzen sich am Ende Wasser und H₃O⁺ teilweise heraus?',
    },
  },
  wasserfall: {
    leitfrage: 'Welches Metall gibt seine Elektronen ab?',
    predict: {
      question:
        'Ein Zinkblech in Zinksulfatlösung, ein Kupferblech in Kupfersulfatlösung, verbunden durch einen Draht. Welches Metall löst sich auf?',
      options: [
        { label: 'das Zink', correct: true },
        { label: 'das Kupfer', correct: false },
        { label: 'beide gleich schnell', correct: false },
      ],
      reveal:
        'Das Zink. Es steht in der Spannungsreihe weiter oben (−0,76 V gegen +0,34 V) und gibt seine Elektronen leichter ab. Sie fließen durch den Draht zum Kupfer, wo sich Kupfer-Ionen als Metall abscheiden.',
    },
    tryIt: {
      einstieg:
        'Wähle zwei Metalle für die beiden Becher. Die Elektronen fallen vom oberen zum unteren; die Fallhöhe ist die Spannung. Probier das Daniell-Element und den Bleiakku.',
      vertiefung:
        'Verdünne die Lösung um eine Elektrode: Die Nernst-Gleichung verschiebt ihre Stufe. Baue eine Konzentrationszelle aus zweimal Kupfer. Wie groß ist die Spannung bei einem Verhältnis von 1 zu 1000?',
    },
  },
  elektrolyse: {
    leitfrage: 'Ist die Anode immer der Pluspol?',
    predict: {
      question: 'In der Batterie ist die Anode der Minuspol. Und bei der Elektrolyse?',
      options: [
        { label: 'der Pluspol', correct: true },
        { label: 'auch der Minuspol', correct: false },
        { label: 'bei der Elektrolyse gibt es keine Anode', correct: false },
      ],
      reveal:
        'Der Pluspol. Die Anode ist immer der Ort der Oxidation. In der Batterie entstehen dort Elektronen, also ist sie der Minuspol. Bei der Elektrolyse saugt die Stromquelle dort Elektronen ab, also ist sie der Pluspol.',
    },
    tryIt: {
      einstieg:
        'Dreh die Spannung hoch, bis sich Kupfer abscheidet. Unter welcher Spannung passiert gar nichts? Schalte dann um zum Rost: Was ändert ein Stück Zink am Eisen?',
      vertiefung:
        'Lies ab, wie viel Kupfer sich in einer Stunde abscheidet, und rechne nach: m = I · t · M / (z · F). Warum rostet Eisen mit Kupfer daneben schneller als allein?',
    },
  },
};
