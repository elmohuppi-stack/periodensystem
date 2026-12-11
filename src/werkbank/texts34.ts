/**
 * Texte der Szenen in Kapitel 3 und 4, in zwei Tiefen. Ein eigenes Modul, damit Kapitel 1
 * und 2 nicht größer werden; es lädt mit den Szenen.
 */
import type { LateScene, SceneText } from './texts';

export const SCENE_TEXT_34: Record<LateScene, SceneText> = {
  aufgaben: {
    leitfrage: 'Kannst du es bauen?',
    predict: {
      question:
        'Ethanol hat die Summenformel C₂H₆O. Wie viele verschiedene Moleküle passen zu dieser Formel?',
      options: [
        { label: 'nur eines', correct: false },
        { label: 'zwei', correct: true },
        { label: 'drei', correct: false },
      ],
      reveal:
        'Zwei: Ethanol, mit dem Sauerstoff am Ende, und Dimethylether, mit dem Sauerstoff in der Mitte. Gleiche Formel, anderer Stoff. Solche Moleküle heißen Isomere.',
    },
    tryIt: {
      einstieg:
        'Wähle eine Aufgabe und baue links. Die Werkbank erkennt, wenn es stimmt. Ein Tipp hilft, wenn du nicht weiterkommst.',
      vertiefung:
        'Die Werkbank vergleicht dein Molekül über einen Schlüssel aus OpenChemLib, gleich wie du es zeichnest. Bei Schwefelsäure zählt zusätzlich die Schreibweise.',
    },
  },
  trainer: {
    leitfrage: 'Wie stellt man eine Lewis-Formel auf, ohne zu raten?',
    predict: {
      question: 'Wie viele Valenzelektronen hat das Hydroxid-Ion OH⁻ insgesamt?',
      options: [
        { label: '7', correct: false },
        { label: '8', correct: true },
        { label: '9', correct: false },
      ],
      reveal:
        'Acht: sechs vom Sauerstoff, eines vom Wasserstoff, und eines für die negative Ladung. Die Ladung zählt mit, sonst geht die Formel nicht auf.',
    },
    tryIt: {
      einstieg:
        'Wähle ein Teilchen und geh die sechs Schritte durch. Jeder Schritt wird geprüft. Links wächst die Formel mit.',
      vertiefung:
        'Die Teilchen der Vertiefung brauchen Formalladungen, koordinative Bindungen oder das erweiterte Oktett. Die Schreibweise wählst du in der Galerie; sie gilt auch hier.',
    },
  },
  ballons: {
    leitfrage: 'Warum ist Wasser gewinkelt und CO₂ gestreckt?',
    predict: {
      question: 'Wasser hat zwei Bindungen wie CO₂. Ist es auch gestreckt?',
      options: [
        { label: 'ja, H–O–H liegt auf einer Linie', correct: false },
        { label: 'nein, es ist gewinkelt', correct: true },
      ],
      reveal:
        'Gewinkelt, mit 104,5°. Am Sauerstoff sitzen außer den beiden Bindungen noch zwei freie Paare. Alle vier stoßen sich ab wie Luftballons an einem Knoten.',
    },
    tryIt: {
      einstieg:
        'Füge Bindungen und freie Paare hinzu oder nimm welche weg. Die Ballons rücken auseinander, die Form bekommt ihren Namen. Dreh das Bild mit der Maus oder dem Finger.',
      vertiefung:
        'Elektronenpaarabstoßungsmodell (EPA, VSEPR): Die Bereiche verteilen sich auf einer Kugel so weit wie möglich. Freie Paare stoßen stärker ab und drücken die Winkel zwischen den Bindungen zusammen.',
    },
  },
  pfeile: {
    leitfrage: 'Wann ist ein Molekül polar?',
    predict: {
      question: 'Die C=O-Bindung ist polar. Ist CO₂ ein polares Molekül?',
      options: [
        { label: 'ja', correct: false },
        { label: 'nein', correct: true },
      ],
      reveal:
        'Nein. Die beiden Pfeile sind gleich lang und zeigen genau entgegengesetzt, weil CO₂ gestreckt ist. Ihre Summe ist null.',
    },
    tryIt: {
      einstieg:
        'Wähle ein Molekül. Jede Bindung trägt einen Pfeil zum Atom, das stärker zieht. Der große Pfeil ist ihre Summe.',
      vertiefung:
        'Die Pfeile sind so lang wie die Differenz der Elektronegativitäten. Ihre Summe ist eine Näherung für das Dipolmoment. Freie Paare und Formalladungen kennt sie nicht; bei CO liegt sie daneben.',
    },
  },
  flaeche: {
    leitfrage: 'Wo sitzen die Elektronen?',
    predict: {
      question: 'Wo ist ein Wassermolekül negativ geladen?',
      options: [
        { label: 'an den Wasserstoffatomen', correct: false },
        { label: 'am Sauerstoff', correct: true },
        { label: 'nirgends, es ist neutral', correct: false },
      ],
      reveal:
        'Am Sauerstoff. Insgesamt ist Wasser neutral, aber Sauerstoff zieht die Elektronen zu sich. Dort ist die Fläche rot, an den Wasserstoffatomen blau.',
    },
    tryIt: {
      einstieg:
        'Rot heißt: Hier überwiegen die Elektronen. Blau: Hier fehlen sie. Wähle ein Molekül und dreh es.',
      vertiefung:
        'Die Farbe ist das elektrostatische Potenzial der Teilladungen nach MMFF94 (PubChem) auf der Van-der-Waals-Fläche. Daneben stehen Formal- und Teilladungen zum Vergleich.',
    },
  },
  bauen: {
    leitfrage: 'Wie viele Bindungen geht ein Atom ein, und wo bleiben die übrigen Elektronen?',
    predict: {
      question:
        'Stickstoff hat fünf Außenelektronen. Wie viele Bindungen geht ein Stickstoffatom ein, wenn es acht Elektronen um sich haben soll?',
      options: [
        { label: 'zwei', correct: false },
        { label: 'drei', correct: true },
        { label: 'fünf', correct: false },
        { label: 'acht', correct: false },
      ],
      reveal:
        'Drei. Jede Bindung bringt ein Elektron des Partners dazu: fünf plus drei sind acht. Zwei Elektronen bleiben übrig, als freies Paar. So entsteht Ammoniak, NH₃. Probier es aus: Bau ein Stickstoffatom und füll es mit Wasserstoff auf.',
    },
    tryIt: {
      einstieg:
        'Wähle ein Element und tippe auf die Fläche. Ziehe von einem Atom ins Leere für einen Partner, von Atom zu Atom für eine Bindung. Eine Bindung antippen macht sie doppelt oder dreifach. „H auffüllen“ ergänzt den Wasserstoff.',
      vertiefung:
        'Bindungen, freie Paare und Ladungen folgen den Regeln der Oktettregel; was sie verletzt, lehnt die Werkbank ab und sagt warum. Die koordinative Bindung teilt ein freies Paar (NH₄⁺, CO). Daneben faltet sich das Molekül in 3D (Konformer und Kraftfeld MMFF94).',
    },
  },
};
