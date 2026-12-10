/**
 * Die Layouts der Kacheln: Position und Drehung um die senkrechte Achse je Element.
 * Eine Kachel ist 1 × 1 groß, ihre Vorderseite zeigt bei Drehung 0 zur Kamera (+z).
 * Werte werden nach vorn (lokal +z) als Säule herausgezogen.
 */
import { classicCell, LONG_COLUMNS, longColumn, PERIODS, period } from './grid';

export type LayoutId = 'klassisch' | 'lang' | 'spirale';

export interface Placement {
  x: number;
  y: number;
  z: number;
  /** Drehung um die y-Achse im Bogenmaß; lokal +z zeigt dann nach außen */
  ry: number;
}

export interface LayoutInfo {
  id: LayoutId;
  label: string;
  hint: string;
  /** Größte Säulenhöhe in Szeneneinheiten */
  maxHeight: number;
}

export const LAYOUTS: readonly LayoutInfo[] = [
  {
    id: 'klassisch',
    label: 'Klassisch',
    hint: 'Die vertraute Form mit 18 Gruppen, Lanthanoide und Actinoide darunter',
    maxHeight: 5,
  },
  {
    id: 'lang',
    label: 'Lange Form',
    hint: 'Alle 32 Spalten: Lanthanoide und Actinoide an ihrem echten Platz',
    maxHeight: 5,
  },
  {
    id: 'spirale',
    label: 'Spirale',
    hint: 'Jede Periode eine Windung: Elemente einer Gruppe liegen übereinander',
    maxHeight: 3,
  },
];

export function layoutInfo(id: LayoutId): LayoutInfo {
  return LAYOUTS.find((l) => l.id === id) ?? (LAYOUTS[0] as LayoutInfo);
}

/** Abstand von Kachelmitte zu Kachelmitte */
export const PITCH = 1.12;

/**
 * Die Spirale ist nicht geschlossen: Zwischen Ende und Anfang einer Windung bleiben zwei
 * Spalten frei. So berühren sich Edelgase und Alkalimetalle nicht, und man sieht, wo eine
 * Periode endet.
 */
const SPIRAL_SLOTS = LONG_COLUMNS + 2;
const SPIRAL_STEP = (2 * Math.PI) / SPIRAL_SLOTS;
export const SPIRAL_RADIUS = PITCH / SPIRAL_STEP;
const SPIRAL_RISE = 1.7;

function classic(z: number): Placement {
  const { row, col } = classicCell(z);
  // 18 Spalten, 10 Zeilen (7 Perioden, Lücke, 2 f-Zeilen), Mitte im Ursprung
  return { x: (col - 8.5) * PITCH, y: -(row - 4.5) * PITCH, z: 0, ry: 0 };
}

function long(z: number): Placement {
  return {
    x: (longColumn(z) - (LONG_COLUMNS - 1) / 2) * PITCH,
    y: -(period(z) - (PERIODS + 1) / 2) * PITCH,
    z: 0,
    ry: 0,
  };
}

function spiral(z: number): Placement {
  const col = longColumn(z);
  // Die Mitte der Windung (zwischen d- und f-Block) zeigt zur Kamera, die Lücke nach hinten
  const angle = (col - (LONG_COLUMNS - 1) / 2) * SPIRAL_STEP;
  const turns = period(z) - 1 + col / SPIRAL_SLOTS;
  return {
    x: SPIRAL_RADIUS * Math.sin(angle),
    y: -(turns - PERIODS / 2) * SPIRAL_RISE,
    z: SPIRAL_RADIUS * Math.cos(angle),
    ry: angle,
  };
}

const PLACE: Record<LayoutId, (z: number) => Placement> = {
  klassisch: classic,
  lang: long,
  spirale: spiral,
};

export function placement(layout: LayoutId, z: number): Placement {
  return PLACE[layout](z);
}

/** Alle Plätze eines Layouts, Index = Ordnungszahl − 1 */
export function placements(layout: LayoutId, count: number): Placement[] {
  return Array.from({ length: count }, (_, i) => placement(layout, i + 1));
}

/** Zufällige Plätze in einer Kugelschale, für das Hereinfliegen beim Start */
export function scattered(count: number, random: () => number = Math.random): Placement[] {
  return Array.from({ length: count }, () => {
    const u = random() * 2 - 1;
    const phi = random() * 2 * Math.PI;
    const r = 30 + random() * 25;
    const s = Math.sqrt(1 - u * u);
    return {
      x: r * s * Math.cos(phi),
      y: r * u,
      z: r * s * Math.sin(phi) - 20,
      ry: (random() - 0.5) * Math.PI * 2,
    };
  });
}

/** Normale der Vorderseite: dorthin zeigen Säulen und Kamera beim Anflug */
export function frontNormal(ry: number): [number, number, number] {
  return [Math.sin(ry), 0, Math.cos(ry)];
}

export interface Bounds {
  min: [number, number, number];
  max: [number, number, number];
}

/** Umgebender Quader aller Kacheln (ohne Säulen) */
export function bounds(list: readonly Placement[]): Bounds {
  const min: [number, number, number] = [Infinity, Infinity, Infinity];
  const max: [number, number, number] = [-Infinity, -Infinity, -Infinity];
  for (const p of list) {
    const reach = 0.5;
    const coords = [p.x, p.y, p.z];
    for (let k = 0; k < 3; k++) {
      min[k] = Math.min(min[k] as number, (coords[k] as number) - reach);
      max[k] = Math.max(max[k] as number, (coords[k] as number) + reach);
    }
  }
  return { min, max };
}
