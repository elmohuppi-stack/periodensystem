import { describe, expect, it } from 'vitest';
import {
  bindingCurve,
  daughter,
  decayKind,
  defaultIsotope,
  formatHalfLife,
  parseIsotopes,
  shortHalfLife,
} from './isotopes';
import raw from './isotopes.json';

const table = parseIsotopes(raw);
function iso(z: number, a: number) {
  const found = table.get(z)?.find((i) => i.a === a);
  if (!found) throw new Error(`Kein Isotop ${z}/${a}`);
  return found;
}

describe('Isotope (IAEA)', () => {
  it('kennt alle 118 Elemente', () => {
    expect(table.size).toBe(118);
  });

  it('wählt das häufigste Isotop zuerst', () => {
    expect(defaultIsotope(table.get(6) ?? [])?.a).toBe(12);
    expect(defaultIsotope(table.get(92) ?? [])?.a).toBe(238);
    // Technetium hat kein natürliches Isotop: das langlebigste
    expect(defaultIsotope(table.get(43) ?? [])?.a).toBe(97);
  });

  it('beschreibt Kohlenstoff-14 richtig', () => {
    const c14 = iso(6, 14);
    expect(c14.stable).toBe(false);
    expect(formatHalfLife(c14.halfLife)).toBe('5.700 Jahre');
    expect(shortHalfLife(c14)).toBe('5.700 a');
    expect(daughter(c14, 'B-')).toEqual({ z: 7, n: 7 });
  });

  it('formatiert Halbwertszeiten auf Deutsch', () => {
    expect(formatHalfLife(4.468e9 * 365.2422 * 86400)).toBe('4,468 Milliarden Jahre');
    expect(formatHalfLife(0.00058)).toBe('0,58 Millisekunden');
    expect(formatHalfLife(60)).toBe('1 Minute');
    expect(formatHalfLife(2e19 * 365.2422 * 86400)).toBe('2·10¹⁹ Jahre');
    expect(formatHalfLife(3.5e-21)).toBe('3,5·10⁻²¹ Sekunden');
    expect(formatHalfLife(10, '<')).toBe('unter 10 Sekunden');
  });

  it('rechnet Tochterkerne für die wichtigsten Zerfälle', () => {
    expect(daughter(iso(92, 238), 'A')).toEqual({ z: 90, n: 144 });
    expect(decayKind('B-2N').change).toEqual({ dz: 1, dn: -3 });
    expect(decayKind('EC+B+').change).toEqual({ dz: -1, dn: 1 });
    expect(decayKind('SF').change).toBeNull();
  });

  it('hat den Gipfel der Bindungsenergie bei Eisen und Nickel', () => {
    const curve = bindingCurve(table);
    const top = curve.reduce((a, b) => (b.mev > a.mev ? b : a));
    expect([26, 28]).toContain(top.z);
    expect(top.mev).toBeGreaterThan(8.7);
  });
});
