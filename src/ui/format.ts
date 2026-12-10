/** Zahlen und Einheiten auf Deutsch */

const formatters = new Map<number, Intl.NumberFormat>();

/** Höchstens `digits` Nachkommastellen, mit Tausenderpunkt */
export function formatNumber(value: number, digits: number): string {
  let f = formatters.get(digits);
  if (!f) {
    f = new Intl.NumberFormat('de-DE', { maximumFractionDigits: digits, useGrouping: true });
    formatters.set(digits, f);
  }
  // Echtes Minuszeichen statt Bindestrich
  return f.format(value).replace('-', '\u2212');
}

/** Kelvin als Grad Celsius, ab 1000 °C ganzzahlig: 1337,33 K → „1.064 °C“, 234,32 K → „−38,8 °C“ */
export function formatCelsius(kelvin: number): string {
  const celsius = kelvin - 273.15;
  return `${formatNumber(celsius, Math.abs(celsius) >= 1000 ? 0 : 1)} °C`;
}

export function formatKelvin(kelvin: number): string {
  return `${formatNumber(kelvin, 2)} K`;
}

const SUPERSCRIPT: Record<string, string> = {
  '0': '⁰',
  '1': '¹',
  '2': '²',
  '3': '³',
  '4': '⁴',
  '5': '⁵',
  '6': '⁶',
  '7': '⁷',
  '8': '⁸',
  '9': '⁹',
};

/**
 * Elektronenkonfiguration mit hochgestellten Zahlen, Orbitale nach Schale sortiert:
 * „[Xe]6s1 4f14 5d10“ → „[Xe] 4f¹⁴ 5d¹⁰ 6s¹“. Zusätze wie „(predicted)“ fallen weg.
 */
/** Zahl als Hochzahl: 10 → ¹⁰ */
export function superscript(value: number): string {
  return [...String(value)].map((d) => SUPERSCRIPT[d] ?? d).join('');
}

export function formatConfiguration(config: string): string {
  const cleaned = config.replace(/\(.*?\)/g, '').trim();
  const core = cleaned.match(/^\[[A-Z][a-z]?\]/)?.[0] ?? '';
  const orbitals = cleaned
    .slice(core.length)
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((o) => /^(\d)([spdf])(\d+)$/.exec(o))
    .filter((m): m is RegExpExecArray => m !== null)
    .sort(
      (a, b) =>
        Number(a[1]) - Number(b[1]) ||
        'spdf'.indexOf(a[2] as string) - 'spdf'.indexOf(b[2] as string),
    )
    .map((m) => `${m[1]}${m[2]}${[...(m[3] as string)].map((d) => SUPERSCRIPT[d]).join('')}`);
  return [core, ...orbitals].filter(Boolean).join(' ');
}

/** Ist die Konfiguration nur berechnet oder vorhergesagt? */
export function isPredicted(config: string): boolean {
  return /\((predicted|calculated)\)/.test(config);
}
