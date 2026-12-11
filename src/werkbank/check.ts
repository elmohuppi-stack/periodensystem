/**
 * „Prüfen“, der vierte Schritt jeder Szene: kleine Aufgaben, aus den Daten erzeugt.
 * Reine Rechnung, getestet.
 */
import { type BondKind, bondVerdict, triangleWeights } from '../chemistry/bonding';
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

function pick<T>(list: readonly T[], rand: () => number): T {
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
