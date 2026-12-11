/**
 * Texte der Szenen in zwei Tiefen. Einstieg: Mittelstufe, kurze Sätze, gerundete Zahlen.
 * Vertiefung: Oberstufe und erstes Semester, genaue Zahlen, Näherungen benannt.
 */
import { type BondVerdict, elementKind, IONIC_ABOVE, UNPOLAR_BELOW } from '../chemistry/bonding';
import { type Diatomic, morseWidth, periodFs } from '../chemistry/morse';
import type { ChemElement } from '../data/elements';
import type { ChapterNumber, Depth, SceneId } from './state';

export interface Prediction {
  question: string;
  options: { label: string; correct: boolean }[];
  /** Auflösung, nachdem man getippt hat */
  reveal: string;
}

export interface SceneText {
  leitfrage: string;
  predict: Prediction;
  /** Was man tun kann */
  tryIt: Record<Depth, string>;
}

export interface Chapter {
  number: ChapterNumber;
  title: string;
  question: string;
  /** Was man vorher kennen sollte */
  needs: string;
  /** Stichworte der Schulbücher, unter denen man das Thema findet */
  keywords: string;
}

export const CHAPTERS: readonly Chapter[] = [
  {
    number: 1,
    title: 'Bindung',
    question: 'Warum halten Atome zusammen?',
    needs: 'Atombau mit Kern und Schalen, Elektronegativität',
    keywords: 'Elektronenpaarbindung, polare Bindung, Elektronegativität, Bindungsenergie',
  },
  {
    number: 2,
    title: 'Salze und Metalle',
    question: 'Wie wird aus Atomen ein Kristall?',
    needs: 'Ionen, Kapitel 1',
    keywords:
      'Ionenbindung, Ionengitter, Gitterenergie, Born-Haber-Kreisprozess, Metallbindung, Elektronengas, Verhältnisformel',
  },
  {
    number: 3,
    title: 'Moleküle',
    question: 'Wie liest und schreibt man ein Molekül?',
    needs: 'Kapitel 1',
    keywords:
      'Lewis-Formel, Valenzstrichformel, Oktettregel, Edelgasregel, freies Elektronenpaar, Formalladung, koordinative Bindung',
  },
  {
    number: 4,
    title: 'Gestalt',
    question: 'Warum ist Wasser gewinkelt?',
    needs: 'Kapitel 3',
    keywords:
      'Elektronenpaarabstoßungsmodell (EPA-Modell, VSEPR), Molekülgeometrie, Bindungswinkel, Dipol, Dipolmoment, polare und unpolare Moleküle',
  },
  {
    number: 7,
    title: 'Rechnen',
    question: 'Wie viele Teilchen sind das?',
    needs: 'Atommasse (Periodensystem), Kapitel 3',
    keywords:
      'Stoffmenge, Mol, molare Masse, Avogadro-Konstante, Teilchenzahl, Konzentration, Reaktionsgleichung, Koeffizient, Gesetz von der Erhaltung der Masse',
  },
  {
    number: 8,
    title: 'Energie',
    question: 'Woher kommt die Wärme einer Reaktion?',
    needs: 'Bindungsenthalpie (Kapitel 1), Reaktionsgleichungen (Kapitel 7)',
    keywords:
      'Reaktionsenthalpie, exotherm, endotherm, Bindungsenthalpie, Energiediagramm, Aktivierungsenergie, Katalysator, Enzym, Lösungsenthalpie, Entropie, freie Enthalpie, Gibbs-Helmholtz-Gleichung',
  },
  {
    number: 9,
    title: 'Gleichgewicht',
    question: 'Warum hört eine Reaktion nicht einfach auf?',
    needs:
      'Aktivierungsenergie und Katalysator (Kapitel 8), Stoffmenge und Konzentration (Kapitel 7)',
    keywords:
      'chemisches Gleichgewicht, dynamisches Gleichgewicht, Hin- und Rückreaktion, Prinzip von Le Chatelier, Prinzip vom kleinsten Zwang, Massenwirkungsgesetz, Gleichgewichtskonstante, Haber-Bosch-Verfahren, Reaktionsgeschwindigkeit',
  },
  {
    number: 10,
    title: 'Säuren und Basen',
    question: 'Was misst der pH-Wert?',
    needs:
      'Stoffmenge und Konzentration (Kapitel 7), Gleichgewicht und Massenwirkungsgesetz (Kapitel 9)',
    keywords:
      'Säure, Base, Brønsted, Protolyse, Protonenübergang, Oxonium-Ion, Hydroxid-Ion, Autoprotolyse, pH-Wert, Säurekonstante, pKs-Wert, starke und schwache Säure, Neutralisation, Titration, Äquivalenzpunkt, Indikator, Puffer',
  },
  {
    number: 11,
    title: 'Redox und Strom',
    question: 'Wie kommt Strom aus Chemie?',
    needs:
      'Elektronegativität und Lewis-Formel (Kapitel 1 und 3), Gleichungen ausgleichen (Kapitel 7), Oxonium-Ion (Kapitel 10)',
    keywords:
      'Oxidation, Reduktion, Redoxreaktion, Elektronenübergang, Oxidationszahl, Oxidationsmittel, Reduktionsmittel, Redoxreihe, Spannungsreihe, Standardpotenzial, galvanische Zelle, Daniell-Element, Anode, Kathode, Salzbrücke, Nernst-Gleichung, Batterie, Akkumulator, Elektrolyse, Zersetzungsspannung, Faraday-Gesetz, Korrosion, Opferanode',
  },
];

/** Szenen der Kapitel 3 und 4: Ihre Texte laden mit den Szenen (texts34.ts) */
export type LateScene = 'bauen' | 'aufgaben' | 'trainer' | 'ballons' | 'pfeile' | 'flaeche';
/** Szenen von Kapitel 7, Texte in texts7.ts */
export type Scene7 = 'molwaage' | 'gleichung';
/** Szenen der Kapitel 8 und 9, Texte in texts8.ts */
export type Scene8 = 'reaktion' | 'berg' | 'kuehlkompresse' | 'teilchen' | 'haber';
/** Szenen von Kapitel 10, Texte in texts10.ts */
export type Scene10 = 'pingpong' | 'titration';
/** Szenen von Kapitel 11, Texte in texts11.ts */
export type Scene11 = 'oxzahl' | 'redox' | 'wasserfall' | 'elektrolyse';

export const SCENE_TEXT: Record<
  Exclude<
    SceneId,
    | 'quiz'
    | 'quiz2'
    | 'quiz3'
    | 'quiz4'
    | 'quiz5'
    | 'quiz6'
    | 'galerie'
    | LateScene
    | Scene7
    | Scene8
    | Scene10
    | Scene11
  >,
  SceneText
> = {
  bindung: {
    leitfrage: 'Wem gehören die Elektronen einer Bindung?',
    predict: {
      question:
        'In Chlorwasserstoff (HCl) teilen sich Wasserstoff und Chlor ein Elektronenpaar. Wo hält es sich auf?',
      options: [
        { label: 'genau in der Mitte', correct: false },
        { label: 'näher beim Chlor', correct: true },
        { label: 'näher beim Wasserstoff', correct: false },
        { label: 'ganz beim Chlor, als Ion', correct: false },
      ],
      reveal:
        'Näher beim Chlor. Chlor zieht stärker an Elektronen als Wasserstoff, aber nicht so stark, dass es sie ganz bekommt. Das Chlor-Ende wird leicht negativ (δ−), das Wasserstoff-Ende leicht positiv (δ+).',
    },
    tryIt: {
      einstieg:
        'Wähle unten zwei Elemente oder ein Beispiel. Mit dem Regler kannst du die Stärke des Ziehens auch frei einstellen.',
      vertiefung:
        'Wähle zwei Elemente oder stelle die Differenz der Elektronegativität mit dem Regler frei ein. Die Wolke folgt dem ionischen Anteil nach Pauling.',
    },
  },
  mulde: {
    leitfrage: 'Warum haben Bindungen eine feste Länge?',
    predict: {
      question:
        'Eine Doppelbindung zwischen zwei Kohlenstoffatomen (C=C) gegen eine Einfachbindung (C–C): Wie viel schwerer ist sie zu trennen?',
      options: [
        { label: 'gleich schwer', correct: false },
        { label: 'schwerer, aber weniger als doppelt', correct: true },
        { label: 'genau doppelt so schwer', correct: false },
        { label: 'mehr als doppelt so schwer', correct: false },
      ],
      reveal:
        'Weniger als doppelt: C–C braucht 345 kJ/mol, C=C 611 kJ/mol. Die zweite Bindung ist schwächer als die erste. Bei Stickstoff ist es umgekehrt: N=N hält mehr als doppelt so fest wie N–N. Eine Regel „doppelt gleich doppelt so stark“ gibt es nicht.',
    },
    tryIt: {
      einstieg:
        'Zieh die Atome mit dem Regler oder auf der Kurve auseinander oder drück sie zusammen. Dann „Loslassen“: Das Molekül schwingt. Drückst du sehr fest zusammen, fliegen die Atome beim Loslassen auseinander: Die Bindung bricht.',
      vertiefung:
        'Morse-Kurve aus gemessenen Daten. Lass bei verschiedenen Abständen los: Liegt die Energie unter null (gestrichelte Linie), schwingt das Molekül zwischen zwei Umkehrpunkten; liegt sie darüber, dissoziiert es. Aus der Ruhe auseinandergezogen bleibt die Energie immer unter null.',
    },
  },
  dreieck: {
    leitfrage: 'Sind Bindungsarten Schubladen?',
    predict: {
      question:
        'Gold und Kohlenstoff haben fast dieselbe Elektronegativität (2,54 und 2,55). Binden zwei Goldatome so wie zwei Kohlenstoffatome?',
      options: [
        { label: 'ja, gleiche Werte, gleiche Bindung', correct: false },
        { label: 'nein, Gold bildet ein Metall', correct: true },
      ],
      reveal:
        'Nein. Gold ist ein Metall, seine Atome teilen sich einen Elektronensee. Kohlenstoff bindet mit festen Elektronenpaaren (Diamant). Die Elektronegativität allein entscheidet also nicht. Das Dreieck zeigt den Übergang, das Urteil kommt aus der Frage: Metall oder Nichtmetall?',
    },
    tryIt: {
      einstieg:
        'Wähle zwei Elemente. Der Punkt zeigt, wo ihre Bindung zwischen den drei Ecken liegt.',
      vertiefung:
        'Van-Arkel-Ketelaar-Dreieck: waagerecht der Mittelwert, senkrecht die Differenz der Pauling-Elektronegativitäten. Die Ecken sind Caesium, Fluor und Caesiumfluorid.',
    },
  },
  salz: {
    leitfrage: 'Warum entsteht Kochsalz, wenn Ionen zu bilden Energie kostet?',
    predict: {
      question:
        'Natrium gibt ein Elektron an Chlor ab, beide haben danach eine volle Außenschale. Wird dabei Energie frei?',
      options: [
        { label: 'ja, viel: Volle Schalen sind günstig', correct: false },
        { label: 'nein, das kostet Energie', correct: true },
        { label: 'weder noch', correct: false },
      ],
      reveal:
        'Es kostet Energie. Das Elektron vom Natrium abzulösen kostet 496 kJ/mol, Chlor gibt beim Aufnehmen nur 349 kJ/mol zurück. Die volle Schale allein lohnt sich also nicht. Der große Gewinn kommt erst danach: wenn sich die Ionen zum Gitter ordnen.',
    },
    tryIt: {
      einstieg:
        'Geh mit „Weiter“ Schritt für Schritt vom Metall und dem Gas zum Salzkristall. Die Treppe zeigt, was jeder Schritt kostet oder bringt.',
      vertiefung:
        'Born-Haber-Kreisprozess aus gemessenen Enthalpien. Die Gitterenergie misst man nicht direkt: Sie ergibt sich am Ende aus dem Satz von Hess.',
    },
  },
  metall: {
    leitfrage: 'Warum lässt sich Metall biegen, Salz aber nicht?',
    predict: {
      question:
        'Du schlägst mit dem Hammer auf ein Stück Kupfer und auf einen Salzkristall. Was passiert?',
      options: [
        { label: 'beide zerspringen', correct: false },
        { label: 'beide verbiegen sich', correct: false },
        { label: 'Kupfer verformt sich, Salz zerspringt', correct: true },
        { label: 'Salz verformt sich, Kupfer zerspringt', correct: false },
      ],
      reveal:
        'Kupfer verformt sich, der Salzkristall zerspringt. Im Metall halten die frei beweglichen Elektronen die Atomrümpfe in jeder Lage zusammen. Im Salz rücken beim Verschieben gleiche Ladungen nebeneinander und stoßen sich ab.',
    },
    tryIt: {
      einstieg:
        'Leg Spannung an und sieh, wohin die Elektronen wandern. Dann schlag auf das Metall und auf das Salz.',
      vertiefung:
        'Die Außenelektronen sind über das ganze Gitter verteilt (delokalisiert). Spannung legt eine Drift über ihre ungeordnete Bewegung; ein Schlag verschiebt ganze Gitterebenen.',
    },
  },
  formel: {
    leitfrage: 'Wie viele Ionen von jeder Sorte braucht ein Salz?',
    predict: {
      question:
        'Aluminium bildet Al³⁺-Ionen, Sauerstoff O²⁻-Ionen. Welche Formel hat Aluminiumoxid?',
      options: [
        { label: 'AlO', correct: false },
        { label: 'Al₃O₂', correct: false },
        { label: 'Al₂O₃', correct: true },
        { label: 'AlO₃', correct: false },
      ],
      reveal:
        'Al₂O₃. Zwei Aluminium-Ionen tragen zusammen sechs positive Ladungen, drei Oxid-Ionen sechs negative. Erst dann ist das Salz nach außen neutral.',
    },
    tryIt: {
      einstieg:
        'Wähle ein Metall und ein Nichtmetall. Füge Ionen hinzu oder nimm welche weg, bis sich die Ladungen aufheben.',
      vertiefung:
        'Die Ionenladung folgt aus der Gruppe. Die Verhältnisformel ist das kleinste ganzzahlige Verhältnis, in dem die Summe der Ladungen null wird.',
    },
  },
};

/** Ein Schritt der Energietreppe: Name und Erklärung */
export interface LadderText {
  title: string;
  text: string;
}

/** Texte zur Treppe; Schritt 0 ist der Anfang, 5 das Gitter */
export function ladderText(
  step: number,
  metal: string,
  nonmetal: string,
  gas: string,
  depth: Depth,
): LadderText {
  const deep = depth === 'vertiefung';
  switch (step) {
    case 0:
      return {
        title: 'Am Anfang',
        text: `Ein Stück ${metal}-Metall und das Gas ${gas}. Die Treppe beginnt bei null.`,
      };
    case 1:
      return {
        title: `${metal} verdampfen`,
        text: deep
          ? `Sublimationsenthalpie: Ein Atom verlässt das Metallgitter. Die Metallbindung muss dafür gelöst werden.`
          : `Im Metall halten die Atome zusammen. Ein Atom herauszulösen kostet Energie.`,
      };
    case 2:
      return {
        title: 'Elektron abgeben',
        text: deep
          ? `Erste Ionisierungsenergie von ${metal}: Das Valenzelektron wird gegen die Anziehung des Kerns abgetrennt.`
          : `Das ${metal}-Atom gibt sein Außenelektron ab. Das kostet viel Energie, auch wenn danach die Schale voll ist.`,
      };
    case 3:
      return {
        title: `${gas} spalten`,
        text: deep
          ? `Die halbe Dissoziationsenthalpie von ${gas}: Für ein Formelteilchen braucht man ein ${nonmetal}-Atom.`
          : `Das Molekül ${gas} bricht in zwei Atome. Für ein Teilchen Salz braucht man eines davon. Auch das kostet Energie.`,
      };
    case 4:
      return {
        title: 'Elektron aufnehmen',
        text: deep
          ? `Elektronenaffinität von ${nonmetal}: Die Aufnahme ist exotherm, gleicht die Ionisierung aber nicht aus. Freie Ionen liegen energetisch über den Elementen.`
          : `Das ${nonmetal}-Atom nimmt das Elektron auf. Dabei wird Energie frei, aber weniger als vorher nötig war. Die Ionen allein sind noch kein Gewinn.`,
      };
    default:
      return {
        title: 'Gitter bilden',
        text: deep
          ? 'Gitterenergie: Die Ionen ordnen sich zum Gitter, jedes umgeben von sechs Gegenionen. Messen kann man sie nicht direkt; sie ist die Lücke, die die Treppe schließt (Satz von Hess).'
          : 'Plus- und Minus-Ionen ziehen sich an und ordnen sich zum Gitter. Das bringt am meisten Energie. Erst jetzt lohnt sich die Reaktion: Darum entsteht Salz, und darum gibt es keine einzelnen NaCl-Moleküle.',
      };
  }
}

const de = (n: number, digits = 2) =>
  n.toLocaleString('de-DE', { minimumFractionDigits: 0, maximumFractionDigits: digits });

/** „Verstehen“ beim Tauziehen: Was das gewählte Paar zeigt */
export function pairExplanation(
  a: ChemElement,
  b: ChemElement,
  v: BondVerdict,
  depth: Depth,
): string[] {
  const deep = depth === 'vertiefung';
  const out: string[] = [];
  const pull = v.negative === null ? null : v.negative === 0 ? a : b;
  const push = pull === a ? b : a;
  switch (v.kind) {
    case 'edelgas':
      out.push(
        'Edelgase haben eine volle Außenschale. Sie brauchen keine Partner und bilden fast nie Bindungen.',
      );
      if (deep)
        out.push(
          'Ausnahmen gibt es bei den schweren Edelgasen: Xenon bildet mit Fluor Verbindungen wie XeF₂, seit 1962 bekannt.',
        );
      break;
    case 'metallisch':
      out.push(
        'Zwei Metalle: Beide halten ihre Außenelektronen nur locker. Niemand gewinnt das Tauziehen, die Elektronen gehören allen Atomen gemeinsam. Das ist der Elektronensee der Metallbindung.',
      );
      if (deep)
        out.push(
          'Die Elektronen sind über den ganzen Kristall verteilt (delokalisiert). Darum leiten Metalle Strom und lassen sich verformen. Mehr dazu in Kapitel 2.',
        );
      break;
    case 'ionisch': {
      const metal = elementKind(a) === 'metall' ? a : b;
      const other = metal === a ? b : a;
      out.push(
        `${metal.name} ist ein Metall und gibt Elektronen leicht ab, ${other.name} nimmt sie auf. Elektronen wechseln den Besitzer: Es entstehen ein positives und ein negatives Ion, die sich anziehen.`,
      );
      if (deep && v.ionicCharacter !== null)
        out.push(
          `Ionischer Anteil nach Pauling: ${de(v.ionicCharacter * 100, 0)} %. Ganz rein ionisch ist keine Bindung, auch Caesiumfluorid nicht.`,
        );
      break;
    }
    case 'polar':
      out.push(
        `${pull?.name} zieht stärker an den Bindungselektronen als ${push.name}. Das Paar bleibt geteilt, sitzt aber näher bei ${pull?.name}. Dort entsteht eine negative Teilladung (δ−), bei ${push.name} eine positive (δ+).`,
      );
      if (deep && v.ionicCharacter !== null)
        out.push(
          `Ionischer Anteil nach Pauling: ${de(v.ionicCharacter * 100, 0)} %. Die Bindung ist ein Dipol; ob das ganze Molekül einer ist, hängt von seiner Gestalt ab (Kapitel 4).`,
        );
      break;
    case 'unpolar':
      out.push(
        a.z === b.z
          ? 'Zwei gleiche Atome ziehen gleich stark. Das Elektronenpaar sitzt genau in der Mitte.'
          : `${a.name} und ${b.name} ziehen fast gleich stark. Das Elektronenpaar sitzt nahezu in der Mitte.`,
      );
      break;
    case 'kovalent':
      out.push(
        'Zwei Nichtmetalle teilen sich Elektronenpaare. Wie stark eines davon zieht, ist für diese Elemente nicht gemessen.',
      );
      break;
    case 'uebergang':
      out.push(
        'Hier passt keine Schublade ganz: Die Bindung liegt zwischen Metallbindung und Elektronenpaarbindung. Solche Stoffe sind oft Halbleiter oder harte Werkstoffe.',
      );
      if (deep)
        out.push(
          'Beispiele: Galliumarsenid (in Leuchtdioden) oder Wolframcarbid (in Bohrern). Die einfache Regel nach Metall und Nichtmetall kommt hier an ihre Grenze.',
        );
      break;
  }

  if (v.deltaEN !== null && v.kind !== 'edelgas' && v.kind !== 'metallisch') {
    out.push(
      deep
        ? `ΔEN = ${de(v.deltaEN)}. Faustregel: unter ${de(UNPOLAR_BELOW)} unpolar, über ${de(IONIC_ABOVE)} ionisch.`
        : `Die Elektronegativitäten unterscheiden sich um ${de(v.deltaEN, 1)}.`,
    );
  }
  if (v.ruleConflict) {
    out.push(
      v.kind === 'ionisch'
        ? `Achtung, Ausnahme: Nach der Faustregel wäre ${a.symbol}–${b.symbol} nur polar. Trotzdem ist es ein Salz aus Ionen, weil ein Metall sein Elektron abgibt. Die Faustregel gilt für den Normalfall, nicht immer.`
        : `Achtung, Ausnahme: Nach der Faustregel wäre ${a.symbol}–${b.symbol} schon ionisch. Trotzdem teilen sich die Atome ein Elektronenpaar: Fluorwasserstoff ist ein Gas aus Molekülen, kein Salz. Die Faustregel gilt für den Normalfall, nicht immer.`,
    );
  }
  return out;
}

/** „Verstehen“ bei der Mulde */
export function wellExplanation(d: Diatomic, depth: Depth): string[] {
  const order = ['Einfachbindung', 'Doppelbindung', 'Dreifachbindung'][d.order - 1];
  if (depth === 'einstieg')
    return [
      'Zu nah, und die Atomkerne stoßen sich ab: Die Kurve steigt steil an. Zu weit, und nichts hält sie mehr: Die Kurve läuft flach aus. Dazwischen liegt eine Mulde. Dort bleibt das Molekül.',
      `${d.name} (${d.formula}) hat eine ${order}. Seine Atome sitzen ${de(d.re * 100, 0)} pm auseinander, zum Trennen braucht man ${d.depth} kJ/mol.`,
      'Bindungen brechen kostet immer Energie. Frei wird Energie erst, wenn eine neue Bindung entsteht.',
    ];
  return [
    `${d.formula}: rₑ = ${de(d.re * 100, 1)} pm, ω̃ₑ = ${de(d.we, 0)} cm⁻¹, Muldentiefe ≈ ${d.depth} kJ/mol, Breite a = ${de(morseWidth(d), 2)} Å⁻¹. Eine Schwingung dauert ${de(periodFs(d), 1)} fs; hier läuft sie stark verlangsamt.`,
    'Die Kurve ist eine Morse-Funktion. Ihre Tiefe ist hier die Bindungsenthalpie. Genau genommen liegt das Minimum etwas tiefer, weil das Molekül auch im Grundzustand schwingt (Nullpunktsenergie).',
    'Die Krümmung im Minimum ist die Federkonstante. Leichte Atome schwingen schnell: Wasserstoff fast achtmal schneller als Chlor.',
  ];
}

/** „Verstehen“ beim Dreieck */
export function triangleExplanation(v: BondVerdict, depth: Depth): string[] {
  const out = [
    'Links unten halten beide Atome ihre Elektronen locker: Metall. Rechts unten ziehen beide stark und gleich: Elektronenpaarbindung. Oben zieht einer viel stärker: Ionenbindung. Dazwischen gibt es alle Übergänge.',
  ];
  if (depth === 'vertiefung') {
    out.push(
      'Grenze des Dreiecks: Mit den Pauling-Werten fallen Gold und Kohlenstoff, Kupfer und Silicium auf denselben Punkt. Das Urteil oben kommt darum aus der Regel nach Metall und Nichtmetall, das Dreieck zeigt nur, wo im Übergang ein Paar liegt.',
    );
    if (v.meanEN !== null && v.deltaEN !== null)
      out.push(`Dieses Paar: Mittelwert ${de(v.meanEN)}, Differenz ${de(v.deltaEN)}.`);
  }
  return out;
}
