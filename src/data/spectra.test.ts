import { describe, expect, it } from 'vitest';
import { hydrogenWavelength } from '../atom/bohr';
import { lineNear, SPECTRUM_RANGE, spectrumOf, strongestLines } from './spectra';

describe('Spektrallinien (NIST)', () => {
  it('enthält die vier sichtbaren Linien von Wasserstoff', () => {
    const h = spectrumOf(1);
    for (const nm of [656.28, 486.13, 434.05, 410.17]) {
      expect(lineNear(h, nm, 0.2)).toBeDefined();
    }
  });

  it('trifft mit Bohrs Formel die gemessenen Wasserstofflinien', () => {
    const h = spectrumOf(1);
    for (let upper = 3; upper <= 6; upper++) {
      expect(lineNear(h, hydrogenWavelength(upper, 2), 0.5)).toBeDefined();
    }
  });

  it('zeigt bei Natrium die gelbe Doppellinie als stärkste', () => {
    const top = strongestLines(spectrumOf(11), 2).map((l) => Math.round(l.nm));
    expect(top.sort()).toEqual([589, 590]);
  });

  it('hält alle Linien im sichtbaren Bereich und normiert auf 1', () => {
    for (let z = 1; z <= 118; z++) {
      const lines = spectrumOf(z);
      if (lines.length === 0) continue;
      expect(Math.max(...lines.map((l) => l.intensity))).toBeCloseTo(1, 5);
      for (const l of lines) {
        expect(l.nm).toBeGreaterThanOrEqual(SPECTRUM_RANGE.low);
        expect(l.nm).toBeLessThanOrEqual(SPECTRUM_RANGE.high);
      }
    }
  });
});
