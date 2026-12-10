/**
 * Eigenschaften, die als Säulen und Farbe über das Periodensystem gelegt werden können.
 */
import { formatCelsius, formatNumber } from '../ui/format';
import { type ChemElement, elements } from './elements';

export type PropertyId =
  | 'mass'
  | 'atomicRadius'
  | 'electronegativity'
  | 'ionizationEnergy'
  | 'electronAffinity'
  | 'density'
  | 'meltingPoint'
  | 'boilingPoint'
  | 'discovered';

/** Platzhalter für „seit der Antike bekannt“, damit diese Elemente am unteren Ende stehen */
export const ANCIENT_YEAR = 1600;

export interface PropertyDef {
  id: PropertyId;
  label: string;
  /** Einheit für die Legende */
  unit: string;
  /** Ein Satz, was die Eigenschaft bedeutet */
  hint: string;
  /** `log`, wenn die Werte über mehrere Größenordnungen reichen */
  scale: 'linear' | 'log';
  get: (e: ChemElement) => number | null;
  /** Wert mit Einheit, kurz genug für eine Kachel */
  format: (value: number) => string;
}

const withUnit = (unit: string, digits: number) => (v: number) =>
  `${formatNumber(v, digits)}${unit ? ` ${unit}` : ''}`;

export const PROPERTIES: readonly PropertyDef[] = [
  {
    id: 'mass',
    label: 'Atommasse',
    unit: 'u',
    hint: 'Masse eines Atoms in atomaren Masseneinheiten, gemittelt über die natürlichen Isotope',
    scale: 'linear',
    get: (e) => e.mass,
    format: withUnit('u', 2),
  },
  {
    id: 'atomicRadius',
    label: 'Atomradius',
    unit: 'pm',
    hint: 'Van-der-Waals-Radius: Wie nah kommen sich zwei Atome, ohne sich zu binden?',
    scale: 'linear',
    get: (e) => e.atomicRadius,
    format: withUnit('pm', 0),
  },
  {
    id: 'electronegativity',
    label: 'Elektronegativität',
    unit: 'Pauling',
    hint: 'Wie stark zieht ein Atom in einer Bindung die Elektronen zu sich?',
    scale: 'linear',
    get: (e) => e.electronegativity,
    format: withUnit('', 2),
  },
  {
    id: 'ionizationEnergy',
    label: 'Ionisierungsenergie',
    unit: 'eV',
    hint: 'Energie, um dem Atom sein äußerstes Elektron zu entreißen',
    scale: 'linear',
    get: (e) => e.ionizationEnergy,
    format: withUnit('eV', 2),
  },
  {
    id: 'electronAffinity',
    label: 'Elektronenaffinität',
    unit: 'eV',
    hint: 'Energie, die frei wird, wenn das Atom ein zusätzliches Elektron aufnimmt',
    scale: 'linear',
    get: (e) => e.electronAffinity,
    format: withUnit('eV', 2),
  },
  {
    id: 'density',
    label: 'Dichte',
    unit: 'g/cm³',
    hint: 'Masse pro Volumen. Logarithmische Skala: Gase sind tausendmal leichter als Metalle',
    scale: 'log',
    get: (e) => e.density,
    format: (v) => `${formatNumber(v, v < 0.01 ? 6 : 2)} g/cm³`,
  },
  {
    id: 'meltingPoint',
    label: 'Schmelzpunkt',
    unit: '°C',
    hint: 'Temperatur, bei der der Stoff unter Normaldruck flüssig wird',
    scale: 'linear',
    get: (e) => e.meltingPoint,
    format: formatCelsius,
  },
  {
    id: 'boilingPoint',
    label: 'Siedepunkt',
    unit: '°C',
    hint: 'Temperatur, bei der der Stoff unter Normaldruck gasförmig wird',
    scale: 'linear',
    get: (e) => e.boilingPoint,
    format: formatCelsius,
  },
  {
    id: 'discovered',
    label: 'Entdeckung',
    unit: 'Jahr',
    hint: 'Wann wurde das Element entdeckt? Gold, Eisen und andere kennt man seit der Antike',
    scale: 'linear',
    get: (e) => e.discovered ?? ANCIENT_YEAR,
    format: (v) => (v <= ANCIENT_YEAR ? 'Antike' : String(Math.round(v))),
  },
];

export function propertyDef(id: PropertyId): PropertyDef {
  const def = PROPERTIES.find((p) => p.id === id);
  if (!def) throw new Error(`Unbekannte Eigenschaft ${id}`);
  return def;
}

export interface Domain {
  min: number;
  max: number;
}

/** Kleinster und größter Wert einer Eigenschaft über alle Elemente */
export function domainOf(def: PropertyDef, list: readonly ChemElement[] = elements): Domain {
  let min = Infinity;
  let max = -Infinity;
  for (const e of list) {
    const v = def.get(e);
    if (v === null) continue;
    min = Math.min(min, v);
    max = Math.max(max, v);
  }
  return { min, max };
}

/** Wert auf 0–1 abgebildet, linear oder logarithmisch; `null` bleibt `null` */
export function normalized(def: PropertyDef, value: number | null, domain: Domain): number | null {
  if (value === null) return null;
  if (domain.max === domain.min) return 1;
  if (def.scale === 'log') {
    const lo = Math.log10(domain.min);
    return (Math.log10(value) - lo) / (Math.log10(domain.max) - lo);
  }
  return (value - domain.min) / (domain.max - domain.min);
}
