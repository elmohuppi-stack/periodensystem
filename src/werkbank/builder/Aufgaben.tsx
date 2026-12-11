import { useEffect, useMemo, useState } from 'react';
import { EMPTY_DRAWING, summarize } from '../../chemistry/builder';
import {
  type BuildTask,
  conditionMet,
  formMatches,
  TASK_LEVELS,
  TASKS,
  taskById,
} from '../../chemistry/tasks';
import { PredictStep, TryStep, UnderstandStep } from '../Steps';
import { useWerkbank } from '../state';
import { SCENE_TEXT_34 } from '../texts34';
import { chip, chipActive } from '../ui';
import { Analysis, Legend } from './Bauen';
import { ask } from './protocol';
import { useBuilder } from './store';

const SOLVED_KEY = 'periodensystem.werkbank.aufgaben';

function readSolved(): Set<string> {
  try {
    return new Set(JSON.parse(localStorage.getItem(SOLVED_KEY) ?? '[]') as string[]);
  } catch {
    return new Set();
  }
}

function saveSolved(solved: Set<string>) {
  try {
    localStorage.setItem(SOLVED_KEY, JSON.stringify([...solved]));
  } catch {
    // ohne Speicher gilt der Fortschritt bis zum Neuladen
  }
}

/** Schlüssel der Ziele, einmal vom Worker gerechnet */
const keyCache = new Map<string, string | null>();

function useTargetKeys(task: BuildTask): Map<string, string | null> {
  const smiles = useMemo(
    () => [...(task.targets ?? []).map((t) => t.smiles), ...(task.near ?? []).map((n) => n.smiles)],
    [task],
  );
  const [keys, setKeys] = useState(() => new Map(keyCache));
  useEffect(() => {
    const missing = smiles.filter((s) => !keyCache.has(s));
    if (missing.length === 0) {
      setKeys(new Map(keyCache));
      return;
    }
    let live = true;
    ask('keys', { smiles: missing })
      .then((r) => {
        missing.forEach((s, i) => {
          keyCache.set(s, r.keys[i] ?? null);
        });
        if (live) setKeys(new Map(keyCache));
      })
      .catch(() => {
        // ohne Worker bleibt die Aufgabe ungeprüft
      });
    return () => {
      live = false;
    };
  }, [smiles]);
  return keys;
}

/** Prüft die Zeichnung gegen die Aufgabe; gefundene Ziele bleiben gefunden */
function useProgress(task: BuildTask) {
  const drawing = useBuilder((s) => s.drawing);
  const key = useBuilder((s) => s.key);
  const keys = useTargetKeys(task);
  const [found, setFound] = useState<Set<number>>(new Set());
  const [conditionDone, setConditionDone] = useState(false);

  // biome-ignore lint/correctness/useExhaustiveDependencies: neue Aufgabe, neuer Fortschritt
  useEffect(() => {
    setFound(new Set());
    setConditionDone(false);
  }, [task.id]);

  useEffect(() => {
    if (!key) return;
    (task.targets ?? []).forEach((t, i) => {
      if (keys.get(t.smiles) === key && formMatches(t, drawing)) {
        setFound((f) => (f.has(i) ? f : new Set([...f, i])));
      }
    });
  }, [key, keys, drawing, task]);

  useEffect(() => {
    if (task.condition && conditionMet(task.condition, drawing)) setConditionDone(true);
  }, [drawing, task]);

  const near = key ? task.near?.find((n) => keys.get(n.smiles) === key) : undefined;
  const total = task.targets?.length ?? 1;
  const done = task.condition ? conditionDone : found.size === total;
  return { found, done, near, total };
}

function TaskCard({ task }: { task: BuildTask }) {
  const [hint, setHint] = useState(false);
  const { found, done, near } = useProgress(task);
  const drawing = useBuilder((s) => s.drawing);
  const { setTask } = useWerkbank.getState();

  // biome-ignore lint/correctness/useExhaustiveDependencies: neue Aufgabe, Tipp zu
  useEffect(() => setHint(false), [task.id]);
  useEffect(() => {
    if (!done) return;
    const solved = readSolved();
    if (!solved.has(task.id)) {
      solved.add(task.id);
      saveSolved(solved);
    }
  }, [done, task.id]);

  const index = TASKS.findIndex((t) => t.id === task.id);
  const next = TASKS[index + 1];
  const multi = (task.targets?.length ?? 0) > 1;
  const s = summarize(drawing);

  return (
    <section
      aria-label="Aufgabe"
      className="rounded-2xl border border-sky-300/30 bg-sky-500/10 p-3 text-sm"
    >
      <p className="text-[11px] text-sky-200">
        Aufgabe {index + 1} von {TASKS.length} ·{' '}
        {TASK_LEVELS.find((l) => l.id === task.level)?.label}
      </p>
      <h3 className="mt-0.5 font-semibold text-white">{task.prompt}</h3>
      {multi && (
        <ul className="mt-1 space-y-0.5">
          {task.targets?.map((t, i) => (
            <li key={t.name} className={found.has(i) ? 'text-emerald-300' : 'text-gray-400'}>
              {found.has(i) ? '✓' : '○'} {t.name}
            </li>
          ))}
        </ul>
      )}
      <div aria-live="polite">
        {done ? (
          <p className="animate-fade-in mt-2 text-gray-200">
            <strong className="text-emerald-300">Geschafft! </strong>
            {task.done}
          </p>
        ) : near ? (
          <p className="mt-2 text-amber-200">{near.say}</p>
        ) : s.complete && s.parts === 1 && !multi && drawing.atoms.length > 0 ? (
          <p className="mt-2 text-gray-400">
            Fertig gebaut, aber noch nicht das gesuchte Teilchen.
          </p>
        ) : null}
      </div>
      {hint && <p className="animate-fade-in mt-2 text-gray-300">Tipp: {task.hint}</p>}
      <div className="mt-2 flex flex-wrap gap-1.5">
        {!hint && !done && (
          <button type="button" className={chip} onClick={() => setHint(true)}>
            Tipp
          </button>
        )}
        {next && (
          <button
            type="button"
            className={done ? chipActive : chip}
            onClick={() => setTask(next.id)}
          >
            {done ? 'Nächste Aufgabe →' : 'Überspringen'}
          </button>
        )}
      </div>
    </section>
  );
}

function TaskList({ current }: { current: string }) {
  const depth = useWerkbank((s) => s.depth);
  const { setTask } = useWerkbank.getState();
  // Bei jedem Zeichnen neu gelesen: so erscheint ein Haken gleich nach dem Lösen
  const solved = readSolved();
  const levels = TASK_LEVELS.filter((l) => depth === 'vertiefung' || l.id !== 'vertiefung');
  return (
    <div className="space-y-2">
      {levels.map((level) => (
        <fieldset key={level.id} className="flex flex-wrap gap-1">
          <legend className="mb-1 text-xs text-gray-400">{level.label}</legend>
          {TASKS.filter((t) => t.level === level.id).map((t) => (
            <button
              key={t.id}
              type="button"
              aria-pressed={t.id === current}
              title={t.prompt}
              onClick={() => setTask(t.id)}
              className={t.id === current ? chipActive : chip}
            >
              {solved.has(t.id) ? '✓ ' : ''}
              {t.targets?.length === 1
                ? t.targets[0]?.name
                : t.prompt.replace(/^Baue /, '').replace(/\.$/, '')}
            </button>
          ))}
        </fieldset>
      ))}
      {depth !== 'vertiefung' && (
        <p className="text-[11px] text-gray-500">
          Weitere Aufgaben (Schwefelsäure, Salpetersäure, Radikale) in der Vertiefung.
        </p>
      )}
    </div>
  );
}

export function AufgabenPanel() {
  const depth = useWerkbank((s) => s.depth);
  const taskId = useWerkbank((s) => s.task);
  const task = taskById(taskId) ?? (TASKS[0] as BuildTask);
  const text = SCENE_TEXT_34.aufgaben;

  // Neue Aufgabe: leere Zeichenfläche
  useEffect(() => {
    if (!task.id) return;
    useBuilder.getState().replace(EMPTY_DRAWING);
    useWerkbank.getState().setSmiles('');
  }, [task.id]);

  return (
    <div className="space-y-4">
      <p className="-mt-2 text-sm text-gray-400">{text.leitfrage}</p>
      <PredictStep prediction={text.predict} />
      <TryStep text={text.tryIt[depth]} />
      <TaskCard task={task} />
      <TaskList current={task.id} />
      <Legend />
      <UnderstandStep>
        <Analysis />
      </UnderstandStep>
    </div>
  );
}
