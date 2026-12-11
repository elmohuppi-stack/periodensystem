import * as OCL from 'openchemlib';
import { describe, expect, it } from 'vitest';
import raw from '../data/molecules.json';
import { toStructure } from './builder';
import { ELECTRODE_IDS, OX_IDS, REDOX_IDS } from './ids';
import { drawingFromSmiles } from './ocl';
import {
  CELL_RESISTANCE,
  COUPLES,
  cellOf,
  combine,
  coupleById,
  depositedMass,
  electrolysisCurrent,
  FARADAY,
  halfBalanced,
  halfText,
  halvesOf,
  NERNST,
  OX_PARTICLES,
  oxidation,
  oxidationNumbers,
  oxParticleById,
  potentialAt,
  REDOX_REACTIONS,
  reactionVoltage,
  reduction,
  roman,
  ruleOxidationNumber,
  speciesText,
  type Term,
} from './redox';
import { balance } from './stoich';
import { lewisFormula, type MoleculeData, structureOf } from './structure';

function numbersOf(smiles: string, convention: 'ladungen' | 'aufweitung' = 'ladungen') {
  const d = drawingFromSmiles(OCL, smiles);
  if (!d) throw new Error(`SMILES ${smiles} nicht lesbar`);
  const symbols = d.atoms.map((a) => a.symbol);
  const lewis = lewisFormula(toStructure(d), convention);
  return { symbols, on: oxidationNumbers(symbols, lewis) };
}

/** Oxidationszahlen je Element, nach Größe sortiert und ohne Doppelte */
function byElement(smiles: string): Record<string, number[]> {
  const { symbols, on } = numbersOf(smiles);
  const out: Record<string, number[]> = {};
  symbols.forEach((s, i) => {
    const list = out[s] ?? [];
    const v = on[i] ?? 0;
    if (!list.includes(v)) list.push(v);
    out[s] = list.sort((a, b) => a - b);
  });
  return out;
}

describe('Oxidationszahlen aus der Lewis-Formel', () => {
  it.each(OX_PARTICLES.map((p) => [p.formula, p] as const))(
    '%s: Summe gleich Ladung, beide Schreibweisen gleich',
    (_, p) => {
      const a = numbersOf(p.smiles, 'ladungen');
      const b = numbersOf(p.smiles, 'aufweitung');
      expect(a.on.reduce((s, x) => s + x, 0)).toBe(p.charge);
      expect(b.on).toEqual(a.on);
      // Wasserstoff ist hier immer +I, Sauerstoff außer im Peroxid und im O₂ immer −II
      a.symbols.forEach((s, i) => {
        if (s === 'H') expect(a.on[i]).toBe(1);
      });
    },
  );

  it('ergibt für jedes Molekül der Galerie in Summe seine Ladung', () => {
    const data = raw.molecules as unknown as Record<string, MoleculeData>;
    expect(Object.keys(data).length).toBe(50);
    for (const [id, m] of Object.entries(data)) {
      const structure = structureOf(m);
      const symbols = structure.atoms.map((a) => a.symbol);
      const charge = structure.atoms.reduce((s, a) => s + a.charge, 0);
      for (const convention of ['ladungen', 'aufweitung'] as const) {
        const on = oxidationNumbers(symbols, lewisFormula(structure, convention));
        expect(
          on.reduce((s, x) => s + x, 0),
          id,
        ).toBe(charge);
        expect(on.every(Number.isInteger), id).toBe(true);
      }
    }
  });

  it('bekannte Fälle', () => {
    expect(byElement('OO')).toEqual({ O: [-1], H: [1] });
    expect(byElement('O=C=O')).toEqual({ C: [4], O: [-2] });
    expect(byElement('CCO')).toEqual({ C: [-3, -1], O: [-2], H: [1] });
    expect(byElement('CO')).toEqual({ C: [-2], O: [-2], H: [1] });
    expect(byElement('C=O')).toEqual({ C: [0], O: [-2], H: [1] });
    expect(byElement('OC=O')).toEqual({ O: [-2], C: [2], H: [1] });
    expect(byElement('CC(=O)O')).toEqual({ C: [-3, 3], O: [-2], H: [1] });
    expect(byElement('[C-]#[O+]')).toEqual({ C: [2], O: [-2] });
    expect(byElement('[NH4+]')).toEqual({ N: [-3], H: [1] });
    expect(byElement('NN')).toEqual({ N: [-2], H: [1] });
    expect(byElement('C#C')).toEqual({ C: [-1], H: [1] });
    expect(byElement('C#N')).toEqual({ C: [2], N: [-3], H: [1] });
    expect(byElement('[N]=O')).toEqual({ N: [2], O: [-2] });
    expect(byElement('O=S=O')).toEqual({ O: [-2], S: [4] });
    expect(byElement('[O-]S(=O)(=O)[O-]')).toEqual({ O: [-2], S: [6] });
    expect(byElement('O[N+](=O)[O-]')).toEqual({ O: [-2], N: [5], H: [1] });
    expect(byElement('O=O')).toEqual({ O: [0] });
    expect(byElement('S')).toEqual({ S: [-2], H: [1] });
  });

  it('stimmt mit den Schulregeln überein, wo es nur ein unbekanntes Element gibt', () => {
    const cases: [string, string, number, string][] = [
      ['O=C=O', 'CO2', 0, 'C'],
      ['[O-]S(=O)(=O)[O-]', 'SO4', -2, 'S'],
      ['O[N+](=O)[O-]', 'HNO3', 0, 'N'],
      ['[O-]C(=O)[O-]', 'CO3', -2, 'C'],
      ['[NH4+]', 'NH4', 1, 'N'],
      ['O=S=O', 'SO2', 0, 'S'],
      ['NN', 'N2H4', 0, 'N'],
    ];
    for (const [smiles, formula, charge, element] of cases) {
      const lewis = byElement(smiles)[element];
      expect(lewis).toEqual([ruleOxidationNumber(formula, charge, element)]);
    }
    expect(ruleOxidationNumber('MnO4', -1, 'Mn')).toBe(7);
    expect(ruleOxidationNumber('PbSO4', 0, 'Pb')).toBe(2);
    expect(ruleOxidationNumber('PbO2', 0, 'Pb')).toBe(4);
    expect(ruleOxidationNumber('Cl2', 0, 'Cl')).toBe(0);
    expect(ruleOxidationNumber('Fe', 3, 'Fe')).toBe(3);
  });

  it('schreibt römisch wie im Schulbuch', () => {
    expect([-3, -1, 0, 2, 6, 7].map(roman)).toEqual(['−III', '−I', '0', '+II', '+VI', '+VII']);
  });

  it('kennt jedes Teilchen genau einmal', () => {
    expect(new Set(OX_PARTICLES.map((p) => p.id)).size).toBe(OX_PARTICLES.length);
    expect(oxParticleById('ethanol')?.formula).toBe('C₂H₅OH');
    expect(OX_PARTICLES.some((p) => p.id === 'ozon')).toBe(false);
  });
});

const counts = (terms: readonly Term[]) => terms.map((x) => x.n);

describe('Halbgleichungen und Standardpotenziale', () => {
  it.each(COUPLES.map((c) => [c.label, c] as const))('%s geht in Atomen und Ladung auf', (_, c) => {
    const red = reduction(c);
    expect(halfBalanced(red, counts(red.left), counts(red.right))).toBe(true);
    const ox = oxidation(c);
    expect(halfBalanced(ox, counts(ox.left), counts(ox.right))).toBe(true);
    // Die Zahl der Elektronen folgt aus der Änderung der Oxidationszahl
    const total = (terms: readonly Term[]) =>
      terms.reduce(
        (sum, x) =>
          count(x.s, c.element) === 0
            ? sum
            : sum +
              x.n * count(x.s, c.element) * ruleOxidationNumber(x.s.formula, x.s.charge, c.element),
        0,
      );
    const change = total(c.left) - total(c.right);
    // Die beiden Teilchen, deren Zahl sich ändert, stehen in der Gleichung
    expect(c.left.some((x) => x.s.formula === c.ox.formula && x.s.charge === c.ox.charge)).toBe(
      true,
    );
    expect(c.right.some((x) => x.s.formula === c.red.formula && x.s.charge === c.red.charge)).toBe(
      true,
    );
    expect(change).toBe(c.z);
  });

  it('ist nach E° geordnet und hat die Werte aus Tabelle L1', () => {
    const e = COUPLES.map((c) => c.e0);
    expect([...e].sort((a, b) => a - b)).toEqual(e);
    expect(coupleById('zn')?.e0).toBe(-0.7618);
    expect(coupleById('cu')?.e0).toBe(0.337);
    expect(coupleById('h2')?.e0).toBe(0);
    expect(new Set(COUPLES.map((c) => c.id)).size).toBe(COUPLES.length);
  });

  it('schreibt Teilchen und Halbgleichungen', () => {
    expect(speciesText({ formula: 'SO4', charge: -2 })).toBe('SO₄²⁻');
    expect(speciesText({ formula: 'H3O', charge: 1 })).toBe('H₃O⁺');
    const mno4 = coupleById('mno4');
    if (!mno4) throw new Error('fehlt');
    expect(halfText(reduction(mno4))).toBe('MnO₄⁻ + 8 H₃O⁺ + 5 e⁻ → Mn²⁺ + 12 H₂O');
  });
});

function count(s: { formula: string }, element: string): number {
  const m = s.formula.match(new RegExp(`${element}(\\d*)(?![a-z])`));
  return m ? Number(m[1] || 1) : 0;
}

/** Plan 7.5: ΔE auf zwei Stellen */
const VOLTAGES: Record<string, number> = {
  daniell: 1.1,
  eisennagel: 0.78,
  silberbaum: 0.46,
  magnesium: 2.37,
  natrium: 1.88,
  halogene: 0.82,
  brennstoffzelle: 1.23,
  rost: 0.85,
  permanganat: 0.74,
  bleiakku: 2.04,
  kupferchlorid: -1.02,
  'wasser-elektrolyse': -1.23,
};

const asMap = (terms: readonly Term[]) =>
  Object.fromEntries(terms.map((x) => [`${x.s.formula}|${x.s.charge}`, x.n]));

describe('Redoxreaktionen', () => {
  it.each(REDOX_REACTIONS.map((x) => [x.name, x] as const))(
    '%s: Atome, Ladung, Elektronen und ΔE',
    (_, x) => {
      // Die Gleichung des Plans geht auf und hat die kleinsten Zahlen
      const eq = { reactants: x.left.map((y) => y.s), products: x.right.map((y) => y.s) };
      expect(balance(eq)).toEqual({ left: counts(x.left), right: counts(x.right) });
      // Aus den Halbgleichungen folgt genau sie: Elektronen gekürzt
      const h = halvesOf(x);
      expect(h.fOx * h.anode.z).toBe(h.fRed * h.cathode.z);
      const net = combine(h.oxidation, h.fOx, h.reduction, h.fRed);
      expect(net.left.some((y) => y.s.formula === '')).toBe(false);
      expect(net.right.some((y) => y.s.formula === '')).toBe(false);
      expect(asMap(net.left)).toEqual(asMap(x.left));
      expect(asMap(net.right)).toEqual(asMap(x.right));
      // ΔE aus Tabelle L1
      expect(Number(reactionVoltage(x).toFixed(2))).toBe(VOLTAGES[x.id]);
    },
  );

  it('enthält jede Reaktion des Plans', () => {
    expect(REDOX_REACTIONS.map((x) => x.id).sort()).toEqual(Object.keys(VOLTAGES).sort());
  });
});

describe('Zellen, Nernst und Faraday', () => {
  const cu = coupleById('cu');
  const zn = coupleById('zn');
  const h2 = coupleById('h2');
  if (!cu || !zn || !h2) throw new Error('Paare fehlen');

  it('rechnet den Nernst-Faktor aus SI-Konstanten', () => {
    expect(NERNST).toBeCloseTo(0.05916, 5);
    expect(FARADAY).toBe(96485.33212);
  });

  it('Daniell: Zink ist die Anode, 1,10 V', () => {
    const c = cellOf(cu, zn);
    expect(c.anode.id).toBe('zn');
    expect(c.cathode.id).toBe('cu');
    expect(c.voltage).toBeCloseTo(1.0988, 4);
  });

  it('Konzentrationszelle aus zweimal Kupfer', () => {
    const c = cellOf(cu, cu, 1, 0.001);
    expect(c.voltage).toBeCloseTo((3 * NERNST) / 2, 6);
    expect(c.eAnode).toBeLessThan(c.eCathode);
    expect(cellOf(cu, cu).voltage).toBe(0);
  });

  it('Wasserstoff hängt am pH-Wert', () => {
    expect(potentialAt(h2, 1e-7)).toBeCloseTo(-7 * NERNST, 6);
    expect(potentialAt(coupleById('cl2') ?? h2, 0.01)).toBe(1.35827);
  });

  it('Faraday: 1 A eine Stunde lang scheidet 1,19 g Kupfer ab', () => {
    expect(depositedMass(1, 3600, 63.546, 2)).toBeCloseTo(1.1855, 3);
  });

  it('Elektrolyse: unter der Zersetzungsspannung fließt kein Strom', () => {
    expect(electrolysisCurrent(1, 1.02)).toBe(0);
    expect(electrolysisCurrent(3.02, 1.02)).toBeCloseTo(2 / CELL_RESISTANCE, 10);
  });
});

describe('Kennungen der Adressen', () => {
  it('stimmen mit den Listen überein', () => {
    expect([...OX_IDS]).toEqual(OX_PARTICLES.map((p) => p.id));
    expect([...REDOX_IDS]).toEqual(REDOX_REACTIONS.map((x) => x.id));
    for (const id of ELECTRODE_IDS) expect(coupleById(id)?.metal, id).toBeDefined();
    // Jede Elektrode mit eigenem Metall, nach E° geordnet
    const e = ELECTRODE_IDS.map((id) => coupleById(id)?.e0 ?? 0);
    expect([...e].sort((a, b) => a - b)).toEqual(e);
  });
});
