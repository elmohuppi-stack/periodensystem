/**
 * Die historischen Atommodelle: Beschreibung und Position jedes Elektrons zu einer Zeit.
 * Reine Rechnung, ohne Three.js.
 */
import { fibonacciSphere, hash01, SOLID_RADIUS, shellRadius, type Vec3 } from './geometry';

export type ModelId = 'dalton' | 'thomson' | 'rutherford' | 'bohr' | 'schalen' | 'orbitale';

export interface ModelInfo {
  id: ModelId;
  label: string;
  year: string;
  who: string;
  /** Was das Modell sagt */
  idea: string;
  /** Was nicht dazu passte und zum nächsten Modell führte */
  limit: string;
}

export const MODELS: readonly ModelInfo[] = [
  {
    id: 'dalton',
    label: 'Dalton',
    year: '1803',
    who: 'John Dalton',
    idea: 'Atome sind winzige, massive Kugeln, die sich nicht teilen lassen. Jedes Element hat seine eigene Sorte Atome mit eigener Masse. Verbindungen entstehen, wenn sich Atome in festen Zahlenverhältnissen zusammenlagern.',
    limit:
      '1897 entdeckte J. J. Thomson das Elektron, ein Teilchen, das viel leichter ist als jedes Atom. Atome müssen also aus noch kleineren Teilen bestehen.',
  },
  {
    id: 'thomson',
    label: 'Thomson',
    year: '1904',
    who: 'Joseph John Thomson',
    idea: 'Das Atom ist eine Kugel aus gleichmäßig verteilter positiver Ladung. Darin stecken die negativen Elektronen wie Rosinen in einem Kuchen. Nach außen ist das Atom neutral.',
    limit:
      'Beim Streuversuch prallten einzelne Alphateilchen von der Goldfolie zurück, als hätten sie etwas Hartes getroffen. In einem gleichmäßigen „Kuchen“ ist das unmöglich.',
  },
  {
    id: 'rutherford',
    label: 'Rutherford',
    year: '1911',
    who: 'Ernest Rutherford',
    idea: 'Geiger und Marsden schossen 1909 Alphateilchen auf eine dünne Goldfolie. Fast alle flogen hindurch, sehr wenige wurden stark abgelenkt. Rutherford folgerte: Fast die ganze Masse und die positive Ladung sitzen in einem winzigen Kern, um den die Elektronen kreisen. Das Atom ist fast leer.',
    limit:
      'Nach der damaligen Physik müssten kreisende Elektronen ständig Licht abstrahlen und in Sekundenbruchteilen in den Kern stürzen. Und warum leuchten Gase nur in ganz bestimmten Farben?',
  },
  {
    id: 'bohr',
    label: 'Bohr',
    year: '1913',
    who: 'Niels Bohr',
    idea: 'Elektronen kreisen nur auf bestimmten Bahnen mit fester Energie, und dort strahlen sie nicht. Springt ein Elektron auf eine weiter innen liegende Bahn, sendet es ein Lichtteilchen (Photon) aus. Dessen Farbe passt genau zum Energieunterschied der Bahnen. So erklärte Bohr die Spektrallinien des Wasserstoffs.',
    limit:
      'Für Atome mit mehreren Elektronen stimmen Bohrs Berechnungen nicht. Und Elektronen haben in Wirklichkeit keine festen Bahnen.',
  },
  {
    id: 'schalen',
    label: 'Schalenmodell',
    year: 'ab 1916',
    who: 'Walther Kossel, Niels Bohr',
    idea: 'Die Elektronen verteilen sich auf Schalen K, L, M, N … In die n-te Schale passen höchstens 2n² Elektronen. Die äußerste Schale, die Valenzschale, bestimmt das chemische Verhalten: Elemente mit gleich vielen Valenzelektronen stehen in derselben Hauptgruppe und reagieren ähnlich.',
    limit:
      'Warum sich ab Kalium die vierte Schale füllt, bevor die dritte voll ist, erklärt erst das Orbitalmodell (Schrödinger, 1926).',
  },
  {
    id: 'orbitale',
    label: 'Orbitale',
    year: '1926',
    who: 'Erwin Schrödinger, Werner Heisenberg',
    idea: 'Elektronen verhalten sich wie Wellen. Wo genau ein Elektron ist, lässt sich nicht sagen, nur wo man es wie wahrscheinlich antrifft. Diese Aufenthaltsräume heißen Orbitale: kugelförmige s-Orbitale, hantelförmige p-Orbitale und verzweigtere d- und f-Orbitale. In jedes Orbital passen höchstens zwei Elektronen.',
    limit:
      'Das Orbitalmodell ist bis heute die Grundlage der Chemie. Exakt ausrechnen lässt es sich aber nur für Wasserstoff, bei allen anderen Atomen sind die Orbitale Näherungen. Bei schweren Elementen spielt zusätzlich die Relativitätstheorie mit: Nahe dem Kern werden die Elektronen so schnell, dass sich die Orbitale verändern. Deshalb glänzt Gold gelb und ist Quecksilber bei Zimmertemperatur flüssig.',
  },
];

export function modelInfo(id: ModelId): ModelInfo {
  return MODELS.find((m) => m.id === id) ?? (MODELS[0] as ModelInfo);
}

/** Nachbarmodell in der Zeitleiste, `null` am Rand */
export function adjacentModel(id: ModelId, step: -1 | 1): ModelId | null {
  const i = MODELS.findIndex((m) => m.id === id);
  return MODELS[i + step]?.id ?? null;
}

export interface ElectronLayout {
  /** Schale je Elektron, von innen nach außen */
  shells: readonly number[];
  /** Elektronen je Schale */
  counts: readonly number[];
}

/** Platz des Elektrons in seiner Schale (0 … count−1) */
function slot(layout: ElectronLayout, i: number): { n: number; j: number; count: number } {
  const n = layout.shells[i] ?? 1;
  let first = 0;
  for (let k = 0; k < n - 1; k++) first += layout.counts[k] ?? 0;
  return { n, j: i - first, count: layout.counts[n - 1] ?? 1 };
}

/** Winkelgeschwindigkeit auf Bahn n: innen schneller als außen */
export function orbitSpeed(n: number): number {
  return 1.5 / n;
}

/**
 * Position von Elektron i im Modell zur Zeit t (Sekunden). `radiusOverride` setzt den
 * Bahnradius, etwa während eines Sprungs im Bohr-Modell.
 */
export function electronPosition(
  model: ModelId,
  layout: ElectronLayout,
  i: number,
  t: number,
  radiusOverride?: number,
): Vec3 {
  const total = layout.shells.length;
  switch (model) {
    case 'dalton':
      return [0, 0, 0];
    case 'thomson': {
      // Gleichmäßig im Inneren verteilt, leicht zitternd
      const [x, y, z] = fibonacciSphere(i, total);
      const r = SOLID_RADIUS * 0.82 * Math.cbrt((i + 0.5) / total);
      const wobble = 0.05 * Math.sin(t * 2 + i);
      return [x * r + wobble, y * r, z * r - wobble];
    }
    case 'rutherford': {
      // Jedes Elektron auf eigener, schräger Kreisbahn
      const r = radiusOverride ?? 2 + 3.4 * hash01(i, 1);
      const tilt = (hash01(i, 2) - 0.5) * Math.PI;
      const turn = hash01(i, 3) * Math.PI * 2;
      const angle = hash01(i, 4) * Math.PI * 2 + t * 1.6 * (1.8 / r);
      const px = r * Math.cos(angle);
      const py = r * Math.sin(angle) * Math.cos(tilt);
      const pz = r * Math.sin(angle) * Math.sin(tilt);
      return [
        px * Math.cos(turn) - pz * Math.sin(turn),
        py,
        px * Math.sin(turn) + pz * Math.cos(turn),
      ];
    }
    case 'bohr': {
      // Gleichmäßig verteilt auf flachen Kreisbahnen
      const { n, j, count } = slot(layout, i);
      const r = radiusOverride ?? shellRadius(n);
      const angle = (2 * Math.PI * j) / count + t * orbitSpeed(n) + n * 0.7;
      return [r * Math.cos(angle), r * Math.sin(angle), 0];
    }
    case 'schalen':
    case 'orbitale': {
      // Im Orbitalmodell verblassen die Elektronen dort; Bahnen gibt es dann nicht mehr
      // Gleichmäßig auf der Kugelschale, die sich langsam dreht
      const { n, j, count } = slot(layout, i);
      const r = radiusOverride ?? shellRadius(n);
      const [x, y, z] = fibonacciSphere(j, count);
      const angle = t * 0.25 * (n % 2 === 0 ? -1 : 1) + n;
      const c = Math.cos(angle);
      const s = Math.sin(angle);
      return [r * (x * c - z * s), r * y, r * (x * s + z * c)];
    }
  }
}
