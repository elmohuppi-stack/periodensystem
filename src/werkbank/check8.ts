/**
 * „Prüfen“ in Kapitel 8 und 9 und das Quiz dazu: Energiekonto, Vorzeichen, Katalysator,
 * Arrhenius, ΔG, Le Chatelier und Massenwirkung. Reine Rechnung, getestet.
 */
import { bondEnthalpy, bondLabel, gibbs, rateFactor } from '../chemistry/energy';
import { REACTIONS } from '../chemistry/reactions';
import { random } from '../quiz/quiz';
import { type Check, type CheckOption, fromPool, pick } from './check';

const de = (n: number, digits = 1) => n.toLocaleString('de-DE', { maximumFractionDigits: digits });

/** „+28,1“ und „−571,7“ mit echtem Minuszeichen */
export function signed(n: number, digits = 1): string {
  const text = de(Math.abs(n), digits);
  return n > 0 ? `+${text}` : n < 0 ? `−${text}` : text;
}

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

interface KontoTask {
  equation: string;
  broken: readonly (readonly [string, number])[];
  formed: readonly (readonly [string, number])[];
}

/** Reaktionen für das Konto im Kopf, mit den Bindungen aus OpenStax Tabelle 7.2 */
export const KONTO_TASKS: readonly KontoTask[] = [
  {
    equation: 'H₂ + Cl₂ → 2 HCl',
    broken: [
      ['H-H', 1],
      ['Cl-Cl', 1],
    ],
    formed: [['Cl-H', 2]],
  },
  {
    equation: 'H₂ + F₂ → 2 HF',
    broken: [
      ['H-H', 1],
      ['F-F', 1],
    ],
    formed: [['F-H', 2]],
  },
  {
    equation: 'H₂ + Br₂ → 2 HBr',
    broken: [
      ['H-H', 1],
      ['Br-Br', 1],
    ],
    formed: [['Br-H', 2]],
  },
  {
    equation: 'H₂ + I₂ → 2 HI',
    broken: [
      ['H-H', 1],
      ['I-I', 1],
    ],
    formed: [['H-I', 2]],
  },
  {
    equation: '2 H₂ + O₂ → 2 H₂O',
    broken: [
      ['H-H', 2],
      ['O=O', 1],
    ],
    formed: [['H-O', 4]],
  },
  {
    equation: 'N₂ + 3 H₂ → 2 NH₃',
    broken: [
      ['N#N', 1],
      ['H-H', 3],
    ],
    formed: [['H-N', 6]],
  },
];

const total = (list: KontoTask['broken']) =>
  list.reduce((s, [key, n]) => s + n * bondEnthalpy(key), 0);

export function kontoCheck(seed: number): Check {
  const rand = random(seed);
  const task = pick(KONTO_TASKS, rand);
  const cost = total(task.broken);
  const gain = total(task.formed);
  const right = cost - gain;
  const values = [...new Set([...task.broken, ...task.formed].map(([key]) => key))]
    .map((key) => `${bondLabel(key)} ${bondEnthalpy(key)}`)
    .join(', ');
  const term = (list: KontoTask['broken']) =>
    list.map(([key, n]) => `${n > 1 ? `${n} · ` : ''}${bondEnthalpy(key)}`).join(' + ');
  return {
    question: `Schätze ΔᵣH mit dem Energiekonto: ${task.equation}. Bindungsenthalpien in kJ/mol: ${values}.`,
    options: shuffled(
      [right, -right, -(cost + gain), cost].map((x, i) => ({
        label: `${signed(x, 0)} kJ/mol`,
        correct: i === 0,
      })),
      rand,
    ),
    explain: `Brechen kostet ${term(task.broken)} = ${cost} kJ/mol, Knüpfen bringt ${term(task.formed)} = ${gain} kJ/mol. ΔᵣH ≈ ${cost} − ${gain} = ${signed(right, 0)} kJ/mol.`,
  };
}

/** Exotherm oder endotherm, an einer Reaktion der Liste */
export function signCheck(seed: number): Check {
  const rand = random(seed);
  const r = pick(
    REACTIONS.filter((x) => Math.abs(x.dH) > 20),
    rand,
  );
  const exo = r.dH < 0;
  return {
    question: `${r.name} (${r.use}): ΔᵣH = ${signed(r.dH)} kJ/mol. Was merkt man?`,
    options: [
      { label: 'Es wird warm: Energie geht an die Umgebung (exotherm)', correct: exo },
      { label: 'Es wird kalt: Energie kommt aus der Umgebung (endotherm)', correct: !exo },
    ],
    explain: exo
      ? 'Ein negatives ΔᵣH heißt: Das System gibt Energie ab, die Umgebung wird warm. Was das System abgibt, zählt negativ.'
      : 'Ein positives ΔᵣH heißt: Das System nimmt Energie auf. Sie kommt aus der Umgebung, oder man führt sie zu, etwa als Strom oder Hitze.',
  };
}

/** Wie viel schneller mit Katalysator: Je 5,7 kJ/mol weniger etwa zehnmal so schnell (25 °C) */
export function rateCheck(seed: number): Check {
  const rand = random(seed);
  const power = pick([1, 2, 3], rand);
  const drop = Math.round(5.708 * power * 10) / 10;
  const factor = rateFactor(drop, 0);
  const options = [10, 100, 1000, 2].map((x) => `etwa ${x.toLocaleString('de-DE')}-mal`);
  const right = `etwa ${(10 ** power).toLocaleString('de-DE')}-mal`;
  return {
    question: `Ein Katalysator senkt die Aktivierungsenergie um ${de(drop)} kJ/mol. Wie viel schneller läuft die Reaktion bei 25 °C?`,
    options: shuffled(
      options.map((label) => ({ label, correct: label === right })),
      rand,
    ),
    explain: `Nach Arrhenius: k₂ : k₁ = e^(ΔEₐ/RT) = e^(${de(drop)} · 1000 / (8,314 · 298)) ≈ ${de(factor, 0)}. Bei 25 °C macht jeder Schritt von 5,7 kJ/mol die Reaktion zehnmal so schnell.`,
  };
}

/** Läuft das von selbst? ΔG = ΔH − TΔS bei 25 °C */
export function gibbsCheck(seed: number): Check {
  const rand = random(seed);
  let dH = 0;
  let dS = 0;
  let g = 0;
  for (let i = 0; i < 20; i += 1) {
    dH = pick([-60, -30, -10, 10, 30, 60], rand);
    dS = pick([-150, -50, 50, 150], rand);
    g = gibbs(dH, dS);
    if (Math.abs(g) > 3) break;
  }
  const runs = g < 0;
  const tds = (298 * dS) / 1000;
  return {
    question: `Ein Vorgang hat ΔH = ${signed(dH, 0)} kJ/mol und ΔS = ${signed(dS, 0)} J/(mol·K). Läuft er bei 25 °C (298 K) von selbst?`,
    options: [
      { label: 'ja', correct: runs },
      { label: 'nein', correct: !runs },
    ],
    explain: `ΔG = ΔH − TΔS = ${signed(dH, 0)} − (${signed(tds)}) = ${signed(g)} kJ/mol. ${runs ? 'Negativ: Er läuft von selbst.' : 'Positiv: Von selbst läuft er nicht.'} Achtung, die Entropie steht in J, nicht in kJ.`,
  };
}

const CONCEPT_POOL: readonly Check[] = [
  {
    question: 'Was passiert, wenn eine Bindung bricht?',
    options: [
      { label: 'Es kostet Energie', correct: true },
      { label: 'Es wird Energie frei', correct: false },
      { label: 'Die Energie bleibt gleich', correct: false },
    ],
    explain:
      'Bindungen zu brechen kostet immer Energie. Frei wird sie, wenn neue Bindungen entstehen. Wärme gibt eine Reaktion ab, wenn die neuen Bindungen stärker sind.',
  },
  {
    question: 'Was ändert ein Katalysator?',
    options: [
      { label: 'Er senkt den Berg, ΔᵣH bleibt gleich', correct: true },
      { label: 'Er macht die Reaktion exothermer', correct: false },
      { label: 'Er liefert die Energie für die Reaktion', correct: false },
    ],
    explain:
      'Ein Katalysator öffnet einen Weg mit niedrigerem Pass. Start und Ziel bleiben, also auch ΔᵣH. Er wird nicht verbraucht.',
  },
  {
    question: 'Holz verbrennt exotherm. Warum brennt ein Holzstapel nicht von allein?',
    options: [
      { label: 'Vorher muss die Reaktion über einen Berg', correct: true },
      { label: 'Holz enthält zu wenig Energie', correct: false },
      { label: 'Exotherme Reaktionen brauchen immer Strom', correct: false },
    ],
    explain:
      'Exotherm heißt nicht schnell. Die Aktivierungsenergie ist ein Berg vor dem Ziel. Ein Streichholz bringt die ersten Teilchen hinüber, danach liefert die Reaktion die Wärme selbst.',
  },
  {
    question: 'Eine Reaktion gibt 100 kJ Wärme an die Umgebung ab. Welches Vorzeichen hat ΔᵣH?',
    options: [
      { label: 'negativ: −100 kJ', correct: true },
      { label: 'positiv: +100 kJ', correct: false },
      { label: 'das hängt von der Reaktion ab', correct: false },
    ],
    explain:
      'ΔᵣH zählt aus Sicht des Systems. Was das System abgibt, zählt negativ. Exotherm: ΔᵣH < 0.',
  },
  {
    question:
      'In einer Kühlkompresse löst sich ein Salz und es wird kalt. Warum läuft das trotzdem von selbst?',
    options: [
      { label: 'Die Unordnung nimmt stark zu (Entropie)', correct: true },
      { label: 'Kälte ist auch eine Form von Energie', correct: false },
      { label: 'Es läuft nur, weil man die Kompresse knickt', correct: false },
    ],
    explain:
      'Ob etwas von selbst läuft, entscheidet ΔG = ΔH − TΔS. Beim Lösen verteilen sich die Ionen im Wasser; der Zuwachs an Entropie wiegt die aufgenommene Wärme auf. Das Knicken bringt nur Salz und Wasser zusammen.',
  },
  {
    question:
      'Das Energiekonto schätzt die Verbrennung von Methan auf −682 kJ/mol, gemessen sind −802. Warum?',
    options: [
      { label: 'Die Tabelle hat Mittelwerte; C=O in CO₂ ist stärker', correct: true },
      { label: 'Das Konto hat eine Bindung vergessen', correct: false },
      { label: 'Die Messung ist ungenau', correct: false },
    ],
    explain:
      'Bindungsenthalpien sind Mittelwerte über viele Moleküle. Die beiden C=O-Bindungen in CO₂ sind stärker als der Mittelwert 741 kJ/mol. Das Konto ist eine Schätzung.',
  },
  {
    question: 'Man erwärmt eine Reaktion um 10 °C. Wie ändert sich das Tempo meistens?',
    options: [
      { label: 'etwa zwei- bis dreimal so schnell', correct: true },
      { label: 'etwa 10 % schneller', correct: false },
      { label: 'gar nicht, die Aktivierungsenergie bleibt ja gleich', correct: false },
    ],
    explain:
      'Der Berg bleibt gleich hoch, aber mehr Teilchen haben genug Energie für den Pass. Ihr Anteil wächst steil mit der Temperatur (Boltzmann): Bei vielen Reaktionen verdoppelt bis verdreifacht er sich je 10 °C (RGT-Regel).',
  },
  {
    question: 'Etwas Leber in Wasserstoffperoxid, und es schäumt. Was tut die Leber?',
    options: [
      { label: 'Ihr Enzym Katalase senkt den Berg', correct: true },
      { label: 'Sie liefert Sauerstoff', correct: false },
      { label: 'Sie erwärmt das Peroxid', correct: false },
    ],
    explain:
      'Katalase ist ein Enzym, ein Katalysator des Körpers. Sie zerlegt H₂O₂ in Wasser und Sauerstoff, der schäumt. Der Pass sinkt dabei von rund 75 auf rund 8 kJ/mol.',
  },
];

export function conceptCheck8(seed: number): Check {
  return fromPool(CONCEPT_POOL, seed);
}

/** Prüfen am Reaktionstisch */
export function reactionCheck(seed: number): Check {
  const rand = random(seed);
  const next = Math.floor(rand() * 1e9);
  const r = rand();
  if (r < 0.5) return kontoCheck(next);
  if (r < 0.7) return signCheck(next);
  return fromPool([CONCEPT_POOL[0], CONCEPT_POOL[3], CONCEPT_POOL[5]] as Check[], next);
}

/** Prüfen am Berg */
export function hillCheck(seed: number): Check {
  const rand = random(seed);
  const next = Math.floor(rand() * 1e9);
  if (rand() < 0.35) return rateCheck(next);
  return fromPool(
    [CONCEPT_POOL[1], CONCEPT_POOL[2], CONCEPT_POOL[6], CONCEPT_POOL[7]] as Check[],
    next,
  );
}

/** Prüfen bei der Kühlkompresse */
export function coolCheck(seed: number): Check {
  const rand = random(seed);
  const next = Math.floor(rand() * 1e9);
  return rand() < 0.6 ? gibbsCheck(next) : fromPool([CONCEPT_POOL[4]] as Check[], next);
}

interface Shift {
  equation: string;
  change: string;
  /** 1 nach rechts, −1 nach links, 0 keine Verschiebung */
  direction: 1 | -1 | 0;
  right: string;
  left: string;
  why: string;
}

/** Störungen an drei Gleichgewichten, mit der Richtung nach Le Chatelier */
export const SHIFTS: readonly Shift[] = [
  {
    equation: '2 NO₂ ⇌ N₂O₄ (ΔᵣH < 0)',
    change: 'Man erwärmt das Gemisch.',
    direction: -1,
    right: 'mehr N₂O₄',
    left: 'mehr NO₂',
    why: 'Die Hinreaktion gibt Wärme ab. Wärme schiebt das Gleichgewicht zur Seite, die Wärme schluckt: zurück zu NO₂, das Gas wird brauner.',
  },
  {
    equation: '2 NO₂ ⇌ N₂O₄ (ΔᵣH < 0)',
    change: 'Man verkleinert das Volumen.',
    direction: 1,
    right: 'mehr N₂O₄',
    left: 'mehr NO₂',
    why: 'Aus zwei Teilchen wird eins. Mehr Druck schiebt das Gleichgewicht zur Seite mit weniger Gasteilchen.',
  },
  {
    equation: '2 NO₂ ⇌ N₂O₄ (ΔᵣH < 0)',
    change: 'Man kühlt das Gemisch im Eiswasser.',
    direction: 1,
    right: 'mehr N₂O₄',
    left: 'mehr NO₂',
    why: 'Kälte begünstigt die Seite, die Wärme abgibt: Es entsteht mehr N₂O₄, das Gas wird blasser.',
  },
  {
    equation: 'H₂ + I₂ ⇌ 2 HI',
    change: 'Man verkleinert das Volumen.',
    direction: 0,
    right: 'mehr HI',
    left: 'mehr H₂ und I₂',
    why: 'Links und rechts stehen zwei Gasteilchen. Es gibt keine Seite mit weniger Teilchen, also verschiebt Druck nichts.',
  },
  {
    equation: 'H₂ + I₂ ⇌ 2 HI',
    change: 'Man füllt Wasserstoff nach.',
    direction: 1,
    right: 'mehr HI',
    left: 'mehr H₂ und I₂',
    why: 'Ein Teil des zusätzlichen Wasserstoffs reagiert mit Iod zu HI. Das Gleichgewicht baut den Überschuss teilweise ab.',
  },
  {
    equation: 'N₂ + 3 H₂ ⇌ 2 NH₃ (ΔᵣH < 0)',
    change: 'Man erhöht den Druck.',
    direction: 1,
    right: 'mehr NH₃',
    left: 'mehr N₂ und H₂',
    why: 'Aus vier Gasteilchen werden zwei. Hoher Druck begünstigt Ammoniak; darum arbeitet die Technik mit 200 bar und mehr.',
  },
  {
    equation: 'N₂ + 3 H₂ ⇌ 2 NH₃ (ΔᵣH < 0)',
    change: 'Man erhöht die Temperatur.',
    direction: -1,
    right: 'mehr NH₃',
    left: 'mehr N₂ und H₂',
    why: 'Die Bildung von Ammoniak gibt Wärme ab. Wärme schiebt zurück; im Gleichgewicht ist dann weniger Ammoniak. Man heizt trotzdem, damit es schnell genug geht.',
  },
  {
    equation: 'N₂ + 3 H₂ ⇌ 2 NH₃ (ΔᵣH < 0)',
    change: 'Man kühlt das Ammoniak aus dem Gas heraus und trennt es ab.',
    direction: 1,
    right: 'mehr NH₃',
    left: 'mehr N₂ und H₂',
    why: 'Fehlt Ammoniak, bildet sich neues nach. So setzt die Technik am Ende fast allen Stickstoff und Wasserstoff um.',
  },
];

export function shiftCheck(seed: number, from: readonly Shift[] = SHIFTS): Check {
  const rand = random(seed);
  const s = pick(from, rand);
  const options: CheckOption[] = [
    { label: `nach rechts: ${s.right}`, correct: s.direction === 1 },
    { label: `nach links: ${s.left}`, correct: s.direction === -1 },
    { label: 'gar nicht', correct: s.direction === 0 },
  ];
  return {
    question: `${s.equation}. ${s.change} Wohin verschiebt sich das Gleichgewicht?`,
    options,
    explain: s.why,
  };
}

const CONCEPT_POOL_9: readonly Check[] = [
  {
    question: 'Was gilt im chemischen Gleichgewicht?',
    options: [
      { label: 'Hin- und Rückreaktion laufen gleich schnell', correct: true },
      { label: 'Die Reaktion steht still', correct: false },
      { label: 'Links und rechts sind gleich viele Teilchen', correct: false },
    ],
    explain:
      'Das Gleichgewicht ist dynamisch: Beide Reaktionen laufen weiter, gleich oft je Sekunde. Darum ändern sich die Mengen nicht. Gleich groß müssen sie nicht sein.',
  },
  {
    question: 'Was ändert ein Katalysator am Gleichgewicht?',
    options: [
      { label: 'Nur wie schnell es sich einstellt', correct: true },
      { label: 'Er schiebt es zu den Produkten', correct: false },
      { label: 'Er vergrößert die Gleichgewichtskonstante', correct: false },
    ],
    explain:
      'Ein Katalysator senkt den Berg für Hin- und Rückreaktion gleichermaßen. Das Gleichgewicht stellt sich schneller ein, liegt aber an derselben Stelle.',
  },
  {
    question: 'Wodurch ändert sich die Gleichgewichtskonstante K?',
    options: [
      { label: 'nur durch die Temperatur', correct: true },
      { label: 'durch Druck und Konzentration', correct: false },
      { label: 'durch einen Katalysator', correct: false },
    ],
    explain:
      'Druck und Nachfüllen verschieben die Mengen, bis das Verhältnis wieder K ergibt. K selbst hängt nur von der Temperatur ab.',
  },
  {
    question: 'Warum arbeitet Haber-Bosch bei rund 450 °C, obwohl es kälter mehr Ammoniak gäbe?',
    options: [
      { label: 'Kälter wäre die Reaktion viel zu langsam', correct: true },
      { label: 'Der Katalysator schmilzt unter 450 °C', correct: false },
      { label: 'Ammoniak entsteht nur über 400 °C', correct: false },
    ],
    explain:
      'Im Gleichgewicht gäbe es kälter mehr Ammoniak, aber es stellt sich kaum ein. Die Temperatur ist ein Kompromiss zwischen Menge und Tempo.',
  },
  {
    question: 'Wie lautet das Massenwirkungsgesetz für 2 NO₂ ⇌ N₂O₄?',
    options: [
      { label: 'K = [N₂O₄] / [NO₂]²', correct: true },
      { label: 'K = [N₂O₄] / (2 · [NO₂])', correct: false },
      { label: 'K = [NO₂]² / [N₂O₄]', correct: false },
    ],
    explain:
      'Produkte durch Edukte, jede Konzentration hoch ihrer Zahl in der Gleichung. Die 2 vor NO₂ wird zum Exponenten.',
  },
];

export function conceptCheck9(seed: number): Check {
  return fromPool(CONCEPT_POOL_9, seed);
}

/** Prüfen im Teilchenkasten: Störungen an NO₂ und HI, dazu Begriffe */
export function boxCheck(seed: number): Check {
  const rand = random(seed);
  const next = Math.floor(rand() * 1e9);
  if (rand() < 0.6) return shiftCheck(next, SHIFTS.slice(0, 5));
  return fromPool([CONCEPT_POOL_9[0], CONCEPT_POOL_9[2], CONCEPT_POOL_9[4]] as Check[], next);
}

/** Prüfen bei Haber-Bosch: Störungen am Ammoniak, dazu Begriffe */
export function haberCheck(seed: number): Check {
  const rand = random(seed);
  const next = Math.floor(rand() * 1e9);
  if (rand() < 0.5) return shiftCheck(next, SHIFTS.slice(5));
  return fromPool([CONCEPT_POOL_9[1], CONCEPT_POOL_9[3]] as Check[], next);
}

export const CHAPTER_QUIZ4_LENGTH = 10;

/** Das Quiz zu Kapitel 8 und 9: Konto, Berg, ΔG und Gleichgewicht gemischt, keine Frage doppelt */
export function chapterQuiz4(seed: number): Check[] {
  const rand = random(seed);
  const makers = [
    kontoCheck,
    kontoCheck,
    signCheck,
    rateCheck,
    gibbsCheck,
    conceptCheck8,
    conceptCheck8,
    shiftCheck,
    shiftCheck,
    conceptCheck9,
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
