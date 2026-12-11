import { describe, expect, it } from 'vitest';
import { elements } from '../data/elements';
import { REACTION_IDS, WEIGH_IDS } from './ids';
import {
  equationOf,
  REACTIONS,
  reactionEnthalpy,
  reactionEntropy,
  SUBSTANCES,
  substanceById,
  THERMO_SOURCES,
} from './reactions';
import {
  AVOGADRO,
  balance,
  chargeOf,
  formulaText,
  isBalanced,
  molarMassOf,
  nextStep,
  parseFormula,
  powerText,
  reduced,
  scientific,
  tally,
} from './stoich';
import { WEIGH_SUBSTANCES } from './weigh';

function reaction(id: string) {
  const r = REACTIONS.find((x) => x.id === id);
  if (!r) throw new Error(`Unbekannte Reaktion ${id}`);
  return r;
}

const massOf = (symbol: string) => {
  const e = elements.find((x) => x.symbol === symbol);
  if (!e) throw new Error(symbol);
  return e.mass;
};

describe('Formeln', () => {
  it('liest Formeln mit und ohne Klammern', () => {
    expect([...parseFormula('H2SO4')]).toEqual([
      ['H', 2],
      ['S', 1],
      ['O', 4],
    ]);
    expect(Object.fromEntries(parseFormula('Ca(OH)2'))).toEqual({ Ca: 1, O: 2, H: 2 });
    expect(Object.fromEntries(parseFormula('Al2(SO4)3'))).toEqual({ Al: 2, S: 3, O: 12 });
    expect(Object.fromEntries(parseFormula('C2H5OH'))).toEqual({ C: 2, H: 6, O: 1 });
    expect(() => parseFormula('Ca(OH2')).toThrow();
  });

  it('schreibt Formeln mit tiefgestellten Zahlen und Ladung', () => {
    expect(formulaText('H2SO4')).toBe('H₂SO₄');
    expect(formulaText('Ca', 2)).toBe('Ca²⁺');
    expect(formulaText('OH', -1)).toBe('OH⁻');
    expect(formulaText('SO4', -2)).toBe('SO₄²⁻');
    expect(formulaText('NH4', 1)).toBe('NH₄⁺');
  });

  it('rechnet molare Massen aus den Atommassen', () => {
    expect(molarMassOf('H2O', massOf)).toBeCloseTo(18.015, 2);
    expect(molarMassOf('CO2', massOf)).toBeCloseTo(44.009, 2);
    expect(molarMassOf('NaCl', massOf)).toBeCloseTo(58.44, 1);
    expect(molarMassOf('C12H22O11', massOf)).toBeCloseTo(342.3, 1);
    expect(molarMassOf('C6H12O6', massOf)).toBeCloseTo(180.16, 1);
  });

  it('kennt jedes Element der Stoffe auf der Waage', () => {
    for (const s of WEIGH_SUBSTANCES) {
      expect(molarMassOf(s.formula, massOf), s.id).toBeGreaterThan(0);
    }
    expect(new Set(WEIGH_SUBSTANCES.map((s) => s.id)).size).toBe(WEIGH_SUBSTANCES.length);
  });

  it('schreibt große Zahlen als Zehnerpotenz', () => {
    expect(AVOGADRO).toBe(6.02214076e23);
    expect(scientific(AVOGADRO)).toEqual({ mantissa: 6.022, exponent: 23 });
    expect(scientific(0.00999999)).toEqual({ mantissa: 1, exponent: -2 });
    expect(powerText(23)).toBe('10²³');
    expect(powerText(-3)).toBe('10⁻³');
  });
});

describe('Gleichungen ausgleichen', () => {
  it('findet die kleinsten Zahlen für jede Reaktion der Liste', () => {
    for (const r of REACTIONS) {
      const found = balance(equationOf(r));
      expect(found, r.id).toEqual({
        left: r.reactants.map(([n]) => n),
        right: r.products.map(([n]) => n),
      });
    }
  });

  it('zählt Atome und Ladung je Seite', () => {
    const r = REACTIONS.find((x) => x.id === 'methan');
    if (!r) throw new Error('methan');
    const eq = equationOf(r);
    expect(tally(eq, [1, 1], [1, 1])).toEqual([
      { symbol: 'C', left: 1, right: 1 },
      { symbol: 'H', left: 4, right: 2 },
      { symbol: 'O', left: 2, right: 3 },
    ]);
    expect(isBalanced(eq, [1, 2], [1, 2])).toBe(true);
    expect(isBalanced(eq, [2, 4], [2, 4])).toBe(true);
    expect(isBalanced(eq, [1, 2], [1, 1])).toBe(false);
    const ions = equationOf(reaction('calciumchlorid'));
    expect(chargeOf(ions.products, [1, 2])).toBe(0);
    expect(chargeOf(ions.products, [1, 1])).toBe(1);
    expect(isBalanced(ions, [1], [1, 1])).toBe(false);
  });

  it('schlägt vor, womit man weitermacht: O₂ und H₂ zuletzt', () => {
    const methan = equationOf(reaction('methan'));
    expect(nextStep(methan, [1, 1], [1, 1])).toMatchObject({
      symbol: 'H',
      left: 4,
      right: 2,
      single: true,
    });
    // H stimmt, jetzt fehlt nur noch Sauerstoff
    expect(nextStep(methan, [1, 1], [1, 2])).toMatchObject({ symbol: 'O', left: 2, right: 4 });
    expect(nextStep(methan, [1, 2], [1, 2])).toBeNull();
    // Rost: Eisen zuerst, dann Sauerstoff
    expect(nextStep(equationOf(reaction('rost')), [1, 1], [1])?.symbol).toBe('Fe');
  });

  it('erkennt Vielfache und Gleichungen ohne Lösung', () => {
    expect(reduced([4, 8, 4, 8])).toEqual({ coefs: [1, 2, 1, 2], factor: 4 });
    // H2 → O2 geht nie auf
    expect(
      balance({
        reactants: [{ formula: 'H2', charge: 0 }],
        products: [{ formula: 'O2', charge: 0 }],
      }),
    ).toBeNull();
  });
});

describe('Reaktionen und ihre Enthalpien', () => {
  it('nennt für jeden Stoff eine Quelle', () => {
    for (const s of SUBSTANCES) expect(THERMO_SOURCES[s.source], s.id).toBeTruthy();
    expect(new Set(SUBSTANCES.map((s) => s.id)).size).toBe(SUBSTANCES.length);
  });

  it('rechnet ΔrH jeder Reaktion aus den Bildungsenthalpien nach', () => {
    for (const r of REACTIONS) {
      expect(reactionEnthalpy(r), r.id).toBeCloseTo(r.dH, 1);
    }
    expect(new Set(REACTIONS.map((r) => r.id)).size).toBe(REACTIONS.length);
  });

  it('hat die Werte des Plans', () => {
    const dH = (id: string) => REACTIONS.find((r) => r.id === id)?.dH;
    expect(dH('knallgas')).toBeCloseTo(-571.7, 1);
    expect(dH('methan')).toBeCloseTo(-890.3, 1);
    expect((dH('octan') ?? 0) / 2).toBeCloseTo(-5470.6, 0);
    expect(dH('stickstoffmonoxid')).toBeCloseTo(180.6, 1);
    expect(dH('kuehlkompresse')).toBeCloseTo(28.1, 1);
    expect(dH('neutralisation')).toBeCloseTo(-55.8, 1);
  });

  it('rechnet Reaktionsentropien, wo alle Werte belegt sind', () => {
    const r = reaction;
    expect(reactionEntropy(r('ammoniak'))).toBeCloseTo(-198.1, 1);
    expect(reactionEntropy(r('kuehlkompresse'))).toBeCloseTo(108.7, 1);
    expect(reactionEntropy(r('distickstofftetroxid'))).toBeCloseTo(-175.7, 1);
    expect(reactionEntropy(r('propan'))).toBeNull();
    // Haber-Bosch bei 25 °C: ΔG = ΔH − TΔS, passend zu 2 · ΔfG°(NH₃) = 2 · −16,5 (OpenStax)
    const dG = r('ammoniak').dH - (298.15 * (reactionEntropy(r('ammoniak')) ?? 0)) / 1000;
    expect(dG).toBeCloseTo(-32.8, 1);
  });

  it('kennt jeden Stoff, den eine Reaktion nennt', () => {
    for (const r of REACTIONS) {
      for (const [, id] of [...r.reactants, ...r.products])
        expect(() => substanceById(id)).not.toThrow();
    }
  });

  it('stimmt mit den Kennungen für die Adressen überein', () => {
    expect(REACTION_IDS).toEqual(REACTIONS.map((r) => r.id));
    expect(WEIGH_IDS).toEqual(WEIGH_SUBSTANCES.map((s) => s.id));
  });
});
