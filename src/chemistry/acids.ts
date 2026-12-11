/**
 * Säuren und Basen (Phase G1, Kapitel 10): pH-Wert, Protolysegrad, Titration, Puffer und
 * Indikatoren, bei 25 °C.
 *
 * Säurekonstanten: OpenStax Chemistry 2e, Anhang H (Tabelle H1, 25 °C); K_B von Ammoniak aus
 * Anhang I (Tabelle I1); K_W = 1,0 · 10⁻¹⁴ aus Abschnitt 14.1. Gerechnet wird mit der
 * vollständigen Ladungsbilanz samt Autoprotolyse des Wassers, Konzentrationen statt
 * Aktivitäten. Geprüft gegen OpenStax 14.7, Tabelle 14.2 (Titration von Salzsäure und
 * Essigsäure): alle Werte auf 0,01 genau (Test).
 *
 * Umschlagbereiche der Indikatoren: Wikipedia (en) „pH indicator“, geprüft gegen OpenStax 14.7
 * (Text und Abbildungen 14.19 und 14.20).
 */

export const KW = 1.0e-14;
export const KW_SOURCE = 'OpenStax Chemistry 2e, Abschnitt 14.1 (25 °C)';
export const KA_SOURCE = 'OpenStax Chemistry 2e, Anhang H (Tabelle H1) und I (Tabelle I1), 25 °C';

/** Eine starke Stufe: gibt ihr Proton praktisch vollständig ab */
const STRONG = 1e10;
/** K_B von Ammoniak (Tabelle I1); K_S von NH₄⁺ folgt mit K_W */
const KB_AMMONIA = 1.8e-5;

/** Ein Säure-Base-System: vom Teilchen mit allen Protonen bis zu dem ohne */
export interface ProtonSystem {
  /** Formeln der Stufen, vom protoniertesten an */
  forms: readonly string[];
  /** K_S je Stufe */
  ka: readonly number[];
  /** Ladung der ersten Form */
  charge: number;
}

export type AcidKind = 'saeure' | 'base';

export interface Acid {
  id: string;
  name: string;
  system: ProtonSystem;
  /** Welche Form man in Wasser gibt: 0 = die Säure, sonst eine ihrer Basen */
  added: number;
  kind: AcidKind;
  /** Wo man sie kennt */
  use: string;
}

const sys = (forms: string[], ka: number[], charge = 0): ProtonSystem => ({ forms, ka, charge });

const HCL = sys(['HCl', 'Cl⁻'], [STRONG]);
const ACETIC = sys(['CH₃COOH', 'CH₃COO⁻'], [1.8e-5]);
const AMMONIUM = sys(['NH₄⁺', 'NH₃'], [KW / KB_AMMONIA], 1);
const PHOSPHORIC = sys(['H₃PO₄', 'H₂PO₄⁻', 'HPO₄²⁻', 'PO₄³⁻'], [7.5e-3, 6.2e-8, 4.2e-13]);

/** Säuren und Basen für den Protonen-Pingpong und den Titrierplatz */
export const ACIDS: readonly Acid[] = [
  {
    id: 'salzsaeure',
    name: 'Salzsäure',
    system: HCL,
    added: 0,
    kind: 'saeure',
    use: 'Magensäure, Reinigungsmittel',
  },
  {
    id: 'flusssaeure',
    name: 'Flusssäure',
    system: sys(['HF', 'F⁻'], [6.4e-4]),
    added: 0,
    kind: 'saeure',
    use: 'ätzt Glas, obwohl sie schwach ist',
  },
  {
    id: 'ameisensaeure',
    name: 'Ameisensäure',
    system: sys(['HCOOH', 'HCOO⁻'], [1.8e-4]),
    added: 0,
    kind: 'saeure',
    use: 'Ameisen, Entkalker',
  },
  {
    id: 'essigsaeure',
    name: 'Essigsäure',
    system: ACETIC,
    added: 0,
    kind: 'saeure',
    use: 'Essig',
  },
  {
    id: 'kohlensaeure',
    name: 'Kohlensäure',
    system: sys(['H₂CO₃', 'HCO₃⁻', 'CO₃²⁻'], [4.3e-7, 4.7e-11]),
    added: 0,
    kind: 'saeure',
    use: 'Sprudel; K_S gilt für gelöstes CO₂ und H₂CO₃ zusammen',
  },
  {
    id: 'ammonium',
    name: 'Ammoniumchlorid',
    system: AMMONIUM,
    added: 0,
    kind: 'saeure',
    use: 'Salmiak; das NH₄⁺-Ion ist eine schwache Säure',
  },
  {
    id: 'phosphorsaeure',
    name: 'Phosphorsäure',
    system: PHOSPHORIC,
    added: 0,
    kind: 'saeure',
    use: 'Cola, Rostumwandler; drei Protonen',
  },
  {
    id: 'ammoniak',
    name: 'Ammoniak',
    system: AMMONIUM,
    added: 1,
    kind: 'base',
    use: 'Salmiakgeist, Glasreiniger',
  },
  {
    id: 'acetat',
    name: 'Natriumacetat',
    system: ACETIC,
    added: 1,
    kind: 'base',
    use: 'Wärmekissen; das Acetat-Ion ist eine schwache Base',
  },
];

export function acidById(id: string): Acid {
  return ACIDS.find((a) => a.id === id) ?? (ACIDS[3] as Acid);
}

export { INDICATOR_IDS, PINGPONG_IDS, TITRAND_IDS } from './ids';

/** Gibt die Stufe ihr Proton praktisch ganz ab? */
export const isStrong = (ka: number) => ka >= STRONG;

export function pKa(ka: number): number {
  return -Math.log10(ka);
}

/** Anteile der Formen bei c(H₃O⁺) = h, vom protoniertesten an; Summe 1 */
export function fractions(system: ProtonSystem, h: number): number[] {
  // in Logarithmen, damit starke Stufen und kleine h nicht überlaufen
  const logs: number[] = [];
  let acc = 0;
  const n = system.ka.length;
  for (let i = 0; i <= n; i += 1) {
    if (i > 0) acc += Math.log(system.ka[i - 1] as number);
    logs.push(acc + (n - i) * Math.log(h));
  }
  const top = Math.max(...logs);
  const w = logs.map((l) => Math.exp(l - top));
  const sum = w.reduce((a, b) => a + b, 0);
  return w.map((x) => x / sum);
}

/** Ein Stoff in der Lösung: Konzentration in mol/L und welche Form man zugegeben hat */
export interface Part {
  system: ProtonSystem;
  c: number;
  added: number;
}

/**
 * pH-Wert einer Mischung aus Säure-Base-Systemen und Natronlauge (`naoh` in mol/L). Die
 * Gegenionen (Na⁺, Cl⁻) folgen aus der zugegebenen Form, die Lösung bleibt neutral.
 * Nullstelle der Ladungsbilanz durch Bisektion über den pH-Wert.
 */
export function mixturePH(parts: readonly Part[], naoh = 0): number {
  const balance = (p: number) => {
    const h = 10 ** -p;
    let q = h - KW / h + naoh;
    for (const part of parts) {
      const f = fractions(part.system, h);
      // Ladung der Formen und der Gegenionen, je Teilchen
      let z = -(part.system.charge - part.added);
      for (let i = 0; i < f.length; i += 1) z += (f[i] as number) * (part.system.charge - i);
      q += part.c * z;
    }
    return q;
  };
  // Je kleiner der pH-Wert, desto mehr positive Ladung: balance fällt mit p
  let lo = -2;
  let hi = 16;
  for (let i = 0; i < 80; i += 1) {
    const mid = (lo + hi) / 2;
    if (balance(mid) > 0) lo = mid;
    else hi = mid;
  }
  return (lo + hi) / 2;
}

/** pH-Wert einer Säure oder Base mit c in mol/L in reinem Wasser */
export function acidPH(acid: Acid, c: number): number {
  return mixturePH([{ system: acid.system, c, added: acid.added }]);
}

/**
 * Protolysegrad: welcher Anteil der zugegebenen Teilchen ein Proton abgegeben (Säure) oder
 * aufgenommen hat (Base).
 */
export function protolysis(acid: Acid, c: number): number {
  const f = fractions(acid.system, 10 ** -acidPH(acid, c));
  let share = 0;
  for (let i = 0; i < f.length; i += 1) {
    if (acid.kind === 'saeure' ? i > acid.added : i < acid.added) share += f[i] as number;
  }
  return share;
}

/** Die Faustformeln der Schule; `null`, wo es keine gibt */
export function schoolPH(acid: Acid, c: number): number | null {
  const ka = acid.system.ka[acid.kind === 'saeure' ? acid.added : acid.added - 1];
  if (ka === undefined) return null;
  if (acid.kind === 'saeure') {
    return isStrong(ka) ? -Math.log10(c) : 0.5 * (pKa(ka) - Math.log10(c));
  }
  const pkb = 14 - pKa(ka);
  return 14 - 0.5 * (pkb - Math.log10(c));
}

/** Titration: 25,00 mL Säure mit 0,100 mol/L, Natronlauge mit 0,100 mol/L, wie OpenStax 14.7 */
export const TITRATION = { volume: 25, c: 0.1, base: 0.1, max: 50 } as const;

/** pH-Wert nach `ml` Millilitern Natronlauge */
export function titrationPH(acid: Acid, ml: number): number {
  const total = TITRATION.volume + ml;
  const c = (TITRATION.c * TITRATION.volume) / total;
  const naoh = (TITRATION.base * ml) / total;
  return mixturePH([{ system: acid.system, c, added: acid.added }], naoh);
}

/** Äquivalenzpunkte im Bereich bis 50 mL: je abgegebenem Proton einer */
export function equivalenceVolumes(acid: Acid): number[] {
  const step = (TITRATION.c * TITRATION.volume) / TITRATION.base;
  const out: number[] = [];
  for (let i = 1; i <= acid.system.ka.length - acid.added; i += 1) {
    if (step * i <= TITRATION.max) out.push(step * i);
  }
  return out;
}

/**
 * Puffer neben der Titration: 25 mL Acetatpuffer (je 0,100 mol/L Essigsäure und Acetat)
 * oder 25 mL reines Wasser, dazu dieselbe Natronlauge.
 */
export function bufferPH(ml: number, buffered: boolean): number {
  const total = TITRATION.volume + ml;
  const naoh = (TITRATION.base * ml) / total;
  if (!buffered) return mixturePH([], naoh);
  const c = (0.1 * TITRATION.volume) / total;
  return mixturePH(
    [
      { system: ACETIC, c, added: 0 },
      { system: ACETIC, c, added: 1 },
    ],
    naoh,
  );
}

export interface Indicator {
  id: string;
  name: string;
  /** Umschlagbereich */
  low: number;
  high: number;
  /** Farbe auf der sauren und der basischen Seite, als RGBA */
  acid: readonly [number, number, number, number];
  base: readonly [number, number, number, number];
  acidName: string;
  baseName: string;
}

export const INDICATOR_SOURCE =
  'Wikipedia (en) „pH indicator“, geprüft gegen OpenStax Chemistry 2e, Abschnitt 14.7';

export const INDICATORS: readonly Indicator[] = [
  {
    id: 'methylorange',
    name: 'Methylorange',
    low: 3.1,
    high: 4.4,
    acid: [220, 38, 38, 0.75],
    base: [234, 179, 8, 0.7],
    acidName: 'rot',
    baseName: 'gelb',
  },
  {
    id: 'methylrot',
    name: 'Methylrot',
    low: 4.4,
    high: 6.2,
    acid: [220, 38, 38, 0.75],
    base: [234, 179, 8, 0.7],
    acidName: 'rot',
    baseName: 'gelb',
  },
  {
    id: 'bromthymolblau',
    name: 'Bromthymolblau',
    low: 6.0,
    high: 7.6,
    acid: [234, 179, 8, 0.7],
    base: [37, 99, 235, 0.75],
    acidName: 'gelb',
    baseName: 'blau',
  },
  {
    id: 'phenolphthalein',
    name: 'Phenolphthalein',
    low: 8.3,
    high: 10.0,
    acid: [255, 255, 255, 0.06],
    base: [236, 72, 153, 0.75],
    acidName: 'farblos',
    baseName: 'rosa',
  },
];

export function indicatorById(id: string): Indicator {
  return INDICATORS.find((i) => i.id === id) ?? (INDICATORS[3] as Indicator);
}

/** Wie weit der Indikator umgeschlagen ist: 0 sauer, 1 basisch */
export function indicatorShare(ind: Indicator, ph: number): number {
  return Math.min(1, Math.max(0, (ph - ind.low) / (ind.high - ind.low)));
}

/** Farbe der Lösung als CSS */
export function indicatorColor(ind: Indicator, ph: number): string {
  const t = indicatorShare(ind, ph);
  const mix = ind.acid.map((a, i) => a + ((ind.base[i] as number) - a) * t);
  const [r, g, b, alpha] = mix as [number, number, number, number];
  return `rgba(${Math.round(r)}, ${Math.round(g)}, ${Math.round(b)}, ${alpha.toFixed(2)})`;
}
