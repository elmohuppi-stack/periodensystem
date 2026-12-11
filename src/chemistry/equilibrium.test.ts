import { describe, expect, it } from 'vitest';
import {
  atoms,
  type Box,
  colorShare,
  counts,
  createBox,
  quotient,
  rates,
  refill,
  setVolume,
  step,
} from './box';
import { ammoniaFraction, bestTemperature, kp, logKf, perPass, tempo } from './equilibrium';

const K = (celsius: number) => celsius + 273.15;

describe('Haber-Bosch-Gleichgewicht', () => {
  it('trifft die Tabelle von JANAF an den Stützstellen', () => {
    expect(logKf(298.15)).toBeCloseTo(2.867, 6);
    expect(logKf(700)).toBeCloseTo(-2.029, 6);
    expect(logKf(1000)).toBeCloseTo(-3.234, 6);
  });

  it('stimmt auf 15 % mit K(T) aus Brown, LeMay, Bursten überein', () => {
    // Tabelle 15.2, K in atm⁻²; 1 bar⁻² = 1,01325² atm⁻²
    const brown: [number, number][] = [
      [300, 4.34e-3],
      [400, 1.64e-4],
      [450, 4.51e-5],
      [500, 1.45e-5],
      [550, 5.38e-6],
      [600, 2.25e-6],
    ];
    for (const [c, k] of brown) {
      const ratio = (kp(K(c)) * 1.01325 ** 2) / k;
      expect(ratio, `${c} °C`).toBeGreaterThan(0.9);
      expect(ratio, `${c} °C`).toBeLessThan(1.15);
    }
  });

  it('gibt mehr Ammoniak bei mehr Druck und weniger Wärme', () => {
    expect(ammoniaFraction(K(450), 200)).toBeCloseTo(0.253, 2);
    expect(ammoniaFraction(K(450), 300)).toBeGreaterThan(ammoniaFraction(K(450), 200));
    expect(ammoniaFraction(K(400), 200)).toBeGreaterThan(ammoniaFraction(K(450), 200));
    expect(ammoniaFraction(K(25), 1)).toBeGreaterThan(0.9);
    expect(ammoniaFraction(K(700), 1)).toBeLessThan(0.002);
  });

  it('rechnet das Tempo relativ zu 450 °C und 200 bar', () => {
    expect(tempo(K(450), 200)).toBeCloseTo(1, 6);
    expect(tempo(K(500), 200)).toBeGreaterThan(2);
    expect(tempo(K(400), 200)).toBeLessThan(0.5);
  });

  it('hat beim Zielkonflikt ein Optimum zwischen 400 und 550 °C', () => {
    const best = bestTemperature(200);
    expect(best).toBeGreaterThan(K(400));
    expect(best).toBeLessThan(K(550));
    expect(perPass(best, 200)).toBeGreaterThan(perPass(K(350), 200));
    expect(perPass(best, 200)).toBeGreaterThan(perPass(K(600), 200));
  });
});

function settle(box: Box, seconds: number): number {
  let sum = 0;
  let n = 0;
  for (let t = 0; t < seconds; t += 0.1) {
    step(box, 0.1);
    sum += colorShare(box);
    n += 1;
  }
  return sum / n;
}

/** Gleichgewicht nach einer Störung: 20 s einschwingen, 15 s nach der Störung, 15 s messen */
function shareAfter(system: 'no2' | 'hi', change: (box: Box) => void): number {
  const box = createBox(system, 1);
  settle(box, 20);
  change(box);
  settle(box, 15);
  return settle(box, 15);
}

// Die Simulation braucht einige Sekunden; unter Last (Build daneben) auch mehr als fünf
describe('Teilchenkasten', { timeout: 60_000 }, () => {
  it('erhält die Atome', () => {
    for (const system of ['no2', 'hi'] as const) {
      const box = createBox(system, 3);
      const start = atoms(box);
      for (let i = 0; i < 200; i += 1) {
        step(box, 0.05);
        if (i === 50) box.temperature = 1.5;
        if (i === 100) setVolume(box, 0.5);
      }
      expect(atoms(box), system).toEqual(start);
    }
  });

  it('hat im Gleichgewicht gleich viele Hin- und Rückreaktionen, nicht null', () => {
    for (const system of ['no2', 'hi'] as const) {
      const box = createBox(system, 2);
      settle(box, 30);
      const r = rates(box, 5);
      expect(r.forward, system).toBeGreaterThan(3);
      expect(Math.abs(r.forward - r.backward) / r.forward, system).toBeLessThan(0.35);
    }
  });

  it('weicht bei 2 NO₂ ⇌ N₂O₄ in die richtige Richtung aus', () => {
    const base = shareAfter('no2', () => {});
    expect(base).toBeGreaterThan(0.25);
    expect(base).toBeLessThan(0.6);
    // Wärme: zur Seite, die Wärme schluckt, also mehr NO₂
    expect(shareAfter('no2', (b) => (b.temperature = 1.4))).toBeGreaterThan(base + 0.08);
    expect(shareAfter('no2', (b) => (b.temperature = 0.75))).toBeLessThan(base - 0.08);
    // Druck: zur Seite mit weniger Teilchen, also mehr N₂O₄
    expect(shareAfter('no2', (b) => setVolume(b, 0.5))).toBeLessThan(base - 0.08);
  });

  it('verschiebt H₂ + I₂ ⇌ 2 HI durch Druck nicht', () => {
    const base = shareAfter('hi', () => {});
    const small = shareAfter('hi', (b) => setVolume(b, 0.5));
    expect(Math.abs(small - base)).toBeLessThan(0.05);
  });

  it('verbraucht nachgefüllten Stoff zum Teil', () => {
    const no2 = createBox('no2', 1);
    settle(no2, 35);
    const before = counts(no2)[1] ?? 0;
    refill(no2);
    settle(no2, 30);
    expect(counts(no2)[1] ?? 0).toBeGreaterThan(before);

    const hi = createBox('hi', 1);
    settle(hi, 35);
    const iodine = counts(hi)[1] ?? 0;
    refill(hi);
    settle(hi, 30);
    expect(counts(hi)[1] ?? 0).toBeLessThan(iodine);
  });

  it('hält Q fest, wenn sich nur das Volumen ändert', () => {
    const box = createBox('no2', 1);
    let q1 = 0;
    settle(box, 20);
    for (let i = 0; i < 150; i += 1) {
      step(box, 0.1);
      q1 += quotient(box) ?? 0;
    }
    setVolume(box, 0.5);
    settle(box, 15);
    let q2 = 0;
    for (let i = 0; i < 150; i += 1) {
      step(box, 0.1);
      q2 += quotient(box) ?? 0;
    }
    expect(q2 / q1).toBeGreaterThan(0.75);
    expect(q2 / q1).toBeLessThan(1.33);
  });
});
