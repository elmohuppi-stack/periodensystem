/**
 * Texte der Szenen in zwei Tiefen. Einstieg: Mittelstufe, kurze Sätze, gerundete Zahlen.
 * Vertiefung: Oberstufe und erstes Semester, genaue Zahlen, Näherungen benannt.
 */
import { type BondVerdict, elementKind, IONIC_ABOVE, UNPOLAR_BELOW } from '../chemistry/bonding';
import { type Diatomic, morseWidth, periodFs } from '../chemistry/morse';
import type { ChemElement } from '../data/elements';
import type { Depth, SceneId } from './state';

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

export const CHAPTER = {
  number: 1,
  title: 'Bindung',
  question: 'Warum halten Atome zusammen?',
  needs: 'Atombau mit Kern und Schalen, Elektronegativität',
  keywords:
    'Elektronenpaarbindung, polare Bindung, Elektronegativität, Ionenbindung, Metallbindung',
} as const;

export const SCENE_TEXT: Record<SceneId, SceneText> = {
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
};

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
