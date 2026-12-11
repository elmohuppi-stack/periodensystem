import { describe, expect, it } from 'vitest';
import { elements } from '../data/elements';
import raw from '../data/molecules.json';
import {
  account,
  BOND_ENTHALPY,
  boltzmannShare,
  bondEnthalpy,
  bondKey,
  bondLabel,
  dissolving,
  gibbs,
  HILLS,
  hillEnthalpy,
  KONTO_IDS,
  KONTO_MOLECULES,
  mapAtoms,
  PEROXIDE_BARRIERS,
  rateFactor,
  SOLUTES,
  temperatureChange,
  turningPoint,
  warmerFactor,
} from './energy';
import { CATALYST_IDS, HILL_REACTION_IDS, KONTO_REACTION_IDS, SOLUTE_IDS } from './ids';
import { reactionById } from './reactions';

const massOf = (symbol: string) => elements.find((e) => e.symbol === symbol)?.mass ?? 0;
const molecules = raw.molecules as unknown as Record<
  string,
  { atoms: [string, ...number[]][]; bonds: number[][] }
>;

describe('Bindungsenthalpien', () => {
  it('stehen wie bei OpenStax in der Tabelle', () => {
    expect(BOND_ENTHALPY.size).toBe(68);
    expect(bondEnthalpy(bondKey('O', 'H', 1))).toBe(464);
    expect(bondEnthalpy(bondKey('H', 'O', 1))).toBe(464);
    expect(bondEnthalpy('C=O')).toBe(741);
    expect(bondEnthalpy('N#N')).toBe(946);
    expect(bondEnthalpy('O=O')).toBe(498);
    expect(() => bondEnthalpy('Xe-Xe')).toThrow();
  });

  it('heißen wie im Schulbuch', () => {
    expect(bondLabel('H-O')).toBe('O–H');
    expect(bondLabel('C-H')).toBe('C–H');
    expect(bondLabel('Cl-H')).toBe('H–Cl');
    expect(bondLabel('H-H')).toBe('H–H');
    expect(bondLabel('C=O')).toBe('C=O');
    expect(bondLabel('N#N')).toBe('N≡N');
  });

  it('passen zu den Strukturen der Galerie', () => {
    for (const { molecule, bonds } of Object.values(KONTO_MOLECULES)) {
      const data = molecules[molecule];
      expect(data, molecule).toBeDefined();
      if (!data) continue;
      const counts = new Map<string, number>();
      for (const [a, b, order] of data.bonds) {
        const key = bondKey(
          data.atoms[a as number]?.[0] as string,
          data.atoms[b as number]?.[0] as string,
          order as 1 | 2 | 3,
        );
        counts.set(key, (counts.get(key) ?? 0) + 1);
      }
      expect(Object.fromEntries(counts), molecule).toEqual(Object.fromEntries(bonds));
    }
  });
});

describe('Energiekonto', () => {
  it('gibt die Tabelle des Plans wieder (7.4)', () => {
    const plan: Record<string, [number, number]> = {
      knallgas: [-486, -483.7],
      chlorwasserstoff: [-185, -184.6],
      ammoniak: [-86, -91.9],
      hydrierung: [-128, -136.5],
      elektrolyse: [486, 483.7],
      methan: [-682, -802.3],
      propan: [-1658, -2043.1],
      kohlenmonoxid: [-306, -566.0],
    };
    expect(Object.keys(plan).sort()).toEqual([...KONTO_IDS].sort());
    for (const [id, [estimate, measured]] of Object.entries(plan)) {
      const a = account(id);
      expect(a.estimate, id).toBe(estimate);
      expect(a.measured, id).toBeCloseTo(measured, 0);
    }
  });

  it('bucht Brechen als Kosten und Knüpfen als Gewinn', () => {
    const a = account('knallgas');
    expect(a.broken).toEqual([
      { key: 'H-H', count: 2, enthalpy: 436 },
      { key: 'O=O', count: 1, enthalpy: 498 },
    ]);
    expect(a.formed).toEqual([{ key: 'H-O', count: 4, enthalpy: 464 }]);
    expect(a.cost).toBe(1370);
    expect(a.gain).toBe(1856);
    expect(a.measuredLiquid).toBeCloseTo(-571.66, 1);
    expect(account('ammoniak').measuredLiquid).toBeNull();
  });

  it('kennt für jede Reaktion alle Moleküle', () => {
    for (const id of KONTO_IDS) {
      const r = reactionById(id);
      expect(r, id).toBeDefined();
      for (const [, s] of [...(r?.reactants ?? []), ...(r?.products ?? [])]) {
        expect(KONTO_MOLECULES[s], `${id}: ${s}`).toBeDefined();
      }
    }
  });
});

describe('Atome zuordnen', () => {
  it('schickt jedes Atom zu einem gleichen, keines doppelt', () => {
    const from = [
      { symbol: 'H', pos: [0, 0, 0] as const },
      { symbol: 'H', pos: [1, 0, 0] as const },
      { symbol: 'O', pos: [5, 0, 0] as const },
    ];
    const to = [
      { symbol: 'O', pos: [0, 0, 0] as const },
      { symbol: 'H', pos: [4.8, 0, 0] as const },
      { symbol: 'H', pos: [0.2, 0, 0] as const },
    ];
    const map = mapAtoms(from, to);
    expect(map).toEqual([2, 1, 0]);
    expect(new Set(map).size).toBe(3);
  });

  it('meldet, wenn die Atome nicht aufgehen', () => {
    expect(() =>
      mapAtoms([{ symbol: 'H', pos: [0, 0, 0] }], [{ symbol: 'O', pos: [0, 0, 0] }]),
    ).toThrow();
  });
});

describe('Der Berg dazwischen', () => {
  it('rechnet wie LibreTexts: Iodid macht 1877-mal so schnell (300 K)', () => {
    const [ohne, iodid, katalase] = PEROXIDE_BARRIERS.map((b) => b.ea) as [number, number, number];
    // LibreTexts rechnet mit R = 8,314; hier genauer, darum ±2
    expect(Math.abs(rateFactor(ohne, iodid, 300) - 1877)).toBeLessThan(2);
    expect(rateFactor(ohne, katalase)).toBeGreaterThan(1e11);
    expect(rateFactor(ohne, ohne)).toBe(1);
  });

  it('zeigt die Regel: 10 Grad wärmer, zwei- bis dreimal so schnell', () => {
    const f = warmerFactor(75.3, 298.15, 308.15);
    expect(f).toBeGreaterThan(2);
    expect(f).toBeLessThan(3);
  });

  it('lässt nur wenige Stöße über den Pass', () => {
    expect(boltzmannShare(75.3)).toBeLessThan(1e-13);
    expect(boltzmannShare(0)).toBe(1);
  });

  it('kennt die Enthalpie jeder Reaktion, H₂O₂ je Molekül', () => {
    const [peroxide] = HILLS;
    expect(peroxide && hillEnthalpy(peroxide)).toBeCloseTo(-98.0, 0);
    for (const h of HILLS) expect(Number.isFinite(hillEnthalpy(h))).toBe(true);
    expect(HILLS.filter((h) => h.measured).map((h) => h.id)).toEqual(['wasserstoffperoxid']);
  });
});

describe('Kühlkompresse', () => {
  it('rechnet ΔG wie im Plan: Ammoniumnitrat löst sich trotz ΔH > 0', () => {
    const d = dissolving('ammoniumnitrat', massOf);
    expect(d.dH).toBeCloseTo(28.1, 1);
    expect(d.dS).toBeCloseTo(108.7, 1);
    expect(gibbs(d.dH, d.dS)).toBeLessThan(0);
    // unter rund −15 °C würde es sich nach diesem Modell nicht mehr lösen
    expect(turningPoint(d.dH, d.dS)).toBeCloseTo(258.4, 0);
  });

  it('macht kalt und warm, in sinnvoller Größe', () => {
    const cold = temperatureChange(dissolving('ammoniumnitrat', massOf), 10);
    const warm = temperatureChange(dissolving('calciumchlorid', massOf), 10);
    const hot = temperatureChange(dissolving('natriumhydroxid', massOf), 10);
    expect(cold).toBeLessThan(-5);
    expect(cold).toBeGreaterThan(-10);
    expect(warm).toBeGreaterThan(10);
    expect(hot).toBeGreaterThan(warm);
    expect(Math.abs(temperatureChange(dissolving('kochsalz', massOf), 10))).toBeLessThan(2);
  });

  it('kennt für jedes Salz Enthalpie und Entropie', () => {
    for (const s of SOLUTES) {
      const d = dissolving(s.id, massOf);
      expect(Number.isFinite(d.dH) && Number.isFinite(d.dS) && d.M > 0, s.id).toBe(true);
    }
  });

  it('dreht das Vorzeichen nur, wenn ΔH und ΔS gleich gerichtet sind', () => {
    expect(turningPoint(-44.4, 16.9)).toBeNull();
    expect(turningPoint(10, 20)).toBe(500);
    expect(turningPoint(-10, -20)).toBe(500);
  });
});

describe('Kennungen für die Adressen', () => {
  it('stimmen mit den Listen überein', () => {
    expect(KONTO_REACTION_IDS).toEqual([...KONTO_IDS]);
    expect(HILL_REACTION_IDS).toEqual(HILLS.map((h) => h.id));
    expect(CATALYST_IDS).toEqual(PEROXIDE_BARRIERS.map((b) => b.id));
    expect(SOLUTE_IDS).toEqual(SOLUTES.map((s) => s.id));
  });
});
