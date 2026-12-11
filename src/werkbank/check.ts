/**
 * „Prüfen“, der vierte Schritt jeder Szene: kleine Aufgaben, aus den Daten erzeugt.
 * Reine Rechnung, getestet.
 */
import { type BondKind, bondVerdict, triangleWeights } from '../chemistry/bonding';
import {
  ANIONS,
  CATIONS,
  formulaOf,
  ionCharge,
  ionLabel,
  saltName,
  saltRatio,
} from '../chemistry/ions';
import { DIATOMICS } from '../chemistry/morse';
import { elements } from '../data/elements';
import { random } from '../quiz/quiz';

export interface CheckOption {
  label: string;
  correct: boolean;
}

export interface Check {
  question: string;
  options: CheckOption[];
  /** Erklärung nach der Antwort, gleich ob richtig oder falsch */
  explain: string;
}

function el(symbol: string) {
  const hit = elements.find((e) => e.symbol === symbol);
  if (!hit) throw new Error(`Unbekanntes Element ${symbol}`);
  return hit;
}

export function pick<T>(list: readonly T[], rand: () => number): T {
  return list[Math.floor(rand() * list.length)] as T;
}

const de = (n: number) => n.toLocaleString('de-DE', { maximumFractionDigits: 2 });

/** Paare für die Frage nach der Bindungsart, darunter die zwei Ausnahmen */
export const BOND_PAIRS: readonly (readonly [string, string])[] = [
  ['Na', 'Cl'],
  ['Mg', 'O'],
  ['K', 'Br'],
  ['Ca', 'F'],
  ['Li', 'F'],
  ['H', 'O'],
  ['H', 'Cl'],
  ['N', 'H'],
  ['C', 'O'],
  ['Cl', 'Cl'],
  ['H', 'H'],
  ['C', 'H'],
  ['Cu', 'Cu'],
  ['Fe', 'Fe'],
  ['Na', 'Na'],
  ['H', 'F'],
  ['Na', 'H'],
];

const BOND_CHOICES: readonly { kind: BondKind; label: string }[] = [
  { kind: 'ionisch', label: 'Ionenbindung' },
  { kind: 'polar', label: 'polare Elektronenpaarbindung' },
  { kind: 'unpolar', label: 'unpolare Elektronenpaarbindung' },
  { kind: 'metallisch', label: 'Metallbindung' },
];

export function bondCheck(seed: number): Check {
  const rand = random(seed);
  const [sa, sb] = pick(BOND_PAIRS, rand);
  const a = el(sa);
  const b = el(sb);
  const v = bondVerdict(a, b);
  const same = sa === sb;
  const question = same
    ? `Welche Bindung halten zwei ${a.name}-Atome zusammen?`
    : `Welche Bindung gehen ${a.name} und ${b.name} ein?`;
  const parts: string[] = [];
  if (v.kind === 'metallisch')
    parts.push('Metall mit Metall: Die Atome teilen sich einen Elektronensee.');
  else if (v.kind === 'ionisch')
    parts.push(
      `Metall mit Nichtmetall: ${a.symbol === 'H' || b.symbol === 'H' ? 'Das Metall gibt Elektronen an den Wasserstoff ab' : 'Das Metall gibt Elektronen ab'}, es entstehen Ionen.`,
    );
  else parts.push('Zwei Nichtmetalle teilen sich Elektronenpaare.');
  if (v.deltaEN !== null && v.kind !== 'metallisch')
    parts.push(`Die Elektronegativitäten unterscheiden sich um ${de(v.deltaEN)}.`);
  if (v.ruleConflict) {
    parts.push(
      v.kind === 'ionisch'
        ? 'Nach der Faustregel wäre das nur polar. Trotzdem ist es ein Salz: Die Faustregel ist eine Regel für den Normalfall.'
        : 'Nach der Faustregel wäre das schon ionisch. Trotzdem teilen sich die Atome ein Elektronenpaar: Fluorwasserstoff ist ein Gas aus Molekülen.',
    );
  }
  return {
    question,
    options: BOND_CHOICES.map((c) => ({ label: c.label, correct: c.kind === v.kind })),
    explain: parts.join(' '),
  };
}

/** Frage zur Mulde: Welches Molekül hat die kürzere Bindung oder die tiefere Mulde? */
export function wellCheck(seed: number): Check {
  const rand = random(seed);
  const first = pick(DIATOMICS, rand);
  let second = pick(DIATOMICS, rand);
  while (second.id === first.id) second = pick(DIATOMICS, rand);
  const askLength = rand() < 0.5;
  if (askLength) {
    const shorter = first.re < second.re ? first : second;
    return {
      question: `Bei welchem Molekül sitzen die Atome näher zusammen: ${first.formula} oder ${second.formula}?`,
      options: [first, second].map((d) => ({ label: d.formula, correct: d === shorter })),
      explain: `${first.formula}: ${de(first.re * 100)} pm, ${second.formula}: ${de(second.re * 100)} pm. Kleine Atome und Mehrfachbindungen machen die Bindung kurz.`,
    };
  }
  const deeper = first.depth > second.depth ? first : second;
  return {
    question: `Welche Bindung ist schwerer zu trennen: ${first.formula} oder ${second.formula}?`,
    options: [first, second].map((d) => ({ label: d.formula, correct: d === deeper })),
    explain: `${first.formula}: ${first.depth} kJ/mol, ${second.formula}: ${second.depth} kJ/mol. Die tiefere Mulde hält fester.`,
  };
}

/** Paare für das Dreieck, jeweils deutlich nah an einer Ecke */
export const TRIANGLE_PAIRS: readonly (readonly [string, string])[] = [
  ['Cs', 'F'],
  ['K', 'Cl'],
  ['Na', 'F'],
  ['Na', 'Na'],
  ['K', 'K'],
  ['Mg', 'Mg'],
  ['O', 'O'],
  ['Cl', 'Cl'],
  ['N', 'N'],
  ['F', 'F'],
];

const CORNERS = [
  { id: 'metallisch', label: 'links unten: metallisch' },
  { id: 'ionisch', label: 'oben: ionisch' },
  { id: 'kovalent', label: 'rechts unten: kovalent' },
] as const;

export function triangleCheck(seed: number): Check {
  const rand = random(seed);
  const [sa, sb] = pick(TRIANGLE_PAIRS, rand);
  const a = el(sa);
  const b = el(sb);
  const v = bondVerdict(a, b);
  const w = triangleWeights(v.meanEN ?? 0, v.deltaEN ?? 0);
  const best = CORNERS.reduce((x, y) => (w[y.id] > w[x.id] ? y : x));
  const name = sa === sb ? `die Bindung zwischen zwei ${a.name}-Atomen` : `${a.name} mit ${b.name}`;
  return {
    question: `In welche Ecke des Dreiecks fällt ${name}?`,
    options: CORNERS.map((c) => ({ label: c.label, correct: c.id === best.id })),
    explain: `Mittelwert ${de(v.meanEN ?? 0)}, Differenz ${de(v.deltaEN ?? 0)}. ${
      best.id === 'ionisch'
        ? 'Große Differenz: Ein Partner zieht die Elektronen ganz zu sich.'
        : best.id === 'metallisch'
          ? 'Beide halten ihre Außenelektronen nur locker: Sie gehören allen Atomen gemeinsam.'
          : 'Beide ziehen stark und gleich: Sie teilen sich die Elektronen.'
    }`,
  };
}

/** Salzformel: Welche Formel hat das Salz aus einem Metall und einem Nichtmetall? */
export function saltCheck(seed: number): Check {
  const rand = random(seed);
  const cation = pick(CATIONS, rand);
  const anion = pick(ANIONS, rand);
  const [nc, na] = saltRatio(cation, anion);
  const right = formulaOf(cation, nc, anion, na);
  const wrong = [
    formulaOf(cation, na, anion, nc),
    formulaOf(cation, 1, anion, 1),
    formulaOf(cation, nc * 2, anion, na),
    formulaOf(cation, 1, anion, Math.abs(ionCharge(cation) ?? 1) + 1),
    formulaOf(cation, Math.abs(ionCharge(anion) ?? 1) + 1, anion, 1),
  ].filter((f, i, all) => f !== right && all.indexOf(f) === i);
  const options = [right, ...wrong.slice(0, 3)]
    .map((label) => ({ label, correct: label === right, key: rand() }))
    .sort((a, b) => a.key - b.key)
    .map(({ label, correct }) => ({ label, correct }));
  const qc = ionCharge(cation) ?? 0;
  const qa = ionCharge(anion) ?? 0;
  return {
    question: `Welche Formel hat das Salz aus ${elements[cation - 1]?.name} und ${elements[anion - 1]?.name}?`,
    options,
    explain: `${saltName(cation, anion)}: Die Ionen sind ${ionLabel(cation)} und ${ionLabel(anion)}. ${nc} × (+${qc}) und ${na} × (${String(qa).replace('-', '−')}) ergeben zusammen null, also ${right}.`,
  };
}

const LADDER_POOL: readonly Check[] = [
  {
    question: 'Welcher Schritt bringt beim Entstehen von Kochsalz am meisten Energie?',
    options: [
      { label: 'Natrium gibt sein Elektron ab', correct: false },
      { label: 'Chlor nimmt das Elektron auf', correct: false },
      { label: 'Die Ionen bilden das Gitter', correct: true },
    ],
    explain:
      'Das Gitter bringt rund 787 kJ/mol, viel mehr als alle anderen Schritte. Die Elektronenaufnahme bringt nur 349 kJ/mol, die Abgabe kostet 496 kJ/mol.',
  },
  {
    question: 'Was gilt für einzelne Na⁺- und Cl⁻-Ionen im Vergleich zu Natrium und Chlor?',
    options: [
      { label: 'Sie haben weniger Energie: volle Schalen', correct: false },
      { label: 'Sie haben mehr Energie: Ionen zu bilden kostet', correct: true },
      { label: 'Sie haben gleich viel Energie', correct: false },
    ],
    explain:
      'Vom Metall und dem Gas bis zu freien Ionen kostet es zusammen rund 376 kJ/mol. Erst das Gitter macht die Bilanz negativ.',
  },
  {
    question: 'Wie bestimmt man die Gitterenergie von Kochsalz?',
    options: [
      { label: 'Man misst sie direkt am Kristall', correct: false },
      { label: 'Man rechnet sie aus den anderen Schritten der Treppe', correct: true },
      { label: 'Sie ist gleich der Bildungsenthalpie', correct: false },
    ],
    explain:
      'Direkt messen kann man sie nicht. Weil der Umweg über die Treppe dieselbe Energie bringt wie die direkte Bildung des Salzes, ist sie die Lücke, die die Treppe schließt.',
  },
  {
    question: 'Woraus besteht ein Kochsalzkristall?',
    options: [
      { label: 'aus NaCl-Molekülen', correct: false },
      { label: 'aus einem Gitter von Na⁺- und Cl⁻-Ionen', correct: true },
      { label: 'aus Natrium- und Chlor-Atomen', correct: false },
    ],
    explain:
      'Es gibt keine einzelnen NaCl-Moleküle. Jedes Ion ist von sechs Ionen der anderen Sorte umgeben; NaCl gibt nur das Verhältnis an.',
  },
];

const METAL_POOL: readonly Check[] = [
  {
    question: 'Warum leitet Kupfer den elektrischen Strom?',
    options: [
      { label: 'Die Kupfer-Ionen wandern durch den Draht', correct: false },
      { label: 'Frei bewegliche Elektronen wandern zwischen den Atomrümpfen', correct: true },
      { label: 'Kupfer enthält Wasser', correct: false },
    ],
    explain:
      'Die Atomrümpfe bleiben an ihrem Platz. Die Außenelektronen gehören allen gemeinsam und wandern, sobald Spannung anliegt.',
  },
  {
    question: 'Warum lässt sich Gold zu hauchdünnem Blattgold hämmern?',
    options: [
      { label: 'Die Gitterebenen gleiten, der Elektronensee hält sie zusammen', correct: true },
      { label: 'Gold ist eigentlich flüssig', correct: false },
      { label: 'Die Goldatome werden beim Hämmern kleiner', correct: false },
    ],
    explain:
      'Beim Verschieben ändert sich für die Atomrümpfe kaum etwas: Der Elektronensee umgibt sie in jeder Lage.',
  },
  {
    question: 'Warum zerspringt ein Salzkristall, wenn man draufschlägt?',
    options: [
      { label: 'Gleiche Ladungen rücken nebeneinander und stoßen sich ab', correct: true },
      { label: 'Salz enthält Luftblasen', correct: false },
      { label: 'Die Elektronen fließen ab', correct: false },
    ],
    explain:
      'Verschiebt man eine Ebene um ein Ion, liegt Plus neben Plus und Minus neben Minus. Die Abstoßung sprengt den Kristall entlang der Ebene.',
  },
  {
    question: 'Leitet ein fester Salzkristall den Strom?',
    options: [
      { label: 'ja, wie ein Metall', correct: false },
      {
        label: 'nein, seine Ionen sitzen fest; erst geschmolzen oder gelöst leitet er',
        correct: true,
      },
    ],
    explain:
      'Im festen Salz gibt es keine freien Elektronen, und die Ionen können nicht wandern. In der Schmelze oder in Wasser werden die Ionen beweglich.',
  },
];

export function fromPool(pool: readonly Check[], seed: number): Check {
  return pick(pool, random(seed));
}

export function ladderCheck(seed: number): Check {
  return fromPool(LADDER_POOL, seed);
}

export function metalCheck(seed: number): Check {
  return fromPool(METAL_POOL, seed);
}

/** Länge des Quiz zu Kapitel 1 und 2 */
export const CHAPTER_QUIZ_LENGTH = 8;

/**
 * Das Quiz zu Kapitel 1 und 2: je Szene mindestens eine Frage, keine doppelt. Die
 * Reihenfolge der Szenen ist gemischt.
 */
export function chapterQuiz(seed: number): Check[] {
  const rand = random(seed);
  const makers = [
    bondCheck,
    bondCheck,
    wellCheck,
    triangleCheck,
    ladderCheck,
    metalCheck,
    saltCheck,
    saltCheck,
  ];
  const out: Check[] = [];
  for (const make of makers) {
    let s = Math.floor(rand() * 1e9);
    let check = make(s);
    for (let i = 0; i < 30 && out.some((c) => c.question === check.question); i += 1) {
      s += 7919;
      check = make(s);
    }
    out.push(check);
  }
  return out
    .map((c) => ({ c, key: rand() }))
    .sort((a, b) => a.key - b.key)
    .map(({ c }) => c);
}

/** Elemente für die Frage nach der Zahl der Bindungen (Kapitel 3) */
export const BUILD_ELEMENTS: readonly string[] = [
  'H',
  'C',
  'N',
  'O',
  'F',
  'Cl',
  'Br',
  'S',
  'P',
  'Si',
];

/**
 * Kapitel 3, Bauen: Wie viele Bindungen geht ein ungeladenes Atom ein, wenn es ein Oktett
 * (Wasserstoff: ein Duett) haben soll? Acht minus Valenzelektronen.
 */
export function bondCountCheck(seed: number): Check {
  const rand = random(seed);
  const symbol = pick(BUILD_ELEMENTS, rand);
  const e = el(symbol);
  const valence =
    symbol === 'H'
      ? 1
      : (({ C: 4, Si: 4, N: 5, P: 5, O: 6, S: 6 } as Record<string, number>)[symbol] ?? 7);
  const bonds = symbol === 'H' ? 1 : 8 - valence;
  const pairs = symbol === 'H' ? 0 : (valence - bonds) / 2;
  const options = [1, 2, 3, 4].map((n) => ({ label: String(n), correct: n === bonds }));
  return {
    question: `Wie viele Bindungen geht ein ungeladenes ${e.name}-Atom ein, wenn es eine volle Schale haben soll?`,
    options,
    explain:
      symbol === 'H'
        ? 'Eine. Wasserstoff hat ein Elektron; mit einer Bindung hat er zwei, und seine Schale ist voll (Duett).'
        : `${bonds === 1 ? 'Eine' : bonds === 2 ? 'Zwei' : bonds === 3 ? 'Drei' : 'Vier'}. ${e.name} hat ${valence} Außenelektronen, bis acht fehlen ${8 - valence}. Jede Bindung bringt eines dazu: das geteilte Elektron des Partners. ${pairs === 0 ? 'Freie Paare bleiben keine.' : `Übrig bleiben ${pairs === 1 ? 'ein freies Paar' : `${pairs} freie Paare`}.`}`,
  };
}
