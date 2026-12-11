/**
 * „Prüfen“ in Kapitel 11 und das Quiz dazu: Oxidationszahlen, Redoxgleichungen,
 * Spannungsreihe, Elektrolyse und Korrosion. Die Zahlen rechnet redox.ts; getestet.
 */
import {
  type Couple,
  coupleById,
  depositedMass,
  halvesOf,
  REDOX_REACTIONS,
  type RedoxReaction,
  roman,
  ruleOxidationNumber,
  sideText,
  speciesText,
} from '../chemistry/redox';
import { elements } from '../data/elements';
import { random } from '../quiz/quiz';
import { type Check, type CheckOption, pick } from './check';

const de = (n: number, digits = 2) =>
  n.toLocaleString('de-DE', { maximumFractionDigits: digits, minimumFractionDigits: digits });

function shuffled(options: CheckOption[], rand: () => number): CheckOption[] {
  const seen = new Set<string>();
  return options
    .filter((o) => {
      if (seen.has(o.label)) return false;
      seen.add(o.label);
      return true;
    })
    .map((o) => ({ o, k: rand() }))
    .sort((a, b) => a.k - b.k)
    .map(({ o }) => o);
}

/** Eine Frage aus einer Liste, mit gemischten Antworten */
function fromPool11(pool: readonly Check[], seed: number): Check {
  const rand = random(seed);
  const q = pick(pool, rand);
  return { ...q, options: shuffled(q.options, rand) };
}

const equationText = (x: RedoxReaction) => `${sideText(x.left)} → ${sideText(x.right)}`;

/** Teilchen für die Frage nach der Oxidationszahl nach den Schulregeln */
const RULE_CASES: readonly (readonly [string, number, string, string])[] = [
  ['SO4', -2, 'S', 'Schwefel'],
  ['SO2', 0, 'S', 'Schwefel'],
  ['H2SO4', 0, 'S', 'Schwefel'],
  ['NO3', -1, 'N', 'Stickstoff'],
  ['NH4', 1, 'N', 'Stickstoff'],
  ['NO2', 0, 'N', 'Stickstoff'],
  ['CO2', 0, 'C', 'Kohlenstoff'],
  ['CH4', 0, 'C', 'Kohlenstoff'],
  ['CO3', -2, 'C', 'Kohlenstoff'],
  ['MnO4', -1, 'Mn', 'Mangan'],
  ['Cr2O7', -2, 'Cr', 'Chrom'],
  ['PO4', -3, 'P', 'Phosphor'],
  ['H2O2', 0, 'O', 'Sauerstoff'],
  ['Cl2', 0, 'Cl', 'Chlor'],
  ['Fe2O3', 0, 'Fe', 'Eisen'],
];

/** Welche Oxidationszahl hat ein Element in einem Teilchen? */
export function ruleCheck(seed: number): Check {
  const rand = random(seed);
  const [formula, charge, element, name] = pick(RULE_CASES, rand);
  const on = ruleOxidationNumber(formula, charge, element);
  const shown = speciesText({ formula, charge });
  const wrong = [-on, on + 2, on - 2, on + 1, charge].filter((v) => v !== on && Math.abs(v) <= 8);
  const options = shuffled(
    [
      { label: roman(on), correct: true },
      ...[...new Set(wrong)].slice(0, 3).map((v) => ({ label: roman(v), correct: false })),
    ],
    rand,
  );
  const total = charge === 0 ? '0' : `${charge > 0 ? '+' : '−'}${Math.abs(charge)}`;
  const why =
    element === 'O'
      ? 'Wasserstoff hat +I, also bleibt für die beiden Sauerstoffe zusammen −2: je −I. Im Peroxid sind die Sauerstoffe aneinander gebunden und teilen sich diese Bindung gerecht.'
      : formula.replace(/\d/g, '') === element
        ? 'Im Element sind alle Atome gleich: Keines zieht die Elektronen zu sich, die Oxidationszahl ist 0.'
        : `Sauerstoff zählt −II, Wasserstoff +I. Den Rest trägt ${name}, damit die Summe die Ladung des Teilchens ergibt: ${total}.`;
  return {
    question: `Welche Oxidationszahl hat ${name} in ${shown}?`,
    options,
    explain: `${roman(on)}. ${why}`,
  };
}

/** Wer wird oxidiert, wer ist das Oxidationsmittel? */
export function oxRedCheck(seed: number): Check {
  const rand = random(seed);
  const x = pick(REDOX_REACTIONS, rand);
  const h = halvesOf(x);
  const giver = h.anode.red;
  const taker = h.cathode.ox;
  const askOxidized = rand() < 0.5;
  const g = speciesText(giver);
  const tk = speciesText(taker);
  const change = (c: Couple) =>
    `${c.element} ${roman(ruleOxidationNumber(c.red.formula, c.red.charge, c.element))} ↔ ${roman(ruleOxidationNumber(c.ox.formula, c.ox.charge, c.element))}`;
  return {
    question: askOxidized
      ? `${equationText(x)}: Welches Teilchen wird oxidiert?`
      : `${equationText(x)}: Welches Teilchen ist das Oxidationsmittel?`,
    options: shuffled(
      [
        { label: askOxidized ? g : tk, correct: true },
        { label: askOxidized ? tk : g, correct: false },
        { label: 'keines, es ist keine Redoxreaktion', correct: false },
      ],
      rand,
    ),
    explain: `${g} gibt Elektronen ab und wird oxidiert (${change(h.anode)}). ${tk} nimmt sie auf und wird reduziert (${change(h.cathode)}); es ist das Oxidationsmittel, denn es oxidiert seinen Partner.`,
  };
}

/** Wie viele Elektronen gehen über? */
export function electronsCheck(seed: number): Check {
  const rand = random(seed);
  const x = pick(REDOX_REACTIONS, rand);
  const h = halvesOf(x);
  const n = h.electrons;
  const wrong = [h.anode.z, h.cathode.z, h.anode.z + h.cathode.z, 2 * n, n + 1].filter(
    (v) => v !== n,
  );
  return {
    question: `Wie viele Elektronen gehen in ${equationText(x)} insgesamt über?`,
    options: shuffled(
      [
        { label: String(n), correct: true },
        ...[...new Set(wrong)].slice(0, 2).map((v) => ({ label: String(v), correct: false })),
      ],
      rand,
    ),
    explain: `Oxidation: ${h.anode.z} Elektronen je Formel, Reduktion: ${h.cathode.z}. Das kleinste gemeinsame Vielfache ist ${n}: ${h.fOx}-mal die Oxidation, ${h.fRed}-mal die Reduktion.`,
  };
}

/** Metalle, die in Wasser als Elektrode stehen können */
const CELL_METALS = ['mg', 'al', 'zn', 'fe', 'ni', 'sn', 'pb', 'cu', 'ag', 'au'].map(
  (id) => coupleById(id) as Couple,
);

function twoMetals(rand: () => number): [Couple, Couple] {
  const a = pick(CELL_METALS, rand);
  let b = pick(CELL_METALS, rand);
  // Zinn und Blei liegen zu dicht beieinander für eine Frage
  for (let i = 0; i < 20 && (b === a || Math.abs(b.e0 - a.e0) < 0.1); i += 1)
    b = pick(CELL_METALS, rand);
  return [a, b];
}

/** Spannung einer Zelle aus zwei Metallen */
export function voltageCheck(seed: number): Check {
  const rand = random(seed);
  const [a, b] = twoMetals(rand);
  const d = Math.abs(a.e0 - b.e0);
  const label = (v: number) => `${de(v)} V`;
  const wrong = [Math.abs(a.e0 + b.e0), Math.max(Math.abs(a.e0), Math.abs(b.e0)), d + 0.5, d / 2]
    .map(label)
    .filter((l) => l !== label(d));
  const [low, high] = a.e0 < b.e0 ? [a, b] : [b, a];
  return {
    question: `Eine galvanische Zelle aus ${a.name} und ${b.name}, Standardbedingungen. Welche Spannung zeigt sie?`,
    options: shuffled(
      [
        { label: label(d), correct: true },
        ...[...new Set(wrong)].slice(0, 2).map((l) => ({ label: l, correct: false })),
      ],
      rand,
    ),
    explain: `ΔE = E°(Kathode) − E°(Anode) = ${de(high.e0, 2)} V − (${de(low.e0, 2)} V) = ${de(d)} V. Die Spannung ist der Abstand der beiden Stufen in der Spannungsreihe.`,
  };
}

/** Welches Metall löst sich auf? */
export function anodeCheck(seed: number): Check {
  const rand = random(seed);
  const [a, b] = twoMetals(rand);
  const [low, high] = a.e0 < b.e0 ? [a, b] : [b, a];
  return {
    question: `${a.name} und ${b.name} bilden eine galvanische Zelle. Welches Metall löst sich auf?`,
    options: shuffled(
      [
        { label: low.name, correct: true },
        { label: high.name, correct: false },
        { label: 'beide gleich', correct: false },
      ],
      rand,
    ),
    explain: `${low.name} (${de(low.e0)} V) steht in der Spannungsreihe über ${high.name} (${de(high.e0)} V) und gibt seine Elektronen leichter ab. Es wird oxidiert und geht als ${speciesText(low.ox)} in Lösung: Seine Elektrode ist die Anode, der Minuspol.`,
  };
}

const copperMass = elements.find((e) => e.symbol === 'Cu')?.mass ?? 63.546;

/** Wie viel Kupfer scheidet sich ab? */
export function faradayCheck(seed: number): Check {
  const rand = random(seed);
  const current = pick([0.5, 1, 2], rand);
  const minutes = pick([30, 60, 90], rand);
  const m = depositedMass(current, minutes * 60, copperMass, 2);
  const label = (v: number) => `${de(v)} g`;
  return {
    question: `Bei der Elektrolyse von Kupferchlorid fließt ${de(current, 1)} A Strom, ${minutes} Minuten lang. Wie viel Kupfer scheidet sich ab?`,
    options: shuffled(
      [
        { label: label(m), correct: true },
        { label: label(2 * m), correct: false },
        { label: label(m / 60), correct: false },
      ],
      rand,
    ),
    explain: `m = I · t · M / (z · F) = ${de(current, 1)} A · ${minutes * 60} s · ${de(copperMass)} g/mol / (2 · 96 485 C/mol) = ${label(m)}. Jedes Cu²⁺ braucht zwei Elektronen, darum z = 2.`,
  };
}

const CONCEPT_POOL_11: readonly Check[] = [
  {
    question: 'Was ist eine Oxidation?',
    options: [
      { label: 'die Abgabe von Elektronen', correct: true },
      { label: 'jede Reaktion mit Sauerstoff, und nur diese', correct: false },
      { label: 'die Aufnahme von Elektronen', correct: false },
    ],
    explain:
      'Oxidation heißt: Elektronen abgeben, die Oxidationszahl steigt. Natrium wird von Chlor genauso oxidiert wie von Sauerstoff.',
  },
  {
    question: 'Ist die Oxidationszahl die echte Ladung des Atoms?',
    options: [
      { label: 'Nein, eine Rechengröße: als wären alle Bindungen Ionenbindungen', correct: true },
      { label: 'Ja, man kann sie messen', correct: false },
      { label: 'Nur bei Ionen, sonst ist sie immer 0', correct: false },
    ],
    explain:
      'Im CO₂ hat der Kohlenstoff +IV, seine echte Teilladung ist viel kleiner. Die Oxidationszahl tut so, als bekäme der elektronegativere Partner die Bindungselektronen ganz.',
  },
  {
    question: 'Was fließt in einer Batterie durch die Salzbrücke?',
    options: [
      { label: 'Ionen', correct: true },
      { label: 'Elektronen', correct: false },
      { label: 'nichts, sie trennt nur die Becher', correct: false },
    ],
    explain:
      'Elektronen fließen nur im Draht. In den Lösungen und der Salzbrücke wandern Ionen und gleichen die Ladungen aus. Ohne Salzbrücke stoppt der Strom sofort.',
  },
  {
    question: 'In der Batterie ist die Anode …',
    options: [
      { label: 'der Minuspol, an ihr wird oxidiert', correct: true },
      { label: 'der Pluspol, an ihr wird oxidiert', correct: false },
      { label: 'der Minuspol, an ihr wird reduziert', correct: false },
    ],
    explain:
      'Die Anode ist immer der Ort der Oxidation. In der Batterie entstehen dort Elektronen, sie ist der Minuspol. Bei der Elektrolyse ist sie der Pluspol.',
  },
  {
    question: 'Bei der Elektrolyse ist die Kathode …',
    options: [
      { label: 'der Minuspol, an ihr wird reduziert', correct: true },
      { label: 'der Pluspol, an ihr wird reduziert', correct: false },
      { label: 'der Minuspol, an ihr wird oxidiert', correct: false },
    ],
    explain:
      'Die Kathode ist immer der Ort der Reduktion. Bei der Elektrolyse drückt die Stromquelle dort Elektronen hinein: Sie ist der Minuspol, Metall-Ionen scheiden sich als Metall ab.',
  },
  {
    question: 'Warum liefert eine leere Batterie keinen Strom mehr?',
    options: [
      { label: 'Die Stoffe haben reagiert, die Fallhöhe ist weg', correct: true },
      { label: 'Die Elektronen sind aufgebraucht', correct: false },
      { label: 'Die Salzbrücke ist voller Elektronen', correct: false },
    ],
    explain:
      'Elektronen gehen nicht verloren, sie wandern nur von einem Stoff zum anderen. Leer heißt: Das unedle Metall ist oxidiert, das Oxidationsmittel verbraucht, die Spannung fällt auf null.',
  },
  {
    question: 'Ein Eisenrohr ist mit einem Zinkblock verbunden. Was passiert?',
    options: [
      { label: 'Das Zink löst sich auf, das Eisen bleibt blank', correct: true },
      { label: 'Das Eisen rostet schneller', correct: false },
      { label: 'Beide rosten gleich schnell', correct: false },
    ],
    explain:
      'Zink (−0,76 V) steht über Eisen (−0,45 V) und gibt seine Elektronen zuerst ab: eine Opferanode. Hängt dagegen Kupfer am Eisen, ist das Eisen die Anode und rostet schneller.',
  },
  {
    question: 'Kupferchlorid braucht zur Elektrolyse mindestens 1,02 V. Was passiert bei 0,8 V?',
    options: [
      { label: 'Fast nichts, die Spannung reicht nicht bergauf', correct: true },
      { label: 'Es scheidet sich langsamer Kupfer ab', correct: false },
      { label: 'Es scheidet sich Chlor ab, aber kein Kupfer', correct: false },
    ],
    explain:
      'Unter der Zersetzungsspannung baut sich eine Gegenspannung auf, die den Strom stoppt. Erst darüber werden die Elektronen den Wasserfall hinaufgepumpt.',
  },
];

export function conceptCheck11(seed: number): Check {
  return fromPool11(CONCEPT_POOL_11, seed);
}

const poolOf = (...indices: number[]) => indices.map((i) => CONCEPT_POOL_11[i]) as Check[];

/** Prüfen im Oxidationszahlen-Trainer */
export function oxzahlCheck(seed: number): Check {
  const rand = random(seed);
  const next = Math.floor(rand() * 1e9);
  return rand() < 0.65 ? ruleCheck(next) : fromPool11(poolOf(0, 1), next);
}

/** Prüfen bei der Redoxgleichung */
export function redoxCheck(seed: number): Check {
  const rand = random(seed);
  const next = Math.floor(rand() * 1e9);
  return rand() < 0.5 ? oxRedCheck(next) : electronsCheck(next);
}

/** Prüfen am Elektronen-Wasserfall */
export function wasserfallCheck(seed: number): Check {
  const rand = random(seed);
  const next = Math.floor(rand() * 1e9);
  const r = rand();
  if (r < 0.35) return voltageCheck(next);
  if (r < 0.65) return anodeCheck(next);
  return fromPool11(poolOf(2, 3, 5), next);
}

/** Prüfen bei Elektrolyse und Rost */
export function elektrolyseCheck(seed: number): Check {
  const rand = random(seed);
  const next = Math.floor(rand() * 1e9);
  return rand() < 0.4 ? faradayCheck(next) : fromPool11(poolOf(4, 6, 7), next);
}

export const CHAPTER_QUIZ6_LENGTH = 8;

/** Das Quiz zu Kapitel 11: Oxidationszahlen, Gleichungen, Zellen und Begriffe gemischt */
export function chapterQuiz6(seed: number): Check[] {
  const rand = random(seed);
  const makers = [
    ruleCheck,
    oxRedCheck,
    electronsCheck,
    voltageCheck,
    anodeCheck,
    faradayCheck,
    conceptCheck11,
    conceptCheck11,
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
