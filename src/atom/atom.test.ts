import { describe, expect, it } from 'vitest';
import { elementByZ, elements } from '../data/elements';
import { atomPose } from '../layout/camera';
import {
  colorName,
  excitedRadius,
  hydrogenLevel,
  hydrogenWavelength,
  planExcitation,
  wavelengthColor,
} from './bohr';
import { electronShells, shellCapacity, shellCounts, subshells } from './configuration';
import { atomExtent, massNumber, nucleons, orbitCount, shellRadius } from './geometry';
import { adjacentModel, electronPosition, MODELS } from './models';
import { alphaDone, deflection, spawnAlpha, stepAlpha } from './rutherford';

function config(z: number): string {
  const e = elementByZ(z);
  if (!e) throw new Error(`Element ${z} fehlt`);
  return e.electronConfiguration;
}

describe('Elektronenkonfiguration', () => {
  it('löst den Edelgaskern auf', () => {
    expect(subshells(config(13)).map((s) => `${s.n}${s.type}${s.electrons}`)).toEqual([
      '1s2',
      '2s2',
      '2p6',
      '3s2',
      '3p1',
    ]);
  });

  it('zählt die Elektronen je Schale', () => {
    expect(shellCounts(config(1))).toEqual([1]);
    expect(shellCounts(config(19))).toEqual([2, 8, 8, 1]); // K: vierte Schale vor der dritten
    expect(shellCounts(config(26))).toEqual([2, 8, 14, 2]); // Fe
    expect(shellCounts(config(79))).toEqual([2, 8, 18, 32, 18, 1]); // Au
  });

  it('hat für jedes Element genau Z Elektronen, keine Schale überfüllt', () => {
    for (const e of elements) {
      const counts = shellCounts(e.electronConfiguration);
      expect(
        counts.reduce((a, b) => a + b, 0),
        e.symbol,
      ).toBe(e.z);
      counts.forEach((c, k) => {
        expect(c, `${e.symbol} Schale ${k + 1}`).toBeLessThanOrEqual(shellCapacity(k + 1));
      });
    }
  });

  it('ordnet die Elektronen von innen nach außen', () => {
    expect(electronShells([2, 8, 1])).toEqual([1, 1, 2, 2, 2, 2, 2, 2, 2, 2, 3]);
  });
});

describe('Kern', () => {
  it('hat Z Protonen und passende Neutronen', () => {
    const gold = elementByZ(79);
    if (!gold) throw new Error('Gold fehlt');
    const a = massNumber(gold);
    expect(a).toBe(197);
    const list = nucleons(79, a - 79);
    expect(list).toHaveLength(197);
    expect(list.filter((n) => n.proton)).toHaveLength(79);
  });

  it('hat bei Wasserstoff genau ein Proton in der Mitte', () => {
    expect(nucleons(1, 0)).toEqual([{ position: [0, 0, 0], proton: true }]);
  });
});

describe('Modelle', () => {
  const layout = { shells: electronShells([2, 8, 1]), counts: [2, 8, 1] };

  it('stehen in historischer Reihenfolge', () => {
    expect(MODELS.map((m) => m.id)).toEqual([
      'dalton',
      'thomson',
      'rutherford',
      'bohr',
      'schalen',
      'orbitale',
    ]);
    expect(adjacentModel('orbitale', 1)).toBeNull();
    expect(adjacentModel('dalton', -1)).toBeNull();
    expect(adjacentModel('bohr', 1)).toBe('schalen');
  });

  it('setzt Elektronen im Bohr-Modell auf ihre Bahn in der Ebene', () => {
    for (let i = 0; i < 11; i++) {
      const [x, y, z] = electronPosition('bohr', layout, i, 3.2);
      expect(z).toBe(0);
      expect(Math.hypot(x, y)).toBeCloseTo(shellRadius(layout.shells[i] ?? 1));
    }
  });

  it('setzt Elektronen im Schalenmodell auf die Kugelschale', () => {
    const [x, y, z] = electronPosition('schalen', layout, 10, 1.5);
    expect(Math.hypot(x, y, z)).toBeCloseTo(shellRadius(3));
  });

  it('hält die Elektronen bei Thomson in der Kugel', () => {
    for (let i = 0; i < 11; i++) {
      expect(Math.hypot(...electronPosition('thomson', layout, i, 0))).toBeLessThan(3.2);
    }
  });
});

describe('Bohr', () => {
  it('kennt die Energien und die Balmer-Linien des Wasserstoffs', () => {
    expect(hydrogenLevel(1)).toBeCloseTo(-13.6, 1);
    expect(hydrogenWavelength(3, 2)).toBeCloseTo(656.3, 0); // H-alpha, rot
    expect(hydrogenWavelength(4, 2)).toBeCloseTo(486.1, 0); // H-beta, türkis
    expect(hydrogenWavelength(2, 1)).toBeCloseTo(121.6, 0); // Lyman-alpha, UV
    expect(colorName(656).name).toBe('rot');
    expect(colorName(122)).toEqual({ name: 'ultraviolett', visible: false });
  });

  it('färbt sichtbares Licht', () => {
    expect(wavelengthColor(656)).toMatch(/^#ff/);
    expect(wavelengthColor(530)).toMatch(/^#[0-9a-f]{2}ff/);
  });

  it('springt bei Wasserstoff nach außen und mit Licht zurück nach n = 1', () => {
    const exc = planExcitation(1, 0, 1, 10, () => 0.1);
    expect(exc.jumps.map((j) => [j.from, j.to])).toEqual([
      [1, 3],
      [3, 2],
      [2, 1],
    ]);
    expect(exc.jumps[0]?.photon).toBeNull();
    expect(exc.jumps[1]?.photon?.label).toContain('656 nm, rot');
    expect(exc.jumps[2]?.photon?.label).toContain('unsichtbar');
    expect(excitedRadius(exc, 9)).toBeNull();
    expect(excitedRadius(exc, 11)).toBeCloseTo(shellRadius(3));
    expect(excitedRadius(exc, exc.end + 0.01)).toBeNull();
  });

  it('springt bei anderen Elementen schematisch eine Schale nach außen', () => {
    const exc = planExcitation(11, 10, 3, 0);
    expect(exc.jumps.map((j) => [j.from, j.to])).toEqual([
      [3, 4],
      [4, 3],
    ]);
    expect(exc.jumps[1]?.photon?.wavelength).toBeNull();
  });
});

describe('Streuversuch', () => {
  function fly(b: number): number {
    const a = { x: -16, y: b, z: 0, vx: 7, vy: 0, vz: 0 };
    for (let k = 0; k < 2000 && !alphaDone(a); k++) stepAlpha(a, 1 / 60);
    return deflection(a);
  }

  it('lässt weit vorbeifliegende Teilchen fast gerade durch', () => {
    expect(fly(5)).toBeLessThan(5);
  });

  it('lenkt Teilchen nahe am Kern stark ab, frontal fast zurück', () => {
    expect(fly(0.5)).toBeGreaterThan(30);
    expect(fly(0.02)).toBeGreaterThan(150);
  });

  it('schickt jedes sechste Teilchen nah an den Kern', () => {
    let k = 0;
    const random = () => {
      k = (k * 9301 + 49297) % 233280;
      return k / 233280;
    };
    const close = spawnAlpha(5, random);
    expect(Math.hypot(close.y, close.z)).toBeLessThan(0.14);
  });
});

describe('Kamera in der Atomansicht', () => {
  it('passt das Atom in den freien Bereich und rückt es vom Infofeld weg', () => {
    const free = { width: 1200, height: 800, top: 0, bottom: 0, right: 0 };
    const plain = atomPose(6, free, 40);
    const withPanel = atomPose(6, { ...free, right: 420, bottom: 100 }, 40);
    expect(plain.offsetX).toBe(0);
    expect(withPanel.distance).toBeGreaterThan(plain.distance);
    // Kamera nach rechts und unten verschoben: Atom rückt nach links und oben
    expect(withPanel.offsetX).toBeGreaterThan(0);
    expect(withPanel.offsetY).toBeGreaterThan(0);
  });

  it('zeigt bei Wasserstoff sechs Bahnen, sonst eine freie über der äußersten', () => {
    expect(orbitCount(1, 1)).toBe(6);
    expect(orbitCount(26, 4)).toBe(5);
    expect(atomExtent(118, 7)).toBeGreaterThan(atomExtent(1, 1));
  });
});

describe('Streuversuch: Start und Ende', () => {
  it('zählt Teilchen, die weit links noch anfliegen, nicht als fertig', () => {
    const waiting = spawnAlpha(0, () => 0.5, 30);
    expect(alphaDone(waiting)).toBe(false);
    const gone = { ...waiting, x: 19 };
    expect(alphaDone(gone)).toBe(true);
    const bounced = { ...waiting, x: -21, vx: -7 };
    expect(alphaDone(bounced)).toBe(true);
  });
});
