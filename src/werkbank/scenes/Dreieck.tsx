import { useMemo } from 'react';
import { BOND_LABEL, bondVerdict, TRIANGLE, triangleWeights } from '../../chemistry/bonding';
import { elements } from '../../data/elements';
import { triangleCheck } from '../check';
import { ElementPicker } from '../ElementPicker';
import { CheckStep, PredictStep, TryStep, UnderstandStep } from '../Steps';
import { useWerkbank } from '../state';
import { SCENE_TEXT, triangleExplanation } from '../texts';
import { BOND_COLORS } from '../ui';

const W = 400;
const H = 300;
const PAD = { l: 40, r: 16, t: 30, b: 52 };
const X_MIN = 0.6;
const X_MAX = 4.15;
const Y_MAX = 3.4;
const px = (mean: number) => PAD.l + ((mean - X_MIN) / (X_MAX - X_MIN)) * (W - PAD.l - PAD.r);
const py = (delta: number) => H - PAD.b - (delta / Y_MAX) * (H - PAD.t - PAD.b);

function hex(color: string): [number, number, number] {
  const n = Number.parseInt(color.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

const RGB = {
  metallisch: hex(BOND_COLORS.metallisch),
  ionisch: hex(BOND_COLORS.ionisch),
  kovalent: hex(BOND_COLORS.kovalent),
};

function blend(mean: number, delta: number): string {
  const w = triangleWeights(mean, delta);
  const c = [0, 1, 2].map((i) =>
    Math.round(
      w.metallisch * (RGB.metallisch[i] as number) +
        w.ionisch * (RGB.ionisch[i] as number) +
        w.kovalent * (RGB.kovalent[i] as number),
    ),
  );
  return `rgb(${c.join(',')})`;
}

/** Das Dreieck in kleine Dreiecke geteilt, jedes in der Mischfarbe seines Schwerpunkts */
function useMesh(steps: number) {
  return useMemo(() => {
    const { metallisch: m, kovalent: k, ionisch: i } = TRIANGLE;
    const point = (a: number, b: number) => {
      // a: Anteil Richtung kovalent, b: Anteil Richtung ionisch
      const mean = m.mean + (k.mean - m.mean) * a + (i.mean - m.mean) * b;
      const delta = i.delta * b;
      return { mean, delta };
    };
    const out: { d: string; fill: string }[] = [];
    for (let row = 0; row < steps; row += 1) {
      for (let col = 0; col < steps - row; col += 1) {
        const tris = [
          [
            [col, row],
            [col + 1, row],
            [col, row + 1],
          ],
        ];
        if (col + row + 1 < steps)
          tris.push([
            [col + 1, row],
            [col + 1, row + 1],
            [col, row + 1],
          ]);
        for (const tri of tris) {
          const pts = tri.map(([a, b]) => point((a as number) / steps, (b as number) / steps));
          const cm = pts.reduce((s, p) => s + p.mean, 0) / 3;
          const cd = pts.reduce((s, p) => s + p.delta, 0) / 3;
          out.push({
            d: `M${pts.map((p) => `${px(p.mean).toFixed(1)},${py(p.delta).toFixed(1)}`).join('L')}Z`,
            fill: blend(cm, cd),
          });
        }
      }
    }
    return out;
  }, [steps]);
}

/** Bekannte Paare zum Vergleich; Gold und Kohlenstoff zeigen die Grenze des Dreiecks */
const REFERENCE: readonly (readonly [string, string])[] = [
  ['Na', 'Cl'],
  ['H', 'Cl'],
  ['Au', 'Au'],
  ['C', 'C'],
];

function bySymbol(symbol: string) {
  return elements.find((e) => e.symbol === symbol);
}

export function DreieckStage() {
  const pair = useWerkbank((s) => s.pair);
  const depth = useWerkbank((s) => s.depth);
  const mesh = useMesh(24);
  const a = elements[pair[0] - 1];
  const b = elements[pair[1] - 1];
  if (!a || !b) return null;
  const v = bondVerdict(a, b);
  const { metallisch: m, kovalent: k, ionisch: i } = TRIANGLE;
  const refs = REFERENCE.filter(
    ([x, y]) =>
      (depth === 'vertiefung' || (x !== 'Au' && x !== 'C')) && !(x === a.symbol && y === b.symbol),
  ).flatMap(([x, y]) => {
    const ea = bySymbol(x);
    const eb = bySymbol(y);
    if (!ea || !eb) return [];
    const rv = bondVerdict(ea, eb);
    if (rv.meanEN === null || rv.deltaEN === null) return [];
    return [{ label: x === y ? x : `${x}${y}`, mean: rv.meanEN, delta: rv.deltaEN }];
  });
  const name = `${a.symbol}–${b.symbol}`;

  return (
    <div className="flex h-full items-center justify-center p-2">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="h-full max-h-[34rem] w-full"
        role="img"
        aria-label={
          v.meanEN === null || v.deltaEN === null
            ? `Bindungsdreieck. Für ${name} fehlt eine Elektronegativität, darum kein Punkt.`
            : `Bindungsdreieck mit den Ecken metallisch, ionisch und kovalent. ${name} liegt beim Mittelwert ${v.meanEN} und der Differenz ${v.deltaEN}.`
        }
      >
        <g opacity="0.55">
          {mesh.map((t) => (
            <path key={t.d} d={t.d} fill={t.fill} stroke={t.fill} strokeWidth="0.5" />
          ))}
        </g>
        <path
          d={`M${px(m.mean)},${py(0)}L${px(i.mean)},${py(i.delta)}L${px(k.mean)},${py(0)}Z`}
          fill="none"
          stroke="#cbd5e1"
          strokeOpacity="0.5"
        />

        {/* Ecken, direkt beschriftet */}
        <text x={px(m.mean)} y={py(0) + 16} fontSize="12" fill="#f3f4f6" textAnchor="start">
          metallisch (Cs)
        </text>
        <text x={px(k.mean)} y={py(0) + 16} fontSize="12" fill="#f3f4f6" textAnchor="end">
          kovalent (F₂)
        </text>
        <text x={px(i.mean)} y={py(i.delta) - 8} fontSize="12" fill="#f3f4f6" textAnchor="middle">
          ionisch (CsF)
        </text>

        {/* Achsen */}
        {[1, 2, 3, 4].map((t) => (
          <text key={t} x={px(t)} y={H - 22} fontSize="10" fill="#9ca3af" textAnchor="middle">
            {t}
          </text>
        ))}
        <text x={(px(1) + px(4)) / 2} y={H - 6} fontSize="10" fill="#6b7280" textAnchor="middle">
          Mittelwert der EN →
        </text>
        {[1, 2, 3].map((t) => (
          <text key={t} x={PAD.l - 8} y={py(t) + 3} fontSize="10" fill="#9ca3af" textAnchor="end">
            {t}
          </text>
        ))}
        <text x={PAD.l - 8} y={PAD.t - 10} fontSize="10" fill="#6b7280" textAnchor="start">
          ↑ Differenz der EN
        </text>

        {refs.map((r) => (
          <g key={r.label}>
            <circle cx={px(r.mean)} cy={py(r.delta)} r="3.5" fill="#e5e7eb" fillOpacity="0.7" />
            <text
              x={px(r.mean) + (r.label === 'C' ? 6 : -6)}
              y={py(r.delta) - 6}
              fontSize="9.5"
              fill="#d1d5db"
              textAnchor={r.label === 'C' ? 'start' : 'end'}
            >
              {r.label}
            </text>
            <title>
              {r.label}: Mittelwert {r.mean.toLocaleString('de-DE')}, Differenz{' '}
              {r.delta.toLocaleString('de-DE')}
            </title>
          </g>
        ))}

        {v.meanEN !== null && v.deltaEN !== null && (
          <g>
            <circle
              cx={px(v.meanEN)}
              cy={py(v.deltaEN)}
              r="8"
              fill="#fff"
              stroke="#0a0a1a"
              strokeWidth="2.5"
            />
            <text
              x={px(v.meanEN)}
              y={py(v.deltaEN) + 22}
              fontSize="13"
              fontWeight="700"
              fill="#fff"
              textAnchor="middle"
              stroke="#0a0a1a"
              strokeWidth="3"
              paintOrder="stroke"
            >
              {name}
            </text>
          </g>
        )}
      </svg>
    </div>
  );
}

export function DreieckPanel() {
  const pair = useWerkbank((s) => s.pair);
  const depth = useWerkbank((s) => s.depth);
  const a = elements[pair[0] - 1];
  const b = elements[pair[1] - 1];
  if (!a || !b) return null;
  const v = bondVerdict(a, b);
  const text = SCENE_TEXT.dreieck;
  return (
    <div className="space-y-4">
      <PredictStep prediction={text.predict} />
      <TryStep text={text.tryIt[depth]} />
      <ElementPicker />
      <UnderstandStep>
        <p className="font-semibold text-white">
          {a.symbol}–{b.symbol}: {BOND_LABEL[v.kind]}
        </p>
        {v.meanEN === null && (
          <p>Für dieses Paar fehlt eine Elektronegativität, darum steht es nicht im Dreieck.</p>
        )}
        {triangleExplanation(v, depth).map((p) => (
          <p key={p}>{p}</p>
        ))}
      </UnderstandStep>
      <CheckStep make={triangleCheck} />
    </div>
  );
}
