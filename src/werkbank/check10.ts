/**
 * „Prüfen“ in Kapitel 10 und das Quiz dazu: pH-Wert, starke und schwache Säuren,
 * Äquivalenzpunkt, Indikatoren und Puffer. Die Zahlen rechnet acids.ts; getestet.
 */
import {
  acidById,
  acidPH,
  INDICATORS,
  type Indicator,
  indicatorById,
  indicatorShare,
  mixturePH,
  pKa,
  titrationPH,
} from '../chemistry/acids';
import { random } from '../quiz/quiz';
import { type Check, type CheckOption, fromPool, pick } from './check';

const de = (n: number, digits = 1) =>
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

const power = (n: number) =>
  `10${String(-n)
    .replace('-', '⁻')
    .replace(/\d/g, (d) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[Number(d)] as string)}`;

/** Salzsäure mit c = 10⁻ⁿ mol/L: welcher pH-Wert? */
export function phCheck(seed: number): Check {
  const rand = random(seed);
  const n = pick([1, 2, 3, 4], rand);
  const c = 10 ** -n;
  return {
    question: `Welchen pH-Wert hat Salzsäure mit c = ${c.toLocaleString('de-DE', { maximumFractionDigits: 6 })} mol/L (${power(n)} mol/L)?`,
    options: shuffled(
      [
        { label: `pH ${n}`, correct: true },
        { label: `pH ${n + 1}`, correct: false },
        { label: `pH ${14 - n}`, correct: false },
      ],
      rand,
    ),
    explain: `Salzsäure ist stark: Jedes HCl gibt sein Proton ab, c(H₃O⁺) = ${power(n)} mol/L. Der pH-Wert ist der negative Exponent: pH = ${n}.`,
  };
}

/** Zwei pH-Werte: wie viel mehr Oxonium-Ionen? */
export function factorCheck(seed: number): Check {
  const rand = random(seed);
  const a = pick([1, 2, 3, 4, 5], rand);
  const d = pick([1, 2, 3], rand);
  const b = a + d;
  const factor = (10 ** d).toLocaleString('de-DE');
  return {
    question: `Lösung A hat pH ${a}, Lösung B pH ${b}. Wie viele Oxonium-Ionen hat A im Vergleich zu B?`,
    options: shuffled(
      [
        { label: `${factor}-mal so viele`, correct: true },
        { label: d === 1 ? 'gleich viele' : `${d}-mal so viele`, correct: false },
        { label: `${2 * d}-mal so viele`, correct: false },
      ],
      rand,
    ),
    explain: `Jede pH-Stufe ist ein Faktor zehn. ${d} Stufen sind 10^${d} = ${factor}. Darum ist pH ${a} nicht „etwas“ saurer als pH ${b}, sondern ${factor}-mal so sauer.`,
  };
}

/** pH-Wert einer schwachen Säure mit 0,1 mol/L */
export function weakCheck(seed: number): Check {
  const rand = random(seed);
  const acid = acidById(pick(['flusssaeure', 'ameisensaeure', 'essigsaeure'], rand));
  const pk = pKa(acid.system.ka[0] as number);
  const ph = acidPH(acid, 0.1);
  return {
    question: `${acid.name} (pK_S = ${de(pk, 2)}) mit c = 0,1 mol/L. Welcher pH-Wert ist ungefähr richtig?`,
    options: shuffled(
      [
        { label: `pH ${de(ph)}`, correct: true },
        { label: 'pH 1,0', correct: false },
        { label: `pH ${de(pk)}`, correct: false },
      ],
      rand,
    ),
    explain: `Eine schwache Säure gibt nur einen kleinen Teil ihrer Protonen ab, darum liegt der pH-Wert über 1. Faustformel: pH ≈ ½ · (pK_S − lg c) = ½ · (${de(pk, 2)} + 1) ≈ ${de(0.5 * (pk + 1))}. Gleich pK_S ist er erst, wenn halb neutralisiert ist.`,
  };
}

interface Pair {
  text: string;
  /** pH am Äquivalenzpunkt */
  ph: number;
  why: string;
}

/** Bei 0,1 mol/L: Säure und Base gleich konzentriert, das Volumen verdoppelt sich */
function pairs(): Pair[] {
  return [
    {
      text: 'Salzsäure mit Natronlauge',
      ph: titrationPH(acidById('salzsaeure'), 25),
      why: 'Übrig bleiben Na⁺ und Cl⁻, die weder Säure noch Base sind: genau 7.',
    },
    {
      text: 'Essigsäure mit Natronlauge',
      ph: titrationPH(acidById('essigsaeure'), 25),
      why: 'Aus Essigsäure wurde Acetat, eine schwache Base: über 7.',
    },
    {
      text: 'Ameisensäure mit Natronlauge',
      ph: mixturePH([{ system: acidById('ameisensaeure').system, c: 0.05, added: 1 }]),
      why: 'Aus Ameisensäure wurde Formiat, eine schwache Base: über 7.',
    },
    {
      text: 'Ammoniak mit Salzsäure',
      ph: acidPH(acidById('ammonium'), 0.05),
      why: 'Aus Ammoniak wurde Ammonium, eine schwache Säure: unter 7.',
    },
  ];
}

/** Liegt der Äquivalenzpunkt über, bei oder unter 7? */
export function equivalenceCheck(seed: number): Check {
  const rand = random(seed);
  const p = pick(pairs(), rand);
  const side = Math.abs(p.ph - 7) < 0.05 ? 0 : p.ph > 7 ? 1 : -1;
  return {
    question: `${p.text}, beide 0,1 mol/L. Welchen pH-Wert hat die Lösung am Äquivalenzpunkt?`,
    options: [
      { label: 'über 7', correct: side === 1 },
      { label: 'genau 7', correct: side === 0 },
      { label: 'unter 7', correct: side === -1 },
    ],
    explain: `${p.why} Gerechnet: pH ${de(p.ph, 2)}.`,
  };
}

/** Welcher Indikator schlägt am Äquivalenzpunkt um? */
export function indicatorCheck(seed: number): Check {
  const rand = random(seed);
  const inside = (ind: Indicator, ph: number) =>
    indicatorShare(ind, ph) > 0 && indicatorShare(ind, ph) < 1;
  // nur Fälle, für die genau ein Indikator der Liste passt
  const cases = pairs().filter(
    (p) => Math.abs(p.ph - 7) > 0.5 && INDICATORS.filter((i) => inside(i, p.ph)).length === 1,
  );
  const p = pick(cases, rand);
  const fits = (ind: Indicator) => inside(ind, p.ph);
  const right = INDICATORS.find(fits) ?? indicatorById('phenolphthalein');
  const wrong = INDICATORS.filter((i) => !fits(i));
  const others = [pick(wrong, rand)];
  const second = wrong.find((i) => i !== others[0]);
  if (second) others.push(second);
  const label = (i: Indicator) => `${i.name} (${de(i.low)} bis ${de(i.high)})`;
  return {
    question: `${p.text}: Der Äquivalenzpunkt liegt bei pH ${de(p.ph)}. Welcher Indikator zeigt ihn an?`,
    options: shuffled(
      [
        { label: label(right), correct: true },
        ...others.map((i) => ({ label: label(i), correct: false })),
      ],
      rand,
    ),
    explain: `Der Umschlagbereich muss den pH-Wert am Äquivalenzpunkt enthalten. ${right.name} schlägt zwischen ${de(right.low)} und ${de(right.high)} von ${right.acidName} nach ${right.baseName} um.`,
  };
}

/** Halb neutralisiert: pH = pK_S */
export function halfCheck(seed: number): Check {
  const rand = random(seed);
  const acid = acidById(pick(['essigsaeure', 'ameisensaeure', 'ammonium'], rand));
  const pk = pKa(acid.system.ka[0] as number);
  const start = acidPH(acid, 0.1);
  return {
    question: `${acid.name} (0,1 mol/L, pK_S = ${de(pk, 2)}) ist zur Hälfte mit Natronlauge neutralisiert. Welchen pH-Wert hat die Lösung?`,
    options: shuffled(
      [
        { label: `pH ${de(pk, 2)}`, correct: true },
        { label: 'pH 7,00', correct: false },
        { label: `pH ${de(start, 2)}`, correct: false },
      ],
      rand,
    ),
    explain: `Halb neutralisiert liegen Säure und ihre Base zu gleichen Teilen vor. Dann ist c(H₃O⁺) = K_S, also pH = pK_S = ${de(pk, 2)}. Genau hier puffert die Lösung am besten.`,
  };
}

const CONCEPT_POOL_10: readonly Check[] = [
  {
    question: 'Was ist nach Brønsted eine Säure?',
    options: [
      { label: 'ein Teilchen, das ein Proton abgibt', correct: true },
      { label: 'ein Stoff, der sauer schmeckt', correct: false },
      { label: 'ein Stoff, der Sauerstoff enthält', correct: false },
    ],
    explain:
      'Säuren geben Protonen (H⁺) ab, Basen nehmen sie auf. Darum ist auch das NH₄⁺-Ion eine Säure und das Acetat-Ion eine Base.',
  },
  {
    question:
      'Wasser nimmt von HCl ein Proton auf und gibt an NH₃ eines ab. Wie nennt man ein solches Teilchen?',
    options: [
      { label: 'Ampholyt', correct: true },
      { label: 'Puffer', correct: false },
      { label: 'Indikator', correct: false },
    ],
    explain:
      'Ein Ampholyt kann Säure oder Base sein, je nach Partner. Wasser ist das wichtigste Beispiel, Hydrogencarbonat HCO₃⁻ ein anderes.',
  },
  {
    question: 'Was heißt „starke Säure“?',
    options: [
      { label: 'Sie gibt ihr Proton fast vollständig ab', correct: true },
      { label: 'Sie ist hoch konzentriert', correct: false },
      { label: 'Sie ätzt besonders stark', correct: false },
    ],
    explain:
      'Stark oder schwach ist eine Eigenschaft der Säure (K_S), konzentriert oder verdünnt eine der Lösung. Verdünnte Salzsäure ist stark, Eisessig ist schwach. Flusssäure ätzt Glas und ist trotzdem schwach.',
  },
  {
    question: 'Welche Ionen enthält reines Wasser bei 25 °C?',
    options: [
      { label: 'H₃O⁺ und OH⁻, je 10⁻⁷ mol/L', correct: true },
      { label: 'gar keine', correct: false },
      { label: 'nur H₃O⁺, darum pH 7', correct: false },
    ],
    explain:
      'Wassermoleküle tauschen auch untereinander Protonen (Autoprotolyse). Es entstehen gleich viele H₃O⁺ und OH⁻: K_W = c(H₃O⁺) · c(OH⁻) = 10⁻¹⁴, also je 10⁻⁷ mol/L. Neutral heißt: gleich viele.',
  },
  {
    question: 'Woraus besteht ein Puffer?',
    options: [
      { label: 'aus einer schwachen Säure und ihrer Base', correct: true },
      { label: 'aus einer starken Säure und einer starken Base', correct: false },
      { label: 'aus reinem Wasser und Kochsalz', correct: false },
    ],
    explain:
      'Die Säure fängt zugegebenes OH⁻ ab, die Base zugegebenes H₃O⁺. Beispiele: Essigsäure und Acetat, im Blut Kohlensäure und Hydrogencarbonat. Ist ein Teil verbraucht, springt der pH-Wert doch.',
  },
  {
    question: 'Flusssäure hat pK_S 3,19, Essigsäure 4,74. Welche ist die stärkere Säure?',
    options: [
      { label: 'Flusssäure', correct: true },
      { label: 'Essigsäure', correct: false },
      { label: 'beide gleich, beide sind schwach', correct: false },
    ],
    explain:
      'Je kleiner der pK_S-Wert, desto größer K_S und desto bereitwilliger gibt die Säure ihr Proton ab. 1,55 Einheiten sind ein Faktor von rund 35.',
  },
  {
    question:
      'Essigsäure wird verdünnt. Was passiert mit dem Anteil der Teilchen, die ihr Proton abgeben?',
    options: [
      { label: 'Er steigt', correct: true },
      { label: 'Er bleibt gleich, K_S ist ja konstant', correct: false },
      { label: 'Er sinkt', correct: false },
    ],
    explain:
      'K_S bleibt gleich, aber das Gleichgewicht weicht beim Verdünnen zur Seite mit mehr gelösten Teilchen aus. Bei 0,1 mol/L gibt gut 1 % ab, bei 10⁻⁵ mol/L rund 70 %.',
  },
];

export function conceptCheck10(seed: number): Check {
  return fromPool(CONCEPT_POOL_10, seed);
}

/** Prüfen beim Protonen-Pingpong */
export function pingpongCheck(seed: number): Check {
  const rand = random(seed);
  const next = Math.floor(rand() * 1e9);
  const r = rand();
  if (r < 0.2) return phCheck(next);
  if (r < 0.4) return factorCheck(next);
  if (r < 0.55) return weakCheck(next);
  return fromPool([0, 1, 2, 3, 5, 6].map((i) => CONCEPT_POOL_10[i]) as Check[], next);
}

/** Prüfen am Titrierplatz */
export function titrationCheck(seed: number): Check {
  const rand = random(seed);
  const next = Math.floor(rand() * 1e9);
  const r = rand();
  if (r < 0.3) return equivalenceCheck(next);
  if (r < 0.55) return indicatorCheck(next);
  if (r < 0.8) return halfCheck(next);
  return fromPool([CONCEPT_POOL_10[4]] as Check[], next);
}

export const CHAPTER_QUIZ5_LENGTH = 8;

/** Das Quiz zu Kapitel 10: Rechnen, Titration und Begriffe gemischt, keine Frage doppelt */
export function chapterQuiz5(seed: number): Check[] {
  const rand = random(seed);
  const makers = [
    phCheck,
    factorCheck,
    weakCheck,
    equivalenceCheck,
    indicatorCheck,
    halfCheck,
    conceptCheck10,
    conceptCheck10,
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
