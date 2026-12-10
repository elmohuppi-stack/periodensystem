import { describe, expect, it } from 'vitest';
import { elementByZ, elements } from '../data/elements';
import {
  aufbauShells,
  boxes,
  configAt,
  exceptionChanges,
  isException,
  madelungConfig,
  stepCount,
  stepInfo,
} from './aufbau';
import { subshells } from './configuration';
import {
  buildCloud,
  meanRadius,
  radial,
  sampleOrbital,
  seededRandom,
  shapeAt,
  slaterZeff,
} from './orbitals';

function configOf(z: number) {
  const e = elementByZ(z);
  if (!e) throw new Error(`Kein Element ${z}`);
  return subshells(e.electronConfiguration);
}

describe('Slater-Regeln', () => {
  it('liefert die Lehrbuchwerte', () => {
    expect(slaterZeff(7, configOf(7), 2, 'p')).toBeCloseTo(3.9, 5);
    expect(slaterZeff(30, configOf(30), 3, 'd')).toBeCloseTo(8.85, 5);
    expect(slaterZeff(30, configOf(30), 4, 's')).toBeCloseTo(4.35, 5);
    expect(slaterZeff(1, configOf(1), 1, 's')).toBe(1);
  });

  it('gibt jedem Elektron aller Elemente eine positive Kernladung', () => {
    for (const e of elements) {
      const config = subshells(e.electronConfiguration);
      for (const s of config) expect(slaterZeff(e.z, config, s.n, s.type)).toBeGreaterThan(0.5);
    }
  });
});

describe('Wasserstoffähnliche Orbitale', () => {
  it('hat Knoten an der richtigen Stelle: 2s bei r = 2 Bohr-Radien', () => {
    expect(radial(2, 0, 1, 1.9)).toBeGreaterThan(0);
    expect(radial(2, 0, 1, 2.1)).toBeLessThan(0);
  });

  it('trifft den mittleren Abstand von 1s bei Wasserstoff (1,5 Bohr-Radien)', () => {
    const points = sampleOrbital(1, 0, 0, 1, 20000, seededRandom(1));
    let sum = 0;
    for (let i = 0; i < 20000; i++) {
      sum += Math.hypot(
        points[i * 3] as number,
        points[i * 3 + 1] as number,
        points[i * 3 + 2] as number,
      );
    }
    expect(sum / 20000).toBeCloseTo(meanRadius(1, 0, 1), 1);
  });

  it('richtet 2p_z entlang der z-Achse aus', () => {
    const points = sampleOrbital(2, 1, 2, 1, 5000, seededRandom(2));
    let along = 0;
    let across = 0;
    for (let i = 0; i < 5000; i++) {
      across += Math.abs(points[i * 3] as number);
      along += Math.abs(points[i * 3 + 2] as number);
    }
    expect(along).toBeGreaterThan(across * 1.8);
  });

  it('zeichnet p_z als Hantel entlang der Hochachse der Szene', () => {
    // Szene: y oben; p_z (m = 2) zeigt nach oben und unten, mit entgegengesetztem Vorzeichen
    expect(shapeAt(1, 2, 0, 1, 0).r).toBeCloseTo(1, 2);
    expect(shapeAt(1, 2, 0, 1, 0).sign).toBe(1);
    expect(shapeAt(1, 2, 0, -1, 0).sign).toBe(-1);
    expect(shapeAt(1, 2, 1, 0, 0).r).toBeCloseTo(0, 5);
  });

  it('baut die Wolke von Eisen mit allen Orbitalen', () => {
    const config = configOf(26);
    const cloud = buildCloud(26, config, aufbauShells(26, config));
    // 1s 2s 2p 3s 3p 4s 3d: 1 + 1 + 3 + 1 + 3 + 1 + 5 Orbitale
    expect(cloud.orbitals).toHaveLength(15);
    expect(cloud.positions.length).toBe(cloud.orbital.length * 3);
    expect(cloud.radius).toBeGreaterThan(4);
    expect(cloud.radius).toBeLessThan(9);
  });
});

describe('Aufbauprinzip', () => {
  it('füllt nach Madelung: 4s vor 3d', () => {
    const labels = madelungConfig(26).map((s) => `${s.n}${s.type}${s.electrons}`);
    expect(labels).toEqual(['1s2', '2s2', '2p6', '3s2', '3p6', '4s2', '3d6']);
  });

  it('erkennt Ausnahmen wie Chrom und Kupfer', () => {
    expect(isException(26, configOf(26))).toBe(false);
    expect(isException(24, configOf(24))).toBe(true);
    expect(isException(29, configOf(29))).toBe(true);
    expect(exceptionChanges(24, configOf(24))).toEqual([
      { label: '4s', from: 2, to: 1 },
      { label: '3d', from: 4, to: 5 },
    ]);
    expect(stepCount(24, configOf(24))).toBe(25);
  });

  it('füllt Kästchen nach Hund und Pauli', () => {
    expect(boxes('p', 3)).toEqual([1, 1, 1]);
    expect(boxes('p', 4)).toEqual([2, 1, 1]);
    expect(stepInfo(7, 7)?.rule).toBe('hund');
    expect(stepInfo(8, 8)?.rule).toBe('pauli');
    expect(stepInfo(5, 5)).toEqual({ label: '2p', box: 0, rule: 'madelung' });
  });

  it('endet bei jedem Element mit der echten Zahl an Elektronen', () => {
    for (const e of elements) {
      const config = subshells(e.electronConfiguration);
      const final = configAt(e.z, config, stepCount(e.z, config));
      expect([...final.values()].reduce((a, b) => a + b, 0)).toBe(e.z);
    }
  });
});
