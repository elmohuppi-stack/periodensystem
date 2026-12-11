import { describe, expect, it } from 'vitest';
import { bondVerdict } from '../chemistry/bonding';
import { MOLECULES } from '../chemistry/molecules';
import { DIATOMICS } from '../chemistry/morse';
import { PARTICLES } from '../chemistry/particles';
import { valenceElectrons } from '../chemistry/structure';
import { elements } from '../data/elements';
import {
  BOND_PAIRS,
  bondCheck,
  bondCountCheck,
  CHAPTER_QUIZ_LENGTH,
  chapterQuiz,
  ladderCheck,
  metalCheck,
  saltCheck,
  TRIANGLE_PAIRS,
  triangleCheck,
  wellCheck,
} from './check';
import { CHAPTER_QUIZ2_LENGTH, chapterQuiz2, particleCounts } from './check2';
import {
  amountCheck,
  CHAPTER_QUIZ3_LENGTH,
  chapterQuiz3,
  coefficientCheck,
  molarMassCheck,
  particleCompareCheck,
  roundedMolarMass,
} from './check7';
import { searchMolecules } from './gallery/Galerie';
import { DEFAULT_ROUTE, parseHash, type Route, routeToHash, SCENES } from './state';
import {
  ladderText,
  pairExplanation,
  SCENE_TEXT,
  triangleExplanation,
  wellExplanation,
} from './texts';
import { SCENE_TEXT_7 } from './texts7';
import { SCENE_TEXT_34 } from './texts34';
import { TOUR_META, tourMetaForChapter } from './tourMeta';
import { TOURS, tourForChapter } from './tourSteps';

describe('Adressen der Werkbank', () => {
  it('liest Szene, Elemente und Molekül', () => {
    expect(parseHash('#bindung/Na/Cl')).toEqual({ ...DEFAULT_ROUTE, pair: [11, 17] });
    expect(parseHash('#dreieck/au/6').pair).toEqual([79, 6]);
    expect(parseHash('#dreieck/au/6').scene).toBe('dreieck');
    expect(parseHash('#mulde/n2')).toEqual({ ...DEFAULT_ROUTE, scene: 'mulde', molecule: 'N2' });
  });

  it('ergänzt einen Partner, wenn nur ein Element verlinkt ist', () => {
    expect(parseHash('#bindung/Na').pair).toEqual([11, 17]);
    expect(parseHash('#bindung/O').pair).toEqual([8, 1]);
    expect(parseHash('#bindung/Ne').pair).toEqual([10, 10]);
  });

  it('liest die Adressen von Kapitel 2', () => {
    expect(parseHash('#salz/csf').salt).toBe('CsF');
    expect(parseHash('#salz/KBr').salt).toBe('NaCl');
    expect(parseHash('#formel/Ca/N').ions).toEqual([20, 7]);
    // Nur Ionen, deren Ladung die Gruppe verrät
    expect(parseHash('#formel/Fe/C').ions).toEqual(DEFAULT_ROUTE.ions);
    expect(parseHash('#metall').scene).toBe('metall');
    expect(parseHash('#quiz').scene).toBe('quiz');
  });

  it('fällt bei Unbekanntem auf den Ausgangszustand zurück', () => {
    expect(parseHash('')).toEqual(DEFAULT_ROUTE);
    expect(parseHash('#quatsch/Na')).toEqual(DEFAULT_ROUTE);
    expect(parseHash('#bindung/Xx')).toEqual({ ...DEFAULT_ROUTE, scene: 'bindung' });
    expect(parseHash('#mulde/CO2').molecule).toBe(DEFAULT_ROUTE.molecule);
  });

  it('schreibt die Adresse so, dass sie sich wieder lesen lässt', () => {
    const routes: Route[] = [
      { ...DEFAULT_ROUTE, scene: 'bindung', pair: [1, 9] },
      { ...DEFAULT_ROUTE, scene: 'dreieck', pair: [79, 6] },
      { ...DEFAULT_ROUTE, scene: 'mulde', molecule: 'Cl2' },
      { ...DEFAULT_ROUTE, scene: 'salz', salt: 'CsF' },
      { ...DEFAULT_ROUTE, scene: 'metall' },
      { ...DEFAULT_ROUTE, scene: 'formel', ions: [20, 7] },
      { ...DEFAULT_ROUTE, scene: 'quiz' },
    ];
    for (const route of routes) {
      expect(parseHash(routeToHash(route), route)).toEqual(route);
    }
    expect(routeToHash({ ...DEFAULT_ROUTE, pair: [11, 17] })).toBe('#bindung/Na/Cl');
    expect(routeToHash({ ...DEFAULT_ROUTE, scene: 'formel', ions: [13, 8] })).toBe('#formel/Al/O');
  });
});

describe('Aufgaben zum Prüfen', () => {
  it('hat bei jeder Aufgabe genau eine richtige Antwort', () => {
    for (let seed = 1; seed < 300; seed += 1) {
      for (const check of [bondCheck(seed), wellCheck(seed), triangleCheck(seed)]) {
        expect(check.options.filter((o) => o.correct)).toHaveLength(1);
        expect(check.question.length).toBeGreaterThan(10);
        expect(check.explain.length).toBeGreaterThan(10);
      }
    }
  });

  it('fragt nur Paare, deren Bindungsart unter den Antworten steht', () => {
    const offered = new Set(['ionisch', 'polar', 'unpolar', 'metallisch']);
    for (const [a, b] of BOND_PAIRS) {
      const ea = elements.find((e) => e.symbol === a);
      const eb = elements.find((e) => e.symbol === b);
      if (!ea || !eb) throw new Error(`${a}${b}`);
      expect(offered.has(bondVerdict(ea, eb).kind), `${a}${b}`).toBe(true);
    }
  });

  it('nimmt fürs Dreieck nur Paare mit Elektronegativität', () => {
    for (const [a, b] of TRIANGLE_PAIRS) {
      const ea = elements.find((e) => e.symbol === a);
      const eb = elements.find((e) => e.symbol === b);
      if (!ea || !eb) throw new Error(`${a}${b}`);
      expect(bondVerdict(ea, eb).meanEN).not.toBeNull();
    }
  });

  it('erklärt die Ausnahmen HF und NaH', () => {
    const explained = new Set<string>();
    for (let seed = 1; seed < 500; seed += 1) {
      const check = bondCheck(seed);
      if (check.explain.includes('Faustregel')) explained.add(check.question);
    }
    expect([...explained].some((q) => q.includes('Fluor'))).toBe(true);
    expect([...explained].some((q) => q.includes('Natrium') && q.includes('Wasserstoff'))).toBe(
      true,
    );
  });
});

describe('Texte', () => {
  it('hat in jeder Vermutung genau eine richtige Antwort', () => {
    for (const text of [
      ...Object.values(SCENE_TEXT),
      ...Object.values(SCENE_TEXT_34),
      ...Object.values(SCENE_TEXT_7),
    ]) {
      expect(text.predict.options.filter((o) => o.correct)).toHaveLength(1);
    }
  });

  it('erklärt jedes Paar in beiden Tiefen, ohne leere Sätze', () => {
    for (const a of elements) {
      for (const b of [elements[0], elements[10], elements[16], elements[25], elements[9]]) {
        if (!b) continue;
        const v = bondVerdict(a, b);
        for (const depth of ['einstieg', 'vertiefung'] as const) {
          const lines = pairExplanation(a, b, v, depth);
          expect(lines.length).toBeGreaterThan(0);
          for (const line of lines) {
            expect(line).not.toMatch(/undefined|null|NaN/);
          }
          for (const line of triangleExplanation(v, depth)) expect(line).not.toMatch(/NaN/);
        }
      }
    }
    for (const d of DIATOMICS) {
      for (const line of [...wellExplanation(d, 'einstieg'), ...wellExplanation(d, 'vertiefung')])
        expect(line).not.toMatch(/undefined|NaN/);
    }
  });
});

describe('Kapitel 2', () => {
  it('hat bei jeder Aufgabe zu Salz, Metall und Formel genau eine richtige Antwort', () => {
    for (let seed = 1; seed < 300; seed += 1) {
      for (const check of [saltCheck(seed), ladderCheck(seed), metalCheck(seed)]) {
        expect(check.options.filter((o) => o.correct)).toHaveLength(1);
        expect(new Set(check.options.map((o) => o.label)).size).toBe(check.options.length);
        expect(check.explain).not.toMatch(/undefined|NaN/);
      }
    }
  });

  it('stellt im Quiz acht verschiedene Fragen', () => {
    for (let seed = 1; seed < 50; seed += 1) {
      const quiz = chapterQuiz(seed);
      expect(quiz).toHaveLength(CHAPTER_QUIZ_LENGTH);
      expect(new Set(quiz.map((q) => q.question)).size).toBe(CHAPTER_QUIZ_LENGTH);
    }
  });

  it('beschreibt jeden Schritt der Treppe in beiden Tiefen', () => {
    for (let step = 0; step <= 5; step += 1) {
      for (const depth of ['einstieg', 'vertiefung'] as const) {
        const t = ladderText(step, 'Na', 'Cl', 'Cl₂', depth);
        expect(t.title.length).toBeGreaterThan(3);
        expect(t.text.length).toBeGreaterThan(20);
      }
    }
  });

  it('führt die Touren nur zu gültigen Zielen', () => {
    for (const tour of TOURS) {
      expect(tour.steps.length).toBeGreaterThanOrEqual(6);
      for (const step of tour.steps) {
        const route = { ...DEFAULT_ROUTE, ...step.route };
        // Die Adresse hält, und sie ergibt denselben Zustand, auch ohne Vorwissen
        expect(parseHash(routeToHash(route), route)).toEqual(route);
        expect(parseHash(routeToHash(route))).toMatchObject(step.route);
      }
    }
  });
});

describe('Galerie', () => {
  it('liest Moleküle direkt und mit Darstellung', () => {
    expect(parseHash('#ethanol')).toMatchObject({
      scene: 'galerie',
      gallery: 'ethanol',
      view: 'kugelstab',
    });
    expect(parseHash('#ethanol/kalotten')).toMatchObject({ gallery: 'ethanol', view: 'kalotten' });
    expect(parseHash('#galerie')).toMatchObject({ scene: 'galerie', gallery: 'ethanol' });
    expect(parseHash('#galerie/benzol/lewis')).toMatchObject({ gallery: 'benzol', view: 'lewis' });
    expect(parseHash('#galerie/staebchen')).toMatchObject({
      gallery: 'ethanol',
      view: 'staebchen',
    });
    expect(parseHash('#ethanol/quatsch').view).toBe('kugelstab');
  });

  it('schreibt die Adresse zurück', () => {
    for (const hash of ['#ethanol', '#benzol/lewis', '#koffein/kalotten']) {
      expect(routeToHash(parseHash(hash))).toBe(hash);
    }
  });

  it('kein Molekül heißt wie eine Szene', () => {
    for (const m of MOLECULES) expect(SCENES.map((s) => s.id)).not.toContain(m.id);
  });

  it('findet Moleküle über Name, Trivialname und Summenformel', () => {
    const ids = (q: string) => searchMolecules(q).map((m) => m.id);
    expect(ids('Ethansäure')).toEqual(['essigsaeure']);
    expect(ids('essig')).toContain('essigsaeureethylester');
    expect(ids('C2H6O')).toEqual(['ethanol']);
    expect(ids('C₄H₁₀')).toEqual(['butan', 'isobutan']);
    expect(ids('H2SO4')).toEqual(['schwefelsaeure']);
    expect(ids('Traubenzucker')).toEqual(['glucose']);
    expect(ids('')).toHaveLength(50);
  });
});

describe('Bauen', () => {
  it('liest und schreibt SMILES in der Adresse, auch mit / und #', () => {
    expect(parseHash('#bauen')).toMatchObject({ scene: 'bauen', smiles: '' });
    expect(parseHash('#bauen/CCO')).toMatchObject({ scene: 'bauen', smiles: 'CCO' });
    for (const smiles of ['C/C=C/C', 'C#N', '[NH4+]', 'OS(=O)(=O)O']) {
      const hash = routeToHash({ ...DEFAULT_ROUTE, scene: 'bauen', smiles });
      expect(parseHash(hash).smiles).toBe(smiles);
      expect(routeToHash(parseHash(hash))).toBe(hash);
    }
  });

  it('Bindungszahl: genau eine Antwort richtig, Stickstoff drei', () => {
    for (let seed = 1; seed < 60; seed += 1) {
      const c = bondCountCheck(seed);
      expect(c.options.filter((o) => o.correct)).toHaveLength(1);
      if (c.question.includes('Stickstoff')) {
        expect(c.options.find((o) => o.correct)?.label).toBe('3');
        expect(c.explain).toContain('ein freies Paar');
      }
    }
  });
});

describe('Kapitel 3 und 4', () => {
  it('liest und schreibt die Adressen der neuen Szenen', () => {
    const cases: [string, Partial<Route>][] = [
      ['#aufgaben/c3h8o', { scene: 'aufgaben', task: 'c3h8o' }],
      ['#trainer/schwefeldioxid', { scene: 'trainer', particle: 'schwefeldioxid' }],
      ['#ballons/3/1', { scene: 'ballons', domains: [3, 1] }],
      ['#pfeile/tetrachlormethan', { scene: 'pfeile', probe: 'tetrachlormethan' }],
      ['#flaeche/benzol', { scene: 'flaeche', probe: 'benzol' }],
      ['#quiz2', { scene: 'quiz2' }],
    ];
    for (const [hash, expected] of cases) {
      const route = parseHash(hash);
      expect(route).toMatchObject(expected);
      expect(routeToHash(route)).toBe(hash);
    }
  });

  it('fällt bei Unbekanntem auf sinnvolle Werte zurück', () => {
    expect(parseHash('#aufgaben/gibtsnicht').task).toBe(DEFAULT_ROUTE.task);
    expect(parseHash('#ballons/7/0').domains).toEqual(DEFAULT_ROUTE.domains);
    expect(parseHash('#ballons/0/2').domains).toEqual(DEFAULT_ROUTE.domains);
    // Zusatz-Moleküle gibt es nur bei den Pfeilen; die Fläche braucht Teilladungen
    expect(parseHash('#flaeche/tetrachlormethan').probe).toBe(DEFAULT_ROUTE.probe);
  });

  it('hat für jede Szene Texte in beiden Tiefen', () => {
    for (const scene of ['bauen', 'aufgaben', 'trainer', 'ballons', 'pfeile', 'flaeche'] as const) {
      const t = SCENE_TEXT_34[scene];
      expect(t.predict.options.filter((o) => o.correct)).toHaveLength(1);
      expect(t.tryIt.einstieg.length).toBeGreaterThan(40);
      expect(t.tryIt.vertiefung.length).toBeGreaterThan(40);
    }
  });

  it('stellt ein Quiz mit acht verschiedenen Fragen und je einer richtigen Antwort', () => {
    for (let seed = 1; seed < 40; seed += 1) {
      const quiz = chapterQuiz2(seed);
      expect(quiz).toHaveLength(CHAPTER_QUIZ2_LENGTH);
      expect(new Set(quiz.map((q) => q.question)).size).toBe(quiz.length);
      for (const q of quiz) {
        expect(
          q.options.filter((o) => o.correct),
          q.question,
        ).toHaveLength(1);
        expect(new Set(q.options.map((o) => o.label)).size).toBe(q.options.length);
        expect(q.explain.length).toBeGreaterThan(20);
      }
    }
  });

  it('rechnet die Valenzelektronen der Quizfragen aus der Formel', () => {
    for (const p of PARTICLES) {
      const counts = particleCounts(p);
      const sum = [...counts].reduce((s, [symbol, n]) => s + n * valenceElectrons(symbol), 0);
      expect(sum - p.charge, p.formula).toBe(p.electrons);
    }
  });

  it('hat für jede Tour eine passende Kapitelzuordnung', () => {
    for (const chapter of [1, 2, 3, 4] as const) {
      expect(tourForChapter(chapter).chapters).toContain(chapter);
    }
    expect(tourForChapter(3).quiz).toBe('quiz2');
  });
});

describe('Kapitel 7', () => {
  it('liest und schreibt die Adressen der neuen Szenen', () => {
    const cases: [string, Partial<Route>][] = [
      [
        '#molwaage/gold/aluminium/stoffmenge',
        { scene: 'molwaage', weigh: ['gold', 'aluminium'], weighMode: 'stoffmenge' },
      ],
      ['#molwaage/wasser/saccharose/masse', { scene: 'molwaage', weighMode: 'masse' }],
      ['#gleichung/octan', { scene: 'gleichung', equation: 'octan' }],
      ['#quiz3', { scene: 'quiz3' }],
    ];
    for (const [hash, expected] of cases) {
      const route = parseHash(hash);
      expect(route).toMatchObject(expected);
      expect(routeToHash(route)).toBe(hash);
    }
  });

  it('fällt bei Unbekanntem auf sinnvolle Werte zurück', () => {
    expect(parseHash('#gleichung/gibtsnicht').equation).toBe(DEFAULT_ROUTE.equation);
    expect(parseHash('#molwaage/blei/gold').weigh).toEqual([DEFAULT_ROUTE.weigh[0], 'gold']);
    expect(parseHash('#molwaage').weighMode).toBe(DEFAULT_ROUTE.weighMode);
  });

  it('hat für jede Szene Texte in beiden Tiefen', () => {
    for (const t of Object.values(SCENE_TEXT_7)) {
      expect(t.predict.options.filter((o) => o.correct)).toHaveLength(1);
      expect(t.tryIt.einstieg.length).toBeGreaterThan(40);
      expect(t.tryIt.vertiefung.length).toBeGreaterThan(40);
    }
  });

  it('rechnet mit den gerundeten Atommassen der Schulbücher', () => {
    expect(roundedMolarMass('H2O')).toBe(18);
    expect(roundedMolarMass('NaCl')).toBe(58.5);
    expect(roundedMolarMass('C6H12O6')).toBe(180);
    expect(roundedMolarMass('CaCO3')).toBe(100);
  });

  it('stellt Fragen mit genau einer richtigen Antwort', () => {
    for (const make of [molarMassCheck, amountCheck, particleCompareCheck, coefficientCheck]) {
      for (let seed = 1; seed < 200; seed += 1) {
        const q = make(seed);
        expect(
          q.options.filter((o) => o.correct),
          q.question,
        ).toHaveLength(1);
        expect(new Set(q.options.map((o) => o.label)).size, q.question).toBe(q.options.length);
        expect(q.options.length).toBeGreaterThanOrEqual(2);
      }
    }
  });

  it('stellt ein Quiz mit acht verschiedenen Fragen', () => {
    for (let seed = 1; seed < 40; seed += 1) {
      const quiz = chapterQuiz3(seed);
      expect(quiz).toHaveLength(CHAPTER_QUIZ3_LENGTH);
      expect(new Set(quiz.map((q) => q.question)).size).toBe(quiz.length);
    }
  });

  it('kennt im Kopf dieselben Touren, die später laden', () => {
    expect(TOUR_META.map((t) => t.id)).toEqual(TOURS.map((t) => t.id));
    for (const chapter of [1, 2, 3, 4, 7] as const) {
      expect(tourMetaForChapter(chapter).id).toBe(tourForChapter(chapter).id);
    }
  });

  it('startet in Kapitel 7 die Tour „Wie viele Teilchen sind das?“', () => {
    expect(tourForChapter(7).id).toBe('rechnen');
    expect(tourForChapter(7).quiz).toBe('quiz3');
  });
});
