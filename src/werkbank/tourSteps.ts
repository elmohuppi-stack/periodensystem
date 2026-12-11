/**
 * Die Touren: „Warum halten Atome zusammen?“ durch Kapitel 1 und 2, „Wie liest und schreibt
 * man ein Molekül?“ durch Kapitel 3, „Warum ist Wasser gewinkelt?“ durch Kapitel 4 und „Wie
 * viele Teilchen sind das?“ durch Kapitel 7, „Woher kommt die Wärme einer Reaktion?“ durch
 * Kapitel 8, „Warum hört eine Reaktion nicht einfach auf?“ durch Kapitel 9 und „Was misst der
 * pH-Wert?“ durch Kapitel 10. Jeder
 * Schritt beginnt mit einer Frage zum Vermuten; die Antwort erscheint erst auf Wunsch.
 */
import type { ChapterNumber, Route, TourId } from './state';
import { TOUR_META, type TourMeta } from './tourMeta';

export interface TourStep {
  title: string;
  question: string;
  answer: string;
  route: Partial<Route> & Pick<Route, 'scene'>;
  /** Für die Energietreppe: bei welchem Schritt sie steht */
  ladderStep?: number;
  /** Für den Titrierplatz: so viel Natronlauge in mL ist schon zugegeben */
  burette?: number;
}

const BINDUNG: readonly TourStep[] = [
  {
    title: 'Zwei gleiche Atome',
    question: 'Zwei Wasserstoffatome teilen sich ihre Elektronen. Wo sitzt das gemeinsame Paar?',
    answer:
      'Genau in der Mitte. Beide ziehen gleich stark: eine unpolare Elektronenpaarbindung. So halten auch Stickstoff und Sauerstoff in der Luft zusammen.',
    route: { scene: 'bindung', pair: [1, 1] },
  },
  {
    title: 'Ungleiche Partner',
    question: 'Jetzt Wasserstoff und Chlor. Was ändert sich an der Wolke?',
    answer:
      'Chlor zieht stärker. Das Paar rutscht zum Chlor, es entstehen Teilladungen δ+ und δ−: eine polare Bindung.',
    route: { scene: 'bindung', pair: [1, 17] },
  },
  {
    title: 'Einer gewinnt',
    question: 'Natrium und Chlor: Wer gewinnt das Tauziehen, und wie deutlich?',
    answer:
      'Chlor bekommt das Elektron ganz. Aus den Atomen werden Ionen, Na⁺ und Cl⁻. Zwischen ihnen wirkt die Ionenbindung.',
    route: { scene: 'bindung', pair: [11, 17] },
  },
  {
    title: 'Warum gerade so weit?',
    question: 'Warum kleben zwei Atome nicht einfach ganz aufeinander?',
    answer:
      'Zu nah stoßen sich die Kerne ab, zu weit hält nichts mehr. Dazwischen liegt eine Mulde: Dort sitzt die Bindung, mit fester Länge. Zieh am Regler und lass los.',
    route: { scene: 'mulde', molecule: 'H2' },
  },
  {
    title: 'Ionen kosten Energie',
    question:
      'Bis hierher hat es Energie gekostet, aus Natrium und Chlor Ionen zu machen. Woher kommt der Gewinn?',
    answer:
      'Aus dem Gitter. Erst wenn sich die Ionen zum Kristall ordnen, wird viel Energie frei. Klick auf „Weiter“ unter der Treppe.',
    route: { scene: 'salz', salt: 'NaCl' },
    ladderStep: 4,
  },
  {
    title: 'Der Elektronensee',
    question: 'Und wenn zwei Metallatome binden? Keines von beiden will Elektronen haben.',
    answer:
      'Dann gehören sie allen. Die Atomrümpfe schwimmen in einem See aus Elektronen. Darum leiten Metalle Strom und lassen sich biegen. Probier „Draufschlagen“.',
    route: { scene: 'metall' },
  },
  {
    title: 'Ladungen ausgleichen',
    question: 'Aluminium bildet Al³⁺, Sauerstoff O²⁻. Wie viele Ionen von jeder Sorte braucht es?',
    answer: 'Zwei Al³⁺ und drei O²⁻: sechs Plus, sechs Minus. Die Formel ist Al₂O₃.',
    route: { scene: 'formel', ions: [13, 8] },
  },
  {
    title: 'Faustregeln haben Grenzen',
    question:
      'Natrium und Wasserstoff unterscheiden sich in der Elektronegativität nur um 1,27. Ist ihre Verbindung ein Salz?',
    answer:
      'Ja. Natriumhydrid besteht aus Na⁺ und H⁻. Die Faustregel der Elektronegativität hilft oft, aber nicht immer. Zum Schluss: das Quiz.',
    route: { scene: 'bindung', pair: [11, 1] },
  },
];

const MOLEKUELE: readonly TourStep[] = [
  {
    title: 'Zwei Partner für Sauerstoff',
    question: 'Sauerstoff hat sechs Außenelektronen. An wie viele Wasserstoffatome bindet er?',
    answer:
      'An zwei. Jede Bindung bringt ein Elektron dazu, mit zweien hat Sauerstoff acht. Die übrigen vier Elektronen bilden zwei freie Paare: die zwei Striche am O.',
    route: { scene: 'bauen', smiles: 'O' },
  },
  {
    title: 'Das freie Paar',
    question: 'Ammoniak, NH₃: Wie viele freie Paare hat der Stickstoff?',
    answer:
      'Eines. Fünf Außenelektronen, drei davon in Bindungen. Mit diesem Paar kann Ammoniak später noch ein H⁺ binden.',
    route: { scene: 'bauen', smiles: 'N' },
  },
  {
    title: 'Ein Paar wird geteilt',
    question: 'Ammoniak bindet ein H⁺. Woher kommen die beiden Elektronen der neuen Bindung?',
    answer:
      'Beide vom Stickstoff: Er teilt sein freies Paar. So eine Bindung heißt koordinativ. Danach trägt der Stickstoff die Ladung +, nicht der Wasserstoff.',
    route: { scene: 'bauen', smiles: '[NH4+]' },
  },
  {
    title: 'Doppelt hält besser',
    question:
      'Kohlenstoff braucht vier Bindungen, Sauerstoff zwei. Wie hängen sie in CO₂ zusammen?',
    answer:
      'Mit zwei Doppelbindungen, O=C=O. Jede Doppelbindung ist zwei geteilte Paare. Probier es: Eine Bindung antippen macht sie doppelt.',
    route: { scene: 'bauen', smiles: 'O=C=O' },
  },
  {
    title: 'Oktett um jeden Preis',
    question: 'Kohlenstoffmonoxid, CO: Wie bekommen beide Atome acht Elektronen?',
    answer:
      'Mit einer Dreifachbindung, eine davon koordinativ vom Sauerstoff. Dafür tragen die Atome Formalladungen: C⁻ und O⁺. Sie zählen nur die Elektronen, echte Ladungen sind das nicht.',
    route: { scene: 'bauen', smiles: '[C-]#[O+]' },
  },
  {
    title: 'Gleiche Formel, anderer Stoff',
    question: 'Ethanol hat die Formel C₂H₆O. Gibt es noch ein Molekül mit dieser Formel?',
    answer:
      'Ja, Dimethylether: Der Sauerstoff sitzt zwischen den Kohlenstoffatomen. Solche Moleküle heißen Isomere. Bau beide.',
    route: { scene: 'aufgaben', task: 'c2h6o' },
  },
  {
    title: 'Schritt für Schritt',
    question: 'Wie stellt man eine Lewis-Formel auf, ohne zu raten?',
    answer:
      'In sechs Schritten: Elektronen zählen, Gerüst, Einfachbindungen, freie Paare außen zuerst, Oktett prüfen, Formalladungen. Der Trainer prüft jeden Schritt.',
    route: { scene: 'trainer', particle: 'schwefeldioxid' },
  },
  {
    title: 'Acht oder zwölf?',
    question:
      'In Schwefelsäure hat Schwefel vier Sauerstoffatome. Hat er acht Elektronen oder mehr?',
    answer:
      'Je nach Schreibweise: mit Formalladungen acht, mit zwei Doppelbindungen zwölf (erweitertes Oktett). Beide beschreiben dasselbe Molekül. Zum Schluss: das Quiz.',
    route: { scene: 'bauen', smiles: 'OS(=O)(=O)O' },
  },
];

const GESTALT: readonly TourStep[] = [
  {
    title: 'Zwei Ballons',
    question: 'Zwei Ballons an einem Knoten: Wie stellen sie sich?',
    answer:
      'Genau gegenüber, 180°. So weit weg voneinander wie möglich. Kohlenstoffdioxid ist darum gestreckt: linear.',
    route: { scene: 'ballons', domains: [2, 0] },
  },
  {
    title: 'Vier Ballons',
    question: 'Vier Bindungen wie im Methan. Liegen sie flach im Quadrat, mit 90°?',
    answer:
      'Nein. Im Raum kommen sie weiter auseinander: 109,5°, ein Tetraeder. Das Quadrat auf dem Papier täuscht.',
    route: { scene: 'ballons', domains: [4, 0] },
  },
  {
    title: 'Wasser',
    question: 'Wasser hat zwei Bindungen wie CO₂. Ist es auch gestreckt?',
    answer:
      'Nein. Am Sauerstoff sitzen außerdem zwei freie Paare. Vier Bereiche bilden einen Tetraeder, die Atome allein ein V: gewinkelt. Die freien Paare brauchen mehr Platz und drücken den Winkel auf 104,5°.',
    route: { scene: 'ballons', domains: [2, 2] },
  },
  {
    title: 'Ammoniak',
    question: 'Drei Bindungen und ein freies Paar: Welche Form hat Ammoniak?',
    answer:
      'Eine flache Pyramide mit dem Stickstoff an der Spitze, trigonal-pyramidal. Der Winkel ist etwa 107°, etwas kleiner als im Tetraeder.',
    route: { scene: 'ballons', domains: [3, 1] },
  },
  {
    title: 'Pfeile, die sich aufheben',
    question: 'Die C=O-Bindung ist polar. Ist CO₂ ein polares Molekül?',
    answer:
      'Nein. Die beiden Pfeile sind gleich lang und zeigen genau entgegengesetzt. Ihre Summe ist null.',
    route: { scene: 'pfeile', probe: 'kohlenstoffdioxid' },
  },
  {
    title: 'Pfeile, die sich addieren',
    question: 'Und Wasser?',
    answer:
      'Wasser ist polar. Weil es gewinkelt ist, zeigen beide Pfeile zum Sauerstoff hin, ihre Summe nicht null. Darum löst Wasser Salze und siedet erst bei 100 °C.',
    route: { scene: 'pfeile', probe: 'wasser' },
  },
  {
    title: 'Wo die Elektronen sind',
    question: 'Ein positives Ion nähert sich einem Wassermolekül. Wo dockt es an?',
    answer:
      'Am Sauerstoff, wo die Fläche rot ist: Dort überwiegen die Elektronen. Die Wasserstoffatome sind blau, dort zieht es negative Ionen hin.',
    route: { scene: 'flaeche', probe: 'wasser' },
  },
  {
    title: 'Grenzen des Modells',
    question: 'Nach den Pfeilen ist CO polar, mit dem negativen Ende am Sauerstoff. Stimmt das?',
    answer:
      'Nur halb. CO ist kaum polar, und das negative Ende liegt am Kohlenstoff. Freie Paare und Formalladungen kennen die Pfeile nicht. Ein Modell ist ein Werkzeug, keine Wahrheit. Zum Schluss: das Quiz.',
    route: { scene: 'pfeile', probe: 'kohlenstoffmonoxid' },
  },
];

const RECHNEN: readonly TourStep[] = [
  {
    title: 'Gleich schwer',
    question: 'Links Wasser, rechts Zucker, beide Schalen gleich schwer. Wo liegen mehr Teilchen?',
    answer:
      'Beim Wasser, 19-mal so viele. Ein Zuckermolekül ist 19-mal so schwer wie ein Wassermolekül. Gleiche Masse heißt nicht gleich viele Teilchen.',
    route: { scene: 'molwaage', weigh: ['wasser', 'saccharose'], weighMode: 'masse' },
  },
  {
    title: 'Gleich viele',
    question: 'Jetzt liegen auf beiden Seiten gleich viele Teilchen. Bleibt die Waage gerade?',
    answer:
      'Nein, der Zucker sinkt. Ein Mol Zucker wiegt 342 g, ein Mol Wasser 18 g. Die molare Masse sagt, wie schwer ein Mol eines Stoffes ist.',
    route: { scene: 'molwaage', weigh: ['wasser', 'saccharose'], weighMode: 'stoffmenge' },
  },
  {
    title: 'Was ist ein Mol?',
    question: 'Ein Mol Gold und ein Mol Aluminium: Liegen gleich viele Atome auf den Schalen?',
    answer:
      'Ja, je 6,022 · 10²³. So viele Teilchen sind ein Mol, bei jedem Stoff. Das Gold wiegt 197 g, das Aluminium 27 g.',
    route: { scene: 'molwaage', weigh: ['gold', 'aluminium'], weighMode: 'stoffmenge' },
  },
  {
    title: 'Kein Atom geht verloren',
    question: 'Wasserstoff verbrennt: H₂ + O₂ → H₂O. Was stimmt an dieser Gleichung nicht?',
    answer:
      'Links stehen zwei Sauerstoffatome, rechts nur eines. Mit 2 H₂O stimmt der Sauerstoff, dann fehlt links Wasserstoff: 2 H₂ + O₂ → 2 H₂O.',
    route: { scene: 'gleichung', equation: 'knallgas' },
  },
  {
    title: 'Womit anfangen?',
    question:
      'Erdgas verbrennt: CH₄ + O₂ → CO₂ + H₂O. Welches Element gleichst du zuerst aus, welches zuletzt?',
    answer:
      'Zuerst den Wasserstoff, er steckt je Seite in nur einem Stoff: 2 H₂O. Den Sauerstoff zuletzt, denn O₂ ändert nichts anderes: CH₄ + 2 O₂ → CO₂ + 2 H₂O.',
    route: { scene: 'gleichung', equation: 'methan' },
  },
  {
    title: 'Rost wird schwerer',
    question: 'Ein Eisennagel rostet und wird dabei schwerer. Woher kommt die Masse?',
    answer:
      'Aus der Luft: 4 Fe + 3 O₂ → 2 Fe₂O₃. Die Sauerstoffatome stecken jetzt im Rost. Masse entsteht nicht, sie wechselt nur den Ort.',
    route: { scene: 'gleichung', equation: 'rost' },
  },
  {
    title: 'Auch die Ladung zählt',
    question:
      'Calciumchlorid löst sich in Wasser: CaCl₂ → Ca²⁺ + Cl⁻. Die Atome gehen mit 2 Cl⁻ auf. Was muss noch stimmen?',
    answer:
      'Die Ladung: links null, rechts 2+ und zweimal 1−, also auch null. Bei Ionen gleicht man Atome und Ladung aus.',
    route: { scene: 'gleichung', equation: 'calciumchlorid' },
  },
  {
    title: 'Große Zahlen',
    question: 'Benzin, als Octan: C₈H₁₈ + O₂ → CO₂ + H₂O. Wie viele O₂ braucht ein Octanmolekül?',
    answer:
      'Zwölfeinhalb: 8 CO₂ und 9 H₂O enthalten 25 Sauerstoffatome. Ganze Zahlen gibt es erst mit allem doppelt: 2 C₈H₁₈ + 25 O₂ → 16 CO₂ + 18 H₂O.',
    route: { scene: 'gleichung', equation: 'octan' },
  },
];

const ENERGIE: readonly TourStep[] = [
  {
    title: 'Brechen kostet',
    question:
      'Wasserstoff verbrennt mit Sauerstoff. Zuerst brechen alle Bindungen. Steigt oder fällt der Balken dabei?',
    answer:
      'Er steigt: Bindungen zu brechen kostet immer Energie, hier 1370 kJ/mol. Erst wenn die O–H-Bindungen entstehen, wird Energie frei, 1856 kJ/mol. Unterm Strich −486: Es wird warm.',
    route: { scene: 'reaktion', konto: 'knallgas' },
  },
  {
    title: 'Rückwärts',
    question: 'Jetzt wird Wasser in Wasserstoff und Sauerstoff zerlegt. Was zeigt das Konto?',
    answer:
      'Genau dieselben Bindungen, nur andersherum: +486 kJ/mol. Was das Verbrennen bringt, kostet das Zerlegen. Bei der Elektrolyse liefert der Strom diese Energie.',
    route: { scene: 'reaktion', konto: 'elektrolyse' },
  },
  {
    title: 'Eine Schätzung',
    question: 'Erdgas verbrennt. Trifft das Konto den gemessenen Wert?',
    answer:
      'Nein: −682 statt −802 kJ/mol. Die Tabelle hat Mittelwerte. Die C=O-Bindungen in CO₂ sind viel stärker als der Mittelwert. Das Konto erklärt, woher die Wärme kommt; genau messen muss man trotzdem.',
    route: { scene: 'reaktion', konto: 'methan' },
  },
  {
    title: 'Der Berg',
    question: 'Knallgas gibt viel Wärme ab. Warum steht ein Gemisch trotzdem ruhig da?',
    answer:
      'Vor dem Ziel liegt ein Berg: Die alten Bindungen müssen sich erst lockern. Ein Funke bringt die ersten Teilchen hinüber, ihre Wärme dann alle anderen. Exotherm heißt nicht schnell.',
    route: { scene: 'berg', hill: 'knallgas' },
  },
  {
    title: 'Ein langsamer Zerfall',
    question:
      'Wasserstoffperoxid aus der Apotheke zerfällt in Wasser und Sauerstoff, aber kaum merklich. Wie hoch ist der Berg?',
    answer:
      'Rund 75 kJ/mol. Bei Raumtemperatur hat nur ein winziger Teil der Teilchen so viel Energie. Darum hält die Flasche monatelang.',
    route: { scene: 'berg', hill: 'wasserstoffperoxid', catalyst: 'ohne' },
  },
  {
    title: 'Ein Enzym',
    question: 'Ein Stück Kartoffel in das Peroxid, und es schäumt. Was ist am Berg anders?',
    answer:
      'Das Enzym Katalase senkt den Pass auf rund 8 kJ/mol. Start und Ziel bleiben gleich, also auch die Wärme. Nur der Weg ist leichter, und die Reaktion läuft viele Milliarden Mal so schnell.',
    route: { scene: 'berg', hill: 'wasserstoffperoxid', catalyst: 'katalase' },
  },
  {
    title: 'Kalt von selbst',
    question:
      'In der Kühlkompresse löst sich Ammoniumnitrat und schluckt dabei Wärme. Wie kann das von selbst gehen?',
    answer:
      'Die Ionen verteilen sich im Wasser, die Unordnung wächst stark. Dieser Zug (TΔS ≈ 32 kJ/mol) ist größer als die Wärme, die das Lösen kostet (28 kJ/mol). ΔG ist negativ.',
    route: { scene: 'kuehlkompresse', solute: 'ammoniumnitrat' },
  },
  {
    title: 'Und warm',
    question: 'Calciumchlorid löst sich ebenfalls. Wird es warm oder kalt?',
    answer:
      'Warm, deutlich: ΔH = −81 kJ/mol. Die Unordnung nimmt hier sogar ab, aber die Wärme zieht viel stärker. Darum taut Calciumchlorid Eis besonders gut.',
    route: { scene: 'kuehlkompresse', solute: 'calciumchlorid' },
  },
];

const GLEICHGEWICHT: readonly TourStep[] = [
  {
    title: 'Hin und zurück',
    question:
      'Braunes NO₂ verbindet sich zu farblosem N₂O₄. Warum wird der Kasten nicht ganz farblos?',
    answer:
      'Weil N₂O₄ auch wieder zerfällt. Bald entstehen und zerfallen je Sekunde gleich viele Teilchen. Die Farbe bleibt, aber die Teilchen reagieren weiter: ein dynamisches Gleichgewicht.',
    route: { scene: 'teilchen', box: 'no2' },
  },
  {
    title: 'Wärme',
    question: 'Die Verbindung zu N₂O₄ gibt Wärme ab. Was passiert, wenn du den Kasten erwärmst?',
    answer:
      'Er wird brauner. Das Gleichgewicht weicht zur Seite aus, die Wärme schluckt: zurück zu NO₂. So reagiert jedes Gleichgewicht auf einen Zwang (Le Chatelier).',
    route: { scene: 'teilchen', box: 'no2' },
  },
  {
    title: 'Druck',
    question: 'Jetzt machst du den Kasten enger. Mehr NO₂ oder mehr N₂O₄?',
    answer:
      'Mehr N₂O₄. Aus zwei Teilchen wird eins; so weicht das Gleichgewicht dem Druck aus. Weniger Teilchen drücken weniger auf die Wände.',
    route: { scene: 'teilchen', box: 'no2' },
  },
  {
    title: 'Druck, der nichts ändert',
    question: 'Wasserstoff und Iod bilden Iodwasserstoff. Was ändert hier ein engerer Kasten?',
    answer:
      'Nichts am Verhältnis: Links zwei Teilchen, rechts zwei Teilchen. Es gibt keine Seite mit weniger Teilchen, auf die das Gleichgewicht ausweichen könnte.',
    route: { scene: 'teilchen', box: 'hi' },
  },
  {
    title: 'Nachfüllen',
    question: 'Du füllst Wasserstoff nach. Was geschieht mit der violetten Farbe des Iods?',
    answer:
      'Sie wird blasser. Der zusätzliche Wasserstoff verbraucht einen Teil des Iods zu Iodwasserstoff. Das Gleichgewicht baut einen Überschuss teilweise ab.',
    route: { scene: 'teilchen', box: 'hi' },
  },
  {
    title: 'Ammoniak',
    question:
      'Haber-Bosch: N₂ + 3 H₂ ⇌ 2 NH₃, exotherm. Wie bekommt man im Gleichgewicht viel Ammoniak?',
    answer:
      'Mit hohem Druck, denn aus vier Teilchen werden zwei, und mit niedriger Temperatur, denn die Hinreaktion gibt Wärme ab. Bei 450 °C und 200 bar sind es rund 25 %.',
    route: { scene: 'haber', haber: [450, 200] },
  },
  {
    title: 'Kalt ist zu langsam',
    question: 'Bei 250 °C wären im Gleichgewicht rund 75 % Ammoniak. Warum arbeitet niemand so?',
    answer:
      'Weil die Reaktion dann viel zu langsam ist, selbst mit Katalysator. Das Gleichgewicht stellt sich praktisch nie ein. Mehr Ammoniak im Gleichgewicht nützt nichts, wenn es nicht entsteht.',
    route: { scene: 'haber', haber: [250, 200] },
  },
  {
    title: 'Der Kompromiss',
    question: 'Bei welcher Temperatur kommt je Durchgang am meisten Ammoniak heraus?',
    answer:
      'Um 450 bis 500 °C: schnell genug und noch ein ordentlicher Anteil im Gleichgewicht. Das Ammoniak wird abgetrennt, der Rest läuft wieder durch den Reaktor. Diesen Kompromiss nutzt die Technik bis heute.',
    route: { scene: 'haber', haber: [470, 200] },
  },
];

const SAEUREN: readonly TourStep[] = [
  {
    title: 'Ein Proton wandert',
    question: 'Salzsäure ist Chlorwasserstoff in Wasser. Was macht das HCl mit dem Wasser?',
    answer:
      'Es gibt sein Proton an ein Wassermolekül ab: HCl + H₂O → Cl⁻ + H₃O⁺. Eine Säure gibt Protonen ab, eine Base nimmt sie auf (Brønsted). Hier ist das Wasser die Base, und das Oxonium-Ion H₃O⁺ macht die Lösung sauer.',
    route: { scene: 'pingpong', acid: 'salzsaeure', dilution: 1 },
  },
  {
    title: 'Stark und schwach',
    question:
      'Jetzt Essigsäure, genauso konzentriert. Geben auch hier fast alle Teilchen ihr Proton ab?',
    answer:
      'Nein, nur etwa jedes 75. Teilchen, und es holt sich das Proton oft zurück. Essigsäure ist schwach: Ihr Gleichgewicht liegt weit links. Darum ist der pH-Wert 2,9 und nicht 1.',
    route: { scene: 'pingpong', acid: 'essigsaeure', dilution: 1 },
  },
  {
    title: 'Ein Faktor zehn je Stufe',
    question: 'Salzsäure, hundertmal verdünnt auf 0,001 mol/L. Welcher pH-Wert?',
    answer:
      'pH 3. Der pH-Wert zählt die Zehnerpotenzen der H₃O⁺-Konzentration: 10⁻³ mol/L heißt pH 3. Bei pH 1 sind es hundertmal so viele Oxonium-Ionen wie bei pH 3, nicht dreimal.',
    route: { scene: 'pingpong', acid: 'salzsaeure', dilution: 3 },
  },
  {
    title: 'Verdünnt gibt sie mehr ab',
    question:
      'Essigsäure, stark verdünnt auf 10⁻⁵ mol/L. Gibt jetzt ein größerer oder ein kleinerer Anteil der Teilchen ab?',
    answer:
      'Ein viel größerer: rund 70 % statt gut 1 %. Beim Verdünnen weicht das Gleichgewicht zur Seite mit mehr gelösten Teilchen aus, wie in Kapitel 9. Schwach bleibt die Säure trotzdem; der pH-Wert liegt bei 5,2.',
    route: { scene: 'pingpong', acid: 'essigsaeure', dilution: 5 },
  },
  {
    title: 'Basen nehmen Protonen',
    question: 'Ammoniak hat keinen Sauerstoff. Woher kommen die OH⁻-Ionen in Salmiakgeist?',
    answer:
      'Aus dem Wasser: NH₃ nimmt ein Proton von H₂O, zurück bleibt OH⁻. Diesmal ist das Wasser die Säure. Wasser kann beides, es ist ein Ampholyt.',
    route: { scene: 'pingpong', acid: 'ammoniak', dilution: 1 },
  },
  {
    title: 'Der Sprung',
    question:
      '25 mL Salzsäure, dazu Natronlauge gleicher Konzentration. Wann ändert sich der pH-Wert am stärksten?',
    answer:
      'Kurz vor und nach 25 mL. Zwischen 24,9 und 25,1 mL springt er von 3,7 auf 10,3. Dort ist alle Säure neutralisiert: der Äquivalenzpunkt, bei Salzsäure genau pH 7.',
    route: { scene: 'titration', titrand: 'salzsaeure', indicator: 'bromthymolblau' },
    burette: 26,
  },
  {
    title: 'Nicht neutral',
    question: 'Bei Essigsäure liegt der Äquivalenzpunkt nicht bei 7. Darüber oder darunter?',
    answer:
      'Darüber, bei 8,72: Aus Essigsäure wurde Acetat, eine schwache Base. Phenolphthalein schlägt genau dort um. Methylorange wäre schon nach wenigen Millilitern gelb, viel zu früh.',
    route: { scene: 'titration', titrand: 'essigsaeure', indicator: 'phenolphthalein' },
    burette: 25,
  },
  {
    title: 'Der Puffer',
    question:
      'Halb neutralisiert liegen Essigsäure und Acetat zu gleichen Teilen vor. Was passiert jetzt mit dem pH-Wert, wenn noch etwas Lauge dazukommt?',
    answer:
      'Fast nichts: Die Essigsäure fängt das OH⁻ ab. Ein Gemisch aus schwacher Säure und ihrer Base ist ein Puffer, sein pH liegt bei pK_S = 4,74. Reines Wasser springt schon bei einem Milliliter Lauge auf über 11. Das Blut puffert so mit Kohlensäure und Hydrogencarbonat.',
    route: { scene: 'titration', titrand: 'essigsaeure', indicator: 'phenolphthalein' },
    burette: 12.5,
  },
];

const STROM: readonly TourStep[] = [
  {
    title: 'Wem gehören die Elektronen?',
    question:
      'Im Wasser teilen sich Sauerstoff und Wasserstoff je ein Elektronenpaar. Wie viele Elektronen hätte der Sauerstoff, wenn er beide Paare ganz für sich bekäme?',
    answer:
      'Zehn statt seiner sechs eigenen: zwei mehr, also Oxidationszahl −II. Jeder Wasserstoff hätte eines weniger, +I. Die Oxidationszahl ist eine Rechengröße: Man tut so, als wäre jede Bindung eine Ionenbindung.',
    route: { scene: 'oxzahl', oxParticle: 'wasser' },
  },
  {
    title: 'Zwei Kohlenstoffe, zwei Zahlen',
    question:
      'Im Ethanol (C₂H₅OH) sitzen zwei Kohlenstoff-Atome. Haben sie dieselbe Oxidationszahl?',
    answer:
      'Nein: Das C neben dem Sauerstoff hat −I, das andere −III. Der Sauerstoff zieht die Elektronen seiner Bindung zu sich, die Bindung zwischen den beiden C teilen sie gerecht. Die Zahl gehört zum Atom, nicht zum Element.',
    route: { scene: 'oxzahl', oxParticle: 'ethanol' },
  },
  {
    title: 'Abgeben und Aufnehmen',
    question:
      'Ein Zinkblech in Kupfersulfatlösung färbt sich rotbraun. Wer gibt hier Elektronen ab, wer nimmt sie auf?',
    answer:
      'Zink gibt zwei Elektronen ab (Oxidation, 0 → +II), ein Kupfer-Ion nimmt sie auf (Reduktion, +II → 0). Beides geschieht immer zusammen: eine Redoxreaktion. Wer Elektronen abgibt, ist das Reduktionsmittel.',
    route: { scene: 'redox', redox: 'daniell' },
  },
  {
    title: 'Der Umweg über den Draht',
    question:
      'Trennt man Zink und Kupfer in zwei Becher und verbindet sie mit einem Draht, fließt Strom. Wie hoch ist die Spannung?',
    answer:
      '1,10 V: die Fallhöhe zwischen Zink (−0,76 V) und Kupfer (+0,34 V) in der Spannungsreihe. Die Elektronen fließen durch den Draht, in der Salzbrücke wandern Ionen. Das ist das Daniell-Element. Die Anode, wo das Zink oxidiert wird, ist hier der Minuspol.',
    route: { scene: 'wasserfall', cell: ['zn', 'cu'] },
  },
  {
    title: 'Mehr Fallhöhe',
    question: 'Statt Zink nimmt man Magnesium. Steigt die Spannung oder sinkt sie?',
    answer:
      'Sie steigt auf 2,71 V, denn Magnesium steht viel weiter oben. Je weiter zwei Metalle in der Spannungsreihe auseinanderliegen, desto höher die Spannung. Ganz oben stehen Lithium und Kalium; mit Wasser reagieren sie aber sofort.',
    route: { scene: 'wasserfall', cell: ['mg', 'cu'] },
  },
  {
    title: 'Im Auto',
    question:
      'Der Bleiakku hat an beiden Polen Blei, einmal als Metall, einmal als Bleidioxid. Wie viel Spannung liefert eine Zelle?',
    answer:
      '2,04 V. Am Minuspol wird Blei zu Bleisulfat oxidiert, am Pluspol Bleidioxid zu Bleisulfat reduziert. Sechs Zellen hintereinander ergeben die 12 V der Autobatterie.',
    route: { scene: 'wasserfall', cell: ['pbso4', 'pbo2'] },
  },
  {
    title: 'Bergauf mit Strom',
    question:
      'Kupferchlorid zerfällt nicht von allein in Kupfer und Chlor. Wie viel Spannung braucht man mindestens, um es zu zwingen?',
    answer:
      '1,02 V, die Fallhöhe zwischen Chlor und Kupfer, diesmal bergauf. Das ist eine Elektrolyse. Beim Laden eines Akkus passiert dasselbe: Strom treibt die Reaktion rückwärts.',
    route: { scene: 'elektrolyse', electrolysis: 'kupferchlorid' },
  },
  {
    title: 'Zink opfert sich',
    question:
      'Schiffe und Gartenzäune tragen Zink. Warum rostet das Eisen dann nicht, obwohl Wasser und Luft daran kommen?',
    answer:
      'Zink steht in der Spannungsreihe über dem Eisen und gibt seine Elektronen zuerst ab. Das Eisen wird zur Kathode, an ihm wird nur Sauerstoff reduziert. Das Zink löst sich nach und nach auf: eine Opferanode.',
    route: { scene: 'elektrolyse', electrolysis: 'rost', protection: 'zink' },
  },
];

export interface Tour extends TourMeta {
  steps: readonly TourStep[];
}

const STEPS: Record<TourId, readonly TourStep[]> = {
  bindung: BINDUNG,
  molekuele: MOLEKUELE,
  gestalt: GESTALT,
  rechnen: RECHNEN,
  energie: ENERGIE,
  gleichgewicht: GLEICHGEWICHT,
  saeuren: SAEUREN,
  strom: STROM,
};

export const TOURS: readonly Tour[] = TOUR_META.map((meta) => ({ ...meta, steps: STEPS[meta.id] }));

export function tourById(id: TourId): Tour {
  return TOURS.find((t) => t.id === id) ?? (TOURS[0] as Tour);
}

export function tourForChapter(chapter: ChapterNumber): Tour {
  return TOURS.find((t) => t.chapters.includes(chapter)) ?? (TOURS[0] as Tour);
}
