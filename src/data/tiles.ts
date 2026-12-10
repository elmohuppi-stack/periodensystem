/**
 * Was jede Kachel zeigt: Farbe, Säulenhöhe und Wert, abhängig von der gewählten
 * Eigenschaft. Reine Rechnung, ohne Three.js.
 */
import { MISSING_COLOR, rampColor } from './colorScale';
import { type ChemElement, categoryOf, elements } from './elements';
import { ANTIQUITY, knownIn, yearLabel } from './history';
import { mainSource, percentLabel, type SourceId, shareOf, sourceInfo } from './origins';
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
  /** Tritt zurück, etwa wenn die hervorgehobene Quelle nichts zum Element beiträgt */
  dim?: boolean;
  /** Fläche in Streifen nach Herkunft statt in einer Farbe */
  stripes?: boolean;
  /** Ohne Beschriftung, etwa im Quiz, wo man die Lage kennen soll */
  blank?: boolean;
  /** Hebt sich nach vorn wie eine ausgewählte Kachel */
  raised?: boolean;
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
 * Herkunft: ohne Hervorhebung Streifen je Quelle, beschriftet mit der wichtigsten; mit
 * Hervorhebung steht der Anteil dieser Quelle als Säule
 */
export function originLooks(
  focus: SourceId | null,
  maxHeight: number,
  list: readonly ChemElement[] = elements,
): TileLook[] {
  if (focus === null) {
    return list.map((e) => {
      const main = mainSource(e.z);
      return {
        color: main.color,
        height: BASE_HEIGHT,
        valueText: main.short,
        motion: 'ruhig',
        stripes: true,
      };
    });
  }
  const source = sourceInfo(focus);
  return list.map((e) => {
    const share = shareOf(e.z, focus);
    if (share === 0) {
      return { color: MISSING_COLOR, height: BASE_HEIGHT, valueText: '', dim: true };
    }
    return {
      color: source.color,
      height: BASE_HEIGHT + 0.15 + (share / 100) * (maxHeight - BASE_HEIGHT - 0.15),
      valueText: percentLabel(share),
      motion: 'ruhig',
    };
  });
}

/**
 * Kurzer Schlüssel, der sich nur ändert, wenn sich das Bild der Kacheln ändert: So wird die
 * Beschriftung nicht bei jedem Schritt des Reglers neu gezeichnet
 */
export function sliderKey(
  mode: 'temperatur' | 'zeit' | 'herkunft' | null,
  kelvin: number,
  year: number,
  focus: SourceId | null = null,
): string {
  if (mode === 'herkunft') return focus ?? 'alle';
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
