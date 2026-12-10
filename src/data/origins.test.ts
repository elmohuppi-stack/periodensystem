import { describe, expect, it } from 'vitest';
import { elements } from './elements';
import {
  elementsFrom,
  mainSource,
  originOf,
  percentLabel,
  SOURCES,
  shareOf,
  sourceInfo,
} from './origins';
import { BASE_HEIGHT, originLooks, sliderKey } from './tiles';

const z = (symbol: string) => {
  const e = elements.find((x) => x.symbol === symbol);
  if (!e) throw new Error(symbol);
  return e.z;
};

describe('Herkunft der Elemente', () => {
  it('hat für jedes Element Anteile, die zusammen 100 % ergeben', () => {
    for (const e of elements) {
      const shares = originOf(e.z);
      expect(shares).toHaveLength(SOURCES.length);
      expect(shares.reduce((a, b) => a + b, 0)).toBeCloseTo(100, 0);
    }
  });

  it('Wasserstoff stammt ganz aus dem Urknall, Sauerstoff aus Supernovae', () => {
    expect(shareOf(1, 'urknall')).toBe(100);
    expect(mainSource(z('O')).id).toBe('supernova');
  });

  it('Eisen vor allem aus Weißen Zwergen, Gold aus Neutronensternen', () => {
    expect(mainSource(z('Fe')).id).toBe('weisse-zwerge');
    expect(shareOf(z('Fe'), 'supernova')).toBe(36);
    expect(mainSource(z('Au')).id).toBe('neutronensterne');
  });

  it('Bor kommt aus der kosmischen Strahlung, Kohlenstoff aus sterbenden Sternen', () => {
    expect(mainSource(z('B')).id).toBe('kosmisch');
    expect(mainSource(z('C')).id).toBe('sterbende');
  });

  it('Elemente ohne stabile Isotope und alle ab 104 sind im Labor hergestellt', () => {
    for (const symbol of ['Tc', 'Pm', 'Am', 'Og']) expect(shareOf(z(symbol), 'labor')).toBe(100);
    for (let n = 95; n <= 118; n++) expect(mainSource(n).id).toBe('labor');
  });

  it('listet Elemente einer Quelle nach Anteil', () => {
    const fromBigBang = elementsFrom('urknall');
    expect(fromBigBang[0]?.symbol).toBe('H');
    expect(fromBigBang.map((e) => e.symbol)).toContain('He');
    const shares = elementsFrom('neutronensterne', 1).map((e) => e.share);
    expect(shares).toEqual([...shares].sort((a, b) => b - a));
  });

  it('die Beispiele stammen wirklich überwiegend aus ihrer Quelle', () => {
    for (const source of SOURCES) {
      for (const symbol of source.examples)
        expect(shareOf(z(symbol), source.id)).toBeGreaterThan(40);
    }
  });

  it('jede Quelle hat Farbe und Text, Labor ist grau', () => {
    expect(new Set(SOURCES.map((s) => s.color)).size).toBe(SOURCES.length);
    expect(sourceInfo('labor').color).toBe('#8a8f98');
    expect(() => sourceInfo('mond' as never)).toThrow();
  });

  it('schreibt Prozent deutsch', () => {
    expect(percentLabel(64)).toBe('64\u00a0%');
    expect(percentLabel(99.5)).toBe('99,5\u00a0%');
  });
});

describe('Kacheln bei der Herkunft', () => {
  it('ohne Hervorhebung: Streifen, beschriftet mit der wichtigsten Quelle', () => {
    const looks = originLooks(null, 4);
    expect(looks.every((l) => l.stripes && l.height === BASE_HEIGHT)).toBe(true);
    expect(looks[z('Au') - 1]?.valueText).toBe('N-Sterne');
  });

  it('mit Hervorhebung: Säule nach Anteil, ohne Beitrag gedimmt', () => {
    const looks = originLooks('neutronensterne', 4);
    const gold = looks[z('Au') - 1];
    const lead = looks[z('Pb') - 1];
    const oxygen = looks[z('O') - 1];
    expect(gold?.valueText).toBe('94\u00a0%');
    expect(gold?.height).toBeGreaterThan(lead?.height ?? 0);
    expect(oxygen?.dim).toBe(true);
    expect(oxygen?.height).toBe(BASE_HEIGHT);
  });

  it('der Schlüssel ändert sich nur mit der Quelle', () => {
    expect(sliderKey('herkunft', 100, 1700, null)).toBe('alle');
    expect(sliderKey('herkunft', 900, 1900, 'urknall')).toBe('urknall');
  });
});
