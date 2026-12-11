import { describe, expect, it } from 'vitest';
import { bondVerdict } from '../chemistry/bonding';
import { DIATOMICS } from '../chemistry/morse';
import { elements } from '../data/elements';
import { BOND_PAIRS, bondCheck, TRIANGLE_PAIRS, triangleCheck, wellCheck } from './check';
import { DEFAULT_ROUTE, parseHash, routeToHash } from './state';
import { pairExplanation, SCENE_TEXT, triangleExplanation, wellExplanation } from './texts';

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

  it('fällt bei Unbekanntem auf den Ausgangszustand zurück', () => {
    expect(parseHash('')).toEqual(DEFAULT_ROUTE);
    expect(parseHash('#quatsch/Na')).toEqual(DEFAULT_ROUTE);
    expect(parseHash('#bindung/Xx')).toEqual({ ...DEFAULT_ROUTE, scene: 'bindung' });
    expect(parseHash('#mulde/CO2').molecule).toBe(DEFAULT_ROUTE.molecule);
  });

  it('schreibt die Adresse so, dass sie sich wieder lesen lässt', () => {
    for (const route of [
      { scene: 'bindung', pair: [1, 9], molecule: 'H2' },
      { scene: 'dreieck', pair: [79, 6], molecule: 'H2' },
      { scene: 'mulde', pair: [1, 17], molecule: 'Cl2' },
    ] as const) {
      const back = parseHash(routeToHash(route), route);
      expect(back).toEqual(route);
    }
    expect(routeToHash({ scene: 'bindung', pair: [11, 17], molecule: 'H2' })).toBe(
      '#bindung/Na/Cl',
    );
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
    for (const text of Object.values(SCENE_TEXT)) {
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
