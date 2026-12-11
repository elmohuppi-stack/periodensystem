import { describe, expect, it } from 'vitest';
import { elements } from '../data/elements';
import {
  BOND_LABEL,
  bondVerdict,
  cloudShift,
  defaultPartner,
  ionicCharacter,
  triangleWeights,
  zoneOf,
} from './bonding';
import {
  angularFrequency,
  DIATOMICS,
  diatomicById,
  innerTurningPoint,
  morseEnergy,
  morseForce,
  morseStep,
  morseWidth,
  periodFs,
  reducedMass,
  totalEnergy,
} from './morse';

function el(symbol: string) {
  const hit = elements.find((e) => e.symbol === symbol);
  if (!hit) throw new Error(symbol);
  return hit;
}

function verdict(a: string, b: string) {
  return bondVerdict(el(a), el(b));
}

describe('Urteil über die Bindung', () => {
  it('ordnet die Beispiele des Schulbuchs richtig ein', () => {
    for (const [a, b] of [
      ['Na', 'Cl'],
      ['Mg', 'O'],
      ['Cs', 'F'],
      ['K', 'Br'],
    ] as const) {
      expect(verdict(a, b).kind, `${a}${b}`).toBe('ionisch');
    }
    for (const [a, b] of [
      ['H', 'O'],
      ['H', 'Cl'],
      ['N', 'H'],
      ['H', 'F'],
    ] as const) {
      expect(verdict(a, b).kind, `${a}${b}`).toBe('polar');
    }
    for (const [a, b] of [
      ['Cl', 'Cl'],
      ['H', 'H'],
      ['C', 'H'],
      ['Si', 'Si'],
    ] as const) {
      expect(verdict(a, b).kind, `${a}${b}`).toBe('unpolar');
    }
    for (const [a, b] of [
      ['Na', 'Na'],
      ['Cu', 'Cu'],
      ['Fe', 'Fe'],
      ['Cu', 'Zn'],
    ] as const) {
      expect(verdict(a, b).kind, `${a}${b}`).toBe('metallisch');
    }
  });

  it('kennzeichnet HF und NaH als Ausnahmen der Faustregel', () => {
    const hf = verdict('H', 'F');
    expect(hf.deltaEN).toBe(1.78);
    expect(hf.zone).toBe('ionisch');
    expect(hf.ruleConflict).toBe(true);

    const nah = verdict('Na', 'H');
    expect(nah.kind).toBe('ionisch');
    expect(nah.deltaEN).toBe(1.27);
    expect(nah.zone).toBe('polar');
    expect(nah.ruleConflict).toBe(true);

    expect(verdict('Na', 'Cl').ruleConflict).toBe(false);
    expect(verdict('H', 'Cl').ruleConflict).toBe(false);
  });

  it('nennt das Atom mit der höheren Elektronegativität als δ−', () => {
    expect(verdict('H', 'Cl').negative).toBe(1);
    expect(verdict('Cl', 'H').negative).toBe(0);
    expect(verdict('Cl', 'Cl').negative).toBeNull();
  });

  it('urteilt für jedes Paar, auch ohne Elektronegativität', () => {
    for (const a of elements) {
      for (const b of elements) {
        const v = bondVerdict(a, b);
        expect(BOND_LABEL[v.kind]).toBeTruthy();
        if (v.deltaEN !== null) expect(v.deltaEN).toBeGreaterThanOrEqual(0);
        const shift = cloudShift(v);
        expect(Math.abs(shift)).toBeLessThanOrEqual(1);
      }
    }
  });

  it('behandelt Edelgase, Halbmetalle und fehlende Werte', () => {
    expect(verdict('He', 'He').kind).toBe('edelgas');
    expect(verdict('Xe', 'F').kind).toBe('edelgas');
    expect(verdict('Ar', 'Na').deltaEN).toBeNull();
    expect(verdict('Ga', 'As').kind).toBe('uebergang');
    expect(verdict('Si', 'O').kind).toBe('polar');
    // Tenness hat keine Elektronegativität in den Daten
    expect(verdict('Ts', 'H').kind).toBe('kovalent');
    // Metall und Nichtmetall fast gleicher Elektronegativität: kein Salz
    expect(verdict('W', 'C').kind).toBe('uebergang');
  });

  it('bindet ein Element mit sich selbst', () => {
    expect(verdict('O', 'O').kind).toBe('unpolar');
    expect(verdict('Au', 'Au').kind).toBe('metallisch');
    expect(verdict('B', 'B').kind).toBe('unpolar');
  });
});

describe('Faustregel und ionischer Anteil', () => {
  it('teilt die Differenz in drei Zonen', () => {
    expect(zoneOf(0)).toBe('unpolar');
    expect(zoneOf(0.39)).toBe('unpolar');
    expect(zoneOf(0.4)).toBe('polar');
    expect(zoneOf(1.7)).toBe('polar');
    expect(zoneOf(1.71)).toBe('ionisch');
  });

  it('rechnet den ionischen Anteil nach Pauling', () => {
    expect(ionicCharacter(0)).toBe(0);
    // ΔEN 1,7 ergibt rund die Hälfte: Daher kommt die Grenze der Faustregel
    expect(ionicCharacter(1.7)).toBeCloseTo(0.51, 2);
    expect(ionicCharacter(3.19)).toBeGreaterThan(0.9);
  });

  it('schiebt die Wolke zum elektronegativeren Atom', () => {
    expect(cloudShift(verdict('H', 'Cl'))).toBeGreaterThan(0);
    expect(cloudShift(verdict('Cl', 'H'))).toBeLessThan(0);
    expect(cloudShift(verdict('Cl', 'Cl'))).toBe(0);
    expect(cloudShift(verdict('Na', 'Cl'))).toBeGreaterThanOrEqual(0.85);
    // HF bleibt kovalent: Die Elektronen werden geteilt, nicht übergeben
    expect(cloudShift(verdict('H', 'F'))).toBeLessThanOrEqual(0.7);
  });

  it('schlägt einen passenden Partner vor', () => {
    expect(defaultPartner(el('Na'))).toBe('Cl');
    expect(defaultPartner(el('O'))).toBe('H');
    expect(defaultPartner(el('H'))).toBe('Cl');
    expect(defaultPartner(el('Ne'))).toBe('Ne');
  });
});

describe('Bindungsdreieck', () => {
  it('legt die Ecken auf Caesium, Fluor und Caesiumfluorid', () => {
    const cs = verdict('Cs', 'Cs');
    const f = verdict('F', 'F');
    const csf = verdict('Cs', 'F');
    expect(triangleWeights(cs.meanEN ?? 0, cs.deltaEN ?? 0).metallisch).toBeCloseTo(1);
    expect(triangleWeights(f.meanEN ?? 0, f.deltaEN ?? 0).kovalent).toBeCloseTo(1);
    expect(triangleWeights(csf.meanEN ?? 0, csf.deltaEN ?? 0).ionisch).toBeCloseTo(1);
  });

  it('teilt jeden Punkt in drei Anteile, die sich zu eins addieren', () => {
    for (const [a, b] of [
      ['Na', 'Cl'],
      ['H', 'H'],
      ['Cu', 'Cu'],
      ['Si', 'O'],
      ['Ga', 'As'],
    ] as const) {
      const v = verdict(a, b);
      const w = triangleWeights(v.meanEN ?? 0, v.deltaEN ?? 0);
      expect(w.metallisch + w.ionisch + w.kovalent).toBeCloseTo(1);
    }
  });

  it('trennt Gold und Kohlenstoff nicht: die Grenze der Pauling-Werte', () => {
    const au = verdict('Au', 'Au');
    const c = verdict('C', 'C');
    expect(Math.abs((au.meanEN ?? 0) - (c.meanEN ?? 0))).toBeLessThan(0.02);
    // Das Urteil kommt darum aus der Regel, nicht aus dem Dreieck
    expect(au.kind).toBe('metallisch');
    expect(c.kind).toBe('unpolar');
  });
});

describe('Bindung als Mulde', () => {
  it('liegt im Minimum bei der Bindungslänge mit der Bindungsenthalpie als Tiefe', () => {
    for (const d of DIATOMICS) {
      expect(morseEnergy(d, d.re)).toBeCloseTo(-d.depth, 9);
      expect(morseForce(d, d.re)).toBeCloseTo(0, 9);
      expect(morseEnergy(d, d.re - 0.01)).toBeGreaterThan(-d.depth);
      expect(morseEnergy(d, d.re + 0.01)).toBeGreaterThan(-d.depth);
      expect(morseEnergy(d, 50)).toBeCloseTo(0, 6);
    }
  });

  it('gibt aus der Krümmung die gemessene Schwingung zurück', () => {
    const c = 2.99792458e10 * 1e-13;
    for (const d of DIATOMICS) {
      const h = 1e-4;
      const curvature =
        (morseEnergy(d, d.re + h) - 2 * morseEnergy(d, d.re) + morseEnergy(d, d.re - h)) / (h * h);
      const we = Math.sqrt(curvature / reducedMass(d)) / (2 * Math.PI * c);
      expect(we / d.we, d.id).toBeCloseTo(1, 5);
    }
  });

  it('hat für Wasserstoff die bekannte Breite und Dauer', () => {
    const h2 = diatomicById('h2');
    if (!h2) throw new Error('H2 fehlt');
    expect(reducedMass(h2)).toBeCloseTo(0.50391, 4);
    expect(morseWidth(h2)).toBeGreaterThan(1.9);
    expect(morseWidth(h2)).toBeLessThan(2.05);
    expect(periodFs(h2)).toBeCloseTo(7.58, 1);
  });

  it('schwingt mit erhaltener Energie und der richtigen Dauer', () => {
    const d = diatomicById('N2');
    if (!d) throw new Error('N2 fehlt');
    const period = (2 * Math.PI) / angularFrequency(d);
    const dt = period / 400;
    let state = { r: d.re + 0.01, v: 0 };
    const start = totalEnergy(d, state);
    let crossings = 0;
    let lastV = 0;
    let t = 0;
    let firstTurn = 0;
    while (crossings < 2) {
      state = morseStep(d, state, dt);
      t += dt;
      // Vorzeichenwechsel der Geschwindigkeit: ein Umkehrpunkt
      if (lastV !== 0 && Math.sign(state.v) !== Math.sign(lastV)) {
        crossings += 1;
        if (crossings === 1) firstTurn = t;
      }
      lastV = state.v;
    }
    expect(Math.abs(totalEnergy(d, state) - start)).toBeLessThan(1e-3);
    // Zwischen zwei Umkehrpunkten liegt eine halbe Schwingung
    expect((t - firstTurn) / (period / 2)).toBeCloseTo(1, 1);
  });

  it('fliegt auseinander, wenn die Energie über null liegt', () => {
    const d = diatomicById('Cl2');
    if (!d) throw new Error('Cl2 fehlt');
    const r0 = innerTurningPoint(d, 20);
    expect(morseEnergy(d, r0)).toBeCloseTo(20, 6);
    let state = { r: r0, v: 0 };
    const dt = periodFs(d) / 100 / 200;
    for (let i = 0; i < 20000; i += 1) state = morseStep(d, state, dt);
    expect(state.r).toBeGreaterThan(10);
    expect(state.v).toBeGreaterThan(0);
  });

  it('zeigt: Mehrfachbindungen sind kürzer und tiefer, aber nicht im Verhältnis', () => {
    const [cl2, o2, n2] = ['Cl2', 'O2', 'N2'].map((id) => diatomicById(id));
    if (!cl2 || !o2 || !n2) throw new Error('Molekül fehlt');
    expect(n2.re).toBeLessThan(o2.re);
    expect(o2.re).toBeLessThan(cl2.re);
    expect(n2.depth).toBeGreaterThan(o2.depth);
  });
});
