/**
 * Bewegung der Kacheln zwischen zwei Layouts: Jede Kachel fliegt mit eigener
 * Verzögerung von ihrem aktuellen Platz zum neuen. Reine Rechnung, ohne Three.js.
 */
import type { Placement } from './layouts';

export function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
}

/** Winkel von `a` nach `b` auf dem kürzeren Weg, Anteil `t` */
export function lerpAngle(a: number, b: number, t: number): number {
  let d = (b - a) % (2 * Math.PI);
  if (d > Math.PI) d -= 2 * Math.PI;
  if (d < -Math.PI) d += 2 * Math.PI;
  return a + d * t;
}

export class TileMotion {
  private from: Placement[];
  private to: Placement[];
  private start: Float64Array;
  private duration = 1.2;
  /** Wie weit die Kacheln unterwegs aus der Ebene herausschwingen */
  private swing = 0;

  constructor(initial: readonly Placement[]) {
    this.from = initial.map((p) => ({ ...p }));
    this.to = initial.map((p) => ({ ...p }));
    this.start = new Float64Array(initial.length).fill(-Infinity);
  }

  /**
   * Neues Ziel. `delay(i)` verzögert Kachel i in Sekunden; mit `duration` 0 springen alle
   * sofort an ihren Platz.
   */
  retarget(
    target: readonly Placement[],
    now: number,
    delay: (i: number) => number,
    duration = 1.2,
    swing = 2,
  ): void {
    this.from = this.from.map((_, i) => this.at(i, now));
    this.to = target.map((p) => ({ ...p }));
    this.duration = duration;
    this.swing = swing;
    for (let i = 0; i < this.start.length; i++) this.start[i] = now + delay(i);
  }

  /** Läuft noch eine Kachel? */
  moving(now: number): boolean {
    for (let i = 0; i < this.start.length; i++) {
      if (now < (this.start[i] as number) + this.duration) return true;
    }
    return false;
  }

  at(i: number, now: number): Placement {
    const from = this.from[i] as Placement;
    const to = this.to[i] as Placement;
    const raw = this.duration > 0 ? (now - (this.start[i] as number)) / this.duration : 1;
    if (raw >= 1) return { ...to };
    if (raw <= 0) return { ...from };
    const t = easeInOutCubic(raw);
    const lerp = (a: number, b: number) => a + (b - a) * t;
    return {
      x: lerp(from.x, to.x),
      y: lerp(from.y, to.y),
      z: lerp(from.z, to.z) + Math.sin(Math.PI * raw) * this.swing,
      ry: lerpAngle(from.ry, to.ry, t),
    };
  }
}
