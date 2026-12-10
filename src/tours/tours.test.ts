import { beforeEach, describe, expect, it } from 'vitest';
import { MODELS } from '../atom/models';
import { elementByZ } from '../data/elements';
import { parseIsotopes } from '../data/isotopes';
import raw from '../data/isotopes.json';
import { useTable } from '../store';
import { applyScene } from './apply';
import { TOURS, tourInfo } from './tours';

const isotopes = parseIsotopes(raw);

describe('Touren', () => {
  it('fünf Touren mit je fünf bis acht Schritten', () => {
    expect(TOURS).toHaveLength(5);
    for (const tour of TOURS) {
      expect(tour.steps.length).toBeGreaterThanOrEqual(5);
      expect(tour.steps.length).toBeLessThanOrEqual(8);
      expect(tourInfo(tour.id)).toBe(tour);
    }
  });

  it('jeder Schritt hat Titel, kurzen Text und eine gültige Szene', () => {
    for (const tour of TOURS) {
      for (const step of tour.steps) {
        const where = `${tour.id}: ${step.title}`;
        expect(step.title.length, where).toBeGreaterThan(3);
        expect(step.text.length, where).toBeGreaterThan(40);
        expect(step.text.length, where).toBeLessThan(320);
        const { scene } = step;
        if (scene.z !== null) expect(elementByZ(scene.z), where).toBeDefined();
        if (scene.view === 'atom' || scene.view === 'kern') expect(scene.z, where).not.toBeNull();
        if (scene.model)
          expect(
            MODELS.some((m) => m.id === scene.model),
            where,
          ).toBe(true);
        if (scene.a !== undefined && scene.z !== null) {
          const found = isotopes.get(scene.z)?.some((i) => i.a === scene.a);
          expect(found, where).toBe(true);
        }
      }
    }
  });

  it('Zahlen in den Texten stimmen mit den Daten', () => {
    const gold = isotopes.get(79)?.find((i) => i.a === 197);
    expect(gold?.stable).toBe(true);
    const tin = isotopes.get(50)?.find((i) => i.a === 120);
    expect(tin?.stable).toBe(true);
    const c14 = isotopes.get(6)?.find((i) => i.a === 14);
    expect(Math.round((c14?.halfLife ?? 0) / (365.2422 * 86400) / 100) * 100).toBe(5700);
  });
});

describe('Szene herstellen', () => {
  beforeEach(() => {
    applyScene({ view: 'table', z: null });
  });

  it('Periodensystem mit Eigenschaft: alles andere zurück auf Anfang', () => {
    applyScene({ view: 'table', z: 9, property: 'electronegativity', layout: 'spirale' });
    applyScene({ view: 'table', z: 9, property: 'electronegativity' });
    const s = useTable.getState();
    expect(s.view).toBe('table');
    expect(s.selectedZ).toBe(9);
    expect(s.property).toBe('electronegativity');
    expect(s.slider).toBeNull();
    expect(s.layout).toBe('klassisch');
  });

  it('Regler mit Jahr bzw. Quelle', () => {
    applyScene({ view: 'table', z: null, slider: 'zeit', year: 1869 });
    expect(useTable.getState().slider).toBe('zeit');
    expect(useTable.getState().year).toBe(1869);
    applyScene({ view: 'table', z: null, slider: 'herkunft', source: 'urknall' });
    expect(useTable.getState().sourceFocus).toBe('urknall');
    expect(useTable.getState().property).toBeNull();
  });

  it('Atom mit Modell, Kern mit Isotop, Nuklidkarte mit Reihe', () => {
    applyScene({ view: 'atom', z: 11, model: 'schalen' });
    expect(useTable.getState()).toMatchObject({
      view: 'atom',
      selectedZ: 11,
      atomModel: 'schalen',
    });
    applyScene({ view: 'kern', z: 6, a: 14 });
    expect(useTable.getState()).toMatchObject({ view: 'kern', selectedZ: 6, isotopeA: 14 });
    applyScene({ view: 'karte', z: 92, a: 238, chain: true });
    expect(useTable.getState()).toMatchObject({
      view: 'karte',
      selectedZ: 92,
      isotopeA: 238,
      chainShown: true,
    });
    applyScene({ view: 'table', z: null });
    expect(useTable.getState()).toMatchObject({
      view: 'table',
      selectedZ: null,
      chainShown: false,
    });
  });
});
