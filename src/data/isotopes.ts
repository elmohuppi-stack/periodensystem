/**
 * Isotope aller Elemente aus der LiveChart of Nuclides der IAEA, erzeugt von
 * scripts/fetch-isotopes.py. Die Datei ist groß und wird erst geladen, wenn man den Kern
 * öffnet.
 */
import { superscript } from '../ui/format';

export interface Decay {
  /** Zerfallsart wie bei der IAEA: B-, EC+B+, A, SF … */
  mode: string;
  /** Anteil in Prozent, `null` = unbekannt */
  percent: number | null;
}

export interface Isotope {
  z: number;
  n: number;
  /** Massenzahl A = Z + N */
  a: number;
  /** Halbwertszeit in Sekunden; `null` bei stabilen oder unbekannten */
  halfLife: number | null;
  stable: boolean;
  /** „<“, „>“ oder „~“, wenn die Halbwertszeit nur eine Grenze oder ungefähr ist */
  operator: string;
  /** Natürliche Häufigkeit in Prozent, `null` = kommt in der Natur nicht messbar vor */
  abundance: number | null;
  decays: Decay[];
  /** Bindungsenergie je Nukleon in keV */
  binding: number | null;
  spin: string;
  discovered: number | null;
}

export type IsotopeTable = ReadonlyMap<number, readonly Isotope[]>;

type RawIsotope = [
  number,
  number | null,
  0 | 1,
  string,
  number | null,
  [string, number | null][],
  number | null,
  string,
  number | null,
];

interface RawFile {
  source: string;
  url: string;
  isotopes: Record<string, RawIsotope[]>;
}

export const IAEA = {
  name: 'IAEA LiveChart of Nuclides',
  url: 'https://www-nds.iaea.org/relnsd/vcharthtml/VChartHTML.html',
} as const;

export function parseIsotopes(raw: unknown): IsotopeTable {
  const file = raw as RawFile;
  const table = new Map<number, Isotope[]>();
  for (const [key, list] of Object.entries(file.isotopes)) {
    const z = Number(key);
    table.set(
      z,
      list.map(([n, halfLife, stable, operator, abundance, decays, binding, spin, discovered]) => ({
        z,
        n,
        a: z + n,
        halfLife,
        stable: stable === 1,
        operator,
        abundance,
        decays: decays.map(([mode, percent]) => ({ mode, percent })),
        binding,
        spin,
        discovered,
      })),
    );
  }
  return table;
}

let loading: Promise<IsotopeTable> | null = null;
let loaded: IsotopeTable | null = null;

/** Lädt die Isotope einmal nach (eigene Datei im Build) */
export function loadIsotopes(): Promise<IsotopeTable> {
  loading ??= import('./isotopes.json').then((m) => {
    loaded = parseIsotopes(m.default);
    return loaded;
  });
  return loading;
}

/** Schon geladene Isotope, für Tastatur und Adressanker; `null`, solange sie laden */
export function isotopesNow(): IsotopeTable | null {
  return loaded;
}

/** Gewähltes Isotop (Massenzahl) aus der Liste, sonst das typische */
export function isotopeOf(list: readonly Isotope[], a: number | null): Isotope | undefined {
  return (a === null ? undefined : list.find((i) => i.a === a)) ?? defaultIsotope(list);
}

/**
 * Isotop, das man zuerst sieht: das häufigste in der Natur, sonst das langlebigste
 */
export function defaultIsotope(list: readonly Isotope[]): Isotope | undefined {
  const natural = list.filter((i) => i.abundance !== null);
  if (natural.length > 0) {
    return natural.reduce((a, b) => ((b.abundance ?? 0) > (a.abundance ?? 0) ? b : a));
  }
  const stable = list.find((i) => i.stable);
  if (stable) return stable;
  return list.reduce<Isotope | undefined>(
    (best, i) => (!best || (i.halfLife ?? 0) > (best.halfLife ?? 0) ? i : best),
    undefined,
  );
}

// ── Halbwertszeit lesbar ────────────────────────────────────────────────────

const MINUTE = 60;
const HOUR = 3600;
const DAY = 86400;
const YEAR = 365.2422 * DAY;

function decimal(value: number, digits = 4): string {
  const rounded = Number(value.toPrecision(digits));
  return rounded.toLocaleString('de-DE', { maximumFractionDigits: 3 });
}

/** Sehr große oder kleine Zahl als „2·10¹⁹“ */
function power(value: number): string {
  const exponent = Math.floor(Math.log10(value));
  const mantissa = value / 10 ** exponent;
  const sign = exponent < 0 ? '⁻' : '';
  const head = Math.abs(mantissa - 1) < 0.05 ? '' : `${decimal(mantissa, 2)}·`;
  return `${head}10${sign}${superscript(Math.abs(exponent))}`;
}

/** Halbwertszeit auf Deutsch: „5.700 Jahre“, „20,4 Minuten“, „0,58 Millisekunden“ */
export function formatHalfLife(seconds: number | null, operator = ''): string {
  if (seconds === null) return 'unbekannt';
  const prefix =
    operator === '<' ? 'unter ' : operator === '>' ? 'über ' : operator === '~' ? 'etwa ' : '';
  const s = seconds;
  let text: string;
  if (s >= 1e12 * YEAR) text = `${power(s / YEAR)} Jahre`;
  else if (s >= 1e9 * YEAR) text = `${decimal(s / YEAR / 1e9)} Milliarden Jahre`;
  else if (s >= 1e6 * YEAR) text = `${decimal(s / YEAR / 1e6)} Millionen Jahre`;
  else if (s >= YEAR) text = `${decimal(s / YEAR)} ${s / YEAR < 1.995 ? 'Jahr' : 'Jahre'}`;
  else if (s >= DAY) text = `${decimal(s / DAY)} ${s / DAY < 1.995 ? 'Tag' : 'Tage'}`;
  else if (s >= HOUR) text = `${decimal(s / HOUR)} ${s / HOUR < 1.995 ? 'Stunde' : 'Stunden'}`;
  else if (s >= MINUTE)
    text = `${decimal(s / MINUTE)} ${s / MINUTE < 1.995 ? 'Minute' : 'Minuten'}`;
  else if (s >= 1) text = `${decimal(s)} ${s < 1.995 ? 'Sekunde' : 'Sekunden'}`;
  else if (s >= 1e-4) text = `${decimal(s * 1e3)} Millisekunden`;
  else if (s >= 1e-7) text = `${decimal(s * 1e6)} Mikrosekunden`;
  else if (s >= 1e-10) text = `${decimal(s * 1e9)} Nanosekunden`;
  else text = `${power(s)} Sekunden`;
  return prefix + text;
}

/** Kurzform für die Isotopen-Leiste: „5.700 a“, „20 min“, „2 ms“ */
export function shortHalfLife(iso: Isotope): string {
  if (iso.stable) return 'stabil';
  const s = iso.halfLife;
  if (s === null) return '?';
  const fmt = (v: number, unit: string) => `${decimal(v, v >= 100 ? 3 : 2)} ${unit}`;
  if (s >= 1e9 * YEAR) return `${decimal(s / YEAR / 1e9, 2)} Mrd. a`;
  if (s >= 1e6 * YEAR) return `${decimal(s / YEAR / 1e6, 2)} Mio. a`;
  if (s >= YEAR) return fmt(s / YEAR, 'a');
  if (s >= DAY) return fmt(s / DAY, 'd');
  if (s >= HOUR) return fmt(s / HOUR, 'h');
  if (s >= MINUTE) return fmt(s / MINUTE, 'min');
  if (s >= 1) return fmt(s, 's');
  if (s >= 1e-3) return fmt(s * 1e3, 'ms');
  if (s >= 1e-6) return fmt(s * 1e6, 'µs');
  return '< 1 µs';
}

// ── Zerfallsarten ───────────────────────────────────────────────────────────

export interface DecayKind {
  /** Kurzzeichen, z. B. „β⁻“ */
  symbol: string;
  /** Name auf Deutsch */
  name: string;
  /** Was im Kern passiert, ein Satz */
  explain: string;
  /** Änderung von Protonen- und Neutronenzahl; `null` bei Spaltung */
  change: { dz: number; dn: number } | null;
}

/** Zerfallsart der IAEA auf Deutsch, mit der Änderung im Kern */
export function decayKind(mode: string): DecayKind {
  const m = mode.toUpperCase();
  const betaMinusNeutrons = /^B-(\d*)N$/.exec(m);
  if (betaMinusNeutrons) {
    const k = Number(betaMinusNeutrons[1] || 1);
    return {
      symbol: `β⁻ ${k === 1 ? 'n' : `${k}n`}`,
      name: `Beta-minus mit ${k === 1 ? 'einem Neutron' : `${k} Neutronen`}`,
      explain: 'Nach dem Beta-Zerfall ist der Kern so angeregt, dass er sofort Neutronen abgibt.',
      change: { dz: 1, dn: -1 - k },
    };
  }
  switch (m) {
    case 'B-':
      return {
        symbol: 'β⁻',
        name: 'Beta-minus',
        explain: 'Ein Neutron wandelt sich in ein Proton um, ein Elektron fliegt heraus.',
        change: { dz: 1, dn: -1 },
      };
    case '2B-':
      return {
        symbol: '2β⁻',
        name: 'doppelter Beta-minus',
        explain: 'Zwei Neutronen wandeln sich gleichzeitig in Protonen um, extrem selten.',
        change: { dz: 2, dn: -2 },
      };
    case 'B+':
    case 'EC':
    case 'EC+B+':
      return {
        symbol: m === 'EC' ? 'EC' : 'β⁺',
        name: m === 'EC' ? 'Elektroneneinfang' : 'Beta-plus',
        explain:
          m === 'EC'
            ? 'Der Kern fängt ein Elektron aus der innersten Schale ein, ein Proton wird zum Neutron.'
            : 'Ein Proton wandelt sich in ein Neutron um, ein Positron fliegt heraus.',
        change: { dz: -1, dn: 1 },
      };
    case '2EC':
    case '2B+':
      return {
        symbol: m === '2EC' ? '2EC' : '2β⁺',
        name: m === '2EC' ? 'doppelter Elektroneneinfang' : 'doppelter Beta-plus',
        explain: 'Zwei Protonen wandeln sich gleichzeitig in Neutronen um, extrem selten.',
        change: { dz: -2, dn: 2 },
      };
    case 'A':
      return {
        symbol: 'α',
        name: 'Alpha',
        explain: 'Der Kern stößt einen Heliumkern aus: zwei Protonen und zwei Neutronen.',
        change: { dz: -2, dn: -2 },
      };
    case 'P':
      return {
        symbol: 'p',
        name: 'Protonen-Emission',
        explain: 'Der Kern hat zu viele Protonen und stößt eines aus.',
        change: { dz: -1, dn: 0 },
      };
    case '2P':
      return {
        symbol: '2p',
        name: 'Zwei-Protonen-Emission',
        explain: 'Der Kern stößt zwei Protonen auf einmal aus.',
        change: { dz: -2, dn: 0 },
      };
    case 'N':
      return {
        symbol: 'n',
        name: 'Neutronen-Emission',
        explain: 'Der Kern hat zu viele Neutronen und stößt eines aus.',
        change: { dz: 0, dn: -1 },
      };
    case '2N':
      return {
        symbol: '2n',
        name: 'Zwei-Neutronen-Emission',
        explain: 'Der Kern stößt zwei Neutronen auf einmal aus.',
        change: { dz: 0, dn: -2 },
      };
    case 'ECP':
    case 'B+P':
      return {
        symbol: 'β⁺ p',
        name: 'Beta-plus mit Proton',
        explain: 'Nach dem Beta-plus-Zerfall gibt der angeregte Kern sofort ein Proton ab.',
        change: { dz: -2, dn: 1 },
      };
    case 'ECA':
    case 'B+A':
      return {
        symbol: 'β⁺ α',
        name: 'Beta-plus mit Alpha',
        explain: 'Nach dem Beta-plus-Zerfall gibt der angeregte Kern sofort ein Alphateilchen ab.',
        change: { dz: -3, dn: -1 },
      };
    case 'B-A':
      return {
        symbol: 'β⁻ α',
        name: 'Beta-minus mit Alpha',
        explain: 'Nach dem Beta-minus-Zerfall gibt der angeregte Kern sofort ein Alphateilchen ab.',
        change: { dz: -1, dn: -3 },
      };
    case 'SF':
      return {
        symbol: 'SF',
        name: 'Spontanspaltung',
        explain: 'Der Kern zerbricht von selbst in zwei mittelschwere Kerne und einige Neutronen.',
        change: null,
      };
    default:
      return {
        symbol: mode,
        name:
          /^\d+[A-Z]/i.test(mode) || mode.startsWith('{')
            ? 'Clusterzerfall'
            : 'seltene Zerfallsart',
        explain: 'Der Kern stößt einen kleinen Kern aus, etwa Kohlenstoff-14. Das ist sehr selten.',
        change: null,
      };
  }
}

/** Tochterkern nach einem Zerfall, `null` bei Spaltung oder unbekannter Art */
export function daughter(iso: Isotope, mode: string): { z: number; n: number } | null {
  const change = decayKind(mode).change;
  if (!change) return null;
  const z = iso.z + change.dz;
  const n = iso.n + change.dn;
  return z >= 1 && n >= 0 ? { z, n } : null;
}

/**
 * Bindungsenergie je Nukleon in MeV für das typische Isotop jedes Elements: die bekannte
 * Kurve mit dem Gipfel bei Eisen und Nickel
 */
export function bindingCurve(table: IsotopeTable): { a: number; z: number; mev: number }[] {
  const points: { a: number; z: number; mev: number }[] = [];
  for (const [z, list] of table) {
    const iso = defaultIsotope(list);
    // Ein einzelnes Proton hat nichts, was es binden müsste
    const kev = iso?.a === 1 ? 0 : iso?.binding;
    if (iso && kev !== null && kev !== undefined) points.push({ a: iso.a, z, mev: kev / 1000 });
  }
  return points.sort((a, b) => a.a - b.a);
}
