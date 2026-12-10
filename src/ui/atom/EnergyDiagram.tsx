import { hydrogenLevel, RYDBERG_EV } from '../../atom/bohr';
import type { JumpEntry } from '../../store';
import { formatNumber } from '../format';

const TOP = 22;
const SPAN = 166;
const LEFT = 64;
const RIGHT = 248;

/** Höhe eines Energieniveaus im Diagramm, maßstabsgetreu zwischen −13,6 eV und 0 */
function y(energy: number): number {
  return TOP + SPAN * (energy / -RYDBERG_EV);
}

/**
 * Energieniveaus von Wasserstoff nach Bohr mit den Sprüngen der letzten Anregung als
 * Pfeile. Nach oben grau gestrichelt (Energie aufgenommen), nach unten in der Farbe des
 * ausgesandten Lichts.
 */
export function EnergyDiagram({ jumps }: { jumps: readonly JumpEntry[] }) {
  const levels = [1, 2, 3, 4, 5, 6];
  return (
    <figure className="mt-2">
      <svg
        viewBox="0 0 300 200"
        className="w-full"
        role="img"
        aria-label="Energieniveaus des Wasserstoffatoms von n = 1 bei −13,6 eV bis n = 6, darüber 0 eV, wo das Elektron frei ist"
      >
        <line
          x1={LEFT}
          x2={RIGHT}
          y1={y(0)}
          y2={y(0)}
          stroke="#6b7280"
          strokeDasharray="3 3"
          strokeWidth={1}
        />
        <text x={RIGHT + 4} y={y(0) - 6} fill="#9ca3af" fontSize={9}>
          0 eV
        </text>
        <text x={LEFT} y={y(0) - 8} fill="#9ca3af" fontSize={9}>
          Elektron frei
        </text>
        {levels.map((n) => {
          const ly = y(hydrogenLevel(n));
          return (
            <g key={n}>
              <line
                x1={LEFT}
                x2={RIGHT}
                y1={ly}
                y2={ly}
                stroke="#93c5fd"
                strokeWidth={n <= 3 ? 1.5 : 1}
              />
              {n <= 3 && (
                <>
                  <text x={LEFT - 6} y={ly + 3} fill="#d1d5db" fontSize={10} textAnchor="end">
                    n = {n}
                  </text>
                  <text x={RIGHT + 4} y={ly + 3} fill="#9ca3af" fontSize={9}>
                    {formatNumber(hydrogenLevel(n), 1)} eV
                  </text>
                </>
              )}
            </g>
          );
        })}
        <text x={LEFT - 6} y={y(hydrogenLevel(5)) + 3} fill="#d1d5db" fontSize={9} textAnchor="end">
          n = 4 … 6
        </text>
        {jumps.map((jump, k) => {
          const x = LEFT + 26 + k * 34;
          const y1 = y(hydrogenLevel(jump.from));
          const y2 = y(hydrogenLevel(jump.to));
          const down = y2 > y1;
          const tip = down ? y2 - 1 : y2 + 1;
          const back = down ? tip - 7 : tip + 7;
          return (
            // biome-ignore lint/suspicious/noArrayIndexKey: Sprünge in fester Reihenfolge
            <g key={k}>
              <line
                x1={x}
                x2={x}
                y1={y1}
                y2={back}
                stroke={jump.color}
                strokeWidth={2}
                strokeDasharray={jump.photon ? undefined : '3 2'}
              />
              <polygon points={`${x},${tip} ${x - 4},${back} ${x + 4},${back}`} fill={jump.color} />
            </g>
          );
        })}
      </svg>
      <figcaption className="text-[11px] text-gray-500">
        Energieniveaus von Wasserstoff, maßstabsgetreu. Je größer der Sprung, desto energiereicher
        das Licht.
      </figcaption>
    </figure>
  );
}
