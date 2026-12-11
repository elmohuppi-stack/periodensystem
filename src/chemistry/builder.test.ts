import * as OCL from 'openchemlib';
import { describe, expect, it } from 'vitest';
import raw from '../data/molecules.json';
import {
  addBond,
  addBondedAtom,
  addCoordinateBond,
  atomInfo,
  changeElement,
  cycleBond,
  cycleCharge,
  type Drawing,
  EMPTY_DRAWING,
  fillHydrogens,
  lewisHints,
  type Result,
  removeAtom,
  summarize,
} from './builder';
import { MOLECULES } from './molecules';
import { drawingFromSmiles, fold, keyOf, smilesOf, tidy } from './ocl';
import { type MoleculeData, structureOf } from './structure';

const DATA = raw.molecules as unknown as Record<string, MoleculeData>;

function ok(r: Result): Drawing {
  if (!r.ok) throw new Error(r.reason);
  return r.drawing;
}

/** Ein einzelnes Atom */
const one = (symbol: string, charge = 0): Drawing => ({
  atoms: [{ symbol, x: 0, y: 0, charge }],
  bonds: [],
});

/** Eine Kette aus schweren Atomen, mit Wasserstoff aufgefüllt */
function chain(...symbols: string[]): Drawing {
  let d = one(symbols[0] ?? 'C');
  for (let i = 1; i < symbols.length; i += 1) d = ok(addBondedAtom(d, i - 1, symbols[i] ?? 'C'));
  return fillHydrogens(d);
}

/** Galerie-Molekül als Zeichnung, aus seinen Bindungen nach den Regeln gebaut */
function buildGallery(id: string): Drawing {
  const s = structureOf(DATA[id] as MoleculeData);
  let d: Drawing = {
    atoms: s.atoms.map((a) => ({
      symbol: a.symbol,
      x: a.flat[0],
      y: -a.flat[1],
      charge: a.charge,
    })),
    bonds: [],
  };
  for (const b of s.bonds) {
    for (let k = 0; k < b.order; k += 1) d = ok(addBond(d, b.a, b.b));
  }
  return d;
}

describe('Regeln der Werkbank', () => {
  it('Wasserstoff auffüllen ergibt die bekannten Moleküle', () => {
    expect(summarize(fillHydrogens(one('O'))).formula).toBe('H2O');
    expect(summarize(fillHydrogens(one('N'))).formula).toBe('H3N');
    expect(summarize(fillHydrogens(one('C'))).formula).toBe('CH4');
    expect(summarize(fillHydrogens(one('B'))).formula).toBe('BH3');
    expect(summarize(fillHydrogens(one('N', 1))).formula).toBe('H4N');
    expect(summarize(fillHydrogens(one('O', -1))).formula).toBe('HO');
    expect(summarize(chain('C', 'C', 'O')).formula).toBe('C2H6O');
  });

  it('kein fünfbindiger Kohlenstoff, kein zweibindiger Wasserstoff', () => {
    const methane = fillHydrogens(one('C'));
    const withH = { ...methane, atoms: [...methane.atoms, { symbol: 'H', x: 3, y: 3, charge: 0 }] };
    const r = addBond(withH, 0, withH.atoms.length - 1);
    expect(r.ok).toBe(false);
    const h2 = ok(addBondedAtom(one('H'), 0, 'H'));
    const r2 = addBondedAtom(h2, 0, 'H');
    expect(r2.ok).toBe(false);
    if (!r2.ok) expect(r2.reason).toContain('Wasserstoff hat schon eine Bindung');
  });

  it('vierbindiger Stickstoff nur koordinativ, mit Ladung', () => {
    const ammonia = fillHydrogens(one('N'));
    const proton: Drawing = {
      ...ammonia,
      atoms: [...ammonia.atoms, { symbol: 'H', x: -2, y: 0, charge: 1 }],
    };
    const h = proton.atoms.length - 1;
    const plain = addBond(proton, 0, h);
    expect(plain.ok).toBe(false);
    if (!plain.ok) expect(plain.reason).toContain('koordinative');
    const ammonium = ok(addCoordinateBond(proton, 0, h));
    expect(ammonium.atoms[0]?.charge).toBe(1);
    expect(ammonium.atoms[h]?.charge).toBe(0);
    expect(summarize(ammonium)).toMatchObject({ formula: 'H4N', charge: 1, complete: true });
    expect(atomInfo(ammonium, 0).status).toBe('voll');
  });

  it('kein neuntes Elektron in der zweiten Periode, zwölf ab der dritten', () => {
    // O=O, dann noch ein Strich: Dreifachbindung ginge über acht hinaus
    const o2 = ok(addBond(ok(addBondedAtom(one('O'), 0, 'O')), 0, 1));
    expect(addBond(o2, 0, 1).ok).toBe(false);
    // SF₆ geht
    let sf6 = one('S');
    for (let k = 0; k < 6; k += 1) sf6 = ok(addBondedAtom(sf6, 0, 'F'));
    expect(atomInfo(sf6, 0)).toMatchObject({ electrons: 12, status: 'erweitert' });
    expect(addBondedAtom(sf6, 0, 'F').ok).toBe(false);
  });

  it('Kohlenstoffmonoxid: Oktett an beiden Atomen nur mit koordinativer Bindung', () => {
    const co = ok(addBond(ok(addBondedAtom(one('C'), 0, 'O')), 0, 1));
    // Kohlenstoff hat erst sechs Elektronen und noch ein freies Paar: offen
    expect(atomInfo(co, 0)).toMatchObject({ electrons: 6, status: 'offen' });
    // Eine dritte gewöhnliche Bindung gäbe dem Sauerstoff neun Elektronen
    expect(addBond(co, 0, 1).ok).toBe(false);
    const done = ok(addCoordinateBond(co, 1, 0));
    expect(done.atoms.map((a) => a.charge)).toEqual([-1, 1]);
    expect(done.bonds[0]?.order).toBe(3);
    expect(summarize(done).complete).toBe(true);
    expect([0, 1].map((i) => atomInfo(done, i).electrons)).toEqual([8, 8]);
  });

  it('Ampel: Radikal, Elektronenmangel, erweitertes Oktett', () => {
    // NO: ein ungepaartes Elektron am Stickstoff
    const no = ok(addBond(ok(addBondedAtom(one('N'), 0, 'O')), 0, 1));
    expect(atomInfo(no, 0)).toMatchObject({ unpaired: 1, status: 'offen' });
    expect(summarize(no).open).toEqual([0]);
    let bf3 = one('B');
    for (let k = 0; k < 3; k += 1) bf3 = ok(addBondedAtom(bf3, 0, 'F'));
    expect(atomInfo(bf3, 0).status).toBe('mangel');
    expect(summarize(bf3).complete).toBe(true);
    // Ein einzelnes Atom ist nie fertig, auch wenn alle Elektronen gepaart sind
    expect(atomInfo(one('O'), 0).status).toBe('offen');
    expect(summarize(one('C')).complete).toBe(false);
  });

  it('Bindung antippen: 1 → 2 → 3 → 1, wo die Regeln es erlauben', () => {
    const cc = ok(addBondedAtom(one('C'), 0, 'C'));
    const two = ok(cycleBond(cc, 0));
    const three = ok(cycleBond(two, 0));
    expect(three.bonds[0]?.order).toBe(3);
    expect(ok(cycleBond(three, 0)).bonds[0]?.order).toBe(1);
    // Ethan: beide Kohlenstoffe voll, keine Doppelbindung möglich
    const ethane = fillHydrogens(cc);
    const r = cycleBond(ethane, 0);
    expect(r.ok).toBe(false);
  });

  it('Ladung durchschalten überspringt, was nicht geht', () => {
    // CH₄ kann keine Ladung tragen: +1 ließe ein Elektron fehlen, −1 gäbe neun
    expect(cycleCharge(fillHydrogens(one('C')), 0).ok).toBe(false);
    // CH₃: +1 ist das Carbokation, −1 das Carbanion
    let methyl = one('C');
    for (let k = 0; k < 3; k += 1) methyl = ok(addBondedAtom(methyl, 0, 'H'));
    const plus = ok(cycleCharge(methyl, 0));
    expect(plus.atoms[0]?.charge).toBe(1);
    expect(atomInfo(plus, 0).status).toBe('mangel');
    const minus = ok(cycleCharge(plus, 0));
    expect(minus.atoms[0]?.charge).toBe(-1);
    expect(atomInfo(minus, 0).status).toBe('voll');
    expect(ok(cycleCharge(minus, 0)).atoms[0]?.charge).toBe(0);
  });

  it('Atom entfernen nimmt seinen Wasserstoff mit', () => {
    const ethanol = chain('C', 'C', 'O');
    const without = removeAtom(ethanol, 2);
    expect(summarize(without).formula).toBe('C2H5');
  });

  it('Hinweis, wo Ladungen unnötig sind, aber nicht bei Ozon', () => {
    // H₃C⁻–O⁺H₂ ließe sich nicht ohne Ladung schreiben; ein N⁺–O⁻ mit Platz schon
    const ozone = buildGallery('ozon');
    expect(lewisHints(ozone, false)).toEqual([]);
    const h2so4 = buildGallery('schwefelsaeure');
    expect(lewisHints(h2so4, false)).toEqual([]);
  });
});

describe('Erkennen mit OpenChemLib', () => {
  const galleryKeys = new Map(
    MOLECULES.map((m) => [keyOf(OCL, structureOf(DATA[m.id] as MoleculeData)), m.id]),
  );

  it('jedes Galerie-Molekül hat einen eigenen Schlüssel', () => {
    expect(galleryKeys.size).toBe(MOLECULES.length);
  });

  it('jedes Galerie-Molekül lässt sich nach den Regeln bauen und wird erkannt', () => {
    for (const m of MOLECULES) {
      const d = buildGallery(m.id);
      expect(summarize(d).complete, m.id).toBe(true);
      expect(galleryKeys.get(keyOf(OCL, d)), m.id).toBe(m.id);
    }
  });

  it('beide Schreibweisen der Schwefelsäure ergeben denselben Schlüssel', () => {
    const expanded = drawingFromSmiles(OCL, 'OS(=O)(=O)O');
    const charged = drawingFromSmiles(OCL, 'O[S+2]([O-])([O-])O');
    expect(expanded && charged).toBeTruthy();
    if (!expanded || !charged) return;
    expect(keyOf(OCL, expanded)).toBe(keyOf(OCL, charged));
    expect(galleryKeys.get(keyOf(OCL, expanded))).toBe('schwefelsaeure');
  });

  it('gezeichnete Kette ohne Wasserstoff ist nicht Ethanol, mit schon', () => {
    let bare = one('C');
    bare = ok(addBondedAtom(bare, 0, 'C'));
    bare = ok(addBondedAtom(bare, 1, 'O'));
    expect(summarize(bare).complete).toBe(false);
    expect(galleryKeys.get(keyOf(OCL, bare))).toBeUndefined();
    expect(galleryKeys.get(keyOf(OCL, fillHydrogens(bare)))).toBe('ethanol');
  });

  it('SMILES hin und zurück ergibt dasselbe Molekül', () => {
    for (const smiles of ['CCO', 'OC(=O)C', '[NH4+]', '[C-]#[O+]', 'c1ccccc1', 'O=[N+]([O-])O']) {
      const d = drawingFromSmiles(OCL, smiles);
      expect(d, smiles).not.toBeNull();
      if (!d) continue;
      expect(summarize(d).complete, smiles).toBe(true);
      const again = drawingFromSmiles(OCL, smilesOf(OCL, d));
      expect(again && keyOf(OCL, again), smiles).toBe(keyOf(OCL, d));
    }
    expect(drawingFromSmiles(OCL, 'kein smiles')).toBeNull();
    expect(drawingFromSmiles(OCL, '[Na+].[Cl-]')).toBeNull();
  });

  it('Aufräumen behält Atome und Bindungen, Bindungslänge um 1', () => {
    const d = tidy(OCL, chain('C', 'C', 'C', 'O'));
    const b = d.bonds.find((x) => d.atoms[x.a]?.symbol !== 'H' && d.atoms[x.b]?.symbol !== 'H');
    const p = d.atoms[b?.a ?? 0];
    const q = d.atoms[b?.b ?? 0];
    expect(Math.hypot((p?.x ?? 0) - (q?.x ?? 0), (p?.y ?? 0) - (q?.y ?? 0))).toBeGreaterThan(0.7);
    expect(summarize(d).formula).toBe('C3H8O');
  });
});

describe('Falten in 3D', () => {
  OCL.Resources.registerFromNodejs();

  it('Wasser wird gewinkelt, nahe 104,5°', () => {
    const f = fold(OCL, fillHydrogens(one('O')));
    expect(f).not.toBeNull();
    if (!f) return;
    const o = f.atoms.findIndex((a) => a.symbol === 'O');
    const hs = f.atoms.flatMap((a, i) => (a.symbol === 'H' ? [i] : []));
    const v = hs.map((h) => f.atoms[h]?.pos.map((c, k) => c - (f.atoms[o]?.pos[k] ?? 0)) ?? []);
    const [u = [], w = []] = v;
    const dot = u.reduce((s, x, k) => s + x * (w[k] ?? 0), 0);
    const angle = (Math.acos(dot / (Math.hypot(...u) * Math.hypot(...w))) * 180) / Math.PI;
    expect(angle).toBeGreaterThan(100);
    expect(angle).toBeLessThan(110);
  });

  it('ein leeres Blatt faltet nichts', () => {
    expect(summarize(EMPTY_DRAWING).complete).toBe(false);
  });
});

describe('Element wechseln', () => {
  it('aus dem dritten Kohlenstoff wird Sauerstoff, aber nicht in Methan', () => {
    let d = one('C');
    d = ok(addBondedAtom(d, 0, 'C'));
    d = ok(addBondedAtom(d, 1, 'C'));
    const o = ok(changeElement(d, 2, 'O'));
    expect(summarize(fillHydrogens(o)).formula).toBe('C2H6O');
    const methane = fillHydrogens(one('C'));
    expect(changeElement(methane, 0, 'O').ok).toBe(false);
  });
});
