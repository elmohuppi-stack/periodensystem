/**
 * Texte der Szenen in Kapitel 10 („Was misst der pH-Wert?“), in zwei Tiefen. Ein eigenes
 * Modul, das mit den Szenen lädt.
 */
import type { Scene10, SceneText } from './texts';

export const SCENE_TEXT_10: Record<Scene10, SceneText> = {
  pingpong: {
    leitfrage: 'Ist eine starke Säure dasselbe wie eine konzentrierte?',
    predict: {
      question:
        'Salzsäure und Essigsäure, beide gleich konzentriert (0,1 mol/L). Wie viele Teilchen geben ihr Proton ans Wasser ab?',
      options: [
        { label: 'bei Salzsäure fast alle, bei Essigsäure wenige', correct: true },
        { label: 'bei beiden alle, sie sind ja gleich konzentriert', correct: false },
        { label: 'bei beiden etwa die Hälfte', correct: false },
      ],
      reveal:
        'Salzsäure gibt fast jedes Proton ab, Essigsäure nur etwa jedes 75. Stark oder schwach sagt, wie bereitwillig eine Säure ihr Proton abgibt. Konzentriert oder verdünnt sagt nur, wie viel davon im Wasser ist.',
    },
    tryIt: {
      einstieg:
        'Wähle eine Säure und sieh zu, wie die Protonen zum Wasser springen und zurück. Verdünne in Zehnerschritten: Wie ändert sich der pH-Wert, und wie viele Teilchen geben ab?',
      vertiefung:
        'Vergleiche den exakten pH-Wert mit der Faustformel der Schule. Bei welcher Verdünnung weicht die Formel für Essigsäure deutlich ab, und warum?',
    },
  },
  titration: {
    leitfrage: 'Ist die Lösung am Äquivalenzpunkt immer neutral?',
    predict: {
      question:
        'Man gibt zu Essigsäure genau so viel Natronlauge, wie zum Neutralisieren nötig ist. Welchen pH-Wert hat die Lösung dann?',
      options: [
        { label: 'über 7, leicht basisch', correct: true },
        { label: 'genau 7', correct: false },
        { label: 'unter 7, noch sauer', correct: false },
      ],
      reveal:
        'Über 7, bei 0,1 mol/L etwa 8,7. Aus der Essigsäure ist Acetat geworden, und Acetat ist eine schwache Base. Nur bei starker Säure mit starker Base liegt der Äquivalenzpunkt bei 7.',
    },
    tryIt: {
      einstieg:
        'Gib Natronlauge zur Säure, erst in großen Schüben, dann Tropfen für Tropfen. Wo springt der pH-Wert, und wann schlägt der Indikator um? Probier auch einen anderen Indikator.',
      vertiefung:
        'Lies am Halbäquivalenzpunkt den pK_S-Wert ab. Titriere Phosphorsäure: Wie viele Sprünge siehst du, und warum nicht drei? Vergleiche Wasser und Puffer bei gleicher Menge Lauge.',
    },
  },
};
