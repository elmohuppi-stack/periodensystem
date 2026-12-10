/**
 * Aggregatzustand bei einer gewählten Temperatur und normalem Luftdruck, aus Schmelz- und
 * Siedepunkt. Reine Rechnung, ohne Three.js.
 */
import type { ChemElement } from './elements';

export type Phase = 'fest' | 'fluessig' | 'gas';

export const PHASES: { id: Phase; label: string; color: string }[] = [
  { id: 'fest', label: 'fest', color: '#338ced' },
  { id: 'fluessig', label: 'flüssig', color: '#00a888' },
  { id: 'gas', label: 'gasförmig', color: '#e76624' },
];

export function phaseInfo(id: Phase) {
  return PHASES.find((p) => p.id === id) ?? (PHASES[0] as (typeof PHASES)[number]);
}

/** Raumtemperatur: 20 °C */
export const ROOM_TEMPERATURE = 293.15;
export const MAX_TEMPERATURE = 6000;

/**
 * Zustand bei `kelvin`; `null`, wenn die Daten dafür fehlen (bei den schwersten Elementen
 * hat nie jemand genug Atome für eine Messung gehabt).
 */
export function phaseAt(e: ChemElement, kelvin: number): Phase | null {
  const melt = e.meltingPoint;
  const boil = e.boilingPoint;
  // Helium wird bei normalem Luftdruck nie fest; der Schmelzpunkt gilt erst bei 25 bar
  if (e.z === 2) return boil !== null && kelvin < boil ? 'fluessig' : 'gas';
  if (melt !== null && boil !== null) {
    // Arsen schmilzt nicht, es geht gleich in Gas über (Sublimation)
    if (melt >= boil) return kelvin < boil ? 'fest' : 'gas';
    return kelvin < melt ? 'fest' : kelvin < boil ? 'fluessig' : 'gas';
  }
  if (melt !== null && kelvin < melt) return 'fest';
  return null;
}

/** Schieberegler 0…1 auf Kelvin: quadratisch, damit der Bereich um Raumtemperatur Platz hat */
export function sliderToKelvin(t: number): number {
  return MAX_TEMPERATURE * Math.min(1, Math.max(0, t)) ** 2;
}

export function kelvinToSlider(kelvin: number): number {
  return Math.sqrt(Math.min(MAX_TEMPERATURE, Math.max(0, kelvin)) / MAX_TEMPERATURE);
}

/** Temperaturen zum Anspringen, mit einem Vergleich aus dem Alltag oder dem All */
export const TEMPERATURE_MARKS: { kelvin: number; label: string }[] = [
  { kelvin: 0, label: 'absoluter Nullpunkt' },
  { kelvin: 77, label: 'flüssiger Stickstoff' },
  { kelvin: ROOM_TEMPERATURE, label: 'Raumtemperatur' },
  { kelvin: 1473, label: 'Lava' },
  { kelvin: 3000, label: 'Glühdraht einer Lampe' },
  { kelvin: 5772, label: 'Oberfläche der Sonne' },
];
