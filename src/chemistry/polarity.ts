/**
 * Polarität als Pfeile (GE3) und das Potenzial der Teilladungen (GE4), Plan 7.3.
 * Reine Rechnung, getestet.
 *
 * Näherung, so auch im Text benannt: Jede Bindung trägt einen Pfeil zum Atom mit der
 * höheren Elektronegativität, so lang wie die Differenz. Die Summe ist der Pfeil des
 * Moleküls. Freie Paare und die echte Ladungsverteilung bleiben außen vor; darum scheitert
 * das Modell etwa bei Kohlenstoffmonoxid.
 */

export type Vec3 = readonly [number, number, number];

export interface PolarAtom {
  symbol: string;
  pos: Vec3;
}

export interface BondDipole {
  /** Atom mit der kleineren Elektronegativität (δ+) */
  from: number;
  /** Atom mit der größeren (δ−) */
  to: number;
  /** Differenz der Elektronegativitäten */
  delta: number;
  /** Pfeil: Richtung von δ+ nach δ−, Länge gleich der Differenz */
  vector: Vec3;
}

/** Unter dieser Länge gilt der Summenpfeil als null: das Molekül ist unpolar */
export const UNPOLAR_LIMIT = 0.15;

const sub = (a: Vec3, b: Vec3): Vec3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const length = (a: Vec3) => Math.hypot(a[0], a[1], a[2]);

export function bondDipoles(
  atoms: readonly PolarAtom[],
  bonds: readonly { a: number; b: number }[],
  enOf: (symbol: string) => number | null,
): BondDipole[] {
  const out: BondDipole[] = [];
  for (const bond of bonds) {
    const p = atoms[bond.a];
    const q = atoms[bond.b];
    if (!p || !q) continue;
    const ep = enOf(p.symbol);
    const eq = enOf(q.symbol);
    if (ep === null || eq === null) continue;
    const delta = Math.abs(ep - eq);
    const [from, to] = ep <= eq ? [bond.a, bond.b] : [bond.b, bond.a];
    const start = atoms[from]?.pos ?? p.pos;
    const end = atoms[to]?.pos ?? q.pos;
    const dir = sub(end, start);
    const len = length(dir) || 1;
    out.push({
      from,
      to,
      delta,
      vector: [(dir[0] / len) * delta, (dir[1] / len) * delta, (dir[2] / len) * delta],
    });
  }
  return out;
}

/** Summe der Bindungspfeile */
export function totalDipole(dipoles: readonly BondDipole[]): Vec3 {
  return dipoles.reduce<Vec3>(
    (s, d) => [s[0] + d.vector[0], s[1] + d.vector[1], s[2] + d.vector[2]],
    [0, 0, 0],
  );
}

export function isPolar(dipoles: readonly BondDipole[]): boolean {
  return length(totalDipole(dipoles)) >= UNPOLAR_LIMIT;
}

export function dipoleLength(v: Vec3): number {
  return length(v);
}

/**
 * Elektrostatisches Potenzial der Teilladungen an einem Punkt, in e/Å (ohne Vorfaktor).
 * Negativ, wo Elektronen überwiegen.
 */
export function potentialAt(
  point: Vec3,
  charges: readonly { pos: Vec3; charge: number }[],
): number {
  let v = 0;
  for (const c of charges) {
    const r = Math.max(0.3, length(sub(point, c.pos)));
    v += c.charge / r;
  }
  return v;
}
