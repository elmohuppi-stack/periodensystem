/**
 * Kamerapositionen für Übersicht und Anflug auf ein Element. Reine Rechnung, ohne
 * Three.js.
 */
import {
  bounds,
  frontNormal,
  type LayoutId,
  layoutInfo,
  type Placement,
  SPIRAL_RADIUS,
} from './layouts';

export type Vec3 = [number, number, number];

export interface CameraPose {
  position: Vec3;
  target: Vec3;
}

function normalize([x, y, z]: Vec3): Vec3 {
  const length = Math.hypot(x, y, z);
  return [x / length, y / length, z / length];
}

function along(origin: Vec3, direction: Vec3, distance: number): Vec3 {
  return [
    origin[0] + direction[0] * distance,
    origin[1] + direction[1] * distance,
    origin[2] + direction[2] * distance,
  ];
}

/**
 * Sichtbarer Bereich der Szene in Pixeln. `top` und `bottom` sind von Bedienelementen
 * verdeckt; dort soll nichts Wichtiges liegen.
 */
export interface Viewport {
  width: number;
  height: number;
  top: number;
  bottom: number;
}

export interface OverviewPose extends CameraPose {
  /**
   * Versatz für `setFocalOffset` von camera-controls in Szeneneinheiten, damit das Layout
   * in der Mitte des freien Bereichs steht. Positiv schiebt die Kamera nach unten (dort
   * zeigt die y-Achse nach unten), das Layout rückt also nach oben.
   */
  offsetY: number;
}

/**
 * Abstand, aus dem ein Rechteck der Breite `width` und Höhe `height` in den freien
 * Bereich passt
 */
export function fitDistance(width: number, height: number, view: Viewport, fovDeg: number): number {
  const t = Math.tan(((fovDeg / 2) * Math.PI) / 180);
  const aspect = view.width / view.height;
  const free = Math.max(view.height - view.top - view.bottom, view.height * 0.3) / view.height;
  return Math.max(height / (2 * t * free), width / (2 * t * aspect));
}

/** Etwas Luft um das Layout */
const MARGIN = 1.06;

/**
 * Übersicht über das ganze Layout. Mit `landscape` (eine Eigenschaft ist als Säulen
 * gewählt) schaut die Kamera schräg von vorn oben, damit man die Höhen sieht.
 */
export function overviewPose(
  layout: LayoutId,
  list: readonly Placement[],
  view: Viewport,
  fovDeg: number,
  landscape: boolean,
): OverviewPose {
  const { min, max } = bounds(list);
  const center: Vec3 = [(min[0] + max[0]) / 2, (min[1] + max[1]) / 2, (min[2] + max[2]) / 2];
  const width = max[0] - min[0];
  const height = max[1] - min[1];
  const t = Math.tan(((fovDeg / 2) * Math.PI) / 180);
  // Unten mehr verdeckt als oben: Layout um die halbe Differenz nach oben rücken, in
  // Szeneneinheiten im Abstand d
  const offsetAt = (d: number) => ((view.bottom - view.top) / 2) * ((2 * d * t) / view.height);

  if (layout === 'spirale') {
    const reach = landscape ? layoutInfo(layout).maxHeight : 0;
    const d = fitDistance(width + 2 * reach, height + 2, view, fovDeg) * MARGIN;
    const distance = d + SPIRAL_RADIUS + reach;
    return {
      position: along(center, normalize([0, 0.3, 1]), distance),
      target: center,
      offsetY: offsetAt(distance),
    };
  }

  if (!landscape) {
    const distance = fitDistance(width, height, view, fovDeg) * MARGIN;
    return {
      position: along(center, [0, 0, 1], distance),
      target: center,
      offsetY: offsetAt(distance),
    };
  }
  // Schräg von vorn oben, etwas von links: Säulen ragen zur Kamera hin, ihre Oberseiten und
  // Flanken sind sichtbar. Die Säulen brauchen mehr Platz, deshalb etwas weiter weg.
  const lift = layoutInfo(layout).maxHeight / 2;
  const target: Vec3 = [center[0], center[1], center[2] + lift];
  const distance = fitDistance(width, height, view, fovDeg) * MARGIN * 1.12;
  return {
    position: along(target, normalize([-0.22, 0.5, 0.84]), distance),
    target,
    offsetY: offsetAt(distance),
  };
}

/** Anflug auf eine Kachel: leicht von oben vor ihre Vorderseite (bzw. Säulenspitze) */
export function focusPose(place: Placement, height: number, distance = 9): CameraPose {
  const normal = frontNormal(place.ry);
  const target = along([place.x, place.y, place.z], normal, height);
  const direction = normalize([normal[0], 0.32, normal[2]]);
  return { position: along(target, direction, distance), target };
}

export interface AtomPose {
  distance: number;
  /** Versatz für `setFocalOffset`: positives x schiebt die Kamera nach rechts, y nach unten */
  offsetX: number;
  offsetY: number;
}

/**
 * Abstand und Versatz, damit eine Kugel mit Radius `radius` um den Ursprung mitten in den
 * freien Bereich passt. `right` ist der rechts verdeckte Streifen (Infofeld).
 */
export function atomPose(
  radius: number,
  view: Viewport & { right: number },
  fovDeg: number,
): AtomPose {
  const t = Math.tan(((fovDeg / 2) * Math.PI) / 180);
  const freeHeight = Math.max(view.height - view.top - view.bottom, view.height * 0.3);
  const freeWidth = Math.max(view.width - view.right, view.width * 0.4);
  // Sichtbare Höhe im Abstand d ist 2·d·t; die Kugel braucht 2·radius in beiden Richtungen
  const fraction = Math.min(freeHeight, freeWidth) / view.height;
  const distance = (radius * 1.08) / (t * fraction);
  const perPixel = (2 * distance * t) / view.height;
  return {
    distance,
    offsetX: (view.right / 2) * perPixel,
    offsetY: ((view.bottom - view.top) / 2) * perPixel,
  };
}

/** Breite und Höhe der Nuklidkarte in Szeneneinheiten: N bis 180, Z bis 120 */
const CHART_SIZE = { width: 92, height: 62 } as const;

/**
 * Nuklidkarte steil von vorn unten: Die Farben lesen sich wie eine Karte, die Höhen sieht
 * man an den Flanken. Auf schmalen Bildschirmen bleibt die Kamera näher, man
 * kann verschieben und zoomen.
 */
export function chartPose(
  view: Viewport & { right: number },
  fovDeg: number,
  lift: number,
  /** Gewählter Kern in der Ebene der Karte: Passt die Karte nicht ganz hinein, steht er in der Mitte */
  focus: [number, number] | null = null,
): AtomPose & { position: Vec3; target: Vec3 } {
  const t = Math.tan(((fovDeg / 2) * Math.PI) / 180);
  const freeHeight = Math.max(view.height - view.top - view.bottom, view.height * 0.3);
  const freeWidth = Math.max(view.width - view.right, view.width * 0.4);
  const aspect = freeWidth / view.height;
  const byHeight = (CHART_SIZE.height * 0.92) / (2 * t * (freeHeight / view.height));
  const byWidth = CHART_SIZE.width / (2 * t * aspect);
  const wanted = Math.max(byHeight, byWidth) * 1.12;
  const distance = Math.min(170, wanted);
  const perPixel = (2 * distance * t) / view.height;
  const target: Vec3 = focus && wanted > distance ? [focus[0], focus[1], lift] : [0, 0, lift];
  return {
    distance,
    position: along(target, normalize([-0.12, -0.42, 0.9]), distance),
    target,
    offsetX: (view.right / 2) * perPixel,
    offsetY: ((view.bottom - view.top) / 2) * perPixel,
  };
}
