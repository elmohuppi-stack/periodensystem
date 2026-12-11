/**
 * Gleichgewicht bei Haber-Bosch (Phase F3, Kapitel 9): N₂ + 3 H₂ ⇌ 2 NH₃.
 *
 * Die Gleichgewichtskonstante kommt aus den NIST-JANAF-Tabellen (Ammoniak, ideales Gas, Stand
 * Juni 1977, p° = 1 bar): log K_f der Bildung ½ N₂ + 3/2 H₂ → NH₃ bei 298 bis 1000 K. Zwischen
 * den Zeilen wird ln K linear in 1/T gelegt (van 't Hoff mit stückweise festem ΔH).
 *
 * Geprüft (Dezember 2026) gegen Brown, LeMay, Bursten „Chemistry: The Central Science“,
 * Tabelle 15.2 (K in atm⁻², 300 bis 600 °C): Abweichung 5 bis 12 %. Ein Modell mit festem
 * ΔᵣH = −91,88 kJ/mol und ΔᵣS = −198,1 J/(mol·K) läge bei 450 °C um den Faktor 4 zu hoch;
 * darum rechnet die Szene mit JANAF.
 *
 * Gase ideal. Bei mehreren hundert bar liegt der echte Anteil etwas höher; das sagt die Szene.
 * Das Tempo ist ein Modell (Arrhenius mit einer angenommenen Aktivierungsenergie am Katalysator)
 * und so gekennzeichnet.
 */

export const JANAF_SOURCE =
  'NIST-JANAF Thermochemical Tables, Ammoniak (NH₃, ideales Gas), Juni 1977, p° = 1 bar';

/** T in K und log₁₀ K_f für ½ N₂ + 3/2 H₂ → NH₃ (JANAF) */
const JANAF_LOG_KF: readonly (readonly [number, number])[] = [
  [298.15, 2.867],
  [300, 2.818],
  [400, 0.776],
  [500, -0.501],
  [600, -1.382],
  [700, -2.029],
  [800, -2.524],
  [900, -2.916],
  [1000, -3.234],
];

export const T_MIN = 298.15;
export const T_MAX = 1000;

/** log₁₀ K_f bei T (Kelvin), 298 bis 1000 K */
export function logKf(t: number): number {
  const clamped = Math.min(T_MAX, Math.max(T_MIN, t));
  for (let i = 0; i < JANAF_LOG_KF.length - 1; i += 1) {
    const [t1, l1] = JANAF_LOG_KF[i] as readonly [number, number];
    const [t2, l2] = JANAF_LOG_KF[i + 1] as readonly [number, number];
    if (clamped >= t1 && clamped <= t2) {
      const u = (1 / clamped - 1 / t1) / (1 / t2 - 1 / t1);
      return l1 + (l2 - l1) * u;
    }
  }
  return (JANAF_LOG_KF.at(-1) as readonly [number, number])[1];
}

/** K_p für N₂ + 3 H₂ ⇌ 2 NH₃ in bar⁻² */
export function kp(t: number): number {
  return 10 ** (2 * logKf(t));
}

/**
 * Anteil Ammoniak im Gleichgewicht (Stoffmengenanteil), wenn man N₂ und H₂ im Verhältnis 1 : 3
 * einfüllt, bei T (Kelvin) und p (bar). Ideale Gase.
 */
export function ammoniaFraction(t: number, p: number): number {
  const k = kp(t);
  // Umsatz z: N₂ 1 − z, H₂ 3 − 3z, NH₃ 2z, zusammen 4 − 2z
  let lo = 0;
  let hi = 1;
  for (let i = 0; i < 80; i += 1) {
    const z = (lo + hi) / 2;
    const n = 4 - 2 * z;
    const yN = (1 - z) / n;
    const yH = (3 - 3 * z) / n;
    const yA = (2 * z) / n;
    const q = (yA * yA) / (yN * yH ** 3 * p * p);
    if (q < k) lo = z;
    else hi = z;
  }
  const z = (lo + hi) / 2;
  return (2 * z) / (4 - 2 * z);
}

/** Angenommene Aktivierungsenergie am Eisenkatalysator, kJ/mol: ein Modellwert */
export const MODEL_EA = 100;
/** Bezug für das Tempo: 450 °C und 200 bar */
export const REF_T = 723.15;
export const REF_P = 200;

/** Tempo relativ zu 450 °C und 200 bar: Arrhenius mal Druck (mehr Stöße). Ein Modell. */
export function tempo(t: number, p: number): number {
  return Math.exp(((-MODEL_EA * 1000) / 8.314462618) * (1 / t - 1 / REF_T)) * (p / REF_P);
}

/**
 * Ammoniak, das ein Reaktor je Durchgang liefert, als Anteil im Gas: Er nähert sich dem
 * Gleichgewicht, umso weiter, je schneller die Reaktion ist. Bei 450 °C und 200 bar erreicht
 * er 1 − 1/e ≈ 63 % des Gleichgewichts. Ein Modell.
 */
export function perPass(t: number, p: number): number {
  return ammoniaFraction(t, p) * (1 - Math.exp(-tempo(t, p)));
}

/** Die Temperatur (K) mit dem meisten Ammoniak je Durchgang bei Druck p, in 5-K-Schritten */
export function bestTemperature(p: number, from = 573.15, to = 973.15): number {
  let best = from;
  let value = -1;
  for (let t = from; t <= to; t += 5) {
    const v = perPass(t, p);
    if (v > value) {
      value = v;
      best = t;
    }
  }
  return best;
}
