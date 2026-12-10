/**
 * Kern in der Kernansicht: Protonen und Neutronen mit festen Nummern, damit beim Wechsel
 * des Isotops die Protonen bleiben und nur Neutronen hinzukommen oder gehen. Reine
 * Rechnung, ohne Three.js.
 */
import { hash01, nucleonRadius, nucleons, nucleusRadius, type Vec3 } from './geometry';

/** Der Kern ist in der Kernansicht so viel größer als in der Atomansicht */
export const KERN_SCALE = 5;

export interface NucleusSlots {
  protons: Vec3[];
  neutrons: Vec3[];
  /** Radius einer Kugel (Proton oder Neutron) */
  size: number;
}

/**
 * Plätze im Kern für z Protonen und n Neutronen, schon auf KERN_SCALE vergrößert. Die
 * Plätze werden fest gemischt verteilt: Ein regelmäßiges Muster bildet bei großen Kernen
 * sichtbare Streifen.
 */
export function nucleusSlots(z: number, n: number): NucleusSlots {
  const places = nucleons(z, n).map(({ position: [x, y, w] }, i) => ({
    p: [x * KERN_SCALE, y * KERN_SCALE, w * KERN_SCALE] as Vec3,
    key: hash01(i, 7),
  }));
  places.sort((a, b) => a.key - b.key);
  const mixed = places.map((s) => s.p);
  return {
    protons: mixed.slice(0, z),
    neutrons: mixed.slice(z),
    size: nucleonRadius(z + n) * KERN_SCALE,
  };
}

/** Radius, in den der größte Kern eines Elements passt; danach richtet sich die Kamera */
export function kernExtent(maxMassNumber: number): number {
  return nucleusRadius(maxMassNumber) * KERN_SCALE + 0.6;
}
