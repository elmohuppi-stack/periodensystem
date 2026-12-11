import * as OCL from 'openchemlib';
import { beforeAll, describe, expect, it } from 'vitest';
import { elements } from '../data/elements';
import { type Drawing, summarize } from './builder';
import { PARTICLE_IDS, TASK_IDS } from './ids';
import { drawingFromSmiles, fold, keyOf } from './ocl';
import { PARTICLES } from './particles';
import { bondDipoles, isPolar, potentialAt } from './polarity';
import { conditionMet, formMatches, settled, TASKS } from './tasks';
import { electronsAfterStep4, formalCharge, PAULING, planLewis } from './trainer';
import {
  centers,
  domainDirections,
  SHAPE_EXAMPLES,
  shapeAt,
  shapeFor,
  smallestBondAngle,
} from './vsepr';

function draw(smiles: string): Drawing {
  const d = drawingFromSmiles(OCL, smiles);
  if (!d) throw new Error(`${smiles} lässt sich nicht bauen`);
  return d;
}

/** Das einzige Atom mit mindestens zwei Partnern, oder das erste schwere */
function centerOf(d: Drawing): number {
  const c = centers(d).filter((i) => d.atoms[i]?.symbol !== 'H');
  return c[0] ?? d.atoms.findIndex((a) => a.symbol !== 'H');
}

const en = (symbol: string) => elements.find((e) => e.symbol === symbol)?.electronegativity ?? null;

describe('Gestalt nach dem EPA-Modell', () => {
  const cases: [string, string, string][] = [
    ['O', 'gewinkelt', 'tetraedrisch'],
    ['N', 'trigonal-pyramidal', 'tetraedrisch'],
    ['C', 'tetraedrisch', 'tetraedrisch'],
    ['O=C=O', 'linear', 'linear'],
    ['FB(F)F', 'trigonal-planar', 'trigonal-planar'],
    ['O=S=O', 'gewinkelt', 'trigonal-planar'],
    ['C#N', 'linear', 'linear'],
    ['C=O', 'trigonal-planar', 'trigonal-planar'],
    ['[OH3+]', 'trigonal-pyramidal', 'tetraedrisch'],
    ['[NH4+]', 'tetraedrisch', 'tetraedrisch'],
    ['ClP(Cl)(Cl)(Cl)Cl', 'trigonal-bipyramidal', 'trigonal-bipyramidal'],
    ['FS(F)(F)(F)(F)F', 'oktaedrisch', 'oktaedrisch'],
  ];
  it.each(cases)('%s ist %s', (smiles, shape, base) => {
    const d = draw(smiles);
    const info = shapeAt(d, centerOf(d));
    expect(info?.shape).toBe(shape);
    expect(info?.base).toBe(base);
  });

  it('gibt der Schreibweise mit Formalladungen dieselbe Gestalt (SO₂)', () => {
    const d = draw('O=[S+][O-]');
    expect(shapeAt(d, centerOf(d))?.shape).toBe('gewinkelt');
  });

  it('zählt ein ungepaartes Elektron als Bereich (NO₂ ist gewinkelt)', () => {
    // N mit 5 Valenzelektronen, zwei Doppelbindungen: ein Elektron bleibt. Von Hand gebaut,
    // weil OpenChemLib O=[N]=O als Nitroverbindung liest
    const d: Drawing = {
      atoms: [
        { symbol: 'N', x: 0, y: 0, charge: 0 },
        { symbol: 'O', x: 1, y: 0, charge: 0 },
        { symbol: 'O', x: -1, y: 0, charge: 0 },
      ],
      bonds: [
        { a: 0, b: 1, order: 2 },
        { a: 0, b: 2, order: 2 },
      ],
    };
    expect(shapeAt(d, 0)?.shape).toBe('gewinkelt');
  });

  it('stellt die Luftballons richtig: Wasser 104,5°, Ammoniak um 107°, Grundformen ideal', () => {
    const angle = (b: number, l: number) => smallestBondAngle(domainDirections(b, l)) ?? 0;
    expect(angle(2, 2)).toBeCloseTo(104.5, 0);
    expect(angle(3, 1)).toBeGreaterThan(106);
    expect(angle(3, 1)).toBeLessThan(108);
    expect(angle(4, 0)).toBeCloseTo(109.47, 1);
    expect(angle(3, 0)).toBeCloseTo(120, 5);
    expect(angle(2, 0)).toBeCloseTo(180, 5);
    expect(angle(6, 0)).toBeCloseTo(90, 5);
    expect(angle(5, 0)).toBeCloseTo(90, 5);
    // XeF₄: die Bindungen bleiben im Quadrat, XeF₂: gestreckt, SF₄: eine Wippe mit fast 180° axial
    expect(angle(4, 2)).toBeCloseTo(90, 5);
    expect(angle(2, 3)).toBeCloseTo(180, 5);
    const seesaw = domainDirections(4, 1).filter((d) => d.kind === 'bindung');
    const [ax1, ax2] = seesaw;
    const cos = (ax1?.dir ?? [0, 0, 0]).reduce((s, x, k) => s + x * (ax2?.dir[k] ?? 0), 0);
    expect((Math.acos(cos) * 180) / Math.PI).toBeGreaterThan(170);
  });

  it('kennt alle Kombinationen der Luftballons und hat zu jeder ein Beispiel', () => {
    for (let domains = 2; domains <= 6; domains += 1) {
      for (let lone = 0; lone <= Math.min(3, domains - 2); lone += 1) {
        const bonded = domains - lone;
        if (domains === 6 && lone > 2) continue;
        const s = shapeFor(bonded, lone);
        expect(s, `${bonded}/${lone}`).not.toBeNull();
        expect(SHAPE_EXAMPLES[`${bonded}/${lone}`], `${bonded}/${lone}`).toBeDefined();
      }
    }
  });
});

describe('Polarität als Pfeile', () => {
  beforeAll(() => {
    OCL.Resources.registerFromNodejs();
  });

  function polarity(smiles: string): boolean {
    const folded = fold(OCL, draw(smiles));
    if (!folded) throw new Error(`${smiles} faltet nicht`);
    return isPolar(bondDipoles(folded.atoms, folded.bonds, en));
  }

  it.each(['O=C=O', 'C', 'ClC(Cl)(Cl)Cl', 'FB(F)F'])('%s ist unpolar', (smiles) => {
    expect(polarity(smiles)).toBe(false);
  });

  it.each(['O', 'N', 'Cl', 'ClCCl'])('%s ist polar', (smiles) => {
    expect(polarity(smiles)).toBe(true);
  });

  it('lässt den Pfeil zum Atom mit der höheren Elektronegativität zeigen', () => {
    const [d] = bondDipoles(
      [
        { symbol: 'H', pos: [0, 0, 0] },
        { symbol: 'Cl', pos: [1.27, 0, 0] },
      ],
      [{ a: 0, b: 1 }],
      en,
    );
    expect(d?.from).toBe(0);
    expect(d?.to).toBe(1);
    expect(d?.vector[0]).toBeCloseTo(0.96, 2);
  });

  it('rechnet das Potenzial: negativ nahe der negativen Ladung', () => {
    const charges = [
      { pos: [0, 0, 0] as const, charge: -0.8 },
      { pos: [1, 0, 0] as const, charge: 0.4 },
    ];
    expect(potentialAt([-1.5, 0, 0], charges)).toBeLessThan(0);
    expect(potentialAt([2.5, 0, 0], charges)).toBeGreaterThan(-0.4);
  });

  it('nutzt dieselben Werte wie das Periodensystem', () => {
    for (const [symbol, value] of Object.entries(PAULING)) {
      expect(en(symbol), symbol).toBeCloseTo(value, 2);
    }
  });
});

describe('Teilchen des Trainers', () => {
  it('hat rund 30 Teilchen in zwei Tiefen', () => {
    expect(PARTICLES.length).toBeGreaterThanOrEqual(28);
    expect(new Set(PARTICLES.map((p) => p.id)).size).toBe(PARTICLES.length);
  });

  it.each(PARTICLES.map((p) => [p.formula, p] as const))(
    '%s: Valenzelektronen, Ladung, Zentralatom und Gestalt stimmen',
    (_, p) => {
      const d = draw(p.smiles);
      const plan = planLewis(d, 'ladungen');
      expect(plan.total).toBe(p.electrons);
      expect(d.atoms.reduce((s, a) => s + a.charge, 0)).toBe(p.charge);
      // Jedes Teilchen lässt sich nach den Regeln bauen
      expect(settled(d)).toBe(true);
      if (p.center) expect(plan.center).not.toBeNull();
      if (p.center) {
        const i = plan.center ?? -1;
        expect(d.atoms[i]?.symbol).toBe(p.center.symbol);
        const s = shapeAt(d, i);
        expect(s?.bonded).toBe(p.center.bonded);
        expect(s?.lone).toBe(p.center.lone);
        expect(s?.shape).toBe(p.center.shape);
      }
    },
  );

  it.each(PARTICLES.map((p) => [p.formula, p] as const))(
    '%s: Die Schritte des Trainers gehen auf',
    (_, p) => {
      const d = draw(p.smiles);
      for (const convention of ['ladungen', 'aufweitung'] as const) {
        const plan = planLewis(d, convention);
        // Schritt 3 und 4: keine Elektronen verloren
        const distributed =
          2 * plan.sigma +
          plan.pairs.reduce((s, x) => s + 2 * x, 0) +
          plan.unpaired.reduce((s, x) => s + x, 0);
        expect(distributed).toBe(plan.total);
        // Das Ergebnis hat genauso viele Elektronen
        const result =
          plan.target.bonds.reduce((s, b) => s + 2 * b.order, 0) +
          plan.target.lonePairs.reduce((s, x) => s + 2 * x, 0);
        expect(result).toBe(plan.total);
        // Formalladungen aus der Formel ergeben die Ladung des Teilchens
        const charges = d.atoms.map((a, i) =>
          formalCharge(
            a.symbol,
            plan.target.lonePairs[i] ?? 0,
            plan.target.bonds.reduce((s, b) => s + (b.a === i || b.b === i ? b.order : 0), 0),
          ),
        );
        expect(charges.reduce((s, q) => s + q, 0)).toBe(p.charge);
        expect(charges).toEqual(plan.target.charges.map((q) => q));
        // Wer nach Schritt 4 kein Oktett hat, bekommt in Schritt 5 eine Mehrfachbindung; mit
        // erweitertem Oktett kommen auch ohne Mangel Doppelbindungen dazu (SO₄²⁻)
        if (plan.multiples > 0 && convention === 'ladungen') {
          expect(plan.lacking.length).toBeGreaterThan(0);
        }
        for (const i of plan.lacking) {
          expect(electronsAfterStep4(plan, d, i)).toBeLessThan(8);
        }
      }
    },
  );

  it('fragt nach dem Zentralatom nur, wo es eines gibt', () => {
    const plan = (smiles: string) => planLewis(draw(smiles), 'ladungen');
    expect(plan('O').centerOptions.sort()).toEqual(['H', 'O']);
    expect(plan('O=S=O').centerOptions.sort()).toEqual(['O', 'S']);
    expect(plan('OO').center).toBeNull();
    expect(plan('Cl').center).toBeNull();
    expect(plan('[O-][O+]=O').centerOptions).toEqual([]);
  });

  it('nennt die Zahlen der Schulbücher für SO₂', () => {
    const d = draw('O=S=O');
    const strict = planLewis(d, 'ladungen');
    expect(strict.total).toBe(18);
    expect(strict.afterSingles).toBe(14);
    expect(strict.multiples).toBe(1);
    expect(planLewis(d, 'aufweitung').multiples).toBe(2);
  });
});

describe('Kennungen für die Adressen', () => {
  it('stimmen mit den Aufgaben und Teilchen überein', () => {
    expect(TASK_IDS).toEqual(TASKS.map((t) => t.id));
    expect(PARTICLE_IDS).toEqual(PARTICLES.map((p) => p.id));
  });
});

describe('Bauaufgaben', () => {
  it('jedes Ziel lässt sich bauen und hat einen eigenen Schlüssel', () => {
    for (const task of TASKS) {
      for (const target of task.targets ?? []) {
        const d = draw(target.smiles);
        expect(settled(d), `${task.id}: ${target.name}`).toBe(true);
        expect(keyOf(OCL, d).length).toBeGreaterThan(3);
      }
    }
    const keys = TASKS.flatMap((x) =>
      (x.targets ?? []).filter((y) => !y.form).map((y) => keyOf(OCL, draw(y.smiles))),
    );
    expect(new Set(keys).size).toBe(keys.length);
  });

  it('unterscheidet die beiden Schreibweisen der Schwefelsäure', () => {
    const task = TASKS.find((x) => x.id === 'schwefelsaeure');
    const [expanded, charged] = task?.targets ?? [];
    if (!expanded || !charged) throw new Error('Ziele fehlen');
    const a = draw('OS(=O)(=O)O');
    const b = draw('O[S+2]([O-])([O-])O');
    expect(keyOf(OCL, a)).toBe(keyOf(OCL, b));
    expect(formMatches(expanded, a)).toBe(true);
    expect(formMatches(charged, a)).toBe(false);
    expect(formMatches(charged, b)).toBe(true);
  });

  it('prüft die Bedingungen', () => {
    expect(conditionMet('dreifach', draw('C#C'))).toBe(true);
    expect(conditionMet('dreifach', draw('C=C'))).toBe(false);
    expect(conditionMet('c2o1', draw('CC=O'))).toBe(true);
    expect(conditionMet('c2o1', draw('CCCO'))).toBe(false);
    expect(conditionMet('o-drei', draw('[OH3+]'))).toBe(true);
    expect(conditionMet('o-drei', draw('O'))).toBe(false);
  });

  it('unterscheidet CO mit Oktett von CO ohne', () => {
    const near = draw('[C]=O');
    expect(near.atoms).toHaveLength(2);
    expect(summarize(near).open).toEqual([0]);
    expect(keyOf(OCL, draw('[C-]#[O+]'))).not.toBe(keyOf(OCL, near));
    expect(keyOf(OCL, near)).not.toBe(keyOf(OCL, draw('C=O')));
    expect(summarize(draw('[C-]#[O+]')).deficient).toEqual([]);
  });
});
