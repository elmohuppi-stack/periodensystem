/**
 * Rechnen mit Stoffen (Kapitel 7): Formeln lesen, molare Masse, Stoffmenge, Teilchenzahl und
 * Reaktionsgleichungen ausgleichen. Reine Rechnung, getestet.
 */

/** Avogadro-Konstante in 1/mol, seit 2019 exakt festgelegt (SI) */
export const AVOGADRO = 6.02214076e23;

/**
 * Liest eine Formel wie „H2SO4“, „Ca(OH)2“ oder „C8H18“ in die Anzahl je Element.
 * Ladungen stehen nicht in der Formel, sondern beim Teilchen.
 */
export function parseFormula(formula: string): Map<string, number> {
  const stack: Map<string, number>[] = [new Map()];
  const re = /([A-Z][a-z]?)(\d*)|(\()|(\))(\d*)/g;
  for (const m of formula.matchAll(re)) {
    const top = stack[stack.length - 1] as Map<string, number>;
    if (m[1]) {
      top.set(m[1], (top.get(m[1]) ?? 0) + (m[2] ? Number(m[2]) : 1));
    } else if (m[3]) {
      stack.push(new Map());
    } else if (m[4]) {
      const group = stack.pop();
      const outer = stack[stack.length - 1];
      if (!group || !outer) throw new Error(`Klammer ohne Partner in ${formula}`);
      const n = m[5] ? Number(m[5]) : 1;
      for (const [symbol, count] of group) outer.set(symbol, (outer.get(symbol) ?? 0) + count * n);
    }
  }
  if (stack.length !== 1) throw new Error(`Offene Klammer in ${formula}`);
  return stack[0] as Map<string, number>;
}

const SUB = '₀₁₂₃₄₅₆₇₈₉';
const SUP: Record<string, string> = {
  '0': '⁰',
  '1': '¹',
  '2': '²',
  '3': '³',
  '4': '⁴',
  '5': '⁵',
  '6': '⁶',
  '7': '⁷',
  '8': '⁸',
  '9': '⁹',
};

/** „Ca“ mit Ladung 2 → „Ca²⁺“, „SO4“ mit −2 → „SO₄²⁻“ */
export function formulaText(formula: string, charge = 0): string {
  const body = formula.replace(/\d/g, (d) => SUB[Number(d)] ?? d);
  if (charge === 0) return body;
  const size =
    Math.abs(charge) === 1 ? '' : [...String(Math.abs(charge))].map((d) => SUP[d]).join('');
  return `${body}${size}${charge > 0 ? '⁺' : '⁻'}`;
}

/** Molare Masse in g/mol aus den Atommassen in u */
export function molarMassOf(formula: string, massOf: (symbol: string) => number): number {
  let sum = 0;
  for (const [symbol, n] of parseFormula(formula)) sum += massOf(symbol) * n;
  return sum;
}

/** Teilchenzahl aus der Stoffmenge in mol */
export function particles(moles: number): number {
  return moles * AVOGADRO;
}

/** Eine Zahl als Mantisse und Zehnerpotenz: 6,022 · 10²³ */
export function scientific(x: number, digits = 3): { mantissa: number; exponent: number } {
  if (x === 0 || !Number.isFinite(x)) return { mantissa: 0, exponent: 0 };
  let exponent = Math.floor(Math.log10(Math.abs(x)));
  let mantissa = Number((x / 10 ** exponent).toPrecision(digits + 1));
  if (Math.abs(mantissa) >= 10) {
    mantissa /= 10;
    exponent += 1;
  }
  return { mantissa, exponent };
}

/** „10²³“ */
export function powerText(exponent: number): string {
  const sign = exponent < 0 ? '⁻' : '';
  return `10${sign}${[...String(Math.abs(exponent))].map((d) => SUP[d]).join('')}`;
}

/** Ein Teilchen einer Gleichung: Formel und Ladung */
export interface Species {
  formula: string;
  charge: number;
}

export interface Equation {
  reactants: readonly Species[];
  products: readonly Species[];
}

/** Elemente einer Gleichung in der Reihenfolge ihres ersten Auftretens */
export function elementsOf(eq: Equation): string[] {
  const out: string[] = [];
  for (const s of [...eq.reactants, ...eq.products]) {
    for (const symbol of parseFormula(s.formula).keys())
      if (!out.includes(symbol)) out.push(symbol);
  }
  return out;
}

export interface Tally {
  symbol: string;
  left: number;
  right: number;
}

/** Atome je Element links und rechts, bei gegebenen Zahlen vor den Formeln */
export function tally(eq: Equation, left: readonly number[], right: readonly number[]): Tally[] {
  const count = (side: readonly Species[], coefs: readonly number[], symbol: string) =>
    side.reduce(
      (sum, s, i) => sum + (coefs[i] ?? 0) * (parseFormula(s.formula).get(symbol) ?? 0),
      0,
    );
  return elementsOf(eq).map((symbol) => ({
    symbol,
    left: count(eq.reactants, left, symbol),
    right: count(eq.products, right, symbol),
  }));
}

/** Gesamtladung einer Seite */
export function chargeOf(side: readonly Species[], coefs: readonly number[]): number {
  return side.reduce((sum, s, i) => sum + (coefs[i] ?? 0) * s.charge, 0);
}

export function isBalanced(eq: Equation, left: readonly number[], right: readonly number[]) {
  return (
    [...left, ...right].every((c) => c >= 1) &&
    tally(eq, left, right).every((t) => t.left === t.right) &&
    chargeOf(eq.reactants, left) === chargeOf(eq.products, right)
  );
}

function gcd(a: number, b: number): number {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y) [x, y] = [y, x % y];
  return x;
}

/** Ein Bruch aus ganzen Zahlen, immer gekürzt, Nenner positiv */
interface Fraction {
  n: number;
  d: number;
}
const frac = (n: number, d = 1): Fraction => {
  if (d === 0) throw new Error('Division durch null');
  const g = gcd(n, d) || 1;
  const s = d < 0 ? -1 : 1;
  return { n: (s * n) / g, d: (s * d) / g };
};
const sub = (a: Fraction, b: Fraction) => frac(a.n * b.d - b.n * a.d, a.d * b.d);
const mul = (a: Fraction, b: Fraction) => frac(a.n * b.n, a.d * b.d);
const div = (a: Fraction, b: Fraction) => frac(a.n * b.d, a.d * b.n);

/**
 * Die kleinsten ganzen Zahlen vor den Formeln, mit denen Atome und Ladungen aufgehen.
 * Rechnet den Nullraum der Matrix aus Elementen (und Ladung) mal Teilchen; `null`, wenn es
 * keine eindeutige Lösung mit lauter positiven Zahlen gibt.
 */
export function balance(eq: Equation): { left: number[]; right: number[] } | null {
  const species = [...eq.reactants, ...eq.products];
  const sign = (j: number) => (j < eq.reactants.length ? 1 : -1);
  const rows: Fraction[][] = elementsOf(eq).map((symbol) =>
    species.map((s, j) => frac(sign(j) * (parseFormula(s.formula).get(symbol) ?? 0))),
  );
  if (species.some((s) => s.charge !== 0))
    rows.push(species.map((s, j) => frac(sign(j) * s.charge)));
  const cols = species.length;
  // Gauß-Jordan: reduzierte Stufenform
  const pivots: number[] = [];
  let r = 0;
  for (let c = 0; c < cols && r < rows.length; c += 1) {
    const p = rows.findIndex((row, i) => i >= r && (row[c] as Fraction).n !== 0);
    if (p < 0) continue;
    [rows[r], rows[p]] = [rows[p] as Fraction[], rows[r] as Fraction[]];
    const pivotRow = rows[r] as Fraction[];
    const lead = pivotRow[c] as Fraction;
    for (let k = 0; k < cols; k += 1) pivotRow[k] = div(pivotRow[k] as Fraction, lead);
    for (let i = 0; i < rows.length; i += 1) {
      const row = rows[i] as Fraction[];
      if (i === r || row[c]?.n === 0) continue;
      const factor = row[c] as Fraction;
      for (let k = 0; k < cols; k += 1)
        row[k] = sub(row[k] as Fraction, mul(factor, pivotRow[k] as Fraction));
    }
    pivots.push(c);
    r += 1;
  }
  const free = [...Array(cols).keys()].filter((c) => !pivots.includes(c));
  if (free.length !== 1) return null;
  const f = free[0] as number;
  // freie Variable = 1, die anderen aus den Zeilen
  const x: Fraction[] = Array.from({ length: cols }, () => frac(0));
  x[f] = frac(1);
  pivots.forEach((c, i) => {
    const v = (rows[i] as Fraction[])[f] as Fraction;
    x[c] = frac(-v.n, v.d);
  });
  const lcm = x.reduce((l, v) => (l * v.d) / gcd(l, v.d), 1);
  const ints = x.map((v) => (v.n * lcm) / v.d);
  const g = ints.reduce((a, b) => gcd(a, b), 0);
  const out = ints.map((v) => v / g);
  const positive = out.every((v) => v > 0)
    ? out
    : out.every((v) => v < 0)
      ? out.map((v) => -v)
      : null;
  if (!positive) return null;
  return {
    left: positive.slice(0, eq.reactants.length),
    right: positive.slice(eq.reactants.length),
  };
}

/** Teilt alle Zahlen durch ihren größten gemeinsamen Teiler */
export function reduced(coefs: readonly number[]): { coefs: number[]; factor: number } {
  const g = coefs.reduce((a, b) => gcd(a, b), 0) || 1;
  return { coefs: coefs.map((c) => c / g), factor: g };
}

export interface NextStep {
  symbol: string;
  left: number;
  right: number;
  /** Steckt das Element links und rechts in je nur einem Stoff? Dann ist es der beste Anfang */
  single: boolean;
  /** Die Stoffe, in denen es steckt */
  inLeft: number[];
  inRight: number[];
}

/**
 * Womit man beim Ausgleichen weitermacht: ein Element, das noch nicht aufgeht, am liebsten
 * eines, das je Seite nur in einem Stoff steckt. Elemente, die allein stehen (O₂, H₂), kommen
 * zuletzt. `null`, wenn alle Atome aufgehen.
 */
export function nextStep(
  eq: Equation,
  left: readonly number[],
  right: readonly number[],
): NextStep | null {
  const where = (side: readonly Species[], symbol: string) =>
    side.flatMap((s, i) => (parseFormula(s.formula).has(symbol) ? [i] : []));
  const lone = (s: Species) => parseFormula(s.formula).size === 1;
  const open = tally(eq, left, right)
    .filter((t) => t.left !== t.right)
    .map((t) => {
      const inLeft = where(eq.reactants, t.symbol);
      const inRight = where(eq.products, t.symbol);
      const alone = [
        ...inLeft.map((i) => eq.reactants[i]),
        ...inRight.map((i) => eq.products[i]),
      ].some((s) => s !== undefined && lone(s));
      return { ...t, inLeft, inRight, single: inLeft.length === 1 && inRight.length === 1, alone };
    });
  if (open.length === 0) return null;
  const rank = (x: (typeof open)[number]) => (x.single ? 0 : 2) + (x.alone ? 1 : 0);
  const best = [...open].sort((a, b) => rank(a) - rank(b))[0] as (typeof open)[number];
  const { alone: _, ...step } = best;
  return step;
}
