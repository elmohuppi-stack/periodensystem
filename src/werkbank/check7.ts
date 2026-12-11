/**
 * „Prüfen“ in Kapitel 7 und das Quiz dazu: molare Masse, Stoffmenge, Teilchen und Zahlen in
 * Gleichungen. Gerechnet wird mit den gerundeten Atommassen der Schulbücher. Reine Rechnung,
 * getestet.
 */
import { REACTIONS, substanceById } from '../chemistry/reactions';
import { formulaText, parseFormula } from '../chemistry/stoich';
import { random } from '../quiz/quiz';
import { type Check, type CheckOption, fromPool, pick } from './check';

/** Gerundete Atommassen in u, wie in den Tabellen der Schulbücher */
export const ROUNDED_MASS: Record<string, number> = {
  H: 1,
  C: 12,
  N: 14,
  O: 16,
  Na: 23,
  Mg: 24,
  Al: 27,
  S: 32,
  Cl: 35.5,
  Ca: 40,
  Fe: 56,
};

export function roundedMolarMass(formula: string): number {
  let sum = 0;
  for (const [symbol, n] of parseFormula(formula)) {
    const m = ROUNDED_MASS[symbol];
    if (m === undefined) throw new Error(`Keine gerundete Masse für ${symbol}`);
    sum += m * n;
  }
  return sum;
}

const de = (n: number) => n.toLocaleString('de-DE', { maximumFractionDigits: 2 });

/** Stoffe für die Fragen, mit gerundeter molarer Masse leicht zu rechnen */
export const CHECK_SUBSTANCES: readonly { name: string; formula: string }[] = [
  { name: 'Wasser', formula: 'H2O' },
  { name: 'Kohlenstoffdioxid', formula: 'CO2' },
  { name: 'Ammoniak', formula: 'NH3' },
  { name: 'Methan', formula: 'CH4' },
  { name: 'Sauerstoff', formula: 'O2' },
  { name: 'Kochsalz', formula: 'NaCl' },
  { name: 'Traubenzucker', formula: 'C6H12O6' },
  { name: 'Schwefeldioxid', formula: 'SO2' },
  { name: 'Magnesiumoxid', formula: 'MgO' },
  { name: 'Kalk', formula: 'CaCO3' },
  { name: 'Ethanol', formula: 'C2H5OH' },
];

/** Antworten mischen, doppelte entfernen; die richtige bleibt drin */
function shuffled(options: CheckOption[], rand: () => number): CheckOption[] {
  const seen = new Set<string>();
  const unique = options.filter((o) => {
    if (seen.has(o.label)) return false;
    seen.add(o.label);
    return true;
  });
  return unique
    .map((o) => ({ o, k: rand() }))
    .sort((a, b) => a.k - b.k)
    .map(({ o }) => o);
}

/** Fehler, die Schüler oft machen: Index vergessen, Elementmassen nur einmal zählen */
function wrongMolarMasses(formula: string): number[] {
  const counts = parseFormula(formula);
  let once = 0;
  for (const symbol of counts.keys()) once += ROUNDED_MASS[symbol] ?? 0;
  const right = roundedMolarMass(formula);
  return [once, right * 2, right + 2, right - 2].filter((x) => x > 0 && x !== right);
}

export function molarMassCheck(seed: number): Check {
  const rand = random(seed);
  const s = pick(CHECK_SUBSTANCES, rand);
  const right = roundedMolarMass(s.formula);
  const wrong = wrongMolarMasses(s.formula).slice(0, 3);
  const parts = [...parseFormula(s.formula)]
    .map(([symbol, n]) => `${n > 1 ? `${n} · ` : ''}${de(ROUNDED_MASS[symbol] ?? 0)}`)
    .join(' + ');
  return {
    question: `Welche molare Masse hat ${s.name} (${formulaText(s.formula)})? Rechne mit gerundeten Atommassen.`,
    options: shuffled(
      [
        { label: `${de(right)} g/mol`, correct: true },
        ...wrong.map((w) => ({ label: `${de(w)} g/mol`, correct: false })),
      ],
      rand,
    ),
    explain: `${parts} = ${de(right)} g/mol. Jedes Atom zählt so oft, wie die kleine Zahl sagt.`,
  };
}

export function amountCheck(seed: number): Check {
  const rand = random(seed);
  const s = pick(CHECK_SUBSTANCES, rand);
  const M = roundedMolarMass(s.formula);
  const n = pick([0.5, 1, 2, 3, 4], rand);
  const m = n * M;
  // typische Fehler: verdoppelt, halbiert, Bruch falsch herum
  const options = [n, n * 2, n / 2, M / m].map((x) => Number(x.toPrecision(3)));
  return {
    question: `Wie viel Stoffmenge sind ${de(m)} g ${s.name} (${formulaText(s.formula)}, ${de(M)} g/mol)?`,
    options: shuffled(
      options.map((x, i) => ({ label: `${de(x)} mol`, correct: i === 0 })),
      rand,
    ),
    explain: `Stoffmenge = Masse : molare Masse = ${de(m)} g : ${de(M)} g/mol = ${de(n)} mol.`,
  };
}

export function particleCompareCheck(seed: number): Check {
  const rand = random(seed);
  const a = pick(CHECK_SUBSTANCES, rand);
  let b = pick(CHECK_SUBSTANCES, rand);
  for (let i = 0; i < 10 && roundedMolarMass(b.formula) === roundedMolarMass(a.formula); i += 1)
    b = pick(CHECK_SUBSTANCES, rand);
  const mass = pick([1, 10, 100], rand);
  const Ma = roundedMolarMass(a.formula);
  const Mb = roundedMolarMass(b.formula);
  const lighter = Ma < Mb ? a : b;
  return {
    question: `Was enthält mehr Teilchen: ${mass} g ${a.name} oder ${mass} g ${b.name}?`,
    options: [
      { label: a.name, correct: lighter === a },
      { label: b.name, correct: lighter === b },
      { label: 'beide gleich viele', correct: false },
    ],
    explain: `${lighter.name}: Seine Teilchen sind leichter (${de(Math.min(Ma, Mb))} gegen ${de(Math.max(Ma, Mb))} g/mol), also passen mehr davon in dieselbe Masse.`,
  };
}

/** Gleichungen, deren Zahlen man im Kopf findet */
const SIMPLE = REACTIONS.filter(
  (r) =>
    r.depth === 'einstieg' &&
    [...r.reactants, ...r.products].some(([n]) => n > 1) &&
    [...r.reactants, ...r.products].every(([n]) => n <= 4),
);

export function coefficientCheck(seed: number): Check {
  const rand = random(seed);
  const r = pick(SIMPLE, rand);
  const all = [...r.reactants, ...r.products];
  // gefragt wird die größte Zahl
  const hidden = all.reduce((best, x, i) => ((all[best]?.[0] ?? 0) >= x[0] ? best : i), 0);
  const [right, id] = all[hidden] as readonly [number, string];
  const s = substanceById(id);
  const term = (i: number) => {
    const [n, sid] = all[i] as readonly [number, string];
    const sub = substanceById(sid);
    const f = formulaText(sub.formula, sub.charge);
    if (i === hidden) return `_ ${f}`;
    return n > 1 ? `${n} ${f}` : f;
  };
  const left = r.reactants.map((_, i) => term(i)).join(' + ');
  const rightSide = r.products.map((_, i) => term(i + r.reactants.length)).join(' + ');
  const atoms = [...parseFormula(s.formula)].map(([sym]) => sym).join(' und ');
  return {
    question: `Welche Zahl gehört vor ${formulaText(s.formula, s.charge)}? ${left} ${r.equilibrium ? '⇌' : '→'} ${rightSide}`,
    options: shuffled(
      [right, right + 1, right - 1 >= 1 ? right - 1 : right + 2, right * 2].map((x, i) => ({
        label: String(x),
        correct: i === 0,
      })),
      rand,
    ),
    explain: `${right}: Dann stehen links und rechts gleich viele ${atoms}-Atome. Die Formeln bleiben, wie sie sind; nur die Zahlen davor ändern sich.`,
  };
}

const CONCEPT_POOL: readonly Check[] = [
  {
    question: 'Wie viele Teilchen sind ein Mol?',
    options: [
      { label: 'rund 6 · 10²³, bei jedem Stoff', correct: true },
      { label: 'so viele, wie in 1 g des Stoffes stecken', correct: false },
      { label: 'je nach Stoff verschieden viele', correct: false },
    ],
    explain:
      'Ein Mol sind immer 6,022 · 10²³ Teilchen (Avogadro-Konstante), gleich welcher Stoff. Verschieden ist nur, wie schwer sie zusammen sind.',
  },
  {
    question: 'Ein Eisennagel rostet und wird schwerer. Woher kommt die Masse?',
    options: [
      { label: 'Sauerstoff aus der Luft ist dazugekommen', correct: true },
      { label: 'Rost ist dichter als Eisen', correct: false },
      { label: 'bei Reaktionen kann Masse entstehen', correct: false },
    ],
    explain:
      'Die Sauerstoffatome aus der Luft stecken jetzt im Rost: 4 Fe + 3 O₂ → 2 Fe₂O₃. Masse geht nie verloren und entsteht nicht, sie wechselt nur den Ort.',
  },
  {
    question: 'Eine Kerze brennt ab. Wohin ist ihre Masse verschwunden?',
    options: [
      { label: 'in Kohlenstoffdioxid und Wasserdampf in der Luft', correct: true },
      { label: 'sie ist zu Energie geworden', correct: false },
      { label: 'sie ist einfach weg', correct: false },
    ],
    explain:
      'Die Atome des Wachses gehen als CO₂ und H₂O in die Luft. Wer die Gase auffängt und mitwiegt, findet die ganze Masse wieder, sogar mit dem Sauerstoff dazu.',
  },
  {
    question: 'Was ändert man beim Ausgleichen einer Reaktionsgleichung?',
    options: [
      { label: 'nur die Zahlen vor den Formeln', correct: true },
      { label: 'auch die kleinen Zahlen in den Formeln', correct: false },
      { label: 'die Formeln, bis es passt', correct: false },
    ],
    explain:
      'Die kleinen Zahlen gehören zum Stoff: H₂O ist Wasser, H₂O₂ Wasserstoffperoxid. Die Zahlen davor sagen, wie viele Teilchen reagieren.',
  },
  {
    question: 'In 2 H₂ + O₂ → 2 H₂O: Was heißt die 2 vor H₂?',
    options: [
      { label: 'zwei Wasserstoffmoleküle', correct: true },
      { label: 'zwei Wasserstoffatome', correct: false },
      { label: 'zwei Gramm Wasserstoff', correct: false },
    ],
    explain:
      'Zwei Moleküle H₂, also vier Atome. Oder in großen Mengen: zwei Mol Wasserstoff reagieren mit einem Mol Sauerstoff.',
  },
  {
    question:
      'Man löst 0,5 mol Kochsalz in Wasser und füllt auf 250 ml auf. Welche Konzentration hat die Lösung?',
    options: [
      { label: '2 mol/l', correct: true },
      { label: '0,125 mol/l', correct: false },
      { label: '0,5 mol/l', correct: false },
    ],
    explain: 'Konzentration = Stoffmenge : Volumen = 0,5 mol : 0,25 l = 2 mol/l.',
  },
  {
    question: 'Warum rechnet man in Mol und nicht in Gramm, wenn es um Reaktionen geht?',
    options: [
      { label: 'Teilchen reagieren in festen Zahlenverhältnissen', correct: true },
      { label: 'Gramm sind zu ungenau', correct: false },
      { label: 'Mol ist die einzige erlaubte Einheit', correct: false },
    ],
    explain:
      'Ein Sauerstoffmolekül reagiert mit zwei Wasserstoffmolekülen, gleich wie schwer sie sind. Das Mol zählt Teilchen, darum passt es zu den Zahlen der Gleichung.',
  },
];

export function conceptCheck7(seed: number): Check {
  return fromPool(CONCEPT_POOL, seed);
}

/** Prüfen in der Mol-Waage */
export function weighCheck(seed: number): Check {
  const rand = random(seed);
  return pick([molarMassCheck, amountCheck, particleCompareCheck], rand)(Math.floor(rand() * 1e9));
}

/** Prüfen beim Ausgleichen */
export function equationCheck(seed: number): Check {
  const rand = random(seed);
  return rand() < 0.7
    ? coefficientCheck(Math.floor(rand() * 1e9))
    : fromPool(CONCEPT_POOL.slice(1, 5), Math.floor(rand() * 1e9));
}

export const CHAPTER_QUIZ3_LENGTH = 8;

/** Das Quiz zu Kapitel 7: Rechnen und Gleichungen gemischt, keine Frage doppelt */
export function chapterQuiz3(seed: number): Check[] {
  const rand = random(seed);
  const makers = [
    molarMassCheck,
    amountCheck,
    amountCheck,
    particleCompareCheck,
    coefficientCheck,
    coefficientCheck,
    conceptCheck7,
    conceptCheck7,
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
