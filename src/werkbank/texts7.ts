/**
 * Texte der Szenen in Kapitel 7 („Wie viele Teilchen sind das?“), in zwei Tiefen. Ein eigenes
 * Modul, das mit den Szenen lädt.
 */
import type { Scene7, SceneText } from './texts';

export const SCENE_TEXT_7: Record<Scene7, SceneText> = {
  molwaage: {
    leitfrage: 'Wie zählt man Teilchen, die man nicht sieht?',
    predict: {
      question: 'Was enthält mehr Teilchen: 18 g Wasser oder 18 g Zucker?',
      options: [
        { label: 'das Wasser', correct: true },
        { label: 'der Zucker', correct: false },
        { label: 'beide gleich viele', correct: false },
      ],
      reveal:
        'Das Wasser, und zwar 19-mal so viele. Ein Zuckermolekül ist 19-mal so schwer wie ein Wassermolekül. Gleiche Masse heißt nicht gleich viele Teilchen.',
    },
    tryIt: {
      einstieg:
        'Wähle zwei Stoffe und schalte um: gleich schwer oder gleich viele Teilchen. Die Punkte zeigen, wie viele Teilchen in jeder Schale liegen.',
      vertiefung:
        'Wähle zwei Stoffe und schalte um zwischen gleicher Masse und gleicher Stoffmenge. Unten rechnest du die Konzentration aus, wenn sich der linke Stoff in Wasser löst.',
    },
  },
  gleichung: {
    leitfrage: 'Wie viele Teilchen reagieren miteinander?',
    predict: {
      question:
        'Wasserstoff verbrennt: H₂ + O₂ → H₂O. Rechts fehlt ein Sauerstoffatom. Darf man H₂O in H₂O₂ ändern?',
      options: [
        { label: 'ja, dann stimmt es', correct: false },
        { label: 'nein', correct: true },
      ],
      reveal:
        'Nein. H₂O₂ ist Wasserstoffperoxid, ein anderer Stoff. Die kleinen Zahlen gehören zum Stoff. Ändern darf man nur die großen Zahlen davor: 2 H₂ + O₂ → 2 H₂O.',
    },
    tryIt: {
      einstieg:
        'Wähle eine Gleichung und stelle mit Plus und Minus die Zahlen vor den Formeln ein. Die Balken zeigen je Element, wie viele Atome links und rechts stehen.',
      vertiefung:
        'Bei Ionen muss auch die Ladung links und rechts gleich sein. Gesucht sind die kleinsten ganzen Zahlen; ein Vielfaches stimmt auch, ist aber nicht üblich.',
    },
  },
};
