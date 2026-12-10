import { describe, expect, it } from 'vitest';
import { isotopeOf, loadIsotopes } from '../data/isotopes';
import { notableIsotope } from '../data/notableIsotopes';
import { KERN_SCALE, kernExtent, nucleusSlots } from './nucleus';

describe('Kern', () => {
  it('hat so viele Plätze wie Protonen und Neutronen', () => {
    const slots = nucleusSlots(6, 8);
    expect(slots.protons).toHaveLength(6);
    expect(slots.neutrons).toHaveLength(8);
    expect(slots.size).toBeGreaterThan(0);
  });

  it('passt in den Radius, nach dem sich die Kamera richtet', () => {
    const slots = nucleusSlots(92, 146);
    const extent = kernExtent(238);
    for (const p of [...slots.protons, ...slots.neutrons]) {
      expect(Math.hypot(...p) + slots.size).toBeLessThan(extent);
    }
    expect(extent).toBeGreaterThan(KERN_SCALE);
  });

  it('Wasserstoff-1 ist ein einzelnes Proton in der Mitte', () => {
    const slots = nucleusSlots(1, 0);
    expect(slots.protons).toEqual([[0, 0, 0]]);
    expect(slots.neutrons).toHaveLength(0);
  });
});

describe('Isotop wählen', () => {
  it('nimmt die Massenzahl, sonst das typische', async () => {
    const list = (await loadIsotopes()).get(6) ?? [];
    expect(isotopeOf(list, 14)?.a).toBe(14);
    expect(isotopeOf(list, null)?.a).toBe(12);
    expect(isotopeOf(list, 999)?.a).toBe(12);
  });

  it('alle Geschichten gehören zu einem bekannten Isotop', async () => {
    const table = await loadIsotopes();
    const { elements } = await import('../data/elements');
    let found = 0;
    for (const e of elements) {
      for (const iso of table.get(e.z) ?? []) if (notableIsotope(e.symbol, iso.a)) found++;
    }
    expect(found).toBe(32);
  });
});
