/**
 * Zerfall zum Zusehen: Aus welchen Schritten eine Zerfallsart besteht, und zufällige
 * Zerfallszeiten für die Halbwertszeit-Simulation. Reine Rechnung, ohne Three.js.
 */

export type DecayStep =
  /** Ein Neutron wird zum Proton (β⁻) oder umgekehrt (β⁺, mit `capture` als Elektroneneinfang) */
  | { kind: 'beta'; to: 'p' | 'n'; capture: boolean }
  /** Teilchen fliegen heraus; `grouped` zusammen als ein Kern (Alphateilchen) */
  | { kind: 'emit'; protons: number; neutrons: number; grouped: boolean }
  /** Der Kern zerbricht in zwei Teile (Spontanspaltung) */
  | { kind: 'split' }
  /** Lichtblitz des angeregten neuen Kerns */
  | { kind: 'gamma' };

const BETA_MINUS: DecayStep = { kind: 'beta', to: 'p', capture: false };
const BETA_PLUS: DecayStep = { kind: 'beta', to: 'n', capture: false };
const CAPTURE: DecayStep = { kind: 'beta', to: 'n', capture: true };
const ALPHA: DecayStep = { kind: 'emit', protons: 2, neutrons: 2, grouped: true };
const GAMMA: DecayStep = { kind: 'gamma' };

/** Schritte einer Zerfallsart der IAEA; leer, wenn sie sich nicht zeigen lässt (Cluster) */
export function decaySteps(mode: string): DecayStep[] {
  const m = mode.toUpperCase();
  const delayed = /^B-(\d*)N$/.exec(m);
  if (delayed) {
    const k = Number(delayed[1] || 1);
    return [BETA_MINUS, { kind: 'emit', protons: 0, neutrons: k, grouped: false }];
  }
  switch (m) {
    case 'B-':
      return [BETA_MINUS, GAMMA];
    case '2B-':
      return [BETA_MINUS, BETA_MINUS];
    case 'B+':
    case 'EC+B+':
      return [BETA_PLUS, GAMMA];
    case 'EC':
      return [CAPTURE, GAMMA];
    case '2B+':
      return [BETA_PLUS, BETA_PLUS];
    case '2EC':
      return [CAPTURE, CAPTURE];
    case 'A':
      return [ALPHA, GAMMA];
    case 'P':
      return [{ kind: 'emit', protons: 1, neutrons: 0, grouped: false }];
    case '2P':
      return [{ kind: 'emit', protons: 2, neutrons: 0, grouped: false }];
    case 'N':
      return [{ kind: 'emit', protons: 0, neutrons: 1, grouped: false }];
    case '2N':
      return [{ kind: 'emit', protons: 0, neutrons: 2, grouped: false }];
    case 'ECP':
    case 'B+P':
      return [BETA_PLUS, { kind: 'emit', protons: 1, neutrons: 0, grouped: false }];
    case 'ECA':
    case 'B+A':
      return [BETA_PLUS, ALPHA];
    case 'B-A':
      return [BETA_MINUS, ALPHA];
    case 'SF':
      return [{ kind: 'split' }];
    default:
      return [];
  }
}

/** Änderung von Protonen- und Neutronenzahl über alle Schritte; `null` bei Spaltung */
export function stepsChange(steps: readonly DecayStep[]): { dz: number; dn: number } | null {
  let dz = 0;
  let dn = 0;
  for (const s of steps) {
    if (s.kind === 'split') return null;
    if (s.kind === 'beta') {
      dz += s.to === 'p' ? 1 : -1;
      dn += s.to === 'p' ? -1 : 1;
    }
    if (s.kind === 'emit') {
      dz -= s.protons;
      dn -= s.neutrons;
    }
  }
  return { dz, dn };
}

/** Was in einem Schritt passiert, ein Satz für die Bildunterschrift */
export function stepCaption(step: DecayStep): string {
  switch (step.kind) {
    case 'beta':
      if (step.to === 'p') {
        return 'Ein Neutron wandelt sich in ein Proton um. Ein Elektron (blau) und ein Antineutrino fliegen heraus.';
      }
      return step.capture
        ? 'Der Kern fängt ein Elektron (blau) aus der innersten Schale ein. Ein Proton wird zum Neutron, ein Neutrino fliegt davon.'
        : 'Ein Proton wandelt sich in ein Neutron um. Ein Positron (rosa) und ein Neutrino fliegen heraus.';
    case 'emit': {
      if (step.grouped) {
        return 'Zwei Protonen und zwei Neutronen fliegen zusammen heraus: ein Alphateilchen, also ein Heliumkern.';
      }
      const what =
        step.protons > 0
          ? step.protons === 1
            ? 'Ein Proton fliegt'
            : `${step.protons} Protonen fliegen`
          : step.neutrons === 1
            ? 'Ein Neutron fliegt'
            : `${step.neutrons} Neutronen fliegen`;
      return `${what} aus dem Kern heraus.`;
    }
    case 'split':
      return 'Der Kern zerbricht in zwei mittelschwere Kerne, dazu fliegen einige Neutronen davon.';
    case 'gamma':
      return 'Der neue Kern ist noch angeregt und gibt einen Lichtblitz ab: Gammastrahlung.';
  }
}

/** Wie lange ein Schritt in der Animation dauert (s) */
export function stepDuration(step: DecayStep): number {
  switch (step.kind) {
    case 'beta':
      return step.capture ? 2.2 : 1.8;
    case 'emit':
      return 2;
    case 'split':
      return 3.2;
    case 'gamma':
      return 1.2;
  }
}

// ── Halbwertszeit-Simulation ────────────────────────────────────────────────

/**
 * Zufällige Zerfallszeit jedes Kerns in Halbwertszeiten. Jeder Kern zerfällt unabhängig
 * von den anderen; im Mittel ist nach einer Halbwertszeit die Hälfte übrig.
 */
export function decayTimes(count: number, random: () => number = Math.random): number[] {
  return Array.from({ length: count }, () => -Math.log2(1 - random()));
}

/** Wie viele Kerne zum Zeitpunkt t (in Halbwertszeiten) noch nicht zerfallen sind */
export function remainingAt(times: readonly number[], t: number): number {
  let count = 0;
  for (const time of times) if (time > t) count++;
  return count;
}

/** Erwarteter Rest nach t Halbwertszeiten */
export function expectedRemaining(count: number, t: number): number {
  return count * 2 ** -t;
}

/** Die erste Zerfallsart, die sich zeigen lässt; die IAEA nennt die häufigste zuerst */
export function shownDecay(decays: readonly { mode: string }[]): string | null {
  return decays.find((d) => decaySteps(d.mode).length > 0)?.mode ?? null;
}
