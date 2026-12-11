import { describe, expect, it } from 'vitest';
import { elements } from '../data/elements';
import raw from '../data/molecules.json';
import { MOLECULES, moleculeInfo } from './molecules';
import {
  conventionMatters,
  hillFormula,
  lewisFormula,
  lonePairAngles,
  type MoleculeData,
  molarMass,
  parseFormula,
  principalAxes,
  shellElectrons,
  stateAtRoomTemperature,
  structureOf,
  subscriptFormula,
  temperaturesOf,
} from './structure';

const DATA = raw.molecules as unknown as Record<string, MoleculeData>;
const massOf = (symbol: string) => elements.find((e) => e.symbol === symbol)?.mass ?? Number.NaN;

function structure(id: string) {
  const data = DATA[id];
  if (!data) throw new Error(`${id} fehlt`);
  return structureOf(data);
}

const LIGHT = new Set(['H', 'C', 'N', 'O', 'F']);

describe('Daten der Galerie', () => {
  it('hat zu jedem Molekül der Liste Daten und umgekehrt', () => {
    expect(Object.keys(DATA).sort()).toEqual(MOLECULES.map((m) => m.id).sort());
    expect(MOLECULES.length).toBe(50);
    expect(new Set(MOLECULES.map((m) => m.id)).size).toBe(MOLECULES.length);
  });

  it('Summenformel und molare Masse aus den Atomen passen zu PubChem', () => {
    for (const [id, data] of Object.entries(DATA)) {
      const s = structureOf(data);
      expect(hillFormula(s.atoms), id).toBe(data.formula);
      expect(molarMass(s.atoms, massOf), id).toBeCloseTo(data.mass, 1);
    }
  });

  it('die Summenformel des Schulbuchs hat dieselben Atome wie die nach Hill', () => {
    for (const m of MOLECULES) {
      if (!m.formula) continue;
      const data = DATA[m.id];
      expect(Object.fromEntries(parseFormula(m.formula)), m.id).toEqual(
        Object.fromEntries(parseFormula(data?.formula ?? '')),
      );
    }
    expect(subscriptFormula('H2SO4')).toBe('H₂SO₄');
  });

  it('Bindungslängen in 3D sind plausibel', () => {
    for (const [id, data] of Object.entries(DATA)) {
      const s = structureOf(data);
      for (const b of s.bonds) {
        const p = s.atoms[b.a]?.pos ?? [0, 0, 0];
        const q = s.atoms[b.b]?.pos ?? [0, 0, 0];
        const d = Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);
        expect(d, `${id} ${b.a}-${b.b}`).toBeGreaterThan(0.7);
        expect(d, `${id} ${b.a}-${b.b}`).toBeLessThan(2.1);
      }
    }
  });

  it('Wasser ist gewinkelt, Kohlenstoffdioxid gestreckt, Benzol flach', () => {
    // Winkel am ersten Atom mit Symbol `center` zwischen seinen ersten beiden Nachbarn
    const angle = (id: string, centerSymbol: string) => {
      const s = structure(id);
      const at = s.atoms;
      const center = at.findIndex((x) => x.symbol === centerSymbol);
      const [a = 0, b = 0] = s.bonds
        .filter((x) => x.a === center || x.b === center)
        .map((x) => (x.a === center ? x.b : x.a));
      const c = at[center]?.pos ?? [0, 0, 0];
      const u = (at[a]?.pos ?? [0, 0, 0]).map((v, i) => v - (c[i] ?? 0));
      const w = (at[b]?.pos ?? [0, 0, 0]).map((v, i) => v - (c[i] ?? 0));
      const dot = u.reduce((s, v, i) => s + v * (w[i] ?? 0), 0);
      return (Math.acos(dot / (Math.hypot(...u) * Math.hypot(...w))) * 180) / Math.PI;
    };
    expect(angle('wasser', 'O')).toBeGreaterThan(100);
    expect(angle('wasser', 'O')).toBeLessThan(110);
    expect(angle('kohlenstoffdioxid', 'C')).toBeCloseTo(180, 0);
    const z = structure('benzol').atoms.map((a) => a.pos[2]);
    expect(Math.max(...z) - Math.min(...z)).toBeLessThan(0.01);
  });
});

describe('Lewis-Formeln', () => {
  it('jedes Atom hat eine ganze, nicht negative Zahl freier Paare, die Ladungen gleichen sich aus', () => {
    for (const id of Object.keys(DATA)) {
      const s = structure(id);
      for (const convention of ['ladungen', 'aufweitung'] as const) {
        const lewis = lewisFormula(s, convention);
        for (const pairs of lewis.lonePairs) {
          expect(Number.isInteger(pairs), `${id} ${convention}`).toBe(true);
          expect(pairs, `${id} ${convention}`).toBeGreaterThanOrEqual(0);
        }
        expect(
          lewis.charges.reduce((a, b) => a + b, 0),
          `${id} ${convention}`,
        ).toBe(0);
      }
    }
  });

  it('mit Ladungen hat jedes Atom ein Oktett, Wasserstoff ein Duett', () => {
    for (const id of Object.keys(DATA)) {
      const s = structure(id);
      const lewis = lewisFormula(s, 'ladungen');
      s.atoms.forEach((atom, i) => {
        expect(shellElectrons(lewis, i), `${id} Atom ${i} ${atom.symbol}`).toBe(
          atom.symbol === 'H' ? 2 : 8,
        );
      });
    }
  });

  it('in der zweiten Periode gilt das Oktett in beiden Schreibweisen', () => {
    for (const id of Object.keys(DATA)) {
      const s = structure(id);
      const lewis = lewisFormula(s, 'aufweitung');
      s.atoms.forEach((atom, i) => {
        if (LIGHT.has(atom.symbol)) {
          expect(shellElectrons(lewis, i), `${id} ${atom.symbol}`).toBe(
            atom.symbol === 'H' ? 2 : 8,
          );
        }
      });
    }
  });

  it('Schwefelsäure: mit Ladungen S²⁺ und zwei O⁻, aufgeweitet zwei Doppelbindungen ohne Ladung', () => {
    const s = structure('schwefelsaeure');
    const sulfur = s.atoms.findIndex((a) => a.symbol === 'S');
    const formal = lewisFormula(s, 'ladungen');
    expect(formal.charges[sulfur]).toBe(2);
    expect(formal.charges.filter((c) => c === -1)).toHaveLength(2);
    expect(formal.bonds.every((b) => b.order === 1)).toBe(true);
    const expanded = lewisFormula(s, 'aufweitung');
    expect(expanded.charges.every((c) => c === 0)).toBe(true);
    expect(expanded.bonds.filter((b) => b.order === 2)).toHaveLength(2);
    expect(shellElectrons(expanded, sulfur)).toBe(12);
  });

  it('Salpetersäure und Ozon tragen in beiden Schreibweisen Ladungen', () => {
    for (const id of ['salpetersaeure', 'ozon']) {
      for (const convention of ['ladungen', 'aufweitung'] as const) {
        const charges = lewisFormula(structure(id), convention).charges;
        expect(
          charges.filter((c) => c !== 0),
          `${id} ${convention}`,
        ).toHaveLength(2);
      }
    }
  });

  it('die Schreibweise zählt nur bei Schwefelsäure, Phosphorsäure und Schwefeldioxid', () => {
    const matters = Object.keys(DATA).filter((id) => conventionMatters(structure(id)));
    expect(matters.sort()).toEqual(['phosphorsaeure', 'schwefeldioxid', 'schwefelsaeure']);
  });

  it('Wasser hat zwei freie Paare am Sauerstoff, Ammoniak eins am Stickstoff, Methan keins', () => {
    const pairsAt = (id: string, symbol: string) => {
      const s = structure(id);
      return lewisFormula(s, 'ladungen').lonePairs[s.atoms.findIndex((a) => a.symbol === symbol)];
    };
    expect(pairsAt('wasser', 'O')).toBe(2);
    expect(pairsAt('ammoniak', 'N')).toBe(1);
    expect(pairsAt('methan', 'C')).toBe(0);
    expect(pairsAt('stickstoff', 'N')).toBe(1);
    expect(pairsAt('chlor', 'Cl')).toBe(3);
  });

  it('freie Paare liegen in den Lücken zwischen den Bindungen', () => {
    // Wasser von oben: Bindungen nach unten links und unten rechts → Paare oben
    const [a = 0, b = 0] = lonePairAngles([(-150 * Math.PI) / 180, (-30 * Math.PI) / 180], 2);
    expect(Math.sin(a)).toBeGreaterThan(0);
    expect(Math.sin(b)).toBeGreaterThan(0);
    // Eine Bindung nach rechts: drei Paare links, oben und unten
    const three = lonePairAngles([0], 3);
    expect(three.map((x) => Math.round(Math.cos(x)) + 0)).toEqual([0, -1, 0]);
    expect(lonePairAngles([0, Math.PI], 0)).toEqual([]);
  });
});

describe('Steckbrief', () => {
  const stateOf = (id: string) => {
    const data = DATA[id];
    if (!data) throw new Error(id);
    return stateAtRoomTemperature(temperaturesOf(data, moleculeInfo(id)?.fix));
  };

  it('Zustand bei Zimmertemperatur', () => {
    expect(stateOf('wasser')).toBe('fluessig');
    expect(stateOf('methan')).toBe('gas');
    expect(stateOf('butan')).toBe('gas');
    expect(stateOf('essigsaeure')).toBe('fluessig');
    expect(stateOf('glycerin')).toBe('fluessig');
    expect(stateOf('kohlenstoffdioxid')).toBe('gas');
    expect(stateOf('ethin')).toBe('gas');
    expect(stateOf('koffein')).toBe('fest');
    expect(stateOf('glucose')).toBe('fest');
    expect(stateOf('milchsaeure')).toBe('fest');
    expect(stateOf('schwefelsaeure')).toBe('fluessig');
    expect(stateOf('phosphorsaeure')).toBe('fest');
    expect(stateOf('kohlensaeure')).toBe('geloest');
    expect(stateOf('nikotin')).toBe('fluessig');
  });

  it('kein Schmelzpunkt liegt über dem Siedepunkt', () => {
    for (const m of MOLECULES) {
      const data = DATA[m.id];
      if (!data) continue;
      const t = temperaturesOf(data, m.fix);
      if (t.melting !== null && t.boiling !== null) {
        expect(t.melting, m.id).toBeLessThan(t.boiling);
      }
    }
  });

  it('jede Korrektur sagt, warum', () => {
    for (const m of MOLECULES) {
      if (m.fix) expect(m.fix.why.length, m.id).toBeGreaterThan(20);
    }
  });
});

describe('Ausrichtung', () => {
  it('Benzol liegt nach der Drehung flach in der Bildebene, Abstände bleiben', () => {
    const s = structure('benzol');
    const turned = principalAxes(s.atoms.map((a) => a.pos));
    const z = turned.map((p) => p[2]);
    expect(Math.max(...z) - Math.min(...z)).toBeLessThan(0.01);
    const d = (p: readonly number[], q: readonly number[]) =>
      Math.hypot(...p.map((v, i) => v - (q[i] ?? 0)));
    const before = d(s.atoms[0]?.pos ?? [], s.atoms[5]?.pos ?? []);
    expect(d(turned[0] ?? [], turned[5] ?? [])).toBeCloseTo(before, 6);
  });

  it('Octan liegt längs der x-Achse', () => {
    const turned = principalAxes(structure('octan').atoms.map((a) => a.pos));
    const span = (k: number) =>
      Math.max(...turned.map((p) => p[k] ?? 0)) - Math.min(...turned.map((p) => p[k] ?? 0));
    expect(span(0)).toBeGreaterThan(span(1));
    expect(span(1)).toBeGreaterThan(span(2));
  });
});
