/**
 * Zustand der Werkbank: welche Szene, welche Elemente, welches Molekül, welche Tiefe.
 * Adressen wie `#bindung/Na/Cl`, `#mulde/N2`, `#dreieck/Au/C`, `#salz/NaCl`, `#metall`,
 * `#formel/Al/O` oder `#quiz`. Die Galerie: `#galerie`, `#ethanol` oder `#ethanol/kalotten`.
 */
import { create } from 'zustand';
import { defaultPartner } from '../chemistry/bonding';
import { type Salt, saltById } from '../chemistry/bornHaber';
import { ANIONS, CATIONS } from '../chemistry/ions';
import {
  DEFAULT_GALLERY_MOLECULE,
  type LewisConvention,
  moleculeInfo,
} from '../chemistry/molecules';
import { type Diatomic, diatomicById } from '../chemistry/morse';
import { elements } from '../data/elements';

export type SceneId =
  | 'bindung'
  | 'mulde'
  | 'dreieck'
  | 'salz'
  | 'metall'
  | 'formel'
  | 'quiz'
  | 'galerie';

/** Die vier Darstellungen der Galerie */
export type MoleculeView = 'kugelstab' | 'kalotten' | 'staebchen' | 'lewis';

export const MOLECULE_VIEWS: readonly { id: MoleculeView; label: string; hint: string }[] = [
  { id: 'kugelstab', label: 'Kugel-Stab', hint: 'Atome als Kugeln, Bindungen als Stäbe' },
  {
    id: 'kalotten',
    label: 'Kalotten',
    hint: 'Jedes Atom so groß wie sein Van-der-Waals-Radius: so viel Platz nimmt das Molekül ein',
  },
  { id: 'staebchen', label: 'Stäbchen', hint: 'Nur die Bindungen, das Gerüst des Moleküls' },
  {
    id: 'lewis',
    label: 'Lewis-Formel',
    hint: 'Valenzstrichformel: Bindungen und freie Elektronenpaare als Striche',
  },
];
export type Depth = 'einstieg' | 'vertiefung';

export interface SceneInfo {
  id: SceneId;
  /** Kürzel der Idee im Plan */
  code: string;
  title: string;
  short: string;
  /** Kapitel; das Quiz gehört zu beiden, die Galerie zu keinem */
  chapter: 1 | 2 | null;
}

export const SCENES: readonly SceneInfo[] = [
  { id: 'bindung', code: 'BI1', title: 'Tauziehen um Elektronen', short: 'Tauziehen', chapter: 1 },
  { id: 'mulde', code: 'BI2', title: 'Die Bindung als Mulde', short: 'Mulde', chapter: 1 },
  { id: 'dreieck', code: 'BI3', title: 'Das Bindungsdreieck', short: 'Dreieck', chapter: 1 },
  { id: 'salz', code: 'BI4', title: 'Salz entsteht', short: 'Salz', chapter: 2 },
  { id: 'metall', code: 'BI5', title: 'Elektronensee im Metall', short: 'Metall', chapter: 2 },
  { id: 'formel', code: 'BI6', title: 'Salzformeln aufstellen', short: 'Formeln', chapter: 2 },
  { id: 'quiz', code: 'BU1', title: 'Quiz zu Kapitel 1 und 2', short: 'Quiz', chapter: null },
  { id: 'galerie', code: 'BU3', title: 'Galerie der Moleküle', short: 'Galerie', chapter: null },
];

export interface Route {
  scene: SceneId;
  /** Ordnungszahlen der beiden Atome */
  pair: readonly [number, number];
  molecule: Diatomic['id'];
  salt: Salt['id'];
  /** Kation und Anion für die Salzformel */
  ions: readonly [number, number];
  /** Molekül der Galerie und seine Darstellung */
  gallery: string;
  view: MoleculeView;
}

export const DEFAULT_ROUTE: Route = {
  scene: 'bindung',
  pair: [1, 17],
  molecule: 'H2',
  salt: 'NaCl',
  ions: [13, 8],
  gallery: DEFAULT_GALLERY_MOLECULE,
  view: 'kugelstab',
};

function viewOf(token: string | undefined): MoleculeView | undefined {
  const key = token?.toLowerCase();
  return MOLECULE_VIEWS.find((v) => v.id === key)?.id;
}

function zOf(token: string | undefined): number | null {
  if (!token) return null;
  const key = token.toLowerCase();
  const hit = elements.find((e) => e.symbol.toLowerCase() === key || String(e.z) === key);
  return hit ? hit.z : null;
}

/** Liest eine Adresse; Unbekanntes fällt auf `fallback` zurück */
export function parseHash(hash: string, fallback: Route = DEFAULT_ROUTE): Route {
  const [rawScene = '', first, second] = decodeURIComponent(hash.replace(/^#/, ''))
    .trim()
    .split('/');
  // Ein Molekül der Galerie direkt: `#ethanol` oder `#ethanol/kalotten`
  const molecule = moleculeInfo(rawScene.toLowerCase());
  if (molecule) {
    return {
      ...fallback,
      scene: 'galerie',
      gallery: molecule.id,
      view: viewOf(first) ?? 'kugelstab',
    };
  }
  const scene = SCENES.find((s) => s.id === rawScene.toLowerCase())?.id;
  if (!scene) return fallback;
  if (scene === 'galerie') {
    const picked = first ? moleculeInfo(first.toLowerCase())?.id : undefined;
    return {
      ...fallback,
      scene,
      gallery: picked ?? fallback.gallery,
      view: (picked ? viewOf(second) : viewOf(first)) ?? fallback.view,
    };
  }
  if (scene === 'quiz' || scene === 'metall') return { ...fallback, scene };
  if (scene === 'mulde') {
    const molecule = first ? diatomicById(first)?.id : undefined;
    return { ...fallback, scene, molecule: molecule ?? fallback.molecule };
  }
  if (scene === 'salz') {
    const salt = first ? saltById(first)?.id : undefined;
    return { ...fallback, scene, salt: salt ?? fallback.salt };
  }
  if (scene === 'formel') {
    const c = zOf(first);
    const a = zOf(second);
    return {
      ...fallback,
      scene,
      ions: [
        c !== null && CATIONS.includes(c) ? c : fallback.ions[0],
        a !== null && ANIONS.includes(a) ? a : fallback.ions[1],
      ],
    };
  }
  const a = zOf(first);
  if (a === null) return { ...fallback, scene };
  let b = zOf(second);
  if (b === null) {
    const element = elements[a - 1];
    b = element ? zOf(defaultPartner(element)) : a;
  }
  return { ...fallback, scene, pair: [a, b ?? a] };
}

const symbolOf = (z: number) => elements[z - 1]?.symbol ?? String(z);

export function routeToHash(route: Route): string {
  switch (route.scene) {
    case 'mulde':
      return `#mulde/${route.molecule}`;
    case 'salz':
      return `#salz/${route.salt}`;
    case 'metall':
    case 'quiz':
      return `#${route.scene}`;
    case 'formel':
      return `#formel/${route.ions.map(symbolOf).join('/')}`;
    case 'galerie':
      return route.view === 'kugelstab' ? `#${route.gallery}` : `#${route.gallery}/${route.view}`;
    default:
      return `#${route.scene}/${route.pair.map(symbolOf).join('/')}`;
  }
}

const DEPTH_KEY = 'periodensystem.werkbank.tiefe';
const CONVENTION_KEY = 'periodensystem.werkbank.lewis';

function storedConvention(): LewisConvention {
  try {
    return localStorage.getItem(CONVENTION_KEY) === 'aufweitung' ? 'aufweitung' : 'ladungen';
  } catch {
    return 'ladungen';
  }
}

function storedDepth(): Depth {
  try {
    return localStorage.getItem(DEPTH_KEY) === 'vertiefung' ? 'vertiefung' : 'einstieg';
  } catch {
    return 'einstieg';
  }
}

interface WerkbankState extends Route {
  depth: Depth;
  /** Welches der beiden Atome die Auswahl im kleinen Periodensystem gerade ersetzt */
  slot: 0 | 1;
  /** Freier Regler beim Tauziehen: ΔEN zweier gedachter Atome, `null` = die gewählten Elemente */
  free: number | null;
  /** Mulde: Abstand der Atome in Å und ob das Molekül gerade frei schwingt */
  distance: number;
  running: boolean;
  /** Energietreppe: wie viele Schritte schon gezeigt sind (0 bis 5) */
  ladderStep: number;
  /** Salzformel: wie viele Kationen und Anionen gerade auf dem Tisch liegen */
  counts: readonly [number, number];
  /** Laufender Schritt der Tour, `null` ohne Tour */
  tour: number | null;
  /** Galerie: Schreibweise der Lewis-Formel und angeklicktes Atom */
  convention: LewisConvention;
  atom: number | null;
  /** Jedes Atom trägt sein Symbol (hilft bei Farbsehschwäche) */
  labels: boolean;
  setRoute: (route: Route) => void;
  setScene: (scene: SceneId) => void;
  setElement: (slot: 0 | 1, z: number) => void;
  setPair: (pair: readonly [number, number]) => void;
  setSlot: (slot: 0 | 1) => void;
  setMolecule: (id: Diatomic['id']) => void;
  setDepth: (depth: Depth) => void;
  setFree: (free: number | null) => void;
  setDistance: (distance: number, running?: boolean) => void;
  setSalt: (salt: Salt['id']) => void;
  setLadderStep: (step: number) => void;
  setIons: (ions: readonly [number, number]) => void;
  setTour: (step: number | null) => void;
  setCounts: (counts: readonly [number, number]) => void;
  setGallery: (id: string) => void;
  setView: (view: MoleculeView) => void;
  setConvention: (convention: LewisConvention) => void;
  setAtom: (atom: number | null) => void;
  setLabels: (labels: boolean) => void;
}

export const useWerkbank = create<WerkbankState>((set) => ({
  ...parseHash(typeof window === 'undefined' ? '' : window.location.hash),
  depth: typeof window === 'undefined' ? 'einstieg' : storedDepth(),
  slot: 1,
  free: null,
  distance:
    diatomicById(parseHash(typeof window === 'undefined' ? '' : window.location.hash).molecule)
      ?.re ?? 0.74,
  running: false,
  ladderStep: 0,
  counts: [1, 1],
  tour: null,
  convention: typeof window === 'undefined' ? 'ladungen' : storedConvention(),
  atom: null,
  labels: false,
  setRoute: (route) =>
    set((s) => ({
      ...route,
      free: null,
      ...(route.molecule !== s.molecule
        ? { distance: diatomicById(route.molecule)?.re ?? 1, running: false }
        : {}),
      ...(route.salt !== s.salt ? { ladderStep: 0 } : {}),
      ...(route.ions[0] !== s.ions[0] || route.ions[1] !== s.ions[1]
        ? { counts: [1, 1] as const }
        : {}),
      ...(route.gallery !== s.gallery ? { atom: null } : {}),
    })),
  setScene: (scene) => set({ scene }),
  setElement: (slot, z) =>
    set((s) => {
      const pair: [number, number] = [s.pair[0], s.pair[1]];
      pair[slot] = z;
      // Nach dem ersten Atom ist das zweite dran, danach wieder das zweite
      return { pair, slot: 1, free: null };
    }),
  setPair: (pair) => set({ pair, slot: 1, free: null }),
  setSlot: (slot) => set({ slot }),
  setMolecule: (molecule) =>
    set({ molecule, distance: diatomicById(molecule)?.re ?? 1, running: false }),
  setDepth: (depth) => {
    try {
      localStorage.setItem(DEPTH_KEY, depth);
    } catch {
      // ohne Speicher gilt die Wahl nur bis zum Neuladen
    }
    set({ depth });
  },
  setFree: (free) => set({ free }),
  setDistance: (distance, running = false) => set({ distance, running }),
  setSalt: (salt) => set({ salt, ladderStep: 0 }),
  setLadderStep: (ladderStep) => set({ ladderStep: Math.max(0, Math.min(5, ladderStep)) }),
  setIons: (ions) => set({ ions, counts: [1, 1] }),
  setCounts: (counts) =>
    set({ counts: [Math.max(1, Math.min(6, counts[0])), Math.max(1, Math.min(6, counts[1]))] }),
  setTour: (tour) => set({ tour }),
  setGallery: (gallery) => set({ scene: 'galerie', gallery, atom: null }),
  setView: (view) => set({ view }),
  setConvention: (convention) => {
    try {
      localStorage.setItem(CONVENTION_KEY, convention);
    } catch {
      // ohne Speicher gilt die Wahl nur bis zum Neuladen
    }
    set({ convention });
  },
  setAtom: (atom) => set({ atom }),
  setLabels: (labels) => set({ labels }),
}));
