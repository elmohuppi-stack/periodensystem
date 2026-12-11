/**
 * Zustand der Werkbank: welche Szene, welche Elemente, welches Molekül, welche Tiefe.
 * Adressen wie `#bindung/Na/Cl`, `#mulde/N2`, `#dreieck/Au/C`, `#salz/NaCl`, `#metall`,
 * `#formel/Al/O` oder `#quiz`. Die Galerie: `#galerie`, `#ethanol` oder `#ethanol/kalotten`.
 * Kapitel 3 und 4: `#bauen/CCO`, `#aufgaben/wasser`, `#trainer/so2`, `#ballons/2/2`,
 * `#pfeile/wasser`, `#flaeche/wasser`, `#quiz2`. Kapitel 7: `#molwaage/wasser/saccharose/masse`,
 * `#gleichung/methan`, `#quiz3`. Kapitel 8: `#reaktion/methan`, `#berg/wasserstoffperoxid/iodid`,
 * `#kuehlkompresse/ammoniumnitrat`. Kapitel 9: `#teilchen/no2`, `#haber/450/200`. Quiz zu 8 und 9:
 * `#quiz4`. Kapitel 10: `#pingpong/essigsaeure/1` (c = 10⁻¹ mol/L),
 * `#titration/essigsaeure/phenolphthalein`, `#quiz5`. Kapitel 11: `#oxzahl/ethanol`,
 * `#redox/daniell`, `#wasserfall/zn/cu`, `#elektrolyse/kupferchlorid`, `#elektrolyse/rost/zink`,
 * `#quiz6`.
 */
import { create } from 'zustand';
import { defaultPartner } from '../chemistry/bonding';
import { type Salt, saltById } from '../chemistry/bornHaber';
import {
  BOX_SYSTEM_IDS,
  type BoxSystemId,
  CATALYST_IDS,
  type CatalystId,
  ELECTRODE_IDS,
  ELECTROLYSIS_IDS,
  type ElectrolysisId,
  HILL_REACTION_IDS,
  INDICATOR_IDS,
  KONTO_REACTION_IDS,
  OX_IDS,
  PARTICLE_IDS,
  PINGPONG_IDS,
  PROTECTION_IDS,
  type ProtectionId,
  REACTION_IDS,
  REDOX_IDS,
  SOLUTE_IDS,
  TASK_IDS,
  TITRAND_IDS,
  WEIGH_IDS,
} from '../chemistry/ids';
import { ANIONS, CATIONS } from '../chemistry/ions';
import {
  DEFAULT_GALLERY_MOLECULE,
  type LewisConvention,
  moleculeInfo,
} from '../chemistry/molecules';
import { type Diatomic, diatomicById } from '../chemistry/morse';
import { elements } from '../data/elements';
import { extraProbe } from './shape/probes';

export type SceneId =
  | 'bindung'
  | 'mulde'
  | 'dreieck'
  | 'salz'
  | 'metall'
  | 'formel'
  | 'quiz'
  | 'galerie'
  | 'bauen'
  | 'aufgaben'
  | 'trainer'
  | 'ballons'
  | 'pfeile'
  | 'flaeche'
  | 'quiz2'
  | 'molwaage'
  | 'gleichung'
  | 'quiz3'
  | 'reaktion'
  | 'berg'
  | 'kuehlkompresse'
  | 'teilchen'
  | 'haber'
  | 'quiz4'
  | 'pingpong'
  | 'titration'
  | 'quiz5'
  | 'oxzahl'
  | 'redox'
  | 'wasserfall'
  | 'elektrolyse'
  | 'quiz6';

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
  /** Kapitel; die Quizze gehören zu zwei Kapiteln, die Galerie zu keinem */
  chapter: ChapterNumber | null;
}

/** Die Nummern folgen dem Kapitelplan; 5 und 6 kommen mit den Phasen D und E */
export type ChapterNumber = 1 | 2 | 3 | 4 | 7 | 8 | 9 | 10 | 11;

export const SCENES: readonly SceneInfo[] = [
  { id: 'bindung', code: 'BI1', title: 'Tauziehen um Elektronen', short: 'Tauziehen', chapter: 1 },
  { id: 'mulde', code: 'BI2', title: 'Die Bindung als Mulde', short: 'Mulde', chapter: 1 },
  { id: 'dreieck', code: 'BI3', title: 'Das Bindungsdreieck', short: 'Dreieck', chapter: 1 },
  { id: 'salz', code: 'BI4', title: 'Salz entsteht', short: 'Salz', chapter: 2 },
  { id: 'metall', code: 'BI5', title: 'Elektronensee im Metall', short: 'Metall', chapter: 2 },
  { id: 'formel', code: 'BI6', title: 'Salzformeln aufstellen', short: 'Formeln', chapter: 2 },
  { id: 'quiz', code: 'BU1', title: 'Quiz zu Kapitel 1 und 2', short: 'Quiz', chapter: null },
  { id: 'galerie', code: 'BU3', title: 'Galerie der Moleküle', short: 'Galerie', chapter: null },
  { id: 'bauen', code: 'WB1–WB5', title: 'Moleküle bauen', short: 'Bauen', chapter: 3 },
  { id: 'aufgaben', code: 'WB6', title: 'Bauaufgaben', short: 'Aufgaben', chapter: 3 },
  { id: 'trainer', code: 'UE1', title: 'Lewis-Formel-Trainer', short: 'Trainer', chapter: 3 },
  {
    id: 'ballons',
    code: 'GE2',
    title: 'Luftballons am Zentralatom',
    short: 'Luftballons',
    chapter: 4,
  },
  { id: 'pfeile', code: 'GE3', title: 'Polarität als Pfeile', short: 'Pfeile', chapter: 4 },
  { id: 'flaeche', code: 'GE4', title: 'Ladungsfläche', short: 'Ladungsfläche', chapter: 4 },
  { id: 'quiz2', code: 'BU1', title: 'Quiz zu Kapitel 3 und 4', short: 'Quiz', chapter: null },
  { id: 'molwaage', code: 'UE6', title: 'Die Mol-Waage', short: 'Mol-Waage', chapter: 7 },
  {
    id: 'gleichung',
    code: 'UE7',
    title: 'Gleichungen ausgleichen',
    short: 'Gleichungen',
    chapter: 7,
  },
  { id: 'quiz3', code: 'BU1', title: 'Quiz zu Kapitel 7', short: 'Quiz', chapter: null },
  {
    id: 'reaktion',
    code: 'RE1–RE2',
    title: 'Reaktionstisch und Energiekonto',
    short: 'Energiekonto',
    chapter: 8,
  },
  { id: 'berg', code: 'RE3', title: 'Der Berg dazwischen', short: 'Berg', chapter: 8 },
  {
    id: 'kuehlkompresse',
    code: 'RE6',
    title: 'Die Kühlkompresse',
    short: 'Kühlkompresse',
    chapter: 8,
  },
  { id: 'teilchen', code: 'RE4', title: 'Der Teilchenkasten', short: 'Teilchenkasten', chapter: 9 },
  { id: 'haber', code: 'RE5', title: 'Haber-Bosch', short: 'Haber-Bosch', chapter: 9 },
  { id: 'quiz4', code: 'BU1', title: 'Quiz zu Kapitel 8 und 9', short: 'Quiz', chapter: null },
  {
    id: 'pingpong',
    code: 'SR1',
    title: 'Protonen-Pingpong',
    short: 'Pingpong',
    chapter: 10,
  },
  { id: 'titration', code: 'SR2', title: 'Der Titrierplatz', short: 'Titration', chapter: 10 },
  { id: 'quiz5', code: 'BU1', title: 'Quiz zu Kapitel 10', short: 'Quiz', chapter: null },
  {
    id: 'oxzahl',
    code: 'UE3',
    title: 'Oxidationszahlen-Trainer',
    short: 'Oxidationszahlen',
    chapter: 11,
  },
  {
    id: 'redox',
    code: 'UE4',
    title: 'Redoxgleichung in Schritten',
    short: 'Redoxgleichung',
    chapter: 11,
  },
  {
    id: 'wasserfall',
    code: 'SR3',
    title: 'Der Elektronen-Wasserfall',
    short: 'Wasserfall',
    chapter: 11,
  },
  {
    id: 'elektrolyse',
    code: 'SR5',
    title: 'Elektrolyse und Rost',
    short: 'Elektrolyse',
    chapter: 11,
  },
  { id: 'quiz6', code: 'BU1', title: 'Quiz zu Kapitel 11', short: 'Quiz', chapter: null },
];

export type QuizId = 'quiz' | 'quiz2' | 'quiz3' | 'quiz4' | 'quiz5' | 'quiz6';

/** Zu welchen Kapiteln die beiden Quizze gehören */
export const QUIZ_CHAPTERS: Record<QuizId, readonly ChapterNumber[]> = {
  quiz: [1, 2],
  quiz2: [3, 4],
  quiz3: [7],
  quiz4: [8, 9],
  quiz5: [10],
  quiz6: [11],
};

export function isQuiz(scene: SceneId): scene is QuizId {
  return (
    scene === 'quiz' ||
    scene === 'quiz2' ||
    scene === 'quiz3' ||
    scene === 'quiz4' ||
    scene === 'quiz5' ||
    scene === 'quiz6'
  );
}

/** Mol-Waage: beide Schalen gleich schwer oder mit gleich vielen Teilchen */
export type WeighMode = 'masse' | 'stoffmenge';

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
  /** Werkbank: das gebaute Molekül als SMILES, leer ohne */
  smiles: string;
  /** Bauaufgabe, Teilchen des Trainers */
  task: string;
  particle: string;
  /** Luftballons: Bindungspartner und freie Paare */
  domains: readonly [number, number];
  /** Molekül für Pfeile und Ladungsfläche */
  probe: string;
  /** Mol-Waage: Stoffe der beiden Schalen und was gleich ist */
  weigh: readonly [string, string];
  weighMode: WeighMode;
  /** Gleichung zum Ausgleichen */
  equation: string;
  /** Reaktion am Reaktionstisch */
  konto: string;
  /** Reaktion am Berg und, für Wasserstoffperoxid, der Katalysator */
  hill: string;
  catalyst: CatalystId;
  /** Salz der Kühlkompresse */
  solute: string;
  /** System im Teilchenkasten */
  box: BoxSystemId;
  /** Haber-Bosch: Temperatur in °C und Druck in bar */
  haber: readonly [number, number];
  /** Protonen-Pingpong: Säure oder Base und c = 10^−dilution mol/L */
  acid: string;
  dilution: number;
  /** Titrierplatz: Säure in der Vorlage und Indikator */
  titrand: string;
  indicator: string;
  /** Oxidationszahlen-Trainer: Teilchen; Redoxgleichung: Reaktion */
  oxParticle: string;
  redox: string;
  /** Elektronen-Wasserfall: linke und rechte Halbzelle */
  cell: readonly [string, string];
  /** Elektrolyse oder Rost, und was das Eisen schützt */
  electrolysis: ElectrolysisId;
  protection: ProtectionId;
}

export const DEFAULT_ROUTE: Route = {
  scene: 'bindung',
  pair: [1, 17],
  molecule: 'H2',
  salt: 'NaCl',
  ions: [13, 8],
  gallery: DEFAULT_GALLERY_MOLECULE,
  view: 'kugelstab',
  smiles: '',
  task: 'wasser',
  particle: 'wasser',
  domains: [2, 2],
  probe: 'wasser',
  weigh: ['wasser', 'saccharose'],
  weighMode: 'masse',
  equation: 'knallgas',
  konto: 'knallgas',
  hill: 'wasserstoffperoxid',
  catalyst: 'ohne',
  solute: 'ammoniumnitrat',
  box: 'no2',
  haber: [450, 200],
  acid: 'essigsaeure',
  dilution: 1,
  titrand: 'essigsaeure',
  indicator: 'phenolphthalein',
  oxParticle: 'wasser',
  redox: 'daniell',
  cell: ['zn', 'cu'],
  electrolysis: 'kupferchlorid',
  protection: 'ohne',
};

/** Höchstens so viel Natronlauge in mL passt in die Bürette */
export const BURETTE_MAX = 50;

/** Konzentration im Protonen-Pingpong: 10⁰ bis 10⁻⁶ mol/L */
export const DILUTION = { min: 0, max: 6 } as const;

/** Grenzen der Regler bei Haber-Bosch */
export const HABER_T = { min: 200, max: 700, step: 10 } as const;
export const HABER_P = { min: 1, max: 400, step: 1 } as const;

function inRange(value: number, range: { min: number; max: number }): number | null {
  return Number.isFinite(value) && value >= range.min && value <= range.max
    ? Math.round(value)
    : null;
}

/** Nur die Felder der Adresse aus dem ganzen Zustand */
export function currentRoute(state: Route): Route {
  const route = {} as Record<keyof Route, unknown>;
  for (const key of Object.keys(DEFAULT_ROUTE) as (keyof Route)[]) route[key] = state[key];
  return route as Route;
}

/** Erlaubte Luftballons: zwei bis sechs Bereiche, mindestens ein Partner */
export function validDomains(bonded: number, lone: number): boolean {
  const total = bonded + lone;
  return bonded >= 1 && lone >= 0 && total >= 2 && total <= 6 && !(total === 6 && lone > 2);
}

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
  if (isQuiz(scene) || scene === 'metall') return { ...fallback, scene };
  if (scene === 'molwaage') {
    const a = WEIGH_IDS.find((id) => id === first?.toLowerCase());
    const b = WEIGH_IDS.find((id) => id === second?.toLowerCase());
    const third = decodeURIComponent(hash.replace(/^#/, '')).split('/')[3]?.toLowerCase();
    return {
      ...fallback,
      scene,
      weigh: [a ?? fallback.weigh[0], b ?? fallback.weigh[1]],
      weighMode:
        third === 'stoffmenge' ? 'stoffmenge' : third === 'masse' ? 'masse' : fallback.weighMode,
    };
  }
  if (scene === 'gleichung') {
    const equation = REACTION_IDS.find((id) => id === first?.toLowerCase());
    return { ...fallback, scene, equation: equation ?? fallback.equation };
  }
  if (scene === 'reaktion') {
    const konto = KONTO_REACTION_IDS.find((id) => id === first?.toLowerCase());
    return { ...fallback, scene, konto: konto ?? fallback.konto };
  }
  if (scene === 'berg') {
    const hill = HILL_REACTION_IDS.find((id) => id === first?.toLowerCase());
    const catalyst = CATALYST_IDS.find((id) => id === second?.toLowerCase());
    return {
      ...fallback,
      scene,
      hill: hill ?? fallback.hill,
      catalyst: catalyst ?? (hill ? 'ohne' : fallback.catalyst),
    };
  }
  if (scene === 'teilchen') {
    const box = BOX_SYSTEM_IDS.find((id) => id === first?.toLowerCase());
    return { ...fallback, scene, box: box ?? fallback.box };
  }
  if (scene === 'haber') {
    const t = inRange(Number(first), HABER_T);
    const p = inRange(Number(second), HABER_P);
    return {
      ...fallback,
      scene,
      haber: [t ?? fallback.haber[0], p ?? fallback.haber[1]],
    };
  }
  if (scene === 'pingpong') {
    const acid = PINGPONG_IDS.find((id) => id === first?.toLowerCase());
    const n = Number(second);
    const dilution =
      second !== undefined && Number.isInteger(n) && n >= DILUTION.min && n <= DILUTION.max
        ? n
        : null;
    return {
      ...fallback,
      scene,
      acid: acid ?? fallback.acid,
      dilution: dilution ?? fallback.dilution,
    };
  }
  if (scene === 'titration') {
    const titrand = TITRAND_IDS.find((id) => id === first?.toLowerCase());
    const indicator = INDICATOR_IDS.find((id) => id === second?.toLowerCase());
    return {
      ...fallback,
      scene,
      titrand: titrand ?? fallback.titrand,
      indicator: indicator ?? fallback.indicator,
    };
  }
  if (scene === 'oxzahl') {
    const oxParticle = OX_IDS.find((id) => id === first?.toLowerCase());
    return { ...fallback, scene, oxParticle: oxParticle ?? fallback.oxParticle };
  }
  if (scene === 'redox') {
    const redox = REDOX_IDS.find((id) => id === first?.toLowerCase());
    return { ...fallback, scene, redox: redox ?? fallback.redox };
  }
  if (scene === 'wasserfall') {
    const a = ELECTRODE_IDS.find((id) => id === first?.toLowerCase());
    const b = ELECTRODE_IDS.find((id) => id === second?.toLowerCase());
    return { ...fallback, scene, cell: [a ?? fallback.cell[0], b ?? fallback.cell[1]] };
  }
  if (scene === 'elektrolyse') {
    const electrolysis = ELECTROLYSIS_IDS.find((id) => id === first?.toLowerCase());
    const protection = PROTECTION_IDS.find((id) => id === second?.toLowerCase());
    return {
      ...fallback,
      scene,
      electrolysis: electrolysis ?? fallback.electrolysis,
      protection: protection ?? (electrolysis ? 'ohne' : fallback.protection),
    };
  }
  if (scene === 'kuehlkompresse') {
    const solute = SOLUTE_IDS.find((id) => id === first?.toLowerCase());
    return { ...fallback, scene, solute: solute ?? fallback.solute };
  }
  if (scene === 'aufgaben') {
    const task = TASK_IDS.find((id) => id === first?.toLowerCase());
    return { ...fallback, scene, task: task ?? fallback.task };
  }
  if (scene === 'trainer') {
    const particle = PARTICLE_IDS.find((id) => id === first?.toLowerCase());
    return { ...fallback, scene, particle: particle ?? fallback.particle };
  }
  if (scene === 'ballons') {
    const bonded = Number(first);
    const lone = Number(second ?? 0);
    const ok = Number.isInteger(bonded) && Number.isInteger(lone) && validDomains(bonded, lone);
    return { ...fallback, scene, domains: ok ? [bonded, lone] : fallback.domains };
  }
  if (scene === 'pfeile' || scene === 'flaeche') {
    const key = first?.toLowerCase();
    const known =
      key && (moleculeInfo(key) || (scene === 'pfeile' && extraProbe(key))) ? key : undefined;
    return { ...fallback, scene, probe: known ?? fallback.probe };
  }
  if (scene === 'bauen') {
    // SMILES kann selbst „/“ enthalten (Doppelbindungen mit Stereo)
    const smiles = decodeURIComponent(hash.replace(/^#/, '')).split('/').slice(1).join('/').trim();
    return { ...fallback, scene, smiles };
  }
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
    case 'quiz2':
    case 'quiz3':
    case 'quiz4':
    case 'quiz5':
    case 'quiz6':
      return `#${route.scene}`;
    case 'oxzahl':
      return `#oxzahl/${route.oxParticle}`;
    case 'redox':
      return `#redox/${route.redox}`;
    case 'wasserfall':
      return `#wasserfall/${route.cell[0]}/${route.cell[1]}`;
    case 'elektrolyse':
      return route.electrolysis === 'rost'
        ? `#elektrolyse/rost/${route.protection}`
        : `#elektrolyse/${route.electrolysis}`;
    case 'pingpong':
      return `#pingpong/${route.acid}/${route.dilution}`;
    case 'titration':
      return `#titration/${route.titrand}/${route.indicator}`;
    case 'reaktion':
      return `#reaktion/${route.konto}`;
    case 'berg':
      return route.hill === 'wasserstoffperoxid'
        ? `#berg/${route.hill}/${route.catalyst}`
        : `#berg/${route.hill}`;
    case 'kuehlkompresse':
      return `#kuehlkompresse/${route.solute}`;
    case 'teilchen':
      return `#teilchen/${route.box}`;
    case 'haber':
      return `#haber/${route.haber[0]}/${route.haber[1]}`;
    case 'molwaage':
      return `#molwaage/${route.weigh[0]}/${route.weigh[1]}/${route.weighMode}`;
    case 'gleichung':
      return `#gleichung/${route.equation}`;
    case 'aufgaben':
      return `#aufgaben/${route.task}`;
    case 'trainer':
      return `#trainer/${route.particle}`;
    case 'ballons':
      return `#ballons/${route.domains[0]}/${route.domains[1]}`;
    case 'pfeile':
    case 'flaeche':
      return `#${route.scene}/${route.probe}`;
    case 'formel':
      return `#formel/${route.ions.map(symbolOf).join('/')}`;
    case 'bauen':
      return route.smiles ? `#bauen/${encodeURIComponent(route.smiles)}` : '#bauen';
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
  /** Titrierplatz: Natronlauge aus der Bürette in mL */
  burette: number;
  /** Salzformel: wie viele Kationen und Anionen gerade auf dem Tisch liegen */
  counts: readonly [number, number];
  /** Laufende Tour und ihr Schritt, `null` ohne Tour */
  tour: { id: TourId; step: number } | null;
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
  setTour: (tour: { id: TourId; step: number } | null) => void;
  setCounts: (counts: readonly [number, number]) => void;
  setGallery: (id: string) => void;
  setView: (view: MoleculeView) => void;
  setConvention: (convention: LewisConvention) => void;
  setAtom: (atom: number | null) => void;
  setLabels: (labels: boolean) => void;
  setSmiles: (smiles: string) => void;
  setTask: (task: string) => void;
  setParticle: (particle: string) => void;
  setDomains: (domains: readonly [number, number]) => void;
  setProbe: (probe: string) => void;
  setWeigh: (weigh: readonly [string, string]) => void;
  setWeighMode: (mode: WeighMode) => void;
  setEquation: (equation: string) => void;
  setKonto: (konto: string) => void;
  setHill: (hill: string) => void;
  setCatalyst: (catalyst: CatalystId) => void;
  setSolute: (solute: string) => void;
  setBox: (box: BoxSystemId) => void;
  setHaber: (haber: readonly [number, number]) => void;
  setAcid: (acid: string) => void;
  setDilution: (dilution: number) => void;
  setTitrand: (titrand: string) => void;
  setIndicator: (indicator: string) => void;
  setBurette: (ml: number) => void;
  setOxParticle: (id: string) => void;
  setRedox: (id: string) => void;
  setCell: (cell: readonly [string, string]) => void;
  setElectrolysis: (id: ElectrolysisId) => void;
  setProtection: (id: ProtectionId) => void;
}

/** Die Touren: Kapitel 1 und 2, Kapitel 3, Kapitel 4, Kapitel 7, 8, 9, 10 und 11 */
export type TourId =
  | 'bindung'
  | 'molekuele'
  | 'gestalt'
  | 'rechnen'
  | 'energie'
  | 'gleichgewicht'
  | 'saeuren'
  | 'strom';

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
  burette: 0,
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
      ...(route.titrand !== s.titrand ? { burette: 0 } : {}),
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
  setSmiles: (smiles) => set({ smiles }),
  setTask: (task) => set({ task }),
  setParticle: (particle) => set({ particle }),
  setDomains: (domains) => set({ domains }),
  setProbe: (probe) => set({ probe }),
  setWeigh: (weigh) => set({ weigh }),
  setWeighMode: (weighMode) => set({ weighMode }),
  setEquation: (equation) => set({ equation }),
  setKonto: (konto) => set({ konto }),
  setHill: (hill) => set({ hill }),
  setCatalyst: (catalyst) => set({ catalyst }),
  setSolute: (solute) => set({ solute }),
  setBox: (box) => set({ box }),
  setHaber: (haber) => set({ haber }),
  setAcid: (acid) => set({ acid }),
  setDilution: (dilution) =>
    set({ dilution: Math.max(DILUTION.min, Math.min(DILUTION.max, Math.round(dilution))) }),
  setTitrand: (titrand) => set({ titrand, burette: 0 }),
  setIndicator: (indicator) => set({ indicator }),
  setBurette: (ml) =>
    set({ burette: Math.max(0, Math.min(BURETTE_MAX, Math.round(ml * 100) / 100)) }),
  setOxParticle: (oxParticle) => set({ oxParticle }),
  setRedox: (redox) => set({ redox }),
  setCell: (cell) => set({ cell }),
  setElectrolysis: (electrolysis) => set({ electrolysis }),
  setProtection: (protection) => set({ protection }),
}));
