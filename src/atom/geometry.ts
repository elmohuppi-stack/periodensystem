/**
 * Geometrie der Atomansicht: Kern, Bahnen und Schalen in Szeneneinheiten. Nichts davon
 * ist maßstabsgetreu: Echt wäre der Kern 10.000- bis 100.000-mal kleiner als das Atom,
 * und Bohrs Bahnradien wachsen mit n².
 */
import type { ChemElement } from '../data/elements';

export type Vec3 = [number, number, number];

/** Radius der n-ten Bahn bzw. Schale, gleichmäßig gestuft */
export function shellRadius(n: number): number {
  return 1.3 + 0.85 * (n - 1);
}

/** Radius der Kugel bei Dalton und Thomson */
export const SOLID_RADIUS = 3.2;

/** Massenzahl des häufigsten bzw. langlebigsten Isotops, gerundet aus der Atommasse */
export function massNumber(e: ChemElement): number {
  return Math.max(e.z, Math.round(e.mass));
}

export function nucleusRadius(massNumber: number): number {
  return 0.15 + 0.12 * Math.cbrt(massNumber);
}

const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5));

/** Punkt i von count gleichmäßig auf der Einheitskugel (Fibonacci-Gitter) */
export function fibonacciSphere(i: number, count: number): Vec3 {
  if (count === 1) return [0, 0, 1];
  const y = 1 - (2 * (i + 0.5)) / count;
  const r = Math.sqrt(1 - y * y);
  const phi = i * GOLDEN_ANGLE;
  return [r * Math.cos(phi), y, r * Math.sin(phi)];
}

/** Kleiner deterministischer Zufall, damit Kern und Bahnen bei jedem Aufruf gleich aussehen */
export function hash01(i: number, salt = 0): number {
  const x = Math.sin(i * 127.1 + salt * 311.7) * 43758.5453;
  return x - Math.floor(x);
}

export interface Nucleon {
  position: Vec3;
  proton: boolean;
}

/**
 * Protonen und Neutronen dicht gepackt in einer Kugel: gleichmäßig nach Volumen verteilt,
 * Protonen und Neutronen gut gemischt.
 */
export function nucleons(protons: number, neutrons: number): Nucleon[] {
  const total = protons + neutrons;
  const radius = nucleusRadius(total);
  // Protonen möglichst gleichmäßig zwischen die Neutronen streuen
  let placedProtons = 0;
  return Array.from({ length: total }, (_, i) => {
    const r = total === 1 ? 0 : radius * 0.8 * Math.cbrt((i + 0.5) / total);
    const [x, y, z] = fibonacciSphere(i, total);
    const proton = Math.floor(((i + 1) * protons) / total) > placedProtons;
    if (proton) placedProtons++;
    return { position: [x * r, y * r, z * r] as Vec3, proton };
  });
}

/** Größe einer Kugel im Kern, so dass die Kugeln den Kern füllen */
export function nucleonRadius(total: number): number {
  return total === 1 ? nucleusRadius(1) * 0.8 : (nucleusRadius(total) / Math.cbrt(total)) * 0.95;
}

/**
 * Wie viele Bahnen das Bohr-Modell zeigt: bei Wasserstoff die Energieniveaus n = 1 bis 6,
 * sonst die besetzten Schalen und eine freie darüber, auf die ein Elektron springen kann
 */
export function orbitCount(z: number, shells: number): number {
  return z === 1 ? 6 : shells + 1;
}

/** Radius, in den alle Modelle eines Atoms passen; danach richtet sich die Kamera */
export function atomExtent(z: number, shells: number): number {
  return Math.max(5.4, shellRadius(orbitCount(z, shells))) + 0.4;
}
