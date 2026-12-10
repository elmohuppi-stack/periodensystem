/**
 * Was jede Kachel zeigt: Farbe, Säulenhöhe und Wert, abhängig von der gewählten
 * Eigenschaft. Reine Rechnung, ohne Three.js.
 */
import { MISSING_COLOR, rampColor } from './colorScale';
import { type ChemElement, categoryOf, elements } from './elements';
import { ANTIQUITY, knownIn, yearLabel } from './history';
import { domainOf, normalized, type PropertyId, propertyDef } from './properties';
import { phaseAt, phaseInfo } from './states';

/** Dicke einer Kachel ohne Säule */
export const BASE_HEIGHT = 0.3;

export interface TileLook {
  color: string;
  /** Tiefe der Kachel nach vorn, in Szeneneinheiten */
  height: number;
  /** Wert der Eigenschaft als Text, `null` ohne Eigenschaft, „–“ ohne Messwert */
  valueText: string | null;
  /** Wie sich die Kachel bewegt: flüssige wabern, gasförmige schweben, unentdeckte verblassen */
  motion?: TileMotionKind;
}

export type TileMotionKind = 'ruhig' | 'fluessig' | 'gas' | 'verborgen';

/** Kacheln bei aktivem Regler: Zustand bei `kelvin` bzw. bekannt im Jahr `year` */
export function sliderLooks(
  mode: 'temperatur' | 'zeit',
  kelvin: number,
  year: number,
  list: readonly ChemElement[] = elements,
): TileLook[] {
  if (mode === 'temperatur') {
    return list.map((e) => {
      const phase = phaseAt(e, kelvin);
      if (!phase) {
        return { color: MISSING_COLOR, height: BASE_HEIGHT, valueText: '?', motion: 'ruhig' };
      }
      const info = phaseInfo(phase);
      return {
        color: info.color,
        height: BASE_HEIGHT,
        valueText: phase === 'gas' ? 'gas' : info.label,
        motion: phase === 'fest' ? 'ruhig' : phase,
      };
    });
  }
  return list.map((e) =>
    knownIn(e, year)
      ? {
          color: categoryOf(e).color,
          height: BASE_HEIGHT,
          valueText: yearLabel(e.discovered ?? ANTIQUITY),
          motion: 'ruhig',
        }
      : { color: MISSING_COLOR, height: BASE_HEIGHT, valueText: '', motion: 'verborgen' },
  );
}

/**
 * Kurzer Schlüssel, der sich nur ändert, wenn sich das Bild der Kacheln ändert: So wird die
 * Beschriftung nicht bei jedem Schritt des Reglers neu gezeichnet
 */
export function sliderKey(
  mode: 'temperatur' | 'zeit' | null,
  kelvin: number,
  year: number,
): string {
  if (mode === 'temperatur') return elements.map((e) => phaseAt(e, kelvin)?.[0] ?? '-').join('');
  if (mode === 'zeit') return elements.map((e) => (knownIn(e, year) ? '1' : '0')).join('');
  return '';
}

export function tileLooks(
  property: PropertyId | null,
  maxHeight: number,
  list: readonly ChemElement[] = elements,
): TileLook[] {
  if (property === null) {
    return list.map((e) => ({ color: categoryOf(e).color, height: BASE_HEIGHT, valueText: null }));
  }
  const def = propertyDef(property);
  const domain = domainOf(def, list);
  return list.map((e) => {
    const value = def.get(e);
    const t = normalized(def, value, domain);
    if (value === null || t === null) {
      return { color: MISSING_COLOR, height: BASE_HEIGHT, valueText: '–' };
    }
    // Auch der kleinste Wert ragt etwas heraus, damit er sich von „keine Daten“ abhebt
    return {
      color: rampColor(t),
      height: BASE_HEIGHT + 0.15 + t * (maxHeight - BASE_HEIGHT - 0.15),
      valueText: def.format(value),
    };
  });
}
