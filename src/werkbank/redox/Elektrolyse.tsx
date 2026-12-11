/**
 * SR5 Elektrolyse und Rost: der Wasserfall rückwärts. Eine Spannung pumpt die Elektronen
 * bergauf und zerlegt Kupferchlorid; ab 1,02 V scheidet sich Kupfer ab, die Masse folgt aus
 * Strom, Zeit und Faraday-Konstante. Daneben Rost als galvanische Zelle im Wassertropfen, mit
 * Zink als Opferanode oder Kupfer, das das Rosten beschleunigt.
 */
import { create } from 'zustand';
import {
  CELL_RESISTANCE,
  type Couple,
  coupleById,
  depositedMass,
  electrolysisCurrent,
  FARADAY,
  type RedoxReaction,
  reactionById,
  reactionVoltage,
} from '../../chemistry/redox';
import { elements } from '../../data/elements';
import { elektrolyseCheck } from '../check11';
import { CheckStep, PredictStep, TryStep, UnderstandStep } from '../Steps';
import { useWerkbank } from '../state';
import { SCENE_TEXT_11 } from '../texts11';
import { chip, chipActive } from '../ui';
import { useNarrow } from '../useNarrow';
import { Flow } from './Flow';

const de = (n: number, digits = 2) =>
  n.toLocaleString('de-DE', { maximumFractionDigits: digits, minimumFractionDigits: digits });

const COPPER_M = elements.find((e) => e.symbol === 'Cu')?.mass ?? 63.546;
const CUCL2 = reactionById('kupferchlorid') as RedoxReaction;
/** Zersetzungsspannung von Kupferchlorid aus Tabelle L1 */
const U_MIN = -reactionVoltage(CUCL2);
const VOLT = { min: 0, max: 4, step: 0.05 } as const;
const MINUTES = { min: 0, max: 60, step: 5 } as const;

interface ElektroState {
  voltage: number;
  minutes: number;
  set: (change: Partial<{ voltage: number; minutes: number }>) => void;
}
const useElektro = create<ElektroState>((set) => ({
  voltage: 1.5,
  minutes: 30,
  set: (change) => set(change),
}));

function useElectrolysis() {
  const voltage = useElektro((s) => s.voltage);
  const minutes = useElektro((s) => s.minutes);
  const current = electrolysisCurrent(voltage, U_MIN);
  const mass = depositedMass(current, minutes * 60, COPPER_M, 2);
  const chlorine = (current * minutes * 60) / (2 * FARADAY);
  return { voltage, minutes, current, mass, chlorine };
}

const WIDE = { w: 760, h: 440, font: 12, small: 11, beakerX: 70, beakerW: 360, mini: 520 };
const SLIM = { w: 440, h: 700, font: 15, small: 13, beakerX: 40, beakerW: 360, mini: 0 };
type Layout = typeof WIDE;

function ElectrolysisView({ L }: { L: Layout }) {
  const { voltage, current, mass } = useElectrolysis();
  const on = current > 0;
  const x0 = L.beakerX;
  const x1 = x0 + L.beakerW;
  const top = 190;
  const bottom = 380;
  const xK = x0 + 90;
  const xA = x1 - 90;
  const eTop = 120;
  const eBot = bottom - 25;
  const srcX = (x0 + x1) / 2;
  const srcY = 60;
  const layer = Math.min(9, mass * 6);
  const period = on ? Math.max(1500, 5000 / (current + 0.2)) : 5000;
  // Der kleine Wasserfall: Kupfer oben, Chlor unten; die Pumpe hebt um die angelegte Spannung
  const miniX = L.mini > 0 ? L.mini : 70;
  const miniTop = L.mini > 0 ? 120 : 470;
  const scale = 110; // px je Volt
  const yCu = miniTop + 30;
  const yCl = yCu + U_MIN * scale;
  // Über der Zersetzungsspannung reicht der Pfeil bis oben und ein Stück darüber
  const pump = Math.min(voltage, U_MIN + 0.2) * scale;
  return (
    <g>
      {/* Stromquelle */}
      <rect
        x={srcX - 46}
        y={srcY - 22}
        width={92}
        height={44}
        rx={8}
        fill="#111827"
        stroke="#9ca3af"
      />
      <text
        x={srcX}
        y={srcY + 1}
        fontSize={L.font + 2}
        fontWeight={700}
        fill="#fbbf24"
        textAnchor="middle"
        dominantBaseline="central"
      >
        {de(voltage)} V
      </text>
      <text
        x={srcX - 58}
        y={srcY + 5}
        fontSize={L.font + 4}
        fontWeight={700}
        fill="#7dd3fc"
        textAnchor="end"
      >
        −
      </text>
      <text x={srcX + 58} y={srcY + 5} fontSize={L.font + 4} fontWeight={700} fill="#fdba74">
        +
      </text>
      <path
        d={`M ${srcX - 46} ${srcY} H ${xK} V ${eTop}`}
        fill="none"
        stroke="#e5e7eb"
        strokeWidth={2}
      />
      <path
        d={`M ${srcX + 46} ${srcY} H ${xA} V ${eTop}`}
        fill="none"
        stroke="#e5e7eb"
        strokeWidth={2}
      />
      {on && (
        <>
          {/* Die Quelle saugt Elektronen an der Anode ab und drückt sie in die Kathode */}
          <Flow
            points={[
              [xA, eTop],
              [xA, srcY],
              [srcX + 46, srcY],
            ]}
            count={4}
            period={period}
            color="#fbbf24"
            r={4}
            sign="−"
            fontSize={8}
          />
          <Flow
            points={[
              [srcX - 46, srcY],
              [xK, srcY],
              [xK, eTop],
            ]}
            count={4}
            period={period}
            color="#fbbf24"
            r={4}
            sign="−"
            fontSize={8}
          />
        </>
      )}
      {/* Becher mit Kupferchloridlösung */}
      <rect
        x={x0}
        y={top + 20}
        width={x1 - x0}
        height={bottom - top - 20}
        fill="rgba(45,212,191,0.22)"
      />
      <path
        d={`M ${x0} ${top} V ${bottom} H ${x1} V ${top}`}
        fill="none"
        stroke="#9ca3af"
        strokeWidth={2}
      />
      <text x={(x0 + x1) / 2} y={bottom - 12} fontSize={L.small} fill="#d1d5db" textAnchor="middle">
        Kupferchloridlösung: Cu²⁺, Cl⁻
      </text>
      {/* Kathode mit Kupferschicht, Anode aus Graphit */}
      <rect x={xK - 8} y={eTop} width={16} height={eBot - eTop} fill="#4b5563" />
      {layer > 0.2 && (
        <rect
          x={xK - 8 - layer}
          y={top + 30}
          width={16 + 2 * layer}
          height={eBot - top - 30}
          rx={2}
          fill="#c88033"
        />
      )}
      <rect x={xA - 8} y={eTop} width={16} height={eBot - eTop} fill="#4b5563" />
      {on && (
        <>
          <Flow
            points={[
              [xA - 40, top + 90],
              [xK + 18, top + 90],
            ]}
            count={3}
            period={period * 1.6}
            color="#5eead4"
            r={7}
            sign="2+"
            fontSize={7}
          />
          <Flow
            points={[
              [xK + 40, top + 125],
              [xA - 18, top + 125],
            ]}
            count={4}
            period={period * 1.6}
            color="#86efac"
            r={6}
            sign="−"
            fontSize={9}
          />
          {/* Chlorbläschen an der Anode */}
          <Flow
            points={[
              [xA + 16, eBot - 10],
              [xA + 16, top + 18],
            ]}
            count={4}
            period={2600}
            color="rgba(190,242,100,0.55)"
            r={4}
          />
        </>
      )}
      {[
        [xK, 'Kathode · Minuspol', 'Reduktion', 'Cu²⁺ + 2 e⁻ → Cu', '#7dd3fc'],
        [xA, 'Anode · Pluspol', 'Oxidation', '2 Cl⁻ → Cl₂ + 2 e⁻', '#fdba74'],
      ].map(([x, a, b, c, color]) => (
        <g key={a as string}>
          {[a, b, c].map((t, k) => (
            <text
              key={t as string}
              x={x as number}
              y={bottom + 20 + k * (L.font + 4)}
              fontSize={k === 0 ? L.font : L.small}
              fontWeight={k === 0 ? 700 : 400}
              fill={k === 0 ? (color as string) : '#d1d5db'}
              textAnchor="middle"
            >
              {t as string}
            </text>
          ))}
        </g>
      ))}
      {/* Wasserfall rückwärts */}
      <g>
        <text x={miniX} y={miniTop} fontSize={L.font} fontWeight={700} fill="#e5e7eb">
          Wasserfall rückwärts
        </text>
        {[
          [yCu, 'Cu²⁺/Cu  +0,34 V'],
          [yCl, 'Cl₂/Cl⁻  +1,36 V'],
        ].map(([yy, t]) => (
          <g key={t as string}>
            <line
              x1={miniX}
              y1={yy as number}
              x2={miniX + 70}
              y2={yy as number}
              stroke="#9ca3af"
              strokeWidth={3}
            />
            <text
              x={miniX + 80}
              y={yy as number}
              fontSize={L.small}
              fill="#d1d5db"
              dominantBaseline="central"
            >
              {t as string}
            </text>
          </g>
        ))}
        <line
          x1={miniX + 35}
          y1={yCl}
          x2={miniX + 35}
          y2={yCl - pump}
          stroke={on ? '#fbbf24' : '#f87171'}
          strokeWidth={4}
        />
        <path
          d={`M ${miniX + 28} ${yCl - pump + 8} L ${miniX + 35} ${yCl - pump} L ${miniX + 42} ${yCl - pump + 8}`}
          fill="none"
          stroke={on ? '#fbbf24' : '#f87171'}
          strokeWidth={3}
        />
        <text x={miniX} y={yCl + 26} fontSize={L.small} fill={on ? '#fbbf24' : '#fca5a5'}>
          {on
            ? `${de(voltage)} V heben die Elektronen hinauf`
            : `${de(voltage)} V reichen nicht bis oben`}
        </text>
        <text x={miniX} y={yCl + 26 + L.small + 5} fontSize={L.small} fill="#9ca3af">
          nötig: mindestens {de(U_MIN)} V
        </text>
      </g>
    </g>
  );
}

const ROST = {
  ohne: { anode: 'fe', label: 'Eisen allein' },
  zink: { anode: 'zn', label: 'mit Zink (Opferanode)' },
  kupfer: { anode: 'fe', label: 'mit Kupfer daneben' },
} as const;

function rustVoltage(protection: keyof typeof ROST): number {
  const o2 = coupleById('o2-basisch') as Couple;
  const anode = coupleById(ROST[protection].anode) as Couple;
  return o2.e0 - anode.e0;
}

function RustView({ L }: { L: Layout }) {
  const protection = useWerkbank((s) => s.protection);
  const cx = L.w / 2;
  const plateY = L.w > 600 ? 300 : 330;
  const dropW = L.w > 600 ? 340 : 260;
  const dropH = 120;
  const zinc = protection === 'zink';
  const copper = protection === 'kupfer';
  const fast = copper;
  const period = fast ? 2600 : 4200;
  const rimL = cx - dropW / 2 + 30;
  const rimR = cx + dropW / 2 - 30;
  // Zink oder Kupfer liegt im Tropfen: Nur so schließt das Wasser den Stromkreis
  const partX = cx - dropW / 4 - 10;
  return (
    <g>
      <text x={cx} y={40} fontSize={L.font + 2} fontWeight={700} fill="#e5e7eb" textAnchor="middle">
        Ein Wassertropfen auf Eisen
      </text>
      <text x={cx} y={62} fontSize={L.small} fill="#9ca3af" textAnchor="middle">
        Luft: O₂ löst sich am Rand des Tropfens
      </text>
      {/* Tropfen */}
      <path
        d={`M ${cx - dropW / 2} ${plateY} Q ${cx - dropW / 2} ${plateY - dropH} ${cx} ${plateY - dropH} Q ${cx + dropW / 2} ${plateY - dropH} ${cx + dropW / 2} ${plateY} Z`}
        fill="rgba(56,189,248,0.2)"
        stroke="#7dd3fc"
        strokeWidth={1.5}
      />
      {/* Eisenblech */}
      <rect x={20} y={plateY} width={L.w - 40} height={34} fill="#6b7280" />
      <text x={L.w - 30} y={plateY + 22} fontSize={L.small} fill="#e5e7eb" textAnchor="end">
        Eisen
      </text>
      {(zinc || copper) && (
        <g>
          <rect
            x={partX - 26}
            y={plateY - 30}
            width={52}
            height={30}
            rx={4}
            fill={zinc ? '#9a9dc8' : '#c88033'}
          />
          <text
            x={partX}
            y={plateY - 11}
            fontSize={L.small}
            fontWeight={700}
            fill="#0a0a1a"
            textAnchor="middle"
          >
            {zinc ? 'Zink' : 'Kupfer'}
          </text>
        </g>
      )}
      {/* Sauerstoff kommt am Rand hinein und wird dort reduziert */}
      {[rimL, rimR].map((x) => (
        <g key={x}>
          <Flow
            points={[
              [x + (x < cx ? -10 : 10), plateY - dropH + 10],
              [x, plateY - 14],
            ]}
            count={2}
            period={period * 1.3}
            color="#e0f2fe"
            r={10}
            sign="O₂"
            fontSize={9}
          />
          <text
            x={x + (x < cx ? -14 : 14)}
            y={plateY + 52}
            fontSize={L.small}
            fill="#fdba74"
            textAnchor="middle"
          >
            Kathode
          </text>
        </g>
      ))}
      {/* Elektronen im Metall: von der Anode zum Rand */}
      {zinc ? (
        <>
          <Flow
            points={[
              [partX, plateY + 17],
              [rimR, plateY + 17],
            ]}
            count={6}
            period={period}
            color="#fbbf24"
            r={4}
            sign="−"
            fontSize={8}
          />
          <Flow
            points={[
              [partX, plateY + 17],
              [rimL, plateY + 17],
            ]}
            count={1}
            period={period / 3}
            color="#fbbf24"
            r={4}
            sign="−"
            fontSize={8}
          />
        </>
      ) : (
        <>
          <Flow
            points={[
              [cx, plateY + 17],
              [rimL, plateY + 17],
            ]}
            count={3}
            period={period}
            color="#fbbf24"
            r={4}
            sign="−"
            fontSize={8}
          />
          <Flow
            points={[
              [cx, plateY + 17],
              [rimR, plateY + 17],
            ]}
            count={3}
            period={period}
            color="#fbbf24"
            r={4}
            sign="−"
            fontSize={8}
          />
          {copper && (
            <Flow
              points={[
                [cx, plateY + 26],
                [partX, plateY + 26],
              ]}
              count={4}
              period={period}
              color="#fbbf24"
              r={4}
              sign="−"
              fontSize={8}
            />
          )}
        </>
      )}
      {/* Anode: Fe²⁺ oder Zn²⁺ gehen in Lösung */}
      {zinc ? (
        <Flow
          points={[
            [partX, plateY - 40],
            [partX + 20, plateY - 88],
          ]}
          count={2}
          period={period}
          color="#c4b5fd"
          r={14}
          sign="Zn²⁺"
          fontSize={9}
        />
      ) : (
        <Flow
          points={[
            [cx, plateY - 4],
            [cx, plateY - dropH + 30],
          ]}
          count={fast ? 3 : 2}
          period={period}
          color="#bef264"
          r={12}
          sign="Fe²⁺"
          fontSize={9}
        />
      )}
      <text
        x={zinc ? partX : cx}
        y={plateY + 52}
        fontSize={L.small}
        fill="#7dd3fc"
        textAnchor="middle"
      >
        Anode
      </text>
      {/* Rostring, wo Fe²⁺ auf OH⁻ trifft */}
      {!zinc &&
        (copper
          ? [cx - dropW / 8 - 4, cx + dropW / 4 + 6]
          : [cx - dropW / 4 - 6, cx + dropW / 4 + 6]
        ).map((x) => (
          <ellipse key={x} cx={x} cy={plateY - 4} rx={copper ? 26 : 18} ry={5} fill="#b45309" />
        ))}
      {[
        zinc ? 'Anode: Zn → Zn²⁺ + 2 e⁻' : 'Anode: Fe → Fe²⁺ + 2 e⁻',
        'Kathode: O₂ + 2 H₂O + 4 e⁻ → 4 OH⁻',
        zinc
          ? 'Das Eisen ist nur Kathode: Es rostet nicht.'
          : copper
            ? 'Kupfer ist eine zweite Kathode: Eisen rostet schneller.'
            : 'Wo Fe²⁺ auf OH⁻ trifft, bildet sich ein Rostring.',
      ].map((t, k) => (
        <text
          key={t}
          x={cx}
          y={plateY + 80 + k * (L.small + 7)}
          fontSize={L.small}
          fill={k < 2 ? '#d1d5db' : '#9ca3af'}
          textAnchor="middle"
        >
          {t}
        </text>
      ))}
      <text
        x={cx}
        y={plateY + 80 + 3 * (L.small + 7) + 6}
        fontSize={L.font}
        fontWeight={700}
        fill="#fbbf24"
        textAnchor="middle"
      >
        ΔE° = {de(rustVoltage(protection))} V
      </text>
    </g>
  );
}

export function ElektrolyseStage() {
  const narrow = useNarrow();
  const L = narrow ? SLIM : WIDE;
  const mode = useWerkbank((s) => s.electrolysis);
  const h = mode === 'rost' ? (narrow ? 520 : 440) : L.h;
  return (
    <div className="flex h-full items-center justify-center p-2">
      <svg
        viewBox={`0 0 ${L.w} ${h}`}
        className="h-full w-full"
        role="img"
        aria-label={
          mode === 'rost'
            ? 'Rost im Wassertropfen als galvanische Zelle'
            : 'Elektrolyse von Kupferchlorid mit Stromquelle'
        }
      >
        {mode === 'rost' ? <RustView L={L} /> : <ElectrolysisView L={L} />}
      </svg>
    </div>
  );
}

function Controls() {
  const mode = useWerkbank((s) => s.electrolysis);
  const protection = useWerkbank((s) => s.protection);
  const { voltage, minutes, current, mass } = useElectrolysis();
  const { setElectrolysis, setProtection } = useWerkbank.getState();
  const set = useElektro.getState().set;
  return (
    <div className="space-y-3">
      <fieldset className="flex flex-wrap gap-1.5" aria-label="Versuch">
        {(
          [
            ['kupferchlorid', 'Kupferchlorid zerlegen'],
            ['rost', 'Rost'],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            className={mode === id ? chipActive : chip}
            aria-pressed={mode === id}
            onClick={() => setElectrolysis(id)}
          >
            {label}
          </button>
        ))}
      </fieldset>
      {mode === 'rost' ? (
        <fieldset className="flex flex-wrap gap-1.5" aria-label="Was am Eisen hängt">
          {(Object.keys(ROST) as (keyof typeof ROST)[]).map((id) => (
            <button
              key={id}
              type="button"
              className={protection === id ? chipActive : chip}
              aria-pressed={protection === id}
              onClick={() => setProtection(id)}
            >
              {ROST[id].label}
            </button>
          ))}
        </fieldset>
      ) : (
        <>
          <label className="block text-xs text-gray-400">
            Spannung: <span className="font-semibold text-white">{de(voltage)} V</span>
            <input
              type="range"
              min={VOLT.min}
              max={VOLT.max}
              step={VOLT.step}
              value={voltage}
              onChange={(e) => set({ voltage: Number(e.target.value) })}
              className="mt-1 w-full accent-sky-400"
              aria-valuetext={`${de(voltage)} Volt`}
            />
          </label>
          <label className="block text-xs text-gray-400">
            Zeit: <span className="font-semibold text-white">{minutes} min</span>
            <input
              type="range"
              min={MINUTES.min}
              max={MINUTES.max}
              step={MINUTES.step}
              value={minutes}
              onChange={(e) => set({ minutes: Number(e.target.value) })}
              className="mt-1 w-full accent-sky-400"
              aria-valuetext={`${minutes} Minuten`}
            />
          </label>
          <p className="text-sm text-gray-200" aria-live="polite">
            Strom {de(current)} A · Kupfer abgeschieden:{' '}
            <strong className="text-white">{de(mass, 3)} g</strong>
          </p>
        </>
      )}
    </div>
  );
}

function Explain() {
  const depth = useWerkbank((s) => s.depth);
  const mode = useWerkbank((s) => s.electrolysis);
  const protection = useWerkbank((s) => s.protection);
  const { voltage, minutes, current, mass, chlorine } = useElectrolysis();
  if (mode === 'rost') {
    return (
      <>
        <p>
          Ohne Schutz ist Rost eine galvanische Zelle im Kleinen. In der Mitte des Tropfens, wo
          wenig Sauerstoff hinkommt, gibt Eisen Elektronen ab: die Anode. Am Rand nimmt Sauerstoff
          sie auf: die Kathode. Die Elektronen laufen durch das Eisen selbst. Wo sich Fe²⁺ und OH⁻
          treffen, entsteht Eisenhydroxid und daraus Rost.
        </p>
        <p className="text-gray-300">
          {protection === 'zink'
            ? `Zink (−0,76 V) steht über dem Eisen (−0,45 V) und gibt seine Elektronen zuerst ab. Es opfert sich: eine Opferanode, wie an Schiffsrümpfen und verzinkten Zäunen. ΔE° = ${de(rustVoltage('zink'))} V.`
            : protection === 'kupfer'
              ? 'Kupfer steht unter dem Eisen. Es wird nicht angegriffen, bietet dem Sauerstoff aber mehr Fläche zur Reduktion: Das Eisen gibt schneller Elektronen ab und rostet stärker. Darum soll man Eisen und Kupfer nicht verschrauben.'
              : `ΔE° = E°(O₂/OH⁻) − E°(Fe²⁺/Fe) = 0,40 V − (−0,45 V) = ${de(rustVoltage('ohne'))} V. Ohne Wasser keine Ionen, ohne Ionen kein Stromkreis: Trockenes Eisen rostet kaum.`}
        </p>
        {depth === 'vertiefung' && (
          <p className="text-xs text-gray-500">
            Gesamt: 2 {protection === 'zink' ? 'Zn' : 'Fe'} + O₂ + 2 H₂O → 2{' '}
            {protection === 'zink' ? 'Zn²⁺' : 'Fe²⁺'} + 4 OH⁻.{' '}
            {protection === 'zink'
              ? ''
              : 'Weiter oxidiert der Sauerstoff Fe(OH)₂ zu Fe(III); Rost ist ein wasserhaltiges Eisen(III)-oxid. '}
            Standardpotenziale: OpenStax Chemistry 2e, Anhang L; im Tropfen gelten andere
            Konzentrationen, die Richtung bleibt.
          </p>
        )}
      </>
    );
  }
  return (
    <>
      <p>
        Bei der Elektrolyse läuft der Wasserfall rückwärts: Kupfer und Chlor würden von selbst
        reagieren und {de(U_MIN)} V liefern. Um Kupferchlorid zu zerlegen, muss eine Stromquelle
        mindestens diese Spannung anlegen.{' '}
        {current > 0
          ? `Bei ${de(voltage)} V fließen ${de(current)} A.`
          : `Bei ${de(voltage)} V fließt kein Strom.`}
      </p>
      <p className="text-gray-300">
        Die Kathode ist wieder der Ort der Reduktion, hier aber der <strong>Minuspol</strong>: Die
        Quelle drückt Elektronen hinein, Cu²⁺ wird zu Kupfer. Die Anode, Ort der Oxidation, ist der{' '}
        <strong>Pluspol</strong>: Dort gibt Cl⁻ Elektronen ab, Chlor steigt auf. In der Batterie war
        es umgekehrt.
      </p>
      <p className="text-gray-300">
        m = I · t · M / (z · F) = {de(current)} A · {minutes * 60} s · {de(COPPER_M)} g/mol / (2 ·
        96 485 C/mol) = {de(mass, 3)} g Kupfer
        {depth === 'vertiefung' ? `, dazu ${de(chlorine * 1000, 2)} mmol Chlor` : ''}.
      </p>
      {depth === 'vertiefung' && (
        <p className="text-xs text-gray-500">
          Die Werkbank nimmt an, dass die Zelle einen Widerstand von {CELL_RESISTANCE} Ω hat: Über
          der Zersetzungsspannung steigt der Strom gleichmäßig. In echten Zellen braucht es etwas
          mehr Spannung (Überspannung); bei Wasser fällt sie so groß aus, dass man statt 1,23 V
          deutlich mehr anlegen muss. Faraday-Konstante F = 96 485,332 12 C/mol (SI, exakt).
          Standardpotenziale: OpenStax Chemistry 2e, Anhang L.
        </p>
      )}
    </>
  );
}

export function ElektrolysePanel() {
  const depth = useWerkbank((s) => s.depth);
  const text = SCENE_TEXT_11.elektrolyse;
  return (
    <div className="space-y-4">
      <p className="-mt-2 text-sm text-gray-400">{text.leitfrage}</p>
      <PredictStep prediction={text.predict} />
      <TryStep text={text.tryIt[depth]} />
      <Controls />
      <UnderstandStep>
        <Explain />
      </UnderstandStep>
      <CheckStep make={elektrolyseCheck} />
    </div>
  );
}
