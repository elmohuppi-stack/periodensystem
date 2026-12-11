import {
  BOND_LABEL,
  type BondVerdict,
  bondVerdict,
  cloudShift,
  IONIC_ABOVE,
  ionicCharacter,
  UNPOLAR_BELOW,
  zoneOf,
} from '../../chemistry/bonding';
import { categoryOf, elements } from '../../data/elements';
import { bondCheck } from '../check';
import { ElementPicker } from '../ElementPicker';
import { CheckStep, PredictStep, TryStep, UnderstandStep } from '../Steps';
import { useWerkbank } from '../state';
import { pairExplanation, SCENE_TEXT } from '../texts';
import { ATOM_COLORS, BOND_COLORS, chip } from '../ui';
import { type CloudMode, type PairAtom, PairCanvas } from './PairCanvas';

const MAX_DELTA = 3.3;
const de = (n: number, digits = 2) =>
  n.toLocaleString('de-DE', { minimumFractionDigits: digits, maximumFractionDigits: digits });

/** Ein künstliches Urteil für den freien Regler: zwei gedachte Nichtmetalle A und B */
function freeVerdict(delta: number): BondVerdict {
  const zone = zoneOf(delta);
  return {
    kind: zone === 'ionisch' ? 'ionisch' : zone,
    deltaEN: delta,
    meanEN: null,
    zone,
    negative: delta > 0 ? 1 : null,
    ionicCharacter: ionicCharacter(delta),
    ruleConflict: false,
  };
}

function modeOf(v: BondVerdict): CloudMode {
  if (v.kind === 'edelgas') return 'getrennt';
  if (v.kind === 'metallisch') return 'see';
  if (v.kind === 'ionisch') return 'ionisch';
  return 'geteilt';
}

function charges(v: BondVerdict): [string, string] {
  if (v.negative === null) return ['', ''];
  const plus = v.kind === 'ionisch' ? '+' : 'δ+';
  const minus = v.kind === 'ionisch' ? '−' : 'δ−';
  if (v.kind === 'metallisch' || v.kind === 'edelgas' || v.kind === 'unpolar') return ['', ''];
  return v.negative === 0 ? [minus, plus] : [plus, minus];
}

/** Die Skala der Faustregel mit weichen Grenzen und der Marke des Paares */
export function DeltaScale({ delta }: { delta: number | null }) {
  const x = (d: number) => (d / MAX_DELTA) * 100;
  return (
    <figure className="space-y-1">
      <figcaption className="flex justify-between text-[11px] text-gray-400">
        <span>Differenz der Elektronegativität (ΔEN)</span>
        <span className="font-semibold text-gray-200">
          {delta === null ? 'unbekannt' : de(delta)}
        </span>
      </figcaption>
      <svg
        viewBox="0 0 100 14"
        preserveAspectRatio="none"
        className="h-5 w-full"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="zones" x1="0" x2="1">
            <stop offset="0" stopColor={BOND_COLORS.kovalent} />
            <stop offset={x(UNPOLAR_BELOW - 0.15) / 100} stopColor={BOND_COLORS.kovalent} />
            <stop offset={x(UNPOLAR_BELOW + 0.15) / 100} stopColor="#7d84b8" />
            <stop offset={x(IONIC_ABOVE - 0.2) / 100} stopColor="#9a6fae" />
            <stop offset={x(IONIC_ABOVE + 0.2) / 100} stopColor={BOND_COLORS.ionisch} />
            <stop offset="1" stopColor={BOND_COLORS.ionisch} />
          </linearGradient>
        </defs>
        <rect x="0" y="3" width="100" height="8" rx="2" fill="url(#zones)" opacity="0.55" />
        {delta !== null && (
          <rect
            x={Math.min(99, x(delta)) - 0.6}
            y="0"
            width="1.2"
            height="14"
            rx="0.6"
            fill="#fff"
          />
        )}
      </svg>
      {/* Erst die ungefähren Grenzen unter dem Balken, darunter die Namen der Zonen */}
      <div className="relative h-3.5 text-[10px] text-gray-500">
        <span className="absolute -translate-x-1/2" style={{ left: `${x(UNPOLAR_BELOW)}%` }}>
          ~0,4
        </span>
        <span className="absolute -translate-x-1/2" style={{ left: `${x(IONIC_ABOVE)}%` }}>
          ~1,7
        </span>
      </div>
      <div className="relative h-4 text-[10px] text-gray-400">
        <span className="absolute left-0">unpolar</span>
        <span className="absolute -translate-x-1/2" style={{ left: `${x(1.05)}%` }}>
          polar
        </span>
        <span className="absolute right-0">ionisch</span>
      </div>
    </figure>
  );
}

export function TauziehenStage() {
  const pair = useWerkbank((s) => s.pair);
  const free = useWerkbank((s) => s.free);
  const a = elements[pair[0] - 1];
  const b = elements[pair[1] - 1];
  if (!a || !b) return null;
  const v = free === null ? bondVerdict(a, b) : freeVerdict(free);
  const [ca, cb] = charges(v);
  const atoms: [PairAtom, PairAtom] =
    free === null
      ? [
          { symbol: a.symbol, color: ATOM_COLORS[a.symbol] ?? categoryOf(a).color, charge: ca },
          { symbol: b.symbol, color: ATOM_COLORS[b.symbol] ?? categoryOf(b).color, charge: cb },
        ]
      : [
          { symbol: 'A', color: '#8a8fa8', charge: ca },
          { symbol: 'B', color: '#c4c8de', charge: cb },
        ];
  const label =
    free === null
      ? `${a.name} und ${b.name}: ${BOND_LABEL[v.kind]}. Die Elektronenwolke ${
          cloudShift(v) === 0 ? 'sitzt in der Mitte' : 'ist zum elektronegativeren Atom verschoben'
        }.`
      : `Zwei gedachte Atome mit einer Differenz der Elektronegativität von ${de(free)}.`;
  return <PairCanvas atoms={atoms} mode={modeOf(v)} shift={cloudShift(v)} label={label} />;
}

export function TauziehenPanel() {
  const pair = useWerkbank((s) => s.pair);
  const depth = useWerkbank((s) => s.depth);
  const free = useWerkbank((s) => s.free);
  const setFree = useWerkbank((s) => s.setFree);
  const a = elements[pair[0] - 1];
  const b = elements[pair[1] - 1];
  if (!a || !b) return null;
  const real = bondVerdict(a, b);
  const v = free === null ? real : freeVerdict(free);
  const text = SCENE_TEXT.bindung;

  return (
    <div className="space-y-4">
      <PredictStep prediction={text.predict} />
      <TryStep text={text.tryIt[depth]} />
      <ElementPicker />
      <div className="space-y-1">
        <label className="flex items-center gap-2 text-xs text-gray-300">
          <span className="shrink-0">Frei ziehen</span>
          <input
            type="range"
            min={0}
            max={MAX_DELTA}
            step={0.01}
            value={free ?? real.deltaEN ?? 0}
            onChange={(e) => setFree(Number(e.target.value))}
            className="w-full accent-sky-400"
            aria-label="Differenz der Elektronegativität frei einstellen"
            aria-valuetext={`ΔEN ${de(free ?? real.deltaEN ?? 0)}`}
          />
          {free !== null && (
            <button type="button" className={chip} onClick={() => setFree(null)}>
              {a.symbol}–{b.symbol}
            </button>
          )}
        </label>
        <DeltaScale delta={v.deltaEN} />
      </div>
      <UnderstandStep>
        <p className="font-semibold text-white">
          {free === null ? `${a.symbol}–${b.symbol}: ` : 'A–B: '}
          {BOND_LABEL[v.kind]}
          {v.ruleConflict && (
            <span className="ml-2 rounded bg-amber-400/20 px-1.5 py-0.5 text-[11px] text-amber-200">
              Ausnahme der Faustregel
            </span>
          )}
        </p>
        {free === null ? (
          pairExplanation(a, b, v, depth).map((p) => <p key={p}>{p}</p>)
        ) : (
          <p>
            {v.kind === 'unpolar'
              ? 'Kaum Unterschied: Das Paar bleibt in der Mitte.'
              : v.kind === 'polar'
                ? 'B zieht stärker: Das Paar rutscht zu B, die Bindung wird polar.'
                : 'B zieht so stark, dass das Paar fast ganz zu B wechselt: Aus Atomen werden Ionen.'}
            {depth === 'vertiefung' &&
              v.ionicCharacter !== null &&
              ` Ionischer Anteil nach Pauling: ${Math.round(v.ionicCharacter * 100)} %.`}{' '}
            Es gibt keine scharfe Grenze, nur einen Übergang.
          </p>
        )}
      </UnderstandStep>
      <CheckStep make={bondCheck} />
    </div>
  );
}
