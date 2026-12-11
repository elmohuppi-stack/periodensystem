import { describe, expect, it } from 'vitest';
import { elementByZ, elements } from '../data/elements';
import { quizColumns, quizLooks } from './looks';
import {
  answerQuiz,
  CLUES,
  createQuiz,
  EASY_ELEMENTS,
  feedback,
  GROUPS,
  nextQuestion,
  positionPhrase,
  type QuizState,
  quizPhase,
  score,
  TRENDS,
  trendPairs,
  whereFrom,
} from './quiz';

/** Symbole aller Elemente einer Gruppe des Quiz */
const members = (id: string) => {
  const info = GROUPS.find((g) => g.id === id);
  if (!info) throw new Error(id);
  return elements.filter(info.test).map((e) => e.symbol);
};

describe('Quiz: Runde', () => {
  it('hat zehn Fragen: vier finden, zwei Rätsel, zwei Gruppen, zwei Trends', () => {
    const quiz = createQuiz('leicht', 42);
    const kinds = quiz.questions.map((q) => q.kind).sort();
    expect(kinds).toEqual([
      'finde',
      'finde',
      'finde',
      'finde',
      'gruppe',
      'gruppe',
      'raetsel',
      'raetsel',
      'trend',
      'trend',
    ]);
    expect(createQuiz('leicht', 42)).toEqual(quiz);
  });

  it('fragt auf „leicht“ nur bekannte Elemente, nach Namen und ohne schwere Gruppen', () => {
    for (let seed = 0; seed < 200; seed++) {
      const quiz = createQuiz('leicht', seed);
      const asked: number[] = [];
      for (const q of quiz.questions) {
        if (q.kind === 'finde') {
          expect(EASY_ELEMENTS).toContain(q.z);
          expect(q.bySymbol).toBe(false);
        }
        if (q.kind === 'finde' || q.kind === 'raetsel') asked.push(q.z);
        if (q.kind === 'gruppe') {
          expect(GROUPS.find((g) => g.id === q.group)?.hard).toBeFalsy();
        }
        if (q.kind === 'trend') expect(Math.max(...q.pair)).toBeLessThanOrEqual(56);
      }
      // Kein Element zweimal
      expect(new Set(asked).size).toBe(asked.length);
    }
  });

  it('läuft für viele Startwerte auf „schwer“ ohne Fehler durch', () => {
    for (let seed = 0; seed < 200; seed++) {
      const quiz = createQuiz('schwer', seed);
      expect(quiz.questions).toHaveLength(10);
      const trends = quiz.questions.filter((q) => q.kind === 'trend');
      expect(new Set(trends.map((t) => t.kind === 'trend' && t.property)).size).toBe(2);
    }
  });
});

describe('Quiz: Inhalte', () => {
  it('Rätsel gibt es je Element nur einmal', () => {
    const zs = CLUES.map((c) => c.z);
    expect(new Set(zs).size).toBe(zs.length);
  });

  it('Gruppen: zwei flüssige Elemente, 14 Lanthanoide in der Zeile, 11 Gase', () => {
    expect(members('fluessig')).toEqual(['Br', 'Hg']);
    expect(members('lanthanoid')).toHaveLength(14);
    expect(members('lanthanoid')[0]).toBe('La');
    expect(members('gas')).toHaveLength(11);
    expect(members('halogen')).toContain('I');
    expect(members('edelgas')).toContain('Ne');
  });

  it('Bindungsart mit Chlor: Metalle bilden Salze, Nichtmetalle teilen Elektronenpaare', () => {
    expect(members('salz')).toEqual(expect.arrayContaining(['Na', 'Mg', 'Fe', 'Cs']));
    expect(members('salz')).not.toContain('C');
    expect(members('salz')).not.toContain('H');
    expect(members('paar')).toEqual(expect.arrayContaining(['H', 'C', 'O', 'Cl', 'Si']));
    expect(members('paar')).not.toContain('Na');
    expect(members('paar')).not.toContain('Ne');
  });

  it('Trends folgen der Regel und haben überall Beispiele', () => {
    for (const t of TRENDS) {
      for (const level of ['leicht', 'schwer'] as const) {
        expect(trendPairs(t.property, level).length).toBeGreaterThan(3);
      }
    }
    const radius = trendPairs('atomicRadius', 'leicht');
    expect(radius.find((p) => p.pair[0] === 11 && p.pair[1] === 17)?.answer).toBe(11);
    const en = trendPairs('electronegativity', 'leicht');
    expect(en.find((p) => p.pair[0] === 11 && p.pair[1] === 17)?.answer).toBe(17);
    expect(en.find((p) => p.pair[0] === 9 && p.pair[1] === 53)?.answer).toBe(9);
    // Die Dichte folgt in einer Periode keiner einfachen Regel
    expect(trendPairs('density', 'schwer').every((p) => p.axis === 'gruppe')).toBe(true);
  });
});

describe('Quiz: Antworten', () => {
  const quiz: QuizState = {
    level: 'schwer',
    questions: [
      { kind: 'finde', z: 26, bySymbol: false },
      { kind: 'trend', property: 'atomicRadius', pair: [11, 17], axis: 'periode', answer: 11 },
    ],
    index: 0,
    answers: [],
  };

  it('nimmt eine Antwort je Frage und zählt die richtigen', () => {
    expect(quizPhase(quiz)).toBe('frage');
    const wrong = answerQuiz(quiz, 27);
    expect(wrong.answers).toEqual([{ z: 27, correct: false }]);
    expect(quizPhase(wrong)).toBe('antwort');
    expect(answerQuiz(wrong, 26)).toBe(wrong);
    const second = nextQuestion(wrong);
    expect(quizPhase(second)).toBe('frage');
    // Beim Trend zählt nur eines der beiden Elemente
    expect(answerQuiz(second, 26)).toBe(second);
    const done = nextQuestion(answerQuiz(second, 11));
    expect(quizPhase(done)).toBe('ende');
    expect(score(done)).toBe(1);
  });

  it('sagt nach einer falschen Antwort, wo das Element steht', () => {
    const q = { kind: 'finde', z: 26, bySymbol: false } as const;
    expect(feedback(q, { z: 27, correct: false }).text).toBe(
      'Das war Cobalt (Co). Gesucht war Eisen (Fe), es steht ein Feld weiter links.',
    );
    expect(whereFrom(26, 44)).toBe('eine Zeile höher');
    expect(whereFrom(26, 46)).toBe('zwei Felder weiter links und eine Zeile höher');
    expect(whereFrom(26, 1)).toBe('in Periode 4, Gruppe 8');
    expect(positionPhrase(79)).toBe('in Periode 6, Gruppe 11');
    expect(positionPhrase(57)).toBe('unten in der Zeile der Lanthanoide');
    expect(positionPhrase(92)).toBe('unten in der Zeile der Actinoide');
  });

  it('erklärt beim Trend mit Messwerten', () => {
    const text = feedback(quiz.questions[1] as never, { z: 11, correct: true }).text;
    expect(text).toMatch(/^Atomradius: Natrium \d+ pm, Chlor \d+ pm\. In einer Periode/);
  });
});

describe('Quiz: Kacheln', () => {
  const find: QuizState = {
    level: 'schwer',
    questions: [{ kind: 'finde', z: 26, bySymbol: false }],
    index: 0,
    answers: [],
  };

  it('auf „schwer“ leer, nach der Antwort grün und rot', () => {
    expect(quizLooks(find, 3).every((l) => l.blank)).toBe(true);
    const looks = quizLooks(answerQuiz(find, 27), 3);
    expect(looks[25]).toMatchObject({ color: '#22c55e', raised: true });
    expect(looks[26]).toMatchObject({ color: '#ef4444', raised: true });
    expect(looks[0]).toMatchObject({ blank: true, dim: true });
  });

  it('beim Trend erst zwei Kandidaten, danach Säulen über das ganze Periodensystem', () => {
    const trend: QuizState = {
      level: 'leicht',
      questions: [
        { kind: 'trend', property: 'atomicRadius', pair: [11, 17], axis: 'periode', answer: 11 },
      ],
      index: 0,
      answers: [],
    };
    const before = quizLooks(trend, 3);
    expect(before.filter((l) => !l.dim).length).toBe(2);
    expect(quizColumns(trend)).toBe(false);
    const after = answerQuiz(trend, 11);
    expect(quizColumns(after)).toBe(true);
    const looks = quizLooks(after, 3);
    expect(new Set(looks.map((l) => l.height)).size).toBeGreaterThan(20);
    // Hell bleibt nur Periode 3, in der Natrium und Chlor stehen
    expect(looks.filter((l) => !l.dim)).toHaveLength(8);
    expect(elementByZ(11)?.atomicRadius).toBeGreaterThan(elementByZ(17)?.atomicRadius ?? 0);
  });
});
