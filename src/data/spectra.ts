/**
 * Sichtbare Spektrallinien der neutralen Atome aus der NIST Atomic Spectra Database,
 * erzeugt von scripts/fetch-spectra.py.
 */
import raw from './spectra.json';

/** Eine Linie: Wellenlänge in nm (Luft) und relative Intensität 0 … 1 */
export interface SpectralLine {
  nm: number;
  intensity: number;
}

interface SpectraFile {
  source: string;
  url: string;
  range_nm: [number, number];
  lines: Record<string, [number, number][]>;
}

const data = raw as unknown as SpectraFile;

export const SPECTRUM_RANGE = { low: data.range_nm[0], high: data.range_nm[1] } as const;

export const NIST = { name: 'NIST Atomic Spectra Database', url: data.url } as const;

export function spectrumOf(z: number): SpectralLine[] {
  return (data.lines[String(z)] ?? []).map(([nm, intensity]) => ({ nm, intensity }));
}

/** Die stärksten Linien, stärkste zuerst */
export function strongestLines(lines: readonly SpectralLine[], count: number): SpectralLine[] {
  return [...lines].sort((a, b) => b.intensity - a.intensity).slice(0, count);
}

/** Linie in der Nähe einer Wellenlänge, z. B. um das Licht aus dem Bohr-Modell zu finden */
export function lineNear(
  lines: readonly SpectralLine[],
  nm: number,
  tolerance = 1.5,
): SpectralLine | undefined {
  let best: SpectralLine | undefined;
  for (const line of lines) {
    const d = Math.abs(line.nm - nm);
    if (d <= tolerance && (!best || d < Math.abs(best.nm - nm))) best = line;
  }
  return best;
}
