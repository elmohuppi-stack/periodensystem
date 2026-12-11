import { describe, expect, it } from 'vitest';
import {
  ACIDS,
  acidById,
  acidPH,
  bufferPH,
  equivalenceVolumes,
  fractions,
  INDICATOR_IDS,
  INDICATORS,
  indicatorById,
  indicatorShare,
  PINGPONG_IDS,
  pKa,
  protolysis,
  schoolPH,
  TITRAND_IDS,
  titrationPH,
} from './acids';

/** OpenStax Chemistry 2e, 14.7, Tabelle 14.2: Volumen NaOH in mL, pH Salzsäure, pH Essigsäure */
const TABLE_14_2: readonly (readonly [number, number, number])[] = [
  [0, 1.0, 2.87],
  [5, 1.18, 4.14],
  [10, 1.37, 4.57],
  [15, 1.6, 4.92],
  [20, 1.95, 5.35],
  [22, 2.2, 5.61],
  [24, 2.69, 6.13],
  [24.5, 3.0, 6.44],
  [24.9, 3.7, 7.14],
  [25, 7.0, 8.72],
  [25.1, 10.3, 10.3],
  [25.5, 11.0, 11.0],
  [26, 11.29, 11.29],
  [28, 11.75, 11.75],
  [30, 11.96, 11.96],
  [35, 12.22, 12.22],
  [40, 12.36, 12.36],
  [45, 12.46, 12.46],
  [50, 12.52, 12.52],
];

describe('pH-Wert', () => {
  it('gibt die Titrationskurven aus OpenStax Tabelle 14.2 wieder', () => {
    const hcl = acidById('salzsaeure');
    const acetic = acidById('essigsaeure');
    for (const [ml, a, b] of TABLE_14_2) {
      expect(Math.abs(titrationPH(hcl, ml) - a), `HCl ${ml} mL`).toBeLessThan(0.01);
      expect(Math.abs(titrationPH(acetic, ml) - b), `Essigsäure ${ml} mL`).toBeLessThan(0.01);
    }
  });

  it('rechnet mit den Werten aus Anhang H und I', () => {
    expect(pKa(acidById('essigsaeure').system.ka[0] as number)).toBeCloseTo(4.74, 2);
    expect(pKa(acidById('ammonium').system.ka[0] as number)).toBeCloseTo(9.26, 2);
    expect(pKa(acidById('flusssaeure').system.ka[0] as number)).toBeCloseTo(3.19, 2);
    expect(acidPH(acidById('salzsaeure'), 0.1)).toBeCloseTo(1, 3);
    expect(acidPH(acidById('ammoniak'), 0.1)).toBeCloseTo(11.12, 2);
  });

  it('bleibt zwischen 0 und 14 und steigt beim Verdünnen von Säuren', () => {
    for (const acid of ACIDS) {
      let last = acid.kind === 'saeure' ? -1 : 15;
      for (let k = 0; k <= 6; k += 1) {
        const ph = acidPH(acid, 10 ** -k);
        expect(ph, acid.id).toBeGreaterThanOrEqual(0);
        expect(ph, acid.id).toBeLessThanOrEqual(14);
        if (acid.kind === 'saeure') expect(ph, acid.id).toBeGreaterThan(last);
        else expect(ph, acid.id).toBeLessThan(last);
        last = ph;
      }
      // stark verdünnt nähert sich alles dem Wasser
      expect(Math.abs(acidPH(acid, 1e-9) - 7), acid.id).toBeLessThan(0.05);
    }
  });

  it('lässt schwache Säuren beim Verdünnen mehr abgeben', () => {
    const acetic = acidById('essigsaeure');
    expect(protolysis(acetic, 0.1)).toBeCloseTo(0.0133, 3);
    expect(protolysis(acetic, 1e-4)).toBeGreaterThan(0.3);
    expect(protolysis(acidById('salzsaeure'), 1)).toBeGreaterThan(0.999);
    expect(protolysis(acidById('ammoniak'), 0.1)).toBeCloseTo(0.0133, 3);
  });

  it('trifft mit den Faustformeln die exakte Rechnung, wo sie gelten', () => {
    const acetic = acidById('essigsaeure');
    expect(Math.abs((schoolPH(acetic, 0.1) as number) - acidPH(acetic, 0.1))).toBeLessThan(0.01);
    // stark verdünnt versagt die Formel für schwache Säuren
    expect(Math.abs((schoolPH(acetic, 1e-5) as number) - acidPH(acetic, 1e-5))).toBeGreaterThan(
      0.1,
    );
  });

  it('teilt mehrprotonige Säuren in Anteile mit Summe 1', () => {
    const phosphoric = acidById('phosphorsaeure').system;
    for (const p of [1, 2.12, 7.21, 12.38, 14]) {
      const f = fractions(phosphoric, 10 ** -p);
      expect(f.reduce((a, b) => a + b, 0)).toBeCloseTo(1, 10);
    }
    // bei pH = pK_S sind beide Formen gleich häufig
    const f = fractions(phosphoric, 10 ** -pKa(6.2e-8));
    expect(f[1]).toBeCloseTo(f[2] as number, 6);
  });
});

describe('Titration und Puffer', () => {
  it('kennt die Äquivalenzpunkte bis 50 mL', () => {
    expect(equivalenceVolumes(acidById('salzsaeure'))).toEqual([25]);
    expect(equivalenceVolumes(acidById('phosphorsaeure'))).toEqual([25, 50]);
  });

  it('hat am Halbäquivalenzpunkt pH = pK_S', () => {
    expect(titrationPH(acidById('essigsaeure'), 12.5)).toBeCloseTo(4.74, 1);
    expect(titrationPH(acidById('ammonium'), 12.5)).toBeCloseTo(9.26, 1);
  });

  it('hält mit dem Puffer den pH-Wert, bis er verbraucht ist', () => {
    expect(bufferPH(0, true)).toBeCloseTo(4.74, 2);
    expect(bufferPH(1, true) - bufferPH(0, true)).toBeLessThan(0.1);
    expect(bufferPH(1, false) - bufferPH(0, false)).toBeGreaterThan(4);
    // 25 mL Lauge verbrauchen die ganze Essigsäure: dann springt auch der Puffer
    expect(bufferPH(30, true)).toBeGreaterThan(11);
  });

  it('färbt Indikatoren nur in ihrem Umschlagbereich um', () => {
    for (const ind of INDICATORS) {
      expect(indicatorShare(ind, ind.low - 0.5)).toBe(0);
      expect(indicatorShare(ind, ind.high + 0.5)).toBe(1);
    }
    // Phenolphthalein schlägt am Äquivalenzpunkt der Essigsäure um, Methylorange viel zu früh
    const eq = titrationPH(acidById('essigsaeure'), 25);
    expect(indicatorShare(indicatorById('phenolphthalein'), eq)).toBeGreaterThan(0.2);
    expect(
      indicatorShare(indicatorById('methylorange'), titrationPH(acidById('essigsaeure'), 10)),
    ).toBe(1);
  });

  it('kennt nur Säuren und Basen, die es gibt', () => {
    expect(INDICATORS.map((i) => i.id)).toEqual(INDICATOR_IDS);
    for (const id of [...PINGPONG_IDS, ...TITRAND_IDS]) {
      expect(
        ACIDS.some((a) => a.id === id),
        id,
      ).toBe(true);
    }
  });
});
