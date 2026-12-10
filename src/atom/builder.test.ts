import { describe, expect, it } from 'vitest';
import { parseIsotopes } from '../data/isotopes';
import raw from '../data/isotopes.json';
import {
  BUILD_LIMITS,
  builderCore,
  builderExtent,
  builderShellRadius,
  buildFromPath,
  buildShells,
  buildToPath,
  changeBuild,
  chargeSuffix,
  describeBuild,
  EMPTY_BUILD,
  GOALS,
  NOBLE_COUNTS,
} from './builder';

const table = parseIsotopes(raw);
const build = (p: number, n: number, e: number) => ({ p, n, e });

describe('Atom-Baukasten', () => {
  it('zählt Teilchen innerhalb der Grenzen', () => {
    expect(changeBuild(EMPTY_BUILD, 'p', 1)).toEqual({ p: 1, n: 0, e: 0 });
    expect(changeBuild(EMPTY_BUILD, 'n', -1)).toEqual(EMPTY_BUILD);
    expect(changeBuild(build(118, 0, 0), 'p', 1).p).toBe(BUILD_LIMITS.p);
  });

  it('verteilt Elektronen auf Schalen wie im neutralen Atom', () => {
    expect(buildShells(0)).toEqual([]);
    expect(buildShells(1)).toEqual([1]);
    expect(buildShells(10)).toEqual([2, 8]);
    expect(buildShells(11)).toEqual([2, 8, 1]);
    expect(buildShells(26)).toEqual([2, 8, 14, 2]);
  });

  it('schreibt Ladungen hochgestellt', () => {
    expect(chargeSuffix(0)).toBe('');
    expect(chargeSuffix(1)).toBe('⁺');
    expect(chargeSuffix(-1)).toBe('⁻');
    expect(chargeSuffix(2)).toBe('²⁺');
  });

  it('erkennt Element, Isotop und Ladung', () => {
    const c12 = describeBuild(build(6, 6, 6), table);
    expect(c12.title).toBe('Kohlenstoff-12');
    expect(c12.formula).toBe('¹²C');
    expect(c12.kind).toBe('neutrales Atom');
    expect(c12.tone).toBe('stabil');

    const c14 = describeBuild(build(6, 8, 6), table);
    expect(c14.tone).toBe('radioaktiv');
    expect(c14.nucleus).toContain('Beta-minus');

    const na = describeBuild(build(11, 12, 10), table);
    expect(na.formula).toBe('²³Na⁺');
    expect(na.kind).toContain('ein Elektron fehlt');
    expect(na.notes.join(' ')).toContain('Salzen');
  });

  it('kennt besondere Teilchen', () => {
    expect(describeBuild(build(2, 2, 0), table).kind).toContain('Alphateilchen');
    expect(describeBuild(build(1, 0, 0), table).kind).toContain('Proton');
    expect(describeBuild(build(0, 1, 0), table).title).toBe('Ein freies Neutron');
    expect(describeBuild(build(0, 3, 0), table).tone).toBe('unmoeglich');
    expect(describeBuild(EMPTY_BUILD, table).tone).toBe('leer');
  });

  it('sagt, warum es einen Kern nicht gibt', () => {
    expect(describeBuild(build(26, 2, 26), table).nucleus).toContain('zu wenige Neutronen');
    expect(describeBuild(build(6, 40, 6), table).nucleus).toContain('zu viele Neutronen');
    expect(describeBuild(build(26, 2, 26), table).tone).toBe('unbekannt');
  });

  it('warnt bei mehr als einem zusätzlichen Elektron', () => {
    expect(describeBuild(build(8, 8, 10), table).notes.join(' ')).toContain('höchstens ein');
  });

  it('jede Aufgabe lässt sich lösen', () => {
    const solutions: Record<string, ReturnType<typeof build>> = {
      wasserstoff: build(1, 0, 1),
      helium: build(2, 2, 2),
      alpha: build(2, 2, 0),
      kohlenstoff: build(6, 6, 6),
      c14: build(6, 8, 6),
      natrium: build(11, 12, 10),
      chlorid: build(17, 18, 18),
      eisen: build(26, 30, 26),
      unbekannt: build(26, 2, 26),
    };
    for (const goal of GOALS) {
      const solution = solutions[goal.id];
      expect(solution, goal.id).toBeDefined();
      if (solution) expect(goal.done(solution, table), goal.id).toBe(true);
      expect(goal.done(EMPTY_BUILD, table), goal.id).toBe(false);
    }
  });

  it('steht im Adressanker', () => {
    expect(buildToPath(build(6, 8, 6))).toBe('6/8/6');
    expect(buildFromPath(['6', '8', '6'])).toEqual(build(6, 8, 6));
    expect(buildFromPath(['x', '999'])).toEqual(build(0, 180, 0));
  });

  it('Schalen liegen außerhalb des Kerns, die Kamera passt alles ein', () => {
    const uranium = { p: 92, n: 146, e: 92 };
    const core = builderCore(238);
    expect(builderShellRadius(core, 0)).toBeGreaterThan(core);
    expect(builderExtent(uranium)).toBeGreaterThan(builderShellRadius(core, 6));
    expect(builderExtent(EMPTY_BUILD)).toBe(3);
    expect(NOBLE_COUNTS).toContain(10);
  });
});
