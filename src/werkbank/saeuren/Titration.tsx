/**
 * SR2 Der Titrierplatz: 25 mL Säure (0,1 mol/L), aus der Bürette Natronlauge (0,1 mol/L). Die
 * Kurve zeichnet sich mit, der Indikator färbt die Lösung, Äquivalenz- und
 * Halbäquivalenzpunkt sind markiert. Daneben dieselbe Lauge in Wasser und in einem Puffer.
 */
import { useMemo } from 'react';
import {
  type Acid,
  acidById,
  bufferPH,
  equivalenceVolumes,
  INDICATOR_SOURCE,
  INDICATORS,
  indicatorById,
  indicatorColor,
  indicatorShare,
  isStrong,
  pKa,
  TITRAND_IDS,
  TITRATION,
  titrationPH,
} from '../../chemistry/acids';
import { titrationCheck } from '../check10';
import { CheckStep, PredictStep, TryStep, UnderstandStep } from '../Steps';
import { BURETTE_MAX, useWerkbank } from '../state';
import { SCENE_TEXT_10 } from '../texts10';
import { chip, chipActive } from '../ui';
import { useNarrow } from '../useNarrow';

const de = (n: number, digits = 1) =>
  n.toLocaleString('de-DE', { maximumFractionDigits: digits, minimumFractionDigits: digits });

const WIDE = { w: 800, h: 420, left: 290, right: 24, top: 24, bottom: 46 };
/** Auf dem Handy: Becherglas oben, Kurve darunter */
const SLIM = { w: 440, h: 700, left: 52, right: 16, top: 345, bottom: 46 };
type Frame = typeof WIDE;

const xOf = (g: Frame, ml: number) => g.left + (ml / TITRATION.max) * (g.w - g.left - g.right);
const yOf = (g: Frame, ph: number) => g.h - g.bottom - (ph / 14) * (g.h - g.top - g.bottom);

/** Punkte der Kurve bis `upTo` mL: dicht um die Äquivalenzpunkte, damit der Sprung scharf ist */
function curve(acid: Acid, upTo: number, g: Frame): string {
  const marks = new Set<number>();
  for (let v = 0; v <= TITRATION.max; v += 0.25) marks.add(Math.round(v * 100) / 100);
  for (const eq of equivalenceVolumes(acid)) {
    for (let d = -1; d <= 1; d += 0.02) marks.add(Math.round((eq + d) * 1000) / 1000);
  }
  const vols = [...marks].filter((v) => v >= 0 && v <= upTo).sort((a, b) => a - b);
  if (vols.at(-1) !== upTo) vols.push(upTo);
  return vols
    .map((v) => `${xOf(g, v).toFixed(1)},${yOf(g, titrationPH(acid, v)).toFixed(1)}`)
    .join(' ');
}

/** Name der Säure mit ihrer Formel */
const label = (acid: Acid) => `${acid.name} (${acid.system.forms[0]})`;

export function TitrationStage() {
  const narrow = useNarrow();
  const g = narrow ? SLIM : WIDE;
  const acid = acidById(useWerkbank((s) => s.titrand));
  const indicator = indicatorById(useWerkbank((s) => s.indicator));
  const depth = useWerkbank((s) => s.depth);
  const ml = useWerkbank((s) => s.burette);
  const ph = titrationPH(acid, ml);
  const points = useMemo(() => curve(acid, ml, g), [acid, ml, g]);
  const eqs = equivalenceVolumes(acid);
  const color = indicatorColor(indicator, ph);
  const font = narrow ? 17 : 14;
  // Becherglas und Bürette
  const bx = narrow ? 150 : 60;
  const by = narrow ? 66 : 70;
  const fill = 70 + (ml / BURETTE_MAX) * 60;
  return (
    <div className="flex h-full flex-col">
      <p className="px-3 pt-2 text-center text-sm text-gray-200">
        25 mL {label(acid)}, 0,1 mol/L · dazu Natronlauge, 0,1 mol/L · {indicator.name}
      </p>
      <svg
        viewBox={`0 0 ${g.w} ${g.h}`}
        className="min-h-0 w-full flex-1"
        role="img"
        aria-label={`Titration von ${acid.name} mit Natronlauge: ${de(ml, 2)} mL zugegeben, pH ${de(ph, 2)}, ${indicator.name} ${indicatorShare(indicator, ph) > 0.5 ? indicator.baseName : indicator.acidName}.${eqs.map((v) => ` Äquivalenzpunkt bei ${de(v, 0)} mL, pH ${de(titrationPH(acid, v), 2)}.`).join('')}`}
      >
        {/* Bürette */}
        <rect
          x={bx + 62}
          y={by - 60}
          width={16}
          height={100}
          rx={4}
          fill="#1e293b"
          stroke="#64748b"
        />
        <rect
          x={bx + 64}
          y={by - 58 + (ml / BURETTE_MAX) * 90}
          width={12}
          height={96 - (ml / BURETTE_MAX) * 90}
          fill="#bae6fd"
          opacity={0.5}
        />
        <path d={`M ${bx + 66} ${by + 40} h 8 l -2 14 h -4 z`} fill="#64748b" />
        {/* Becherglas */}
        <path
          d={`M ${bx} ${by + 60} L ${bx} ${by + 190} Q ${bx} ${by + 205} ${bx + 15} ${by + 205} L ${bx + 125} ${by + 205} Q ${bx + 140} ${by + 205} ${bx + 140} ${by + 190} L ${bx + 140} ${by + 60}`}
          fill="none"
          stroke="#cbd5e1"
          strokeWidth={3}
        />
        <rect
          x={bx + 3}
          y={by + 203 - fill}
          width={134}
          height={fill}
          rx={8}
          fill="#7dd3fc"
          opacity={0.12}
        />
        <rect
          x={bx + 3}
          y={by + 203 - fill}
          width={134}
          height={fill}
          rx={8}
          fill={color}
          style={{ transition: 'fill 0.3s' }}
        />
        <text
          x={bx + 70}
          y={by + 232}
          textAnchor="middle"
          fill="#f8fafc"
          fontSize={font + 6}
          fontWeight={700}
        >
          pH {de(ph, 2)}
        </text>
        <text x={bx + 70} y={by + 254} textAnchor="middle" fill="#94a3b8" fontSize={font}>
          {de(ml, 2)} mL Lauge
        </text>
        {/* Achsen */}
        {[0, 2, 4, 6, 7, 8, 10, 12, 14].map((t) => (
          <g key={t}>
            <line
              x1={g.left}
              x2={g.w - g.right}
              y1={yOf(g, t)}
              y2={yOf(g, t)}
              stroke={t === 7 ? '#475569' : '#1e293b'}
              strokeDasharray={t === 7 ? '4 4' : undefined}
            />
            {t % 2 === 0 && (
              <text
                x={g.left - 8}
                y={yOf(g, t) + 5}
                textAnchor="end"
                fill="#94a3b8"
                fontSize={font - 1}
              >
                {t}
              </text>
            )}
          </g>
        ))}
        {[0, 10, 20, 30, 40, 50].map((v) => (
          <text
            key={v}
            x={xOf(g, v)}
            y={g.h - g.bottom + 20}
            textAnchor={v === 50 ? 'end' : 'middle'}
            fill="#94a3b8"
            fontSize={font - 1}
          >
            {v === 50 ? '50 mL' : v}
          </text>
        ))}
        <text x={g.left + 6} y={g.top + 14} fill="#94a3b8" fontSize={font - 1}>
          pH
        </text>
        {/* Umschlagbereich des Indikators */}
        <rect
          x={g.left}
          y={yOf(g, indicator.high)}
          width={g.w - g.left - g.right}
          height={yOf(g, indicator.low) - yOf(g, indicator.high)}
          fill={indicatorColor(indicator, (indicator.low + indicator.high) / 2)}
          opacity={0.35}
        />
        <text
          x={g.w - g.right - 6}
          y={yOf(g, indicator.high) - 5}
          textAnchor="end"
          fill="#e2e8f0"
          fontSize={font - 2}
        >
          Umschlag {indicator.name}
        </text>
        {/* Äquivalenzpunkte, sobald erreicht */}
        {eqs
          .filter((v) => ml >= v)
          .map((v) => {
            const p = titrationPH(acid, v);
            return (
              <g key={v}>
                <line
                  x1={xOf(g, v)}
                  x2={xOf(g, v)}
                  y1={g.top}
                  y2={g.h - g.bottom}
                  stroke="#f8fafc"
                  strokeDasharray="3 4"
                  opacity={0.6}
                />
                <circle cx={xOf(g, v)} cy={yOf(g, p)} r={6} fill="#f8fafc" />
                <text
                  x={v > 40 ? xOf(g, v) - 10 : xOf(g, v) + 8}
                  y={yOf(g, p) + (v > 40 ? 22 : 18)}
                  textAnchor={v > 40 ? 'end' : 'start'}
                  fill="#f8fafc"
                  fontSize={font - 1}
                >
                  Äquivalenzpunkt, pH {de(p, 2)}
                </text>
              </g>
            );
          })}
        {/* Halbäquivalenzpunkt in der Vertiefung */}
        {depth === 'vertiefung' &&
          eqs
            .map((v, i) => ({ v: v - 12.5, ka: acid.system.ka[i] as number }))
            .filter((h) => ml >= h.v && !isStrong(h.ka))
            .map((h) => (
              <g key={h.v}>
                <circle cx={xOf(g, h.v)} cy={yOf(g, titrationPH(acid, h.v))} r={5} fill="#fbbf24" />
                <text
                  x={xOf(g, h.v) - 8}
                  y={yOf(g, titrationPH(acid, h.v)) - 10}
                  textAnchor="end"
                  fill="#fde68a"
                  fontSize={font - 1}
                >
                  pK_S {de(pKa(h.ka), 2)}
                </text>
              </g>
            ))}
        <polyline points={points} fill="none" stroke="#38bdf8" strokeWidth={3} />
        <circle
          cx={xOf(g, ml)}
          cy={yOf(g, ph)}
          r={6}
          fill="#38bdf8"
          stroke="#0f172a"
          strokeWidth={2}
        />
      </svg>
      <Buffer />
    </div>
  );
}

/** Dieselbe Lauge in 25 mL Wasser und in 25 mL Acetatpuffer */
function Buffer() {
  const ml = useWerkbank((s) => s.burette);
  const water = bufferPH(ml, false);
  const buffered = bufferPH(ml, true);
  return (
    <p className="px-3 pb-2 text-center text-xs text-gray-300">
      Dieselbe Lauge in 25 mL reines Wasser:{' '}
      <strong className="text-white">pH {de(water, 2)}</strong>
      {' · '}in 25 mL Acetatpuffer (je 0,1 mol/L):{' '}
      <strong className="text-white">pH {de(buffered, 2)}</strong>
    </p>
  );
}

function Controls() {
  const titrand = useWerkbank((s) => s.titrand);
  const indicator = useWerkbank((s) => s.indicator);
  const ml = useWerkbank((s) => s.burette);
  const { setTitrand, setIndicator, setBurette } = useWerkbank.getState();
  const add = (d: number) => setBurette(ml + d);
  return (
    <div className="space-y-3">
      <fieldset className="flex flex-wrap gap-1.5" aria-label="Säure in der Vorlage">
        {TITRAND_IDS.map((id) => (
          <button
            key={id}
            type="button"
            className={id === titrand ? chipActive : chip}
            aria-pressed={id === titrand}
            onClick={() => setTitrand(id)}
          >
            {acidById(id).name}
          </button>
        ))}
      </fieldset>
      <fieldset className="flex flex-wrap gap-1.5" aria-label="Indikator">
        {INDICATORS.map((ind) => (
          <button
            key={ind.id}
            type="button"
            className={ind.id === indicator ? chipActive : chip}
            aria-pressed={ind.id === indicator}
            onClick={() => setIndicator(ind.id)}
          >
            {ind.name}
          </button>
        ))}
      </fieldset>
      <div className="flex flex-wrap gap-2">
        <button type="button" className={chip} onClick={() => add(0.05)}>
          1 Tropfen (0,05 mL)
        </button>
        <button type="button" className={chip} onClick={() => add(1)}>
          + 1 mL
        </button>
        <button type="button" className={chip} onClick={() => add(5)}>
          + 5 mL
        </button>
        <button type="button" className={chip} onClick={() => setBurette(0)}>
          von vorn
        </button>
      </div>
      <label className="block text-xs text-gray-400">
        Natronlauge: <span className="font-semibold text-white">{de(ml, 2)} mL</span>
        <input
          type="range"
          min={0}
          max={BURETTE_MAX}
          step={0.05}
          value={ml}
          onChange={(e) => setBurette(Number(e.target.value))}
          className="mt-1 w-full accent-sky-400"
        />
      </label>
    </div>
  );
}

function Explain() {
  const depth = useWerkbank((s) => s.depth);
  const acid = acidById(useWerkbank((s) => s.titrand));
  const indicator = indicatorById(useWerkbank((s) => s.indicator));
  const ml = useWerkbank((s) => s.burette);
  const ph = titrationPH(acid, ml);
  const eqs = equivalenceVolumes(acid);
  const first = eqs[0] ?? 25;
  const eqPhs = eqs.map((v) => titrationPH(acid, v));
  const eqPh = eqPhs[0] ?? 7;
  const inside = (p: number) =>
    indicatorShare(indicator, p) > 0 && indicatorShare(indicator, p) < 1;
  const fits = eqPhs.some(inside);
  const strong = isStrong(acid.system.ka[0] as number);
  const phase =
    ml < first - 0.05
      ? `Noch ist Säure übrig: ${de(ml, 2)} von ${de(first, 0)} mL Lauge bis zum ${eqs.length > 1 ? 'ersten ' : ''}Äquivalenzpunkt.`
      : ml <= first + 0.05
        ? 'Genau am Äquivalenzpunkt: Säure und Lauge haben sich gerade aufgehoben.'
        : eqs.length > 1 && ml < (eqs[1] as number) - 0.05
          ? 'Zwischen den Äquivalenzpunkten: Jetzt gibt das Dihydrogenphosphat sein zweites Proton ab.'
          : 'Über den Äquivalenzpunkt hinaus: Jetzt bestimmt die überschüssige Lauge den pH-Wert.';
  const where = eqPhs.map((p) => de(p, 2)).join(' und ');
  return (
    <>
      <p className="text-gray-200">
        {phase} pH {de(ph, 2)}.
      </p>
      <p className="text-gray-300">
        {strong
          ? `Am Äquivalenzpunkt bleibt nur Kochsalzlösung: pH ${de(eqPh, 2)}. Um ihn herum springt der pH-Wert um mehrere Einheiten in einem Tropfen.`
          : acid.id === 'ammonium'
            ? `Ammonium ist eine so schwache Säure, dass kaum ein Sprung bleibt: Am Äquivalenzpunkt liegt der pH-Wert bei ${de(eqPh, 2)}, kaum anders als davor und danach. So eine Titration taugt nicht.`
            : acid.id === 'phosphorsaeure'
              ? `Phosphorsäure gibt ihre Protonen nacheinander ab: zwei Sprünge, bei pH ${where}. Am ersten liegt Dihydrogenphosphat vor, das selbst noch eine Säure ist; darum liegt er unter 7.`
              : `Aus der schwachen Säure wird ihre Base, darum liegt der Äquivalenzpunkt über 7, bei pH ${de(eqPh, 2)}. Der Sprung ist kleiner als bei Salzsäure.`}{' '}
        {fits
          ? `${indicator.name} schlägt passend um, zwischen ${de(indicator.low)} und ${de(indicator.high)}.`
          : `${indicator.name} schlägt zwischen ${de(indicator.low)} und ${de(indicator.high)} um, ${indicator.high < eqPh ? 'also zu früh' : 'also zu spät'}.`}
      </p>
      <p className="text-gray-300">
        {strong
          ? 'Salzsäure puffert nicht: Bis kurz vor dem Äquivalenzpunkt steigt der pH-Wert nur langsam, weil noch viel Säure da ist, dann springt er.'
          : 'Vor dem Äquivalenzpunkt liegen schwache Säure und ihre Base nebeneinander: ein Puffer. Darum ist die Kurve dort flach.'}{' '}
        Unter der Kurve steht derselbe Versuch mit reinem Wasser und mit einem Acetatpuffer.
      </p>
      {depth === 'vertiefung' && (
        <>
          <p className="text-gray-300">
            {strong
              ? 'Eine starke Säure hat keinen Halbäquivalenzpunkt mit pH = pK_S: Sie liegt ganz protolysiert vor.'
              : 'Halb neutralisiert ist c(Säure) = c(Base), also pH = pK_S (gelber Punkt).'}{' '}
            {acid.id === 'phosphorsaeure'
              ? 'Die dritte Stufe (pK_S 12,38) zeigt keinen Sprung mehr: Sie ist so schwach, wie die Lauge selbst basisch ist.'
              : ''}{' '}
            Gerechnet wird exakt aus der Ladungsbilanz; geprüft gegen OpenStax 14.7, Tabelle 14.2,
            auf 0,01 genau.
          </p>
          <p className="text-xs text-gray-500">
            Umschlagbereiche: {INDICATOR_SOURCE}. Sie hängen etwas von Konzentration und Temperatur
            ab.
          </p>
        </>
      )}
    </>
  );
}

export function TitrationPanel() {
  const depth = useWerkbank((s) => s.depth);
  const text = SCENE_TEXT_10.titration;
  return (
    <div className="space-y-4">
      <p className="-mt-2 text-sm text-gray-400">{text.leitfrage}</p>
      <PredictStep prediction={text.predict} />
      <TryStep text={text.tryIt[depth]} />
      <Controls />
      <UnderstandStep>
        <Explain />
      </UnderstandStep>
      <CheckStep make={titrationCheck} />
    </div>
  );
}
