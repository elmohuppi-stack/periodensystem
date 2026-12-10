import { describe, expect, it } from 'vitest';
import { parseIsotopes } from '../data/isotopes';
import raw from '../data/isotopes.json';
import {
  bindingLevel,
  CHART_FLOOR,
  CHART_MAX_HEIGHT,
  chartHeight,
  chartNuclides,
  chartPosition,
  DECAY_GROUPS,
  decayChain,
  decayGroup,
  halfLifeLevel,
  mainDecay,
  neighborNuclide,
} from './chart';

const table = parseIsotopes(raw);
function iso(z: number, a: number) {
  const found = table.get(z)?.find((i) => i.a === a);
  if (!found) throw new Error(`Kein Isotop ${z}/${a}`);
  return found;
}

describe('Nuklidkarte', () => {
  it('enthält alle 3383 Kerne, sortiert nach Z und N', () => {
    const all = chartNuclides(table);
    expect(all).toHaveLength(3383);
    expect(all[0]?.z).toBe(1);
    for (let i = 1; i < all.length; i++) {
      const a = all[i - 1];
      const b = all[i];
      if (!a || !b) continue;
      expect(b.z > a.z || (b.z === a.z && b.n > a.n)).toBe(true);
    }
  });

  it('ordnet Kerne nach ihrer häufigsten Zerfallsart', () => {
    expect(decayGroup(iso(26, 56))).toBe('stabil');
    expect(decayGroup(iso(6, 14))).toBe('beta-');
    expect(decayGroup(iso(9, 18))).toBe('beta+');
    expect(decayGroup(iso(92, 238))).toBe('alpha');
    expect(decayGroup(iso(98, 254))).toBe('spaltung');
    expect(mainDecay(iso(92, 238))).toBe('A');
    const counts = new Map<string, number>();
    for (const i of chartNuclides(table)) {
      counts.set(decayGroup(i), (counts.get(decayGroup(i)) ?? 0) + 1);
    }
    expect(counts.get('stabil')).toBe(244);
    expect(counts.get('teilchen')).toBeGreaterThan(50);
    expect(DECAY_GROUPS.map((g) => g.id)).toEqual(
      [...counts.keys()].sort(
        (a, b) =>
          DECAY_GROUPS.findIndex((g) => g.id === a) - DECAY_GROUPS.findIndex((g) => g.id === b),
      ),
    );
  });

  it('stabile Kerne liegen im Tal, kurzlebige ragen hoch', () => {
    expect(halfLifeLevel(iso(26, 56))).toBe(1);
    expect(chartHeight(1)).toBe(CHART_FLOOR);
    expect(chartHeight(0)).toBe(CHART_MAX_HEIGHT);
    // Uran-238 lebt 4,5 Milliarden Jahre: fast am Boden. Kohlenstoff-14: auf halber Höhe
    expect(halfLifeLevel(iso(92, 238))).toBeGreaterThan(0.9);
    expect(halfLifeLevel(iso(6, 14))).toBeGreaterThan(0.5);
    expect(halfLifeLevel(iso(6, 14))).toBeLessThan(halfLifeLevel(iso(92, 238)));
  });

  it('Bindung: Nickel-62 und Eisen-56 am tiefsten, Deuterium weit oben', () => {
    expect(bindingLevel(iso(28, 62))).toBeGreaterThan(0.99);
    expect(bindingLevel(iso(26, 56))).toBeGreaterThan(0.99);
    expect(bindingLevel(iso(1, 2))).toBeLessThan(0.2);
    expect(bindingLevel(iso(1, 1))).toBe(0);
  });

  it('Neutronen nach rechts, Protonen nach oben', () => {
    const [x1, y1] = chartPosition(50, 70);
    const [x2, y2] = chartPosition(51, 72);
    expect(x2).toBeGreaterThan(x1);
    expect(y2).toBeGreaterThan(y1);
  });

  it('die Uran-Radium-Reihe endet bei Blei-206', () => {
    const chain = decayChain(table, iso(92, 238));
    expect(chain.map((s) => s.iso.a)).toEqual([
      238, 234, 234, 234, 230, 226, 222, 218, 214, 214, 214, 210, 210, 210, 206,
    ]);
    expect(chain.at(-1)?.iso.z).toBe(82);
    expect(chain.at(-1)?.mode).toBeNull();
    expect(chain[0]?.mode).toBe('A');
  });

  it('ein stabiler Kern ist seine eigene Reihe', () => {
    expect(decayChain(table, iso(26, 56))).toHaveLength(1);
  });

  it('wandert mit den Pfeiltasten zu Nachbarkernen', () => {
    const fe56 = iso(26, 56);
    expect(neighborNuclide(table, fe56, 0, 1)?.a).toBe(57);
    expect(neighborNuclide(table, fe56, 1, 0)?.n).toBe(30);
    expect(neighborNuclide(table, iso(1, 1), -1, 0)).toBeUndefined();
  });
});
