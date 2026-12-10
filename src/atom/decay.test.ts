import { describe, expect, it } from 'vitest';
import { decayKind } from '../data/isotopes';
import { decaySteps, decayTimes, expectedRemaining, remainingAt, stepsChange } from './decay';

const MODES = [
  'B-',
  '2B-',
  'B+',
  'EC',
  'EC+B+',
  '2EC',
  '2B+',
  'A',
  'P',
  '2P',
  'N',
  '2N',
  'ECP',
  'B+P',
  'ECA',
  'B+A',
  'B-A',
  'B-N',
  'B-2N',
  'B-3N',
];

describe('Zerfall zum Zusehen', () => {
  it('die Schritte ändern den Kern genau wie die Zerfallsart', () => {
    for (const mode of MODES) {
      const steps = decaySteps(mode);
      expect(steps.length, mode).toBeGreaterThan(0);
      expect(stepsChange(steps), mode).toEqual(decayKind(mode).change);
    }
  });

  it('Alpha ist ein Heliumkern, danach ein Lichtblitz', () => {
    expect(decaySteps('A')).toEqual([
      { kind: 'emit', protons: 2, neutrons: 2, grouped: true },
      { kind: 'gamma' },
    ]);
  });

  it('Spaltung hat keinen festen Tochterkern, Cluster werden nicht gezeigt', () => {
    expect(stepsChange(decaySteps('SF'))).toBeNull();
    expect(decaySteps('14C')).toEqual([]);
  });
});

describe('Halbwertszeit-Simulation', () => {
  it('nach einer Halbwertszeit ist etwa die Hälfte übrig', () => {
    let seed = 1;
    const random = () => {
      seed = (seed * 16807) % 2147483647;
      return seed / 2147483647;
    };
    const times = decayTimes(10000, random);
    expect(remainingAt(times, 0)).toBe(10000);
    expect(Math.abs(remainingAt(times, 1) - 5000)).toBeLessThan(200);
    expect(Math.abs(remainingAt(times, 3) - 1250)).toBeLessThan(120);
    expect(expectedRemaining(1000, 2)).toBe(250);
  });
});
