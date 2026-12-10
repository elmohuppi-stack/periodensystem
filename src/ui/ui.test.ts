import { describe, expect, it } from 'vitest';
import { searchElements } from './elementSearch';
import { formatCelsius, formatConfiguration, formatNumber, isPredicted } from './format';

describe('Suche', () => {
  const first = (q: string) => searchElements(q)[0]?.symbol;

  it('findet nach Symbol, Ordnungszahl und Name', () => {
    expect(first('Au')).toBe('Au');
    expect(first('fe')).toBe('Fe');
    expect(first('79')).toBe('Au');
    expect(first('Gold')).toBe('Au');
    expect(first('Eisen')).toBe('Fe');
  });

  it('findet englische Namen und Umlaute ohne Punkte', () => {
    expect(first('iron')).toBe('Fe');
    expect(first('Molybdan')).toBe('Mo');
    expect(first('Jod')).toBe('I');
  });

  it('verzeiht einen Tippfehler', () => {
    expect(first('Wasserstof')).toBe('H');
    expect(first('Uarn')).toBe('U');
  });

  it('liefert nichts für Unsinn oder leere Eingabe', () => {
    expect(searchElements('')).toEqual([]);
    expect(searchElements('xyzq')).toEqual([]);
  });
});

describe('Formate', () => {
  it('schreibt Zahlen deutsch', () => {
    expect(formatNumber(196.96657, 2)).toBe('196,97');
    expect(formatNumber(3823, 0)).toBe('3.823');
  });

  it('rechnet Kelvin in Grad Celsius', () => {
    expect(formatCelsius(273.15)).toBe('0 °C');
    expect(formatCelsius(234.32)).toBe('−38,8 °C');
    expect(formatCelsius(3695)).toBe('3.422 °C');
  });

  it('schreibt die Elektronenkonfiguration hochgestellt und nach Schalen sortiert', () => {
    expect(formatConfiguration('1s1')).toBe('1s¹');
    expect(formatConfiguration('[Xe]6s1 4f14 5d10')).toBe('[Xe] 4f¹⁴ 5d¹⁰ 6s¹');
    expect(formatConfiguration('[Rn]7s2 7p6 5f14 6d10 (predicted)')).toBe('[Rn] 5f¹⁴ 6d¹⁰ 7s² 7p⁶');
    expect(isPredicted('[Rn]7s2 7p6 5f14 6d10 (predicted)')).toBe(true);
    expect(isPredicted('[Ar]4s2 3d6')).toBe(false);
  });
});
