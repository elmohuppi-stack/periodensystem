/**
 * Zustand der Werkbank: welche Szene, welche Elemente, welches Molekül, welche Tiefe.
 * Adressen wie `#bindung/Na/Cl`, `#mulde/N2` oder `#dreieck/Au/C`.
 */
import { create } from 'zustand';
import { defaultPartner } from '../chemistry/bonding';
import { type Diatomic, diatomicById } from '../chemistry/morse';
import { elements } from '../data/elements';

export type SceneId = 'bindung' | 'mulde' | 'dreieck';
export type Depth = 'einstieg' | 'vertiefung';

export const SCENES: readonly { id: SceneId; code: string; title: string; short: string }[] = [
  { id: 'bindung', code: 'BI1', title: 'Tauziehen um Elektronen', short: 'Tauziehen' },
  { id: 'mulde', code: 'BI2', title: 'Die Bindung als Mulde', short: 'Mulde' },
  { id: 'dreieck', code: 'BI3', title: 'Das Bindungsdreieck', short: 'Dreieck' },
];

export interface Route {
  scene: SceneId;
  /** Ordnungszahlen der beiden Atome */
  pair: readonly [number, number];
  molecule: Diatomic['id'];
}

export const DEFAULT_ROUTE: Route = { scene: 'bindung', pair: [1, 17], molecule: 'H2' };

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
  const scene = SCENES.find((s) => s.id === rawScene.toLowerCase())?.id;
  if (!scene) return fallback;
  if (scene === 'mulde') {
    const molecule = first ? diatomicById(first)?.id : undefined;
    return { ...fallback, scene, molecule: molecule ?? fallback.molecule };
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

export function routeToHash(route: Route): string {
  if (route.scene === 'mulde') return `#mulde/${route.molecule}`;
  const [a, b] = route.pair.map((z) => elements[z - 1]?.symbol ?? String(z));
  return `#${route.scene}/${a}/${b}`;
}

const DEPTH_KEY = 'periodensystem.werkbank.tiefe';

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
  setRoute: (route: Route) => void;
  setScene: (scene: SceneId) => void;
  setElement: (slot: 0 | 1, z: number) => void;
  setPair: (pair: readonly [number, number]) => void;
  setSlot: (slot: 0 | 1) => void;
  setMolecule: (id: Diatomic['id']) => void;
  setDepth: (depth: Depth) => void;
  setFree: (free: number | null) => void;
  setDistance: (distance: number, running?: boolean) => void;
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
  setRoute: (route) => set({ ...route, free: null }),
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
}));
