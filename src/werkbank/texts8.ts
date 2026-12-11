/**
 * Texte der Szenen in Kapitel 8 („Woher kommt die Wärme einer Reaktion?“) und Kapitel 9
 * („Warum hört eine Reaktion nicht einfach auf?“), in zwei Tiefen. Ein eigenes Modul, das mit
 * den Szenen lädt.
 */
import type { Scene8, SceneText } from './texts';

export const SCENE_TEXT_8: Record<Scene8, SceneText> = {
  reaktion: {
    leitfrage: 'Woher kommt die Wärme einer Reaktion?',
    predict: {
      question: 'Wird Energie frei, wenn eine Bindung bricht?',
      options: [
        { label: 'ja, darum wird es warm', correct: false },
        { label: 'nein, Brechen kostet Energie', correct: true },
        { label: 'kommt auf die Bindung an', correct: false },
      ],
      reveal:
        'Nein. Jede Bindung zu brechen kostet Energie, immer. Frei wird Energie erst, wenn neue Bindungen entstehen. Warm wird es, wenn die neuen Bindungen stärker sind als die alten.',
    },
    tryIt: {
      einstieg:
        'Wähle eine Reaktion und drücke „Zünden“. Erst brechen die Bindungen, der Balken steigt. Dann fügen sich die Atome neu zusammen, der Balken fällt. Wo er am Ende steht, sagt, ob es warm wird.',
      vertiefung:
        'Das Konto rechnet mit mittleren Bindungsenthalpien für Gase. Vergleiche es mit dem gemessenen Wert: Bei kleinen Molekülen trifft es gut, bei Verbrennungen liegt es daneben. Unten steht, warum.',
    },
  },
  berg: {
    leitfrage: 'Warum brennt Holz nicht von allein?',
    predict: {
      question:
        'Wasserstoff und Sauerstoff geben beim Verbrennen viel Wärme ab. Warum steht ein Gemisch trotzdem ruhig da?',
      options: [
        { label: 'Es fehlt ein Anstoß über einen Berg', correct: true },
        { label: 'Die beiden Gase mischen sich nicht', correct: false },
        { label: 'Die Gase reagieren nur im Licht', correct: false },
      ],
      reveal:
        'Vor jeder Reaktion liegt ein Berg: Die alten Bindungen müssen sich erst lockern. Ein Funke bringt die ersten Teilchen hinüber, ihre Wärme dann die nächsten. Bei Raumtemperatur schafft es fast keins von allein.',
    },
    tryIt: {
      einstieg:
        'Schiebe die Kugel über den Berg. Bei Wasserstoffperoxid wählst du einen Katalysator: Der Pass wird niedriger, Start und Ziel bleiben, wo sie sind.',
      vertiefung:
        'Wie viel schneller wird es mit Katalysator? Die Gleichung von Arrhenius rechnet es aus. Unten stellst du die Temperatur ein und siehst, wie viele Teilchen genug Energie für den Pass haben.',
    },
  },
  kuehlkompresse: {
    leitfrage: 'Kann etwas von selbst passieren, das Wärme schluckt?',
    predict: {
      question:
        'In einer Kühlkompresse löst sich Ammoniumnitrat in Wasser, und es wird kalt. Wie kann das von selbst gehen?',
      options: [
        { label: 'Die Teilchen gewinnen Unordnung, das zieht stärker', correct: true },
        { label: 'Das Salz bringt Kälte mit', correct: false },
        { label: 'Das geht nur mit Strom', correct: false },
      ],
      reveal:
        'Die Ionen verteilen sich im ganzen Wasser: Es gibt viel mehr Möglichkeiten, sie anzuordnen, als im Kristall. Dieser Zug zur Unordnung (Entropie) ist stärker als die Wärme, die das Lösen kostet.',
    },
    tryIt: {
      einstieg:
        'Wähle ein Salz und eine Menge. Das Thermometer zeigt, wie warm oder kalt das Wasser wird. Die Waage zeigt die zwei Kräfte: Wärme und Unordnung.',
      vertiefung:
        'Die Waage rechnet ΔG = ΔH − TΔS. Stell die Temperatur ein: Bei welcher Temperatur kippt die Waage? Unter der Annahme, dass ΔH und ΔS nicht von der Temperatur abhängen.',
    },
  },
  teilchen: {
    leitfrage: 'Passiert im Gleichgewicht noch etwas?',
    predict: {
      question:
        'Im Kasten ändert sich die Farbe nicht mehr. Reagieren die Teilchen noch miteinander?',
      options: [
        { label: 'ja, hin und zurück gleich oft', correct: true },
        { label: 'nein, die Reaktion ist fertig', correct: false },
        { label: 'nur noch ganz selten', correct: false },
      ],
      reveal:
        'Ja. Ständig verbinden sich Teilchen, und ständig zerfallen andere. Im Gleichgewicht geschieht beides gleich oft, darum ändert sich die Farbe nicht. Das Gleichgewicht ist dynamisch.',
    },
    tryIt: {
      einstieg:
        'Warte, bis sich die Farbe nicht mehr ändert. Dann mach es wärmer, kälter, enger oder füll nach. Wohin weicht das Gleichgewicht aus?',
      vertiefung:
        'Beobachte den Quotienten Q aus dem Massenwirkungsgesetz. Er schwankt um einen festen Wert, solange die Temperatur gleich bleibt, auch wenn du das Volumen änderst. Erst die Temperatur ändert K.',
    },
  },
  haber: {
    leitfrage: 'Mehr Hitze, mehr Ammoniak?',
    predict: {
      question:
        'Ammoniak entsteht aus Stickstoff und Wasserstoff und gibt dabei Wärme ab. Bekommt man bei höherer Temperatur mehr Ammoniak?',
      options: [
        { label: 'nein, im Gleichgewicht weniger', correct: true },
        { label: 'ja, Wärme beschleunigt alles', correct: false },
        { label: 'die Temperatur ist egal', correct: false },
      ],
      reveal:
        'Im Gleichgewicht weniger: Wärme schiebt es zur Seite, die Wärme schluckt, also zurück zu Stickstoff und Wasserstoff. Aber ohne Wärme ist die Reaktion zu langsam. Die Technik sucht den Kompromiss.',
    },
    tryIt: {
      einstieg:
        'Stell Temperatur und Druck ein. Oben steht, wie viel Ammoniak im Gleichgewicht wäre und wie schnell es entsteht. Finde die Einstellung mit dem meisten Ammoniak je Durchgang.',
      vertiefung:
        'Das Gleichgewicht rechnet mit K_p aus den NIST-JANAF-Tabellen und idealen Gasen. Das Tempo ist ein Modell. Vergleiche: Wo liegt das Optimum bei 100 bar, wo bei 300 bar?',
    },
  },
};
