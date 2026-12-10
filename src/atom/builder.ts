/**
 * Atom-Baukasten: aus Protonen, Neutronen und Elektronen ein Atom bauen. Was ist es für ein
 * Element, welches Isotop, welche Ladung, ist der Kern stabil? Reine Rechnung, ohne Three.js.
 */
import { elementByZ } from '../data/elements';
import { decayKind, formatHalfLife, type Isotope, type IsotopeTable } from '../data/isotopes';
import { superscript } from '../ui/format';
import { mainDecay } from './chart';
import { shellCounts } from './configuration';
import { nucleusRadius } from './geometry';
import { KERN_SCALE } from './nucleus';

export interface Build {
  p: number;
  n: number;
  e: number;
}

export type Particle = keyof Build;

export const EMPTY_BUILD: Build = { p: 0, n: 0, e: 0 };

/** Obergrenzen: das schwerste bekannte Element und ein paar Neutronen mehr als je gesehen */
export const BUILD_LIMITS: Build = { p: 118, n: 180, e: 118 };

export function changeBuild(build: Build, particle: Particle, delta: number): Build {
  const value = Math.min(BUILD_LIMITS[particle], Math.max(0, build[particle] + delta));
  return { ...build, [particle]: value };
}

/** Elektronen je Schale: so verteilt wie beim neutralen Atom mit ebenso vielen Elektronen */
export function buildShells(e: number): number[] {
  if (e <= 0) return [];
  const element = elementByZ(Math.min(e, 118));
  return element ? shellCounts(element.electronConfiguration) : [];
}

/** Ladung als Text mit hochgestelltem Zeichen: „²⁺“, „⁻“, leer bei neutral */
export function chargeSuffix(charge: number): string {
  if (charge === 0) return '';
  const size = Math.abs(charge) === 1 ? '' : superscript(Math.abs(charge));
  return `${size}${charge > 0 ? '⁺' : '⁻'}`;
}

export type Tone = 'leer' | 'stabil' | 'radioaktiv' | 'unbekannt' | 'unmoeglich';

export interface BuildInfo {
  /** Überschrift, etwa „Kohlenstoff-14“ */
  title: string;
  /** Kurzzeichen mit Massenzahl und Ladung, etwa „¹⁴C“ oder „²³Na⁺“ */
  formula: string;
  /** Was es ist: „neutrales Atom“, „positives Ion“, „Alphateilchen“ … */
  kind: string;
  tone: Tone;
  /** Was der Kern tut, ein Satz */
  nucleus: string;
  /** Hinweise zur Ladung oder zu Besonderheiten */
  notes: string[];
  isotope?: Isotope;
}

function known(table: IsotopeTable | null, p: number, n: number): Isotope | undefined {
  return table?.get(p)?.find((i) => i.n === n);
}

/** Was der Baukasten gerade enthält, auf Deutsch beschrieben */
export function describeBuild(build: Build, table: IsotopeTable | null): BuildInfo {
  const { p, n, e } = build;
  if (p === 0) {
    if (n === 0 && e === 0) {
      return {
        title: 'Noch leer',
        formula: '',
        kind: 'Füge Teilchen hinzu',
        tone: 'leer',
        nucleus: 'Ein Atom braucht einen Kern, und der braucht mindestens ein Proton.',
        notes: [],
      };
    }
    if (n === 1 && e === 0) {
      return {
        title: 'Ein freies Neutron',
        formula: 'n',
        kind: 'kein Atom',
        tone: 'radioaktiv',
        nucleus:
          'Allein lebt ein Neutron nicht lange: Nach etwa 10 Minuten ist die Hälfte in ein Proton, ein Elektron und ein Antineutrino zerfallen.',
        notes: [],
      };
    }
    return {
      title: n > 0 ? 'Nur Neutronen' : 'Nur Elektronen',
      formula: '',
      kind: 'kein Atom',
      tone: 'unmoeglich',
      nucleus:
        n > 0
          ? 'Ohne Protonen halten Neutronen nicht zusammen: So einen Kern gibt es nicht.'
          : 'Ohne Kern gibt es nichts, was die Elektronen festhält. Sie fliegen davon.',
      notes: [],
    };
  }

  const element = elementByZ(p);
  const name = element?.name ?? `Element ${p}`;
  const symbol = element?.symbol ?? '?';
  const a = p + n;
  const charge = p - e;
  const isotope = known(table, p, n);
  const notes: string[] = [];

  let kind = 'neutrales Atom';
  if (e === 0) {
    kind =
      p === 1 && n === 0
        ? 'ein Proton, der Kern des Wasserstoffs'
        : p === 1 && n === 1
          ? 'ein Deuteron, der Kern des schweren Wasserstoffs'
          : p === 2 && n === 2
            ? 'ein Alphateilchen, der Kern von Helium-4'
            : 'ein nackter Kern ohne Elektronen';
  } else if (charge > 0) {
    kind = `positives Ion: ${charge === 1 ? 'ein Elektron fehlt' : `${charge} Elektronen fehlen`}`;
  } else if (charge < 0) {
    kind = `negatives Ion: ${charge === -1 ? 'ein Elektron zu viel' : `${-charge} Elektronen zu viel`}`;
  }

  if (e > 0 && charge !== 0) {
    const sign = charge > 0 ? `+${charge}` : String(charge);
    const usual = (element?.oxidationStates ?? '').split(',').map((s) => s.trim());
    if (charge < -1) {
      notes.push(
        'Ein einzelnes Atom hält höchstens ein zusätzliches Elektron fest. Mehr gibt es nur in Verbindungen, etwa O²⁻ im Gestein.',
      );
    } else if (usual.includes(sign) || usual.includes(sign.replace('+', ''))) {
      notes.push(`So kommt ${name} oft in Verbindungen vor, etwa in Salzen.`);
    } else if (charge > 3) {
      notes.push('So viele Elektronen abzureißen kostet sehr viel Energie.');
    }
  }

  let tone: Tone;
  let nucleus: string;
  if (isotope?.stable) {
    tone = 'stabil';
    nucleus = 'Der Kern ist stabil: Er zerfällt nie.';
  } else if (isotope) {
    tone = 'radioaktiv';
    const mode = mainDecay(isotope);
    nucleus = `Der Kern ist radioaktiv. Halbwertszeit ${formatHalfLife(isotope.halfLife, isotope.operator)}${mode ? `, meist ${decayKind(mode).name}` : ''}.`;
  } else {
    tone = 'unbekannt';
    const list = table?.get(p) ?? [];
    const lightest = list[0]?.n;
    const heaviest = list.at(-1)?.n;
    nucleus =
      lightest !== undefined && n < lightest
        ? 'Diesen Kern hat noch niemand beobachtet: Für so viele Protonen sind es zu wenige Neutronen. Er würde sofort auseinanderfallen.'
        : heaviest !== undefined && n > heaviest
          ? 'Diesen Kern hat noch niemand beobachtet: zu viele Neutronen. Sie würden sofort wieder herausfallen.'
          : 'Diesen Kern hat noch niemand beobachtet.';
  }

  return {
    title: `${name}-${a}`,
    formula: `${superscript(a)}${symbol}${e > 0 ? chargeSuffix(charge) : ''}`,
    kind,
    tone,
    nucleus,
    notes,
    isotope,
  };
}

export interface Goal {
  id: string;
  text: string;
  done: (build: Build, table: IsotopeTable | null) => boolean;
}

/** Kleine Aufgaben zum Ausprobieren, von leicht nach schwer */
export const GOALS: readonly Goal[] = [
  {
    id: 'wasserstoff',
    text: 'Baue ein Wasserstoffatom',
    done: (b) => b.p === 1 && b.n === 0 && b.e === 1,
  },
  { id: 'helium', text: 'Baue Helium-4', done: (b) => b.p === 2 && b.n === 2 && b.e === 2 },
  { id: 'alpha', text: 'Baue ein Alphateilchen', done: (b) => b.p === 2 && b.n === 2 && b.e === 0 },
  {
    id: 'kohlenstoff',
    text: 'Baue Kohlenstoff-12',
    done: (b) => b.p === 6 && b.n === 6 && b.e === 6,
  },
  {
    id: 'c14',
    text: 'Mach daraus radioaktiven Kohlenstoff-14',
    done: (b) => b.p === 6 && b.n === 8 && b.e === 6,
  },
  {
    id: 'natrium',
    text: 'Baue ein Natrium-Ion Na⁺, wie im Kochsalz',
    done: (b, t) => b.p === 11 && b.e === 10 && known(t, b.p, b.n)?.stable === true,
  },
  {
    id: 'chlorid',
    text: 'Baue ein Chlorid-Ion Cl⁻, seinen Partner im Salz',
    done: (b, t) => b.p === 17 && b.e === 18 && known(t, b.p, b.n)?.stable === true,
  },
  {
    id: 'eisen',
    text: 'Baue ein stabiles Eisenatom',
    done: (b, t) => b.p === 26 && b.e === 26 && known(t, b.p, b.n)?.stable === true,
  },
  {
    id: 'unbekannt',
    text: 'Baue einen Kern, den es nicht gibt',
    done: (b, t) => b.p > 0 && t !== null && known(t, b.p, b.n) === undefined,
  },
];

/** Baukasten im Adressanker: „6/8/6“ für Protonen, Neutronen, Elektronen */
export function buildToPath(build: Build): string {
  return `${build.p}/${build.n}/${build.e}`;
}

export function buildFromPath(parts: readonly (string | undefined)[]): Build {
  const [p, n, e] = parts.map((s) => {
    const v = Number(s);
    return Number.isInteger(v) && v >= 0 ? v : 0;
  });
  return {
    p: Math.min(BUILD_LIMITS.p, p ?? 0),
    n: Math.min(BUILD_LIMITS.n, n ?? 0),
    e: Math.min(BUILD_LIMITS.e, e ?? 0),
  };
}

/** Der Kern ist im Baukasten halb so groß wie in der Kernansicht */
export const BUILD_SCALE = 0.5;

/** So viele Elektronen haben die Edelgase: Ihre äußere Schale ist voll */
export const NOBLE_COUNTS: readonly number[] = [2, 10, 18, 36, 54, 86, 118];

/** Radius des Kerns mit a Teilchen im Baukasten */
export function builderCore(a: number): number {
  return a === 0 ? 0 : nucleusRadius(a) * KERN_SCALE * BUILD_SCALE;
}

/** Radius der Schale k (ab 0) um einen Kern mit Radius `core` */
export function builderShellRadius(core: number, k: number): number {
  return core + 1.4 + 1.1 * k;
}

/** Radius, in den der ganze Baukasten passt: danach richtet sich die Kamera */
export function builderExtent(build: Build): number {
  const core = builderCore(build.p + build.n);
  const shells = buildShells(build.e).length;
  return shells > 0 ? builderShellRadius(core, shells - 1) + 0.6 : Math.max(core + 1.2, 3);
}
