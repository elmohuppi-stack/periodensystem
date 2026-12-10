import { useEffect, useMemo, useRef, useState } from 'react';
import { decayTimes, expectedRemaining, remainingAt } from '../../atom/decay';
import { elementByZ } from '../../data/elements';
import { formatHalfLife, type Isotope } from '../../data/isotopes';
import { formatNumber } from '../format';

const COUNT = 1000;
const COLUMNS = 40;
const ROWS = COUNT / COLUMNS;
/** So viele Sekunden dauert eine Halbwertszeit in der Simulation */
const SECONDS_PER_HALF = 2;
/** Nach so vielen Halbwertszeiten hält sie an */
const END = 6;

const ALIVE = '#fbbf24';
const DECAYED = '#334155';
const FLASH = '#fff7d6';

const W = 320;
const H = 120;
const LEFT = 30;
const RIGHT = 8;
const TOP = 8;
const BOTTOM = 20;
const x = (t: number) => LEFT + (t / END) * (W - LEFT - RIGHT);
const y = (count: number) => TOP + (1 - count / COUNT) * (H - TOP - BOTTOM);

/**
 * Halbwertszeit zum Zusehen: 1000 Kerne zerfallen zufällig, darunter wächst die Kurve
 * der übrigen Kerne neben der erwarteten.
 */
export function HalfLifeSim({ iso }: { iso: Isotope }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [run, setRun] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [t, setT] = useState(0);
  const samples = useRef<{ t: number; count: number }[]>([{ t: 0, count: COUNT }]);
  // biome-ignore lint/correctness/useExhaustiveDependencies: run würfelt neu
  const times = useMemo(() => decayTimes(COUNT), [run]);
  const left = remainingAt(times, t);
  const name = `${elementByZ(iso.z)?.name ?? ''}-${iso.a}`;
  const halfLife = iso.halfLife ?? 0;

  // Uhr: läuft nur, solange die Simulation spielt. Die Zeit steht auch in einer Referenz,
  // damit Messpunkte nicht in einem Zustands-Updater entstehen (die laufen doppelt).
  const clock = useRef(0);
  useEffect(() => {
    if (!playing) return;
    let frame = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      const next = Math.min(END, clock.current + dt / SECONDS_PER_HALF);
      clock.current = next;
      const list = samples.current;
      if (next - (list.at(-1)?.t ?? 0) >= 0.04 || next === END) {
        list.push({ t: next, count: remainingAt(times, next) });
      }
      setT(next);
      if (next >= END) setPlaying(false);
      else frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [playing, times]);

  // Punkte zeichnen: gelb noch da, grau zerfallen, kurz hell beim Zerfall
  useEffect(() => {
    const c = canvas.current;
    const context = c?.getContext('2d');
    if (!c || !context) return;
    const ratio = window.devicePixelRatio || 1;
    const width = c.clientWidth;
    const height = c.clientHeight;
    if (c.width !== Math.round(width * ratio)) {
      c.width = Math.round(width * ratio);
      c.height = Math.round(height * ratio);
    }
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    context.clearRect(0, 0, width, height);
    const cell = width / COLUMNS;
    const radius = Math.min(cell, height / ROWS) * 0.36;
    times.forEach((time, i) => {
      const since = t - time;
      context.fillStyle = since < 0 ? ALIVE : since < 0.12 ? FLASH : DECAYED;
      context.beginPath();
      context.arc(
        (i % COLUMNS) * cell + cell / 2,
        Math.floor(i / COLUMNS) * (height / ROWS) + height / ROWS / 2,
        radius,
        0,
        Math.PI * 2,
      );
      context.fill();
    });
  }, [t, times]);

  const restart = () => {
    samples.current = [{ t: 0, count: COUNT }];
    clock.current = 0;
    setT(0);
    setRun((r) => r + 1);
    setPlaying(true);
  };

  const whole = Math.floor(t + 1e-9);
  const measured = samples.current
    .map((s, i) => `${i ? 'L' : 'M'}${x(s.t).toFixed(1)},${y(s.count).toFixed(1)}`)
    .join('');
  const expected = Array.from({ length: 61 }, (_, i) => {
    const tt = (i / 60) * END;
    return `${i ? 'L' : 'M'}${x(tt).toFixed(1)},${y(expectedRemaining(COUNT, tt)).toFixed(1)}`;
  }).join('');

  return (
    <section className="mt-3" aria-labelledby="halbwertszeit-titel">
      <h3
        id="halbwertszeit-titel"
        className="text-xs font-semibold tracking-wide text-gray-400 uppercase"
      >
        Halbwertszeit erleben
      </h3>
      <p className="mt-1 text-sm leading-relaxed text-gray-300">
        1000 Kerne {name}. Wann ein einzelner zerfällt, ist reiner Zufall. Trotzdem ist nach jeder
        Halbwertszeit ungefähr die Hälfte übrig.
      </p>

      <div className="mt-2 flex items-center gap-2">
        <button
          type="button"
          onClick={() => (t >= END ? restart() : setPlaying(!playing))}
          className="rounded-lg bg-amber-500/20 px-2.5 py-1 text-xs font-semibold text-amber-100 ring-1 ring-amber-400/40 hover:bg-amber-500/30 focus-visible:outline-2 focus-visible:outline-blue-400"
        >
          {playing ? '⏸ Anhalten' : t === 0 ? '▶ Start' : t >= END ? '↺ Noch einmal' : '▶ Weiter'}
        </button>
        {t > 0 && t < END && !playing && (
          <button
            type="button"
            onClick={restart}
            className="rounded-lg bg-white/10 px-2.5 py-1 text-xs text-gray-200 hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-blue-400"
          >
            ↺ Neu
          </button>
        )}
        <p className="text-xs text-gray-300">
          <span className="font-semibold text-amber-200">{left}</span> von 1000 übrig
        </p>
      </div>

      <canvas
        ref={canvas}
        className="mt-2 aspect-[40/25] w-full"
        role="img"
        aria-label={`${COUNT} Kerne als Punkte, davon ${left} noch nicht zerfallen.`}
      />

      <p className="mt-1 h-4 text-[11px] text-gray-400">
        {t === 0
          ? `Eine Halbwertszeit (${formatHalfLife(halfLife, iso.operator)}) dauert hier 2 Sekunden.`
          : `Nach ${formatNumber(t, 1)} Halbwertszeiten, also ${formatHalfLife(t * halfLife)}`}
      </p>
      <p className="sr-only" aria-live="polite">
        {whole > 0 &&
          `Nach ${whole} Halbwertszeit${whole === 1 ? '' : 'en'}: noch ${remainingAt(times, whole)} Kerne.`}
      </p>

      <svg viewBox={`0 0 ${W} ${H}`} className="mt-1 w-full" aria-hidden="true">
        {[1, 2, 3, 4, 5, 6].map((h) => (
          <g key={h}>
            <line
              x1={x(h)}
              x2={x(h)}
              y1={TOP}
              y2={H - BOTTOM}
              stroke="white"
              strokeOpacity={0.07}
            />
            <text x={x(h)} y={H - 7} textAnchor="middle" fontSize={9} fill="#9ca3af">
              {h}
            </text>
          </g>
        ))}
        {[0, 500, 1000].map((v) => (
          <text key={v} x={LEFT - 4} y={y(v) + 3} textAnchor="end" fontSize={9} fill="#9ca3af">
            {v}
          </text>
        ))}
        <line x1={LEFT} x2={W - RIGHT} y1={y(0)} y2={y(0)} stroke="white" strokeOpacity={0.15} />
        <text x={W - RIGHT} y={TOP + 8} textAnchor="end" fontSize={9} fill="#6b7280">
          Halbwertszeiten →
        </text>
        <path d={expected} fill="none" stroke="#9ca3af" strokeWidth={1.5} strokeDasharray="4 3" />
        <path d={measured} fill="none" stroke={ALIVE} strokeWidth={2} strokeLinejoin="round" />
      </svg>
      <p className="mt-0.5 flex flex-wrap gap-x-3 text-[11px] text-gray-400">
        <span>
          <span
            className="mr-1 inline-block h-0.5 w-4 align-middle"
            style={{ background: ALIVE }}
          />
          gezählt
        </span>
        <span>
          <span className="mr-1 inline-block w-4 border-t-[1.5px] border-dashed border-gray-400 align-middle" />
          erwartet: je Halbwertszeit die Hälfte
        </span>
      </p>
    </section>
  );
}
