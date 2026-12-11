/**
 * Lewis-Formel-Trainer (UE1, Plan 7.3): die Schrittfolge der Schulbücher als Rechnung.
 * Reine Rechnung, getestet.
 *
 *   1. Valenzelektronen zählen (Ladung abziehen)
 *   2. Gerüst: Zentralatom ist das mit der kleinsten Elektronegativität, Wasserstoff außen
 *   3. Einfachbindungen setzen: je zwei Elektronen
 *   4. Die übrigen Elektronen als freie Paare verteilen, außen zuerst
 *   5. Oktett prüfen; fehlende Elektronen über Mehrfachbindungen
 *   6. Formalladungen bestimmen
 */

import { type Drawing, targetElectrons, toStructure } from './builder';
import type { LewisConvention } from './molecules';
import { type Lewis, lewisFormula, valenceElectrons } from './structure';

/** Elektronegativität nach Pauling für die baubaren Elemente (wie im Periodensystem, PubChem) */
export const PAULING: Record<string, number> = {
  H: 2.2,
  B: 2.04,
  C: 2.55,
  N: 3.04,
  O: 3.44,
  F: 3.98,
  Si: 1.9,
  P: 2.19,
  S: 2.58,
  Cl: 3.16,
  Br: 2.96,
  I: 2.66,
};

export interface LewisPlan {
  /** Schritt 1 */
  total: number;
  /** Schritt 2: Zentralatom, wenn es genau eines gibt, und die Elemente zur Auswahl */
  center: number | null;
  centerOptions: string[];
  /** Schritt 3: Zahl der Bindungen im Gerüst und was danach übrig ist */
  sigma: number;
  afterSingles: number;
  /** Schritt 4: freie Paare und ungepaarte Elektronen je Atom, Atome ohne volle Schale */
  pairs: number[];
  unpaired: number[];
  lacking: number[];
  /** Schritt 5: zusätzliche Bindungen (eine Doppelbindung zählt eins, eine Dreifachbindung zwei) */
  multiples: number;
  /** Ergebnis in der gewählten Schreibweise */
  target: Lewis;
  /** Schritt 6: nach der Formalladung dieses Atoms wird gefragt */
  ask: number;
}

const en = (symbol: string) => PAULING[symbol] ?? 2.5;

/** Elektronen um ein Atom nach Schritt 4: Bindungen zählen zwei, Paare zwei, ein ungepaartes eins */
export function electronsAfterStep4(plan: LewisPlan, d: Drawing, i: number): number {
  const sigma = d.bonds.filter((b) => b.a === i || b.b === i).length;
  return 2 * sigma + 2 * (plan.pairs[i] ?? 0) + (plan.unpaired[i] ?? 0);
}

export function planLewis(d: Drawing, convention: LewisConvention): LewisPlan {
  const n = d.atoms.length;
  const charge = d.atoms.reduce((s, a) => s + a.charge, 0);
  const total = d.atoms.reduce((s, a) => s + valenceElectrons(a.symbol), 0) - charge;
  const degree = (i: number) => d.bonds.filter((b) => b.a === i || b.b === i).length;
  const heavyDegree = (i: number) =>
    d.bonds.filter(
      (b) =>
        (b.a === i && d.atoms[b.b]?.symbol !== 'H') || (b.b === i && d.atoms[b.a]?.symbol !== 'H'),
    ).length;
  const heavy = d.atoms.flatMap((a, i) => (a.symbol === 'H' ? [] : [i]));

  // Schritt 2: das eine Atom mit mehreren Partnern (H–C≡N), sonst das eine mit mehreren
  // schweren Partnern (in HNO₃ hat auch das O der OH-Gruppe zwei)
  const inner = heavy.filter((i) => degree(i) >= 2);
  const innerHeavy = heavy.filter((i) => heavyDegree(i) >= 2);
  const center =
    inner.length === 1
      ? (inner[0] ?? null)
      : innerHeavy.length === 1
        ? (innerHeavy[0] ?? null)
        : null;
  const symbols = [...new Set(d.atoms.map((a) => a.symbol))];
  const centerOptions = center !== null && symbols.length >= 2 ? symbols : [];

  // Schritt 3
  const sigma = d.bonds.length;
  const afterSingles = total - 2 * sigma;

  // Schritt 4: außen zuerst, jeweils das Atom mit der höheren Elektronegativität vorn
  const byEn = (a: number, b: number) =>
    en(d.atoms[b]?.symbol ?? 'C') - en(d.atoms[a]?.symbol ?? 'C') || a - b;
  const outer = heavy.filter((i) => degree(i) <= 1).sort(byEn);
  const rest = heavy.filter((i) => degree(i) > 1).sort(byEn);
  const pairs = new Array<number>(n).fill(0);
  const unpaired = new Array<number>(n).fill(0);
  let left = afterSingles;
  for (const i of [...outer, ...rest]) {
    const need = Math.max(0, (targetElectrons(d.atoms[i]?.symbol ?? 'C') - 2 * degree(i)) / 2);
    const give = Math.min(need, Math.floor(left / 2));
    pairs[i] = give;
    left -= 2 * give;
  }
  // Was übrig bleibt, kommt ans Atom mit der kleinsten Elektronegativität in der Mitte
  const last = [...(rest.length > 0 ? rest : outer)].sort((a, b) => byEn(b, a))[0];
  if (last !== undefined) {
    pairs[last] = (pairs[last] ?? 0) + Math.floor(left / 2);
    if (left % 2 === 1) unpaired[last] = 1;
  }
  const lacking = heavy.filter((i) => {
    const sigmaI = degree(i);
    const e = 2 * sigmaI + 2 * (pairs[i] ?? 0) + (unpaired[i] ?? 0);
    return e < targetElectrons(d.atoms[i]?.symbol ?? 'C');
  });

  // Schritt 5 und 6
  const target = lewisFormula(toStructure(d), convention);
  const multiples = target.bonds.reduce((s, b) => s + b.order - 1, 0);
  const charged = target.charges.findIndex((q, i) => q !== 0 && d.atoms[i]?.symbol !== 'H');
  const ask = charged >= 0 ? charged : (center ?? heavy[0] ?? 0);

  return {
    total,
    center,
    centerOptions,
    sigma,
    afterSingles,
    pairs,
    unpaired,
    lacking,
    multiples,
    target,
    ask,
  };
}

/** Formalladung aus der Lewis-Formel: Valenzelektronen minus freie Elektronen minus Bindungen */
export function formalCharge(symbol: string, lonePairs: number, bonds: number): number {
  return valenceElectrons(symbol) - 2 * lonePairs - bonds;
}
