import { type ComponentType, lazy, Suspense, useEffect, useState } from 'react';
import { elements } from '../data/elements';
import { ChapterQuiz, CheatSheet } from './ChapterQuiz';
import { DreieckPanel, DreieckStage } from './scenes/Dreieck';
import { FormelPanel, FormelStage } from './scenes/Formel';
import { MetallPanel, MetallStage } from './scenes/Metall';
import { MuldePanel, MuldeStage } from './scenes/Mulde';
import { SalzPanel, SalzStage } from './scenes/Salz';
import { TauziehenPanel, TauziehenStage } from './scenes/Tauziehen';
import {
  type ChapterNumber,
  currentRoute,
  type Depth,
  isQuiz,
  parseHash,
  QUIZ_CHAPTERS,
  type Route,
  routeToHash,
  SCENES,
  type SceneId,
  useWerkbank,
} from './state';
import { goToTourStep, TourCard } from './Tour';
import { CHAPTERS, SCENE_TEXT } from './texts';
import { tourMetaForChapter } from './tourMeta';
import { chip, chipActive } from './ui';

// Die Galerie bringt ihre Moleküldaten mit und lädt erst, wenn man sie öffnet
const GalerieStage = lazy(() =>
  import('./gallery/Galerie').then((m) => ({ default: m.GalerieStage })),
);
const GaleriePanel = lazy(() =>
  import('./gallery/Galerie').then((m) => ({ default: m.GaleriePanel })),
);

/** Ein Teil einer Szene, das erst lädt, wenn man es öffnet */
function later<M>(load: () => Promise<M>, pick: (m: M) => ComponentType) {
  return lazy(() => load().then((m) => ({ default: pick(m) })));
}

// Kapitel 3 und 4 bringen OpenChemLib und die Moleküldaten mit; Kapitel 1 und 2 laden sie nie
const bauen = () => import('./builder/Bauen');
const BauenStage = later(bauen, (m) => m.BauenStage);
const BauenPanel = later(bauen, (m) => m.BauenPanel);
const AufgabenPanel = later(
  () => import('./builder/Aufgaben'),
  (m) => m.AufgabenPanel,
);
const trainer = () => import('./trainer/Trainer');
const TrainerStage = later(trainer, (m) => m.TrainerStage);
const TrainerPanel = later(trainer, (m) => m.TrainerPanel);
const ballons = () => import('./shape/Ballons');
const BallonsStage = later(ballons, (m) => m.BallonsStage);
const BallonsPanel = later(ballons, (m) => m.BallonsPanel);
const pfeile = () => import('./shape/Pfeile');
const PfeileStage = later(pfeile, (m) => m.PfeileStage);
const PfeilePanel = later(pfeile, (m) => m.PfeilePanel);
const flaeche = () => import('./shape/Flaeche');
const FlaecheStage = later(flaeche, (m) => m.FlaecheStage);
const FlaechePanel = later(flaeche, (m) => m.FlaechePanel);
const quiz2 = () => import('./Quiz2');
const Quiz2Stage = later(quiz2, (m) => m.Quiz2Stage);
const Quiz2Panel = later(quiz2, (m) => m.Quiz2Panel);
// Kapitel 7: Rechnen
const molwaage = () => import('./rechnen/MolWaage');
const MolWaageStage = later(molwaage, (m) => m.MolWaageStage);
const MolWaagePanel = later(molwaage, (m) => m.MolWaagePanel);
const gleichung = () => import('./rechnen/Gleichung');
const GleichungStage = later(gleichung, (m) => m.GleichungStage);
const GleichungPanel = later(gleichung, (m) => m.GleichungPanel);
const quiz3 = () => import('./rechnen/Quiz3');
const Quiz3Stage = later(quiz3, (m) => m.Quiz3Stage);
const Quiz3Panel = later(quiz3, (m) => m.Quiz3Panel);
const reaktion = () => import('./energie/Reaktion');
const ReaktionStage = later(reaktion, (m) => m.ReaktionStage);
const ReaktionPanel = later(reaktion, (m) => m.ReaktionPanel);
const berg = () => import('./energie/Berg');
const BergStage = later(berg, (m) => m.BergStage);
const BergPanel = later(berg, (m) => m.BergPanel);
const kuehl = () => import('./energie/Kuehlkompresse');
const KuehlStage = later(kuehl, (m) => m.KuehlkompresseStage);
const KuehlPanel = later(kuehl, (m) => m.KuehlkompressePanel);
const teilchen = () => import('./gleichgewicht/Teilchen');
const TeilchenStage = later(teilchen, (m) => m.TeilchenStage);
const TeilchenPanel = later(teilchen, (m) => m.TeilchenPanel);
const haber = () => import('./gleichgewicht/Haber');
const HaberStage = later(haber, (m) => m.HaberStage);
const HaberPanel = later(haber, (m) => m.HaberPanel);
const pingpong = () => import('./saeuren/Pingpong');
const PingpongStage = later(pingpong, (m) => m.PingpongStage);
const PingpongPanel = later(pingpong, (m) => m.PingpongPanel);
const titration = () => import('./saeuren/Titration');
const TitrationStage = later(titration, (m) => m.TitrationStage);
const TitrationPanel = later(titration, (m) => m.TitrationPanel);
const quiz5 = () => import('./saeuren/Quiz5');
const Quiz5Stage = later(quiz5, (m) => m.Quiz5Stage);
const Quiz5Panel = later(quiz5, (m) => m.Quiz5Panel);
// Kapitel 11: Redox und Strom
const oxzahl = () => import('./redox/Oxzahl');
const OxzahlStage = later(oxzahl, (m) => m.OxzahlStage);
const OxzahlPanel = later(oxzahl, (m) => m.OxzahlPanel);
const redox = () => import('./redox/Redox');
const RedoxStage = later(redox, (m) => m.RedoxStage);
const RedoxPanel = later(redox, (m) => m.RedoxPanel);
const wasserfall = () => import('./redox/Wasserfall');
const WasserfallStage = later(wasserfall, (m) => m.WasserfallStage);
const WasserfallPanel = later(wasserfall, (m) => m.WasserfallPanel);
const elektrolyse = () => import('./redox/Elektrolyse');
const ElektrolyseStage = later(elektrolyse, (m) => m.ElektrolyseStage);
const ElektrolysePanel = later(elektrolyse, (m) => m.ElektrolysePanel);
const quiz6 = () => import('./redox/Quiz6');
const Quiz6Stage = later(quiz6, (m) => m.Quiz6Stage);
const Quiz6Panel = later(quiz6, (m) => m.Quiz6Panel);
const quiz4 = () => import('./energie/Quiz4');
const Quiz4Stage = later(quiz4, (m) => m.Quiz4Stage);
const Quiz4Panel = later(quiz4, (m) => m.Quiz4Panel);

/** Nachgeladene Teile je Szene: Bühne und Erklärung */
const LAZY: Partial<Record<SceneId, readonly [ComponentType, ComponentType]>> = {
  bauen: [BauenStage, BauenPanel],
  aufgaben: [BauenStage, AufgabenPanel],
  trainer: [TrainerStage, TrainerPanel],
  ballons: [BallonsStage, BallonsPanel],
  pfeile: [PfeileStage, PfeilePanel],
  flaeche: [FlaecheStage, FlaechePanel],
  quiz2: [Quiz2Stage, Quiz2Panel],
  molwaage: [MolWaageStage, MolWaagePanel],
  gleichung: [GleichungStage, GleichungPanel],
  quiz3: [Quiz3Stage, Quiz3Panel],
  reaktion: [ReaktionStage, ReaktionPanel],
  berg: [BergStage, BergPanel],
  kuehlkompresse: [KuehlStage, KuehlPanel],
  teilchen: [TeilchenStage, TeilchenPanel],
  haber: [HaberStage, HaberPanel],
  quiz4: [Quiz4Stage, Quiz4Panel],
  pingpong: [PingpongStage, PingpongPanel],
  titration: [TitrationStage, TitrationPanel],
  quiz5: [Quiz5Stage, Quiz5Panel],
  oxzahl: [OxzahlStage, OxzahlPanel],
  redox: [RedoxStage, RedoxPanel],
  wasserfall: [WasserfallStage, WasserfallPanel],
  elektrolyse: [ElektrolyseStage, ElektrolysePanel],
  quiz6: [Quiz6Stage, Quiz6Panel],
};

function Loading() {
  return <p className="p-4 text-sm text-gray-400">Lädt die Moleküle …</p>;
}

/** Pflichtlinks von Science & Fun, Pfade relativ zu apps/periodensystem/werkbank/ */
const SAMMLUNG = {
  uebersicht: '../../../index.html',
  impressum: 'https://elmarhepp.de/impressum',
  datenschutz: '../../../datenschutz.html',
} as const;

const DEPTHS: { id: Depth; label: string; hint: string }[] = [
  { id: 'einstieg', label: 'Einstieg', hint: 'Mittelstufe: kurze Sätze, gerundete Zahlen' },
  {
    id: 'vertiefung',
    label: 'Vertiefung',
    hint: 'Oberstufe und Studium: genaue Zahlen, Gleichungen',
  },
];

function Stage({ scene }: { scene: SceneId }) {
  const late = LAZY[scene];
  if (late) {
    const [Late] = late;
    return (
      <Suspense fallback={<Loading />}>
        <Late />
      </Suspense>
    );
  }
  switch (scene) {
    case 'mulde':
      return <MuldeStage />;
    case 'dreieck':
      return <DreieckStage />;
    case 'salz':
      return <SalzStage />;
    case 'metall':
      return <MetallStage />;
    case 'formel':
      return <FormelStage />;
    case 'galerie':
      return (
        <Suspense fallback={<Loading />}>
          <GalerieStage />
        </Suspense>
      );
    case 'quiz':
      return (
        <div className="h-full overflow-y-auto">
          <ChapterQuiz />
        </div>
      );
    default:
      return <TauziehenStage />;
  }
}

function Panel({ scene }: { scene: SceneId }) {
  const late = LAZY[scene];
  if (late) {
    const [, Late] = late;
    return (
      <Suspense fallback={<Loading />}>
        <Late />
      </Suspense>
    );
  }
  switch (scene) {
    case 'mulde':
      return <MuldePanel />;
    case 'dreieck':
      return <DreieckPanel />;
    case 'salz':
      return <SalzPanel />;
    case 'metall':
      return <MetallPanel />;
    case 'formel':
      return <FormelPanel />;
    case 'galerie':
      return (
        <Suspense fallback={<Loading />}>
          <GaleriePanel />
        </Suspense>
      );
    case 'quiz':
      return <CheatSheet />;
    default:
      return <TauziehenPanel />;
  }
}

/** Adresse und Zustand in beide Richtungen abgleichen */
function useHashSync() {
  useEffect(() => {
    const onHash = () => {
      const s = useWerkbank.getState();
      s.setRoute(parseHash(window.location.hash, s));
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  useEffect(() => {
    const write = (route: Route) => {
      const hash = routeToHash(route);
      if (window.location.hash !== hash) window.history.replaceState(null, '', hash);
    };
    write(currentRoute(useWerkbank.getState()));
    return useWerkbank.subscribe((s) => write(currentRoute(s)));
  }, []);
}

export function WerkbankApp() {
  const scene = useWerkbank((s) => s.scene);
  const depth = useWerkbank((s) => s.depth);
  const pair = useWerkbank((s) => s.pair);
  const tour = useWerkbank((s) => s.tour);
  const { setScene, setDepth, setTour } = useWerkbank.getState();
  useHashSync();

  const info = SCENES.find((s) => s.id === scene) ?? SCENES[0];
  // Ein Quiz gehört zu zwei Kapiteln; die Reiter zeigen dann das zuletzt besuchte davon
  const [lastChapter, setLastChapter] = useState<ChapterNumber>(info?.chapter ?? 1);
  useEffect(() => {
    if (info?.chapter) setLastChapter(info.chapter);
  }, [info]);
  const quizChapters = isQuiz(scene) ? QUIZ_CHAPTERS[scene] : null;
  const chapterNumber: ChapterNumber =
    info?.chapter ??
    (quizChapters
      ? quizChapters.includes(lastChapter)
        ? lastChapter
        : (quizChapters[0] ?? 1)
      : lastChapter);
  const quizScene = quizChapters !== null;
  const chapter = CHAPTERS.find((c) => c.number === chapterNumber) ?? CHAPTERS[0];

  const first = elements[pair[0] - 1];
  // Zurück ins Periodensystem, mit dem ersten Atom gewählt
  const tableLink =
    (scene === 'bindung' || scene === 'dreieck') && first ? `../#${first.symbol}` : '../';

  useEffect(() => {
    document.title = `${info?.title ?? 'Bindung'} · Chemie-Werkbank`;
  }, [info]);

  return (
    <div className="flex h-full flex-col overflow-y-auto bg-[#0a0a1a] text-white md:overflow-hidden">
      <header className="relative z-10 shrink-0 bg-linear-to-b from-[#0f0f2e] to-transparent px-4 pt-3 pb-2 text-center">
        <nav
          aria-label="Science & Fun"
          className="mb-1 flex justify-between text-[11px] text-gray-500 md:absolute md:inset-x-4 md:top-2 md:mb-0"
        >
          <span>
            <a href={SAMMLUNG.uebersicht} className="hover:text-gray-300">
              ← Science & Fun
            </a>
            {' · '}
            <a href={tableLink} className="hover:text-gray-300">
              Periodensystem
            </a>
          </span>
          <span>
            <a href={SAMMLUNG.impressum} className="hover:text-gray-300">
              Impressum
            </a>
            {' · '}
            <a href={SAMMLUNG.datenschutz} className="hover:text-gray-300">
              Datenschutz
            </a>
          </span>
        </nav>
        <h1 className="bg-linear-to-r from-sky-300 via-teal-300 to-orange-300 bg-clip-text text-xl font-bold text-transparent sm:text-2xl">
          Chemie-Werkbank
        </h1>
        <p className="mt-0.5 text-xs text-gray-400 md:text-sm">
          {quizScene
            ? info?.title
            : scene === 'galerie'
              ? 'Galerie: 50 Moleküle ansehen, drehen und vergleichen'
              : `Kapitel ${chapter?.number} · ${chapter?.title}: ${chapter?.question}`}
        </p>
      </header>

      <nav
        aria-label="Kapitel und Szenen"
        className="flex shrink-0 flex-wrap items-center justify-center gap-2 px-3 pb-2"
      >
        <fieldset className="flex flex-wrap justify-center gap-1">
          <legend className="sr-only">Kapitel</legend>
          {CHAPTERS.map((c) => {
            const active = info?.chapter === c.number;
            return (
              <button
                key={c.number}
                type="button"
                aria-pressed={active}
                title={c.question}
                onClick={() => {
                  const firstScene = SCENES.find((s) => s.chapter === c.number);
                  if (firstScene) setScene(firstScene.id);
                }}
                className={active ? chipActive : chip}
              >
                {c.number} {c.title}
              </button>
            );
          })}
          <button
            type="button"
            aria-pressed={scene === 'galerie'}
            title="Moleküle ansehen, drehen und in vier Darstellungen vergleichen"
            onClick={() => setScene('galerie')}
            className={scene === 'galerie' ? chipActive : chip}
          >
            Galerie
          </button>
        </fieldset>
        <span aria-hidden="true" className="hidden h-5 w-px bg-white/15 sm:block" />
        <div
          role="tablist"
          aria-label="Szenen"
          className={scene === 'galerie' ? 'hidden' : 'flex flex-wrap gap-1'}
        >
          {SCENES.filter(
            (s) =>
              s.chapter === chapterNumber ||
              (isQuiz(s.id) && QUIZ_CHAPTERS[s.id].includes(chapterNumber)),
          ).map((s) => (
            <button
              key={s.id}
              type="button"
              role="tab"
              aria-selected={s.id === scene}
              onClick={() => setScene(s.id)}
              className={s.id === scene ? chipActive : chip}
            >
              {s.short}
            </button>
          ))}
        </div>
        <span aria-hidden="true" className="hidden h-5 w-px bg-white/15 sm:block" />
        <fieldset className="flex gap-1">
          <legend className="sr-only">Tiefe der Erklärung</legend>
          {DEPTHS.map((d) => (
            <button
              key={d.id}
              type="button"
              aria-pressed={d.id === depth}
              title={d.hint}
              onClick={() => setDepth(d.id)}
              className={d.id === depth ? chipActive : chip}
            >
              {d.label}
            </button>
          ))}
        </fieldset>
        <button
          type="button"
          aria-pressed={tour !== null}
          title={`Tour „${tourMetaForChapter(chapterNumber).title}“`}
          onClick={() =>
            tour === null ? goToTourStep(tourMetaForChapter(chapterNumber).id, 0) : setTour(null)
          }
          className={tour !== null ? chipActive : chip}
        >
          Tour
        </button>
      </nav>

      <main className="flex min-h-0 flex-1 flex-col md:flex-row">
        <section
          aria-label="Szene"
          className="h-[58vh] min-h-[22rem] shrink-0 md:h-auto md:min-h-0 md:flex-1"
        >
          <Stage key={scene} scene={scene} />
        </section>
        <aside
          aria-label="Erklärung"
          className="shrink-0 border-white/10 px-4 pt-3 pb-6 md:w-[26rem] md:overflow-y-auto md:border-l lg:w-[30rem]"
        >
          <TourCard />
          <h2 className="text-lg font-bold">{info?.title}</h2>
          {scene in SCENE_TEXT && (
            <p className="mb-3 text-sm text-gray-400">
              {SCENE_TEXT[scene as keyof typeof SCENE_TEXT].leitfrage}
            </p>
          )}
          <Panel key={scene} scene={scene} />
          <footer className="mt-6 space-y-1 border-t border-white/10 pt-3 text-[11px] text-gray-500">
            {!quizScene && scene !== 'galerie' && chapter && (
              <>
                <p>Vorher kennen: {chapter.needs}.</p>
                <p>Im Schulbuch unter: {chapter.keywords}.</p>
              </>
            )}
            {scene !== 'galerie' && chapterNumber <= 2 && (
              <p>
                Elektronegativität nach Pauling (PubChem). Bindungsenthalpien: OpenStax Chemistry
                2e, Abschnitt 7.5. Bindungslängen, Schwingungen und die Werte der Kochsalz-Treppe:
                NIST Chemistry WebBook.
              </p>
            )}
            {scene !== 'galerie' && (chapterNumber === 3 || chapterNumber === 4) && (
              <p>
                Moleküle, 3D-Strukturen und Teilladungen (MMFF94): PubChem. Erkennen, Aufräumen und
                Falten: OpenChemLib (BSD-3). Elektronegativität nach Pauling (PubChem).
              </p>
            )}
            {scene !== 'galerie' && chapterNumber === 7 && (
              <p>
                Atommassen: PubChem, wie im Periodensystem. Avogadro-Konstante: SI, seit 2019 exakt.
                Reaktionsenthalpien aus Bildungsenthalpien: CODATA Key Values (1989), NIST Chemistry
                WebBook, OpenStax Chemistry 2e.
              </p>
            )}
            {scene !== 'galerie' && chapterNumber === 8 && (
              <p>
                Bindungsenthalpien: OpenStax Chemistry 2e, Tabelle 7.2. Bildungsenthalpien und
                Entropien: CODATA Key Values (1989), NIST Chemistry WebBook, OpenStax Chemistry 2e.
                Aktivierungsenergien: LibreTexts (Kinetik 4.4), Lehrbuchwerte. Strukturen: PubChem.
              </p>
            )}
            {scene !== 'galerie' && chapterNumber === 10 && (
              <p>
                Säurekonstanten und K_W: OpenStax Chemistry 2e, Anhang H und I, Abschnitt 14.1.
                Titrationskurven geprüft gegen OpenStax 14.7, Tabelle 14.2. Umschlagbereiche:
                Wikipedia (en) „pH indicator“, geprüft gegen OpenStax 14.7.
              </p>
            )}
            {scene !== 'galerie' && chapterNumber === 11 && (
              <p>
                Standardpotenziale: OpenStax Chemistry 2e, Anhang L (Tabelle L1). Faraday-Konstante
                und Gaskonstante: SI, seit 2019 exakt. Elektronegativität nach Pauling (PubChem).
                Lagen der Atome: OpenChemLib (BSD-3).
              </p>
            )}
            {scene !== 'galerie' && chapterNumber === 9 && (
              <p>
                Gleichgewicht bei Haber-Bosch: NIST-JANAF Thermochemical Tables (Ammoniak), geprüft
                gegen Brown, LeMay, Bursten, Chemistry: The Central Science, Tabelle 15.2. Das Tempo
                und der Teilchenkasten sind Modelle: Sie zeigen die Richtung, keine echten
                Konstanten.
              </p>
            )}
          </footer>
        </aside>
      </main>
    </div>
  );
}
