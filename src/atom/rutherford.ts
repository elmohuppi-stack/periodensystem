/**
 * Rutherfords Streuversuch als kleine Simulation: Alphateilchen fliegen auf das Atom zu
 * und werden vom positiven Kern abgestoßen (Coulomb-Kraft). Reine Rechnung, ohne
 * Three.js.
 *
 * Damit man die seltenen Rückpraller überhaupt sieht, zielt jedes sechste Teilchen fast
 * genau auf den Kern. Im echten Versuch prallte nur etwa eines von 8000 zurück.
 */

export interface Alpha {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
}

export const ALPHA_SPEED = 7;
/** Startpunkt links und Grenze, ab der ein Teilchen neu startet */
const START_X = -16;
const LIMIT = 18;
/** Radius der Scheibe, aus der die Teilchen kommen */
const BEAM_RADIUS = 6;
/** Abstand, auf den sich ein Teilchen dem Kern frontal nähert */
export const HEAD_ON_DISTANCE = 0.35;
/** Stärke der Abstoßung, so dass frontal genau HEAD_ON_DISTANCE erreicht wird */
const STRENGTH = (HEAD_ON_DISTANCE * ALPHA_SPEED * ALPHA_SPEED) / 2;

/** Neues Teilchen am linken Rand; `ahead` verteilt die Starts nach links */
export function spawnAlpha(i: number, random: () => number, ahead = 0): Alpha {
  const close = i % 6 === 5;
  const b = close ? 0.01 + random() * 0.12 : Math.sqrt(random()) * BEAM_RADIUS;
  const phi = random() * Math.PI * 2;
  return {
    x: START_X - ahead,
    y: b * Math.cos(phi),
    z: b * Math.sin(phi),
    vx: ALPHA_SPEED,
    vy: 0,
    vz: 0,
  };
}

/** Bewegt ein Teilchen um dt Sekunden weiter, in kleinen Schritten */
export function stepAlpha(a: Alpha, dt: number): void {
  const steps = Math.max(1, Math.ceil(dt / (1 / 240)));
  const h = dt / steps;
  for (let k = 0; k < steps; k++) {
    const r2 = a.x * a.x + a.y * a.y + a.z * a.z + 1e-4;
    const f = STRENGTH / (r2 * Math.sqrt(r2));
    a.vx += a.x * f * h;
    a.vy += a.y * f * h;
    a.vz += a.z * f * h;
    a.x += a.vx * h;
    a.y += a.vy * h;
    a.z += a.vz * h;
  }
}

/** Ist das Teilchen aus dem Bild geflogen? Wer noch anfliegt, ist nicht fertig. */
export function alphaDone(a: Alpha): boolean {
  const outward = a.x * a.vx + a.y * a.vy + a.z * a.vz > 0;
  return outward && (a.x > LIMIT || Math.hypot(a.x, a.y, a.z) > LIMIT + 2);
}

/** Ablenkwinkel in Grad, aus der Flugrichtung */
export function deflection(a: Alpha): number {
  const speed = Math.hypot(a.vx, a.vy, a.vz);
  return (Math.acos(Math.max(-1, Math.min(1, a.vx / speed))) * 180) / Math.PI;
}
