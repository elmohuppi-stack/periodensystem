/** Zahlen in deutscher Schreibweise für die Szenen */
import { powerText, scientific } from '../chemistry/stoich';

const de = (n: number, digits = 2) =>
  n.toLocaleString('de-DE', { maximumFractionDigits: digits, minimumFractionDigits: 0 });

/** „6,02 · 10²³“; kleine Zahlen ohne Zehnerpotenz */
export function bigNumber(x: number, digits = 2): string {
  const { mantissa, exponent } = scientific(x, digits);
  if (exponent < 4 && exponent > -3) return de(x, 3);
  return `${mantissa.toLocaleString('de-DE', { minimumFractionDigits: digits, maximumFractionDigits: digits })} · ${powerText(exponent)}`;
}

/** Ein Faktor zum Lesen: „2,7“, „35“, „2.000“, „5,3 · 10¹¹“ */
export function roughFactor(x: number): string {
  if (x >= 1e4) return bigNumber(x, 1);
  if (x >= 100) {
    const step = 10 ** (Math.floor(Math.log10(x)) - 1);
    return (Math.round(x / step) * step).toLocaleString('de-DE');
  }
  return de(x, x >= 10 ? 0 : 1);
}
