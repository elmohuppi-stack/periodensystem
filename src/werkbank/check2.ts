/**
 * Aufgaben und Quiz zu Kapitel 3 und 4: Lewis-Formel, Formalladung, Gestalt, Polarität.
 * Ein eigenes Modul, damit Kapitel 1 und 2 nicht größer werden. Reine Rechnung, getestet.
 */
import { PARTICLES, type Particle } from '../chemistry/particles';
import { parseFormula, valenceElectrons } from '../chemistry/structure';
import { shapeFor } from '../chemistry/vsepr';
import { elements } from '../data/elements';
import { random } from '../quiz/quiz';
import { bondCountCheck, type Check, fromPool, pick } from './check';

const SUB = '₀₁₂₃₄₅₆₇₈₉';

/** „CH₃OH“ → Anzahl je Element; Ladungen fallen weg */
export function particleCounts(p: Particle): Map<string, number> {
  const ascii = p.formula
    .replace(/[₀-₉]/g, (d) => String(SUB.indexOf(d)))
    .replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻]/g, '');
  return parseFormula(ascii);
}

function shuffled<T>(list: readonly T[], rand: () => number): T[] {
  return list
    .map((x) => ({ x, key: rand() }))
    .sort((a, b) => a.key - b.key)
    .map(({ x }) => x);
}

const chargeWord = (q: number) =>
  q === 0 ? '' : q > 0 ? `, minus ${q} für die Ladung` : `, plus ${-q} für die Ladung`;

/** Kapitel 3: Wie viele Valenzelektronen hat das Teilchen insgesamt? */
export function valenceCheck(seed: number): Check {
  const rand = random(seed);
  const p = pick(
    PARTICLES.filter((x) => x.electrons % 2 === 0 && x.electrons <= 32),
    rand,
  );
  const counts = particleCounts(p);
  const parts = [...counts].map(
    ([symbol, n]) => `${n > 1 ? `${n} × ` : ''}${valenceElectrons(symbol)} (${symbol})`,
  );
  const right = p.electrons;
  const wrong = [right - 2, right + 2, right + p.charge * 2, right + 4, right - 4].filter(
    (n, i, all) => n > 0 && n !== right && all.indexOf(n) === i,
  );
  const options = shuffled([right, ...wrong.slice(0, 3)], rand).map((n) => ({
    label: String(n),
    correct: n === right,
  }));
  return {
    question: `Wie viele Valenzelektronen hat ${p.name} (${p.formula}) insgesamt?`,
    options,
    explain: `${parts.join(' + ')}${chargeWord(p.charge)}: zusammen ${right}.${p.charge !== 0 ? ' Eine negative Ladung ist ein Elektron mehr, eine positive eines weniger.' : ''}`,
  };
}

const withCenter = PARTICLES.filter((p) => p.center !== null);

/** Kapitel 3: freie Paare am Zentralatom */
export function lonePairCheck(seed: number): Check {
  const rand = random(seed);
  const p = pick(withCenter, rand);
  const c = p.center as NonNullable<Particle['center']>;
  const name = elements.find((e) => e.symbol === c.symbol)?.name ?? c.symbol;
  return {
    question: `Wie viele freie Elektronenpaare hat das ${name}-Atom in ${p.name} (${p.formula})?`,
    options: [0, 1, 2, 3].map((n) => ({ label: String(n), correct: n === c.lone })),
    explain: `${c.lone === 0 ? 'Keines' : c.lone === 1 ? 'Eines' : c.lone === 2 ? 'Zwei' : 'Drei'}. ${name} hat ${c.bonded} Bindungspartner${c.lone > 0 ? `, die übrigen Elektronen bilden ${c.lone === 1 ? 'ein freies Paar' : `${c.lone} freie Paare`}` : ' und braucht alle Außenelektronen für die Bindungen'}.`,
  };
}

/** Formalladungen, in der Schreibweise mit Formalladungen */
const FORMAL_POOL: readonly { particle: string; atom: string; charge: number; why: string }[] = [
  {
    particle: 'ammonium',
    atom: 'Stickstoff',
    charge: 1,
    why: 'Stickstoff hat fünf Valenzelektronen, besitzt aber nur vier: vier Bindungen, je ein Elektron, kein freies Paar.',
  },
  {
    particle: 'oxonium',
    atom: 'Sauerstoff',
    charge: 1,
    why: 'Sauerstoff hat sechs Valenzelektronen, besitzt aber nur fünf: drei aus den Bindungen, zwei im freien Paar.',
  },
  {
    particle: 'hydroxid',
    atom: 'Sauerstoff',
    charge: -1,
    why: 'Sauerstoff besitzt sieben Elektronen: eines aus der Bindung, sechs in drei freien Paaren. Eines mehr als seine sechs.',
  },
  {
    particle: 'kohlenstoffmonoxid',
    atom: 'Kohlenstoff',
    charge: -1,
    why: 'Kohlenstoff besitzt fünf: drei aus der Dreifachbindung, zwei im freien Paar. Eines mehr als seine vier.',
  },
  {
    particle: 'cyanid',
    atom: 'Kohlenstoff',
    charge: -1,
    why: 'Wie im CO: drei Elektronen aus der Dreifachbindung, zwei im freien Paar, zusammen fünf.',
  },
  {
    particle: 'nitrat',
    atom: 'Stickstoff',
    charge: 1,
    why: 'Stickstoff hat vier Bindungen und kein freies Paar, besitzt also nur vier Elektronen statt fünf.',
  },
  {
    particle: 'ozon',
    atom: 'mittlere Sauerstoff',
    charge: 1,
    why: 'Das mittlere Atom hat drei Bindungen und ein freies Paar: fünf Elektronen statt sechs.',
  },
  {
    particle: 'methan',
    atom: 'Kohlenstoff',
    charge: 0,
    why: 'Vier Bindungen, je ein Elektron: vier, genau seine vier Valenzelektronen.',
  },
  {
    particle: 'wasser',
    atom: 'Sauerstoff',
    charge: 0,
    why: 'Zwei aus den Bindungen, vier in den freien Paaren: sechs, so viele wie im freien Atom.',
  },
];

/** Kapitel 3: Formalladung eines Atoms */
export function formalCheck(seed: number): Check {
  const rand = random(seed);
  const f = pick(FORMAL_POOL, rand);
  const p = PARTICLES.find((x) => x.id === f.particle);
  const sign = (q: number) => (q === 0 ? '0' : q > 0 ? `+${q}` : `−${-q}`);
  return {
    question: `Welche Formalladung trägt der ${f.atom} in ${p?.name} (${p?.formula})?`,
    options: [-1, 0, 1, 2].map((q) => ({ label: sign(q), correct: q === f.charge })),
    explain: `${sign(f.charge)}. ${f.why} Formalladung: Valenzelektronen minus die Elektronen, die das Atom in der Formel besitzt (freie Paare ganz, Bindungen zur Hälfte).`,
  };
}

const SHAPE_NAMES = [
  'linear',
  'gewinkelt',
  'trigonal-planar',
  'trigonal-pyramidal',
  'tetraedrisch',
  'trigonal-bipyramidal',
  'oktaedrisch',
];

/** Kapitel 4: Welche Gestalt hat das Teilchen? */
export function shapeCheck(seed: number): Check {
  const rand = random(seed);
  const p = pick(withCenter, rand);
  const c = p.center as NonNullable<Particle['center']>;
  const info = shapeFor(c.bonded, c.lone);
  const wrong = shuffled(
    SHAPE_NAMES.filter((n) => n !== c.shape),
    rand,
  ).slice(0, 3);
  return {
    question: `Welche Gestalt hat ${p.name} (${p.formula})?`,
    options: shuffled([c.shape, ...wrong], rand).map((n) => ({ label: n, correct: n === c.shape })),
    explain: `${c.bonded} Bindungspartner und ${c.lone === 0 ? 'kein freies Paar' : c.lone === 1 ? 'ein freies Paar' : `${c.lone} freie Paare`} am ${c.symbol}: ${info?.domains} Bereiche, Grundform ${info?.base}. ${c.lone > 0 ? `Die Atome allein bilden die Gestalt: ${c.shape}.` : `Ohne freie Paare ist die Gestalt die Grundform: ${c.shape}.`} Mehrfachbindungen zählen wie eine.`,
  };
}

/** Warum ein Molekül polar ist oder nicht, für die Erklärung */
const POLAR_WHY: Record<string, string> = {
  wasser:
    'Wasser ist gewinkelt: Beide Pfeile zeigen zum Sauerstoff hin, ihre Summe ist nicht null.',
  ammoniak:
    'Die drei Pfeile zeigen zur Spitze der Pyramide, zum Stickstoff. Sie heben sich nicht auf.',
  methan: 'Die vier Pfeile zeigen gleichmäßig in die Ecken eines Tetraeders und heben sich auf.',
  chlorwasserstoff: 'Nur eine Bindung, und sie ist polar: Chlor zieht stärker.',
  kohlenstoffdioxid:
    'CO₂ ist gestreckt. Die beiden Pfeile zeigen genau entgegengesetzt und heben sich auf.',
  stickstoff: 'Zwei gleiche Atome ziehen gleich stark: Die Bindung selbst ist unpolar.',
  blausaeure:
    'H–C≡N ist zwar gestreckt, aber die beiden Enden sind verschieden: Die Pfeile zeigen beide zum Stickstoff.',
  methanal: 'Die C=O-Bindung ist stark polar, die beiden C–H-Bindungen gleichen das nicht aus.',
  ethin: 'H–C≡C–H ist gestreckt und symmetrisch: Die Pfeile heben sich auf.',
  wasserstoffperoxid:
    'Die beiden O–H-Gruppen stehen schräg zueinander: Die Pfeile heben sich nicht auf.',
  methanol: 'Die O–H-Gruppe macht das Molekül polar; darum mischt sich Methanol mit Wasser.',
};

/** Kapitel 4: polar oder nicht? */
export function polarityCheck(seed: number): Check {
  const rand = random(seed);
  const p = pick(
    PARTICLES.filter((x) => x.polar !== null && POLAR_WHY[x.id]),
    rand,
  );
  return {
    question: `Ist ${p.name} (${p.formula}) ein polares Molekül?`,
    options: [
      { label: 'ja, polar', correct: p.polar === true },
      { label: 'nein, unpolar', correct: p.polar === false },
    ],
    explain: POLAR_WHY[p.id] ?? '',
  };
}

const CONCEPT_POOL: readonly Check[] = [
  {
    question: 'Was zeigt die Lewis-Formel von Wasser, H–O–H?',
    options: [
      { label: 'dass das Molekül gestreckt ist', correct: false },
      { label: 'wer mit wem verbunden ist und wo die Elektronenpaare sind', correct: true },
      { label: 'wie groß die Atome sind', correct: false },
    ],
    explain:
      'Die Lewis-Formel zeigt die Verknüpfung und die Elektronen, nicht die Gestalt. Auf dem Papier steht H–O–H gerade, das Molekül ist gewinkelt.',
  },
  {
    question: 'Was braucht am Zentralatom mehr Platz?',
    options: [
      { label: 'ein freies Elektronenpaar', correct: true },
      { label: 'eine Bindung', correct: false },
      { label: 'beide gleich viel', correct: false },
    ],
    explain:
      'Ein freies Paar gehört nur einem Atom und breitet sich näher am Kern aus. Es drückt die Bindungen zusammen: Wasser hat 104,5° statt 109,5°.',
  },
  {
    question: 'Ist eine Formalladung eine echte Ladung am Atom?',
    options: [
      { label: 'ja, genau so viel Ladung sitzt dort', correct: false },
      { label: 'nein, sie ist eine Buchführung der Elektronen', correct: true },
    ],
    explain:
      'Sie zählt, als ob jede Bindung genau halb geteilt wäre. Die echte Verteilung zeigen die Teilladungen. Im CO trägt der Kohlenstoff formal −1, tatsächlich ist er kaum geladen.',
  },
  {
    question: 'Woher stammen die beiden Elektronen einer koordinativen Bindung?',
    options: [
      { label: 'je eines von jedem Partner', correct: false },
      { label: 'beide vom selben Atom, aus einem freien Paar', correct: true },
      { label: 'aus einem dritten Atom', correct: false },
    ],
    explain:
      'Ein Atom teilt ein freies Paar mit einem Partner, der eine Lücke hat, etwa Ammoniak mit H⁺. Ist die Bindung erst da, ist sie von den anderen nicht zu unterscheiden.',
  },
  {
    question: 'Welches Atom steht in Schwefeldioxid, SO₂, in der Mitte?',
    options: [
      { label: 'Schwefel', correct: true },
      { label: 'Sauerstoff', correct: false },
    ],
    explain:
      'Ins Zentrum kommt das Atom mit der kleinsten Elektronegativität, außer Wasserstoff. Schwefel hat 2,58, Sauerstoff 3,44: O–S–O.',
  },
  {
    question: 'Polare Bindungen machen ein Molekül immer polar. Stimmt das?',
    options: [
      { label: 'ja', correct: false },
      { label: 'nein, die Gestalt entscheidet mit', correct: true },
    ],
    explain:
      'In CO₂ und CCl₄ sind alle Bindungen polar, aber die Pfeile heben sich auf: Beide Moleküle sind unpolar.',
  },
];

export function conceptCheck(seed: number): Check {
  return fromPool(CONCEPT_POOL, seed);
}

/** Länge des Quiz zu Kapitel 3 und 4 */
export const CHAPTER_QUIZ2_LENGTH = 8;

/** Das Quiz zu Kapitel 3 und 4: Lewis-Formel, Formalladung, Gestalt, Polarität */
export function chapterQuiz2(seed: number): Check[] {
  const rand = random(seed);
  const makers = [
    bondCountCheck,
    valenceCheck,
    lonePairCheck,
    formalCheck,
    shapeCheck,
    shapeCheck,
    polarityCheck,
    conceptCheck,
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
  return shuffled(out, rand);
}

/** Bauen: Frage zu den Ballons */
export function balloonCheck(seed: number): Check {
  return seed % 2 === 0 ? shapeCheck(seed) : lonePairCheck(seed);
}
