/**
 * Quiz auf dem Periodensystem: Fragen einer Runde, Antworten prüfen, Rückmeldung. Reine
 * Rechnung ohne React und Three.js, deshalb getestet.
 *
 * Vier Arten von Fragen:
 * - „Wo steht Eisen?“: die richtige Kachel finden
 * - Rätsel: ein Element an einem Hinweis erkennen
 * - Gruppe: irgendein Element einer Gruppe finden, etwa ein Edelgas
 * - Trend: von zwei Elementen das mit dem größeren Wert wählen, etwa den größeren Atomradius
 *
 * Auf der Stufe „leicht“ zeigen die Kacheln ihr Symbol, auf „schwer“ sind sie leer: Dann
 * zählt, wo ein Element steht.
 */
import { bondVerdict } from '../chemistry/bonding';
import { type ChemElement, elementByZ, elements } from '../data/elements';
import { propertyDef } from '../data/properties';
import { block, classicCell, group, period } from '../layout/grid';

export type QuizLevel = 'leicht' | 'schwer';

/** Fragen je Runde */
export const QUIZ_LENGTH = 10;

export type TrendProperty = 'atomicRadius' | 'electronegativity' | 'ionizationEnergy' | 'density';

export type GroupId =
  | 'alkali'
  | 'erdalkali'
  | 'halogen'
  | 'edelgas'
  | 'gas'
  | 'fluessig'
  | 'halbmetall'
  | 'lanthanoid'
  | 'salz'
  | 'paar';

export interface FindQuestion {
  kind: 'finde';
  z: number;
  /** Nach Symbol statt nach Namen gefragt */
  bySymbol: boolean;
}

export interface ClueQuestion {
  kind: 'raetsel';
  z: number;
  clue: string;
}

export interface GroupQuestion {
  kind: 'gruppe';
  group: GroupId;
  members: readonly number[];
}

export interface TrendQuestion {
  kind: 'trend';
  property: TrendProperty;
  /** Die beiden Elemente, links bzw. oben zuerst */
  pair: readonly [number, number];
  /** Liegen sie in derselben Periode (nebeneinander) oder derselben Gruppe (untereinander)? */
  axis: 'periode' | 'gruppe';
  /** Das Element mit dem größeren Wert */
  answer: number;
}

export type Question = FindQuestion | ClueQuestion | GroupQuestion | TrendQuestion;

export interface QuizAnswer {
  z: number;
  correct: boolean;
}

export interface QuizState {
  level: QuizLevel;
  questions: readonly Question[];
  /** Laufende Frage; gleich der Zahl der Fragen, wenn die Runde vorbei ist */
  index: number;
  answers: readonly QuizAnswer[];
}

/** Frage gestellt, beantwortet (Rückmeldung zu sehen) oder Runde vorbei */
export type QuizPhase = 'frage' | 'antwort' | 'ende';

// ---------------------------------------------------------------------------------------
// Inhalte

/** Elemente, die man aus dem Alltag oder der Schule kennt: Fragen der Stufe „leicht“ */
export const EASY_ELEMENTS: readonly number[] = [
  1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 26, 29, 30, 35, 36, 47, 50,
  53, 54, 78, 79, 80, 82, 86, 92,
];

/** Rätsel: Hinweis aus dem Alltag, gesucht ist das Element */
export const CLUES: readonly { z: number; clue: string }[] = [
  { z: 1, clue: 'Das leichteste Element. Die Sonne besteht vor allem daraus.' },
  { z: 2, clue: 'Dieses Gas lässt Luftballons steigen und macht die Stimme hoch.' },
  { z: 3, clue: 'Steckt in den Akkus von Handys und Elektroautos.' },
  { z: 6, clue: 'Daraus bestehen Diamant und das Graphit im Bleistift.' },
  { z: 7, clue: 'Macht fast vier Fünftel der Luft aus.' },
  { z: 8, clue: 'Wir atmen es ein, und ohne es brennt kein Feuer.' },
  { z: 9, clue: 'Steckt als Fluorid in der Zahnpasta.' },
  { z: 10, clue: 'Leuchtet rot-orange in alten Reklameschildern.' },
  { z: 11, clue: 'Zusammen mit Chlor ergibt es Kochsalz.' },
  { z: 12, clue: 'Sitzt in der Mitte jedes Blattgrün-Moleküls.' },
  { z: 13, clue: 'Leichtes Metall für Getränkedosen und Folie.' },
  { z: 14, clue: 'Daraus sind Computerchips, und Sand besteht zum großen Teil daraus.' },
  { z: 16, clue: 'Gelber Stoff, nach dem es an Vulkanen riecht.' },
  { z: 17, clue: 'Damit wird das Wasser im Schwimmbad keimfrei gemacht.' },
  { z: 19, clue: 'Davon steckt in Bananen besonders viel.' },
  { z: 20, clue: 'Steckt in Knochen, Zähnen und Kreide.' },
  { z: 26, clue: 'Daraus macht man Stahl. Es steckt auch in deinem Blut.' },
  { z: 29, clue: 'Rötliches Metall in Stromkabeln.' },
  { z: 30, clue: 'Eine dünne Schicht davon schützt Stahl vor Rost.' },
  { z: 47, clue: 'Leitet Strom besser als jedes andere Metall.' },
  { z: 50, clue: 'Aus Kupfer und diesem Metall wird Bronze.' },
  { z: 53, clue: 'Wird dem Speisesalz zugesetzt, damit die Schilddrüse gesund bleibt.' },
  { z: 55, clue: 'Danach gehen die genauesten Atomuhren.' },
  { z: 74, clue: 'Hat den höchsten Schmelzpunkt aller Metalle. Daraus war der Glühfaden.' },
  { z: 78, clue: 'Edles Metall im Abgaskatalysator von Autos.' },
  { z: 79, clue: 'Glänzt gelb und rostet nie. Daraus sind Barren und Ringe.' },
  { z: 80, clue: 'Das einzige Metall, das bei Zimmertemperatur flüssig ist.' },
  { z: 82, clue: 'Schweres, weiches Metall, das vor Röntgenstrahlen schützt.' },
  { z: 86, clue: 'Radioaktives Gas, das aus dem Boden in Keller dringen kann.' },
  { z: 92, clue: 'Brennstoff in Kernkraftwerken.' },
  { z: 94, clue: 'Liefert in Raumsonden wie Voyager Wärme und Strom.' },
];

interface GroupInfo {
  id: GroupId;
  /** Aufgabe, etwa „Finde ein Edelgas“ */
  prompt: string;
  /** Wo diese Elemente stehen */
  where: string;
  test: (e: ChemElement) => boolean;
  /** Nur auf „schwer“ gefragt */
  hard?: boolean;
}

/** Welche Bindung geht ein Element mit Chlor ein? Für die Fragen zur Bindungsart */
function withChlorine(e: ChemElement): string {
  const chlorine = elementByZ(17);
  return chlorine ? bondVerdict(e, chlorine).kind : '';
}

export const GROUPS: readonly GroupInfo[] = [
  {
    id: 'alkali',
    prompt: 'Finde ein Alkalimetall.',
    where: 'Die Alkalimetalle stehen ganz links in der ersten Spalte, unter dem Wasserstoff.',
    test: (e) => e.category === 'alkali',
  },
  {
    id: 'erdalkali',
    prompt: 'Finde ein Erdalkalimetall.',
    where: 'Die Erdalkalimetalle stehen in der zweiten Spalte von links.',
    test: (e) => e.category === 'erdalkali',
  },
  {
    id: 'halogen',
    prompt: 'Finde ein Halogen.',
    where: 'Die Halogene stehen in der vorletzten Spalte, gleich links neben den Edelgasen.',
    test: (e) => e.halogen,
  },
  {
    id: 'edelgas',
    prompt: 'Finde ein Edelgas.',
    where: 'Die Edelgase stehen ganz rechts in der letzten Spalte.',
    test: (e) => e.category === 'edelgas',
  },
  {
    id: 'gas',
    prompt: 'Finde ein Element, das bei Zimmertemperatur ein Gas ist.',
    where:
      'Gase stehen rechts oben und in der ganzen letzten Spalte. Dazu kommt der Wasserstoff links oben.',
    test: (e) => e.state === 'gas',
  },
  {
    id: 'fluessig',
    prompt: 'Finde eines der beiden Elemente, die bei Zimmertemperatur flüssig sind.',
    where: 'Flüssig sind nur Brom rechts bei den Halogenen und Quecksilber in der Mitte.',
    test: (e) => e.state === 'fluessig',
  },
  {
    id: 'halbmetall',
    prompt: 'Finde ein Halbmetall.',
    where:
      'Die Halbmetalle bilden eine Treppe zwischen den Metallen links und den Nichtmetallen rechts.',
    test: (e) => e.category === 'halbmetall',
    hard: true,
  },
  {
    id: 'lanthanoid',
    prompt: 'Finde ein Lanthanoid.',
    where: 'Die Lanthanoide stehen in der oberen der beiden Zeilen unter dem Periodensystem.',
    test: (e) => block(e.z) === 'f' && period(e.z) === 6,
    hard: true,
  },
  {
    id: 'salz',
    prompt: 'Finde ein Element, das mit Chlor ein Salz bildet (Ionenbindung).',
    where:
      'Salze bilden mit Chlor die Metalle: alles links der Halbmetall-Treppe. Sie geben ihre Außenelektronen ganz an das Chlor ab. Mehr dazu in der Chemie-Werkbank.',
    test: (e) => withChlorine(e) === 'ionisch',
  },
  {
    id: 'paar',
    prompt: 'Finde ein Element, das mit Chlor eine Elektronenpaarbindung eingeht.',
    where:
      'Elektronenpaare teilen mit Chlor die Nichtmetalle rechts oben und die Halbmetalle auf der Treppe, ohne die Edelgase. Mehr dazu in der Chemie-Werkbank.',
    test: (e) => ['polar', 'unpolar', 'kovalent'].includes(withChlorine(e)),
  },
];

export function groupInfo(id: GroupId): GroupInfo {
  const info = GROUPS.find((g) => g.id === id);
  if (!info) throw new Error(`Unbekannte Gruppe ${id}`);
  return info;
}

interface TrendInfo {
  property: TrendProperty;
  prompt: string;
  /** Wer gewinnt: in einer Periode das rechte bzw. in einer Gruppe das untere Element? */
  rightWins: boolean | null;
  lowerWins: boolean;
  /** Warum, je nach Lage der beiden */
  explain: Partial<Record<'periode' | 'gruppe', string>>;
  /** Wie deutlich der Unterschied sein muss: Faktor bzw. bei der Elektronegativität Abstand */
  margin: (big: number, small: number) => boolean;
}

export const TRENDS: readonly TrendInfo[] = [
  {
    property: 'atomicRadius',
    prompt: 'Welches Atom ist größer?',
    rightWins: false,
    lowerWins: true,
    explain: {
      periode:
        'In einer Periode wächst nach rechts die Ladung des Kerns, die Zahl der Schalen bleibt gleich. Der Kern zieht die Elektronen enger heran: Die Atome werden nach rechts kleiner.',
      gruppe:
        'In einer Gruppe kommt nach unten mit jeder Periode eine Elektronenschale dazu: Die Atome werden nach unten größer.',
    },
    margin: (big, small) => big >= small * 1.08,
  },
  {
    property: 'electronegativity',
    prompt: 'Welches Atom zieht in einer Bindung die Elektronen stärker an sich?',
    rightWins: true,
    lowerWins: false,
    explain: {
      periode:
        'Nach rechts hin zieht der stärker geladene Kern die Elektronen fester an: Die Elektronegativität steigt. Spitzenreiter ist Fluor rechts oben.',
      gruppe:
        'Nach unten liegen die äußeren Elektronen weiter vom Kern entfernt und werden schwächer angezogen: Die Elektronegativität sinkt.',
    },
    margin: (big, small) => big - small >= 0.3,
  },
  {
    property: 'ionizationEnergy',
    prompt: 'Welchem Atom kann man sein äußerstes Elektron schwerer entreißen?',
    rightWins: true,
    lowerWins: false,
    explain: {
      periode:
        'Nach rechts hin hält der Kern sein äußerstes Elektron fester: Man braucht mehr Energie, um es abzureißen. Am festesten halten es die Edelgase.',
      gruppe:
        'Nach unten sitzt das äußerste Elektron weiter draußen und wird vom Kern schwächer gehalten: Es lässt sich leichter abreißen.',
    },
    margin: (big, small) => big >= small * 1.08,
  },
  {
    property: 'density',
    prompt: 'Welches Element hat die größere Dichte?',
    rightWins: null,
    lowerWins: true,
    explain: {
      gruppe:
        'Nach unten werden die Atome viel schwerer, aber nur wenig größer: Darum steigt die Dichte in einer Gruppe meist nach unten.',
    },
    margin: (big, small) => big >= small * 1.2,
  },
];

export function trendInfo(property: TrendProperty): TrendInfo {
  const info = TRENDS.find((t) => t.property === property);
  if (!info) throw new Error(`Unbekannter Trend ${property}`);
  return info;
}

// ---------------------------------------------------------------------------------------
// Wo steht ein Element?

const COUNT_WORDS = ['', 'ein', 'zwei', 'drei', 'vier'] as const;

/** „in Periode 4, Gruppe 8“ bzw. „unten in der Zeile der Lanthanoide“ */
export function positionPhrase(z: number): string {
  const g = group(z);
  if (g === null) {
    return `unten in der Zeile der ${period(z) === 6 ? 'Lanthanoide' : 'Actinoide'}`;
  }
  return `in Periode ${period(z)}, Gruppe ${g}`;
}

/** Kurz für die Tastatur-Markierung: „Periode 4, Gruppe 8“ */
export function positionLabel(z: number): string {
  const g = group(z);
  if (g === null) return `Periode ${period(z)}, ${period(z) === 6 ? 'Lanthanoide' : 'Actinoide'}`;
  return `Periode ${period(z)}, Gruppe ${g}`;
}

/**
 * Wo steht `target`, von `from` aus gesehen? Nah beieinander als Weg („zwei Felder weiter
 * links und eine Zeile höher“), sonst mit Periode und Gruppe.
 */
export function whereFrom(target: number, from: number): string {
  const t = classicCell(target);
  const f = classicCell(from);
  const dr = t.row - f.row;
  const dc = t.col - f.col;
  const fRows = (row: number) => row >= 7;
  if (fRows(t.row) !== fRows(f.row) || Math.abs(dr) > 2 || Math.abs(dc) > 4) {
    return positionPhrase(target);
  }
  const parts: string[] = [];
  if (dc !== 0) {
    const n = Math.abs(dc);
    parts.push(
      `${COUNT_WORDS[n]} ${n === 1 ? 'Feld' : 'Felder'} weiter ${dc < 0 ? 'links' : 'rechts'}`,
    );
  }
  if (dr !== 0) {
    const n = Math.abs(dr);
    parts.push(
      `${COUNT_WORDS[n] === 'ein' ? 'eine' : COUNT_WORDS[n]} ${n === 1 ? 'Zeile' : 'Zeilen'} ${dr < 0 ? 'höher' : 'tiefer'}`,
    );
  }
  return parts.join(' und ');
}

// ---------------------------------------------------------------------------------------
// Runde erzeugen

/** Kleiner Zufallsgenerator mit Startwert, damit Runden in Tests gleich ausfallen */
export function random(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffle<T>(list: readonly T[], rand: () => number): T[] {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j] as T, out[i] as T];
  }
  return out;
}

function measured(property: TrendProperty, z: number): number | null {
  const e = elementByZ(z);
  return e ? propertyDef(property).get(e) : null;
}

/**
 * Alle Paare, an denen sich der Trend zeigen lässt: Hauptgruppen, gleiche Periode oder
 * Gruppe, und die Messwerte folgen der Regel deutlich. Ausnahmen von der Regel werden nicht
 * gefragt, damit die Erklärung stimmt.
 */
export function trendPairs(property: TrendProperty, level: QuizLevel): TrendQuestion[] {
  const info = trendInfo(property);
  const maxZ = level === 'leicht' ? 56 : 86;
  const pool = elements.filter(
    (e) => e.z > 2 && e.z <= maxZ && (block(e.z) === 's' || block(e.z) === 'p'),
  );
  const out: TrendQuestion[] = [];
  for (const a of pool) {
    for (const b of pool) {
      if (b.z <= a.z) continue;
      const samePeriod = period(a.z) === period(b.z);
      const sameGroup = group(a.z) === group(b.z);
      const axis = samePeriod ? 'periode' : sameGroup ? 'gruppe' : null;
      if (!axis || !info.explain[axis]) continue;
      // a hat die kleinere Ordnungszahl: Es steht links bzw. oben
      const bWins = axis === 'periode' ? info.rightWins : info.lowerWins;
      if (bWins === null) continue;
      const va = measured(property, a.z);
      const vb = measured(property, b.z);
      if (va === null || vb === null) continue;
      const [big, small] = bWins ? [vb, va] : [va, vb];
      if (!info.margin(big, small)) continue;
      out.push({ kind: 'trend', property, pair: [a.z, b.z], axis, answer: bWins ? b.z : a.z });
    }
  }
  return out;
}

function pick<T>(list: readonly T[], rand: () => number): T {
  const item = list[Math.floor(rand() * list.length)];
  if (item === undefined) throw new Error('Leere Auswahl');
  return item;
}

/** Eine Runde mit zehn Fragen: vier Elemente finden, zwei Rätsel, zwei Gruppen, zwei Trends */
export function createQuiz(level: QuizLevel, seed: number): QuizState {
  const rand = random(seed);
  const easy = level === 'leicht';
  const used = new Set<number>();

  const clues = shuffle(
    CLUES.filter((c) => !easy || EASY_ELEMENTS.includes(c.z)),
    rand,
  ).slice(0, 2);
  for (const c of clues) used.add(c.z);

  const pool = easy ? EASY_ELEMENTS : elements.map((e) => e.z);
  const finds = shuffle(
    pool.filter((z) => !used.has(z)),
    rand,
  ).slice(0, 4);

  const groups = shuffle(
    GROUPS.filter((g) => !easy || !g.hard),
    rand,
  ).slice(0, 2);

  const trends = shuffle(TRENDS, rand)
    .slice(0, 2)
    .map((t) => pick(trendPairs(t.property, level), rand));

  const questions: Question[] = shuffle(
    [
      ...finds.map((z, i): FindQuestion => ({ kind: 'finde', z, bySymbol: !easy && i % 2 === 1 })),
      ...clues.map((c): ClueQuestion => ({ kind: 'raetsel', z: c.z, clue: c.clue })),
      ...groups.map(
        (g): GroupQuestion => ({
          kind: 'gruppe',
          group: g.id,
          members: elements.filter(g.test).map((e) => e.z),
        }),
      ),
      ...trends,
    ],
    rand,
  );
  return { level, questions, index: 0, answers: [] };
}

// ---------------------------------------------------------------------------------------
// Spielen

export function quizPhase(state: QuizState): QuizPhase {
  if (state.index >= state.questions.length) return 'ende';
  return state.answers.length > state.index ? 'antwort' : 'frage';
}

export function currentQuestion(state: QuizState): Question | undefined {
  return state.questions[state.index];
}

/** Zählt dieser Klick als Antwort? Beim Trend nur eines der beiden Elemente */
export function accepts(question: Question, z: number): boolean {
  if (!elementByZ(z)) return false;
  return question.kind !== 'trend' || question.pair.includes(z);
}

export function isCorrect(question: Question, z: number): boolean {
  switch (question.kind) {
    case 'finde':
    case 'raetsel':
      return z === question.z;
    case 'gruppe':
      return question.members.includes(z);
    case 'trend':
      return z === question.answer;
  }
}

/** Antwort geben; ohne Wirkung, wenn die Frage schon beantwortet ist oder der Klick nicht zählt */
export function answerQuiz(state: QuizState, z: number): QuizState {
  const question = currentQuestion(state);
  if (!question || quizPhase(state) !== 'frage' || !accepts(question, z)) return state;
  return { ...state, answers: [...state.answers, { z, correct: isCorrect(question, z) }] };
}

export function nextQuestion(state: QuizState): QuizState {
  return quizPhase(state) === 'antwort' ? { ...state, index: state.index + 1 } : state;
}

export function score(state: QuizState): number {
  return state.answers.filter((a) => a.correct).length;
}

/** Überschrift über der Frage */
export function questionLabel(question: Question): string {
  switch (question.kind) {
    case 'finde':
      return 'Finde das Element';
    case 'raetsel':
      return 'Rätsel';
    case 'gruppe':
      return 'Finde die Gruppe';
    case 'trend':
      return 'Trend schätzen';
  }
}

/** Die Frage selbst */
export function questionText(question: Question): string {
  switch (question.kind) {
    case 'finde': {
      const e = elementByZ(question.z);
      return `Wo steht ${question.bySymbol ? e?.symbol : e?.name}?`;
    }
    case 'raetsel':
      return `${question.clue} Welches Element ist gemeint?`;
    case 'gruppe':
      return groupInfo(question.group).prompt;
    case 'trend':
      return trendInfo(question.property).prompt;
  }
}

const nameOf = (z: number) => elementByZ(z)?.name ?? '?';
const symbolOf = (z: number) => elementByZ(z)?.symbol ?? '?';

/** Rückmeldung nach der Antwort: Überschrift und Erklärung */
export function feedback(question: Question, answer: QuizAnswer): { title: string; text: string } {
  const title = answer.correct ? 'Richtig!' : 'Leider nicht.';
  switch (question.kind) {
    case 'finde':
    case 'raetsel': {
      const target = `${nameOf(question.z)} (${symbolOf(question.z)})`;
      if (answer.correct) {
        return { title, text: `${target} steht ${positionPhrase(question.z)}.` };
      }
      return {
        title,
        text: `Das war ${nameOf(answer.z)} (${symbolOf(answer.z)}). Gesucht war ${target}, es steht ${whereFrom(question.z, answer.z)}.`,
      };
    }
    case 'gruppe': {
      const info = groupInfo(question.group);
      const verdict = answer.correct
        ? `${nameOf(answer.z)} gehört dazu.`
        : `${nameOf(answer.z)} gehört nicht dazu.`;
      return { title, text: `${verdict} ${info.where} Grün sind alle, die passen.` };
    }
    case 'trend': {
      const def = propertyDef(question.property);
      const [a, b] = question.pair;
      const values = [a, b]
        .map((z) => {
          const v = measured(question.property, z);
          return `${nameOf(z)} ${v === null ? '–' : def.format(v)}`;
        })
        .join(', ');
      const why = trendInfo(question.property).explain[question.axis] ?? '';
      return { title, text: `${def.label}: ${values}. ${why}` };
    }
  }
}

/** Lob am Ende, je nach Punkten */
export function verdict(points: number, total: number): string {
  if (points === total) return 'Perfekt! Alles richtig.';
  if (points >= total * 0.8) return 'Sehr gut! Du kennst dich aus.';
  if (points >= total * 0.5) return 'Gut gemacht! Noch eine Runde?';
  return 'Übung macht den Meister. Noch eine Runde?';
}
