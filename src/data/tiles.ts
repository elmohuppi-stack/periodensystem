/**
 * Was jede Kachel zeigt: Farbe, Säulenhöhe und Wert, abhängig von der gewählten
 * Eigenschaft. Reine Rechnung, ohne Three.js.
 */
import { MISSING_COLOR, rampColor } from './colorScale';
import { type ChemElement, categoryOf, elements } from './elements';
import { domainOf, normalized, type PropertyId, propertyDef } from './properties';

/** Dicke einer Kachel ohne Säule */
export const BASE_HEIGHT = 0.3;

export interface TileLook {
  color: string;
  /** Tiefe der Kachel nach vorn, in Szeneneinheiten */
  height: number;
  /** Wert der Eigenschaft als Text, `null` ohne Eigenschaft, „–“ ohne Messwert */
  valueText: string | null;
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
