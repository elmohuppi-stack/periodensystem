import { describe, expect, it } from 'vitest';
import { block, classicCell, ELEMENT_COUNT, group, longColumn, neighbor, period } from './grid';

const zs = Array.from({ length: ELEMENT_COUNT }, (_, i) => i + 1);

describe('Platz im Periodensystem', () => {
  it('kennt die Perioden', () => {
    expect([1, 2, 3, 10, 11, 18, 19, 36, 37, 54, 55, 86, 87, 118].map(period)).toEqual([
      1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7,
    ]);
    expect(() => period(0)).toThrow();
    expect(() => period(119)).toThrow();
  });

  it('kennt die Gruppen bekannter Elemente', () => {
    const cases: [number, number | null][] = [
      [1, 1], // H
      [2, 18], // He
      [3, 1], // Li
      [6, 14], // C
      [21, 3], // Sc
      [26, 8], // Fe
      [29, 11], // Cu
      [57, null], // La: f-Block
      [70, null], // Yb
      [71, 3], // Lu: Gruppe 3 nach IUPAC 2021
      [79, 11], // Au
      [103, 3], // Lr
      [118, 18], // Og
    ];
    for (const [z, g] of cases) expect(group(z), `Z=${z}`).toBe(g);
  });

  it('teilt die Blöcke richtig ein', () => {
    const count = { s: 0, p: 0, d: 0, f: 0 };
    for (const z of zs) count[block(z)]++;
    // s: 2 + 6·2 = 14 · p: 6·6 = 36 · d: 4·10 = 40 · f: 2·14 = 28
    expect(count).toEqual({ s: 14, p: 36, d: 40, f: 28 });
    expect(block(2)).toBe('s');
  });

  it('vergibt jede Zelle der langen Form nur einmal', () => {
    const cells = new Set(zs.map((z) => `${period(z)}:${longColumn(z)}`));
    expect(cells.size).toBe(ELEMENT_COUNT);
    for (const z of zs) expect(longColumn(z)).toBeGreaterThanOrEqual(0);
    for (const z of zs) expect(longColumn(z)).toBeLessThan(32);
  });

  it('vergibt jede Zelle der klassischen Form nur einmal, f-Zeilen unter Gruppe 3–16', () => {
    const cells = new Set(zs.map((z) => JSON.stringify(classicCell(z))));
    expect(cells.size).toBe(ELEMENT_COUNT);
    expect(classicCell(57)).toEqual({ row: 8, col: 2 });
    expect(classicCell(102)).toEqual({ row: 9, col: 15 });
    expect(classicCell(118)).toEqual({ row: 6, col: 17 });
  });
});

describe('Pfeiltasten', () => {
  it('geht links und rechts nach Ordnungszahl, am Rand nicht weiter', () => {
    expect(neighbor(1, 'left')).toBeNull();
    expect(neighbor(1, 'right')).toBe(2);
    expect(neighbor(118, 'right')).toBeNull();
  });

  it('geht hoch und runter in derselben Gruppe', () => {
    expect(neighbor(26, 'down')).toBe(44); // Fe → Ru
    expect(neighbor(44, 'up')).toBe(26);
    expect(neighbor(3, 'up')).toBe(1); // Li → H
    expect(neighbor(10, 'up')).toBe(2); // Ne → He
    expect(neighbor(1, 'up')).toBeNull();
    expect(neighbor(88, 'down')).toBeNull();
  });

  it('nimmt die nächstgelegene Spalte, wo es darüber keine gibt', () => {
    // Fe hat in Periode 3 keinen Nachbarn darüber: Mg (Spalte 1) und Al (26) sind gleich weit
    expect([12, 13]).toContain(neighbor(26, 'up'));
    expect(neighbor(5, 'up')).toBe(2); // B → He
  });
});
