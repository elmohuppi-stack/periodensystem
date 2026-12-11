/**
 * Bauaufgaben (WB6, Plan 7.3). Jedes Ziel steht als SMILES im Code; geprüft wird über den
 * Schlüssel aus OpenChemLib, Bedingungen über die Regeln. Reine Daten und Rechnung, getestet.
 */
import { atomInfo, type Drawing, summarize } from './builder';

export type TaskLevel = 'einstieg' | 'isomere' | 'bedingungen' | 'ionen' | 'vertiefung';

export const TASK_LEVELS: readonly { id: TaskLevel; label: string }[] = [
  { id: 'einstieg', label: 'Einstieg' },
  { id: 'isomere', label: 'Isomere' },
  { id: 'bedingungen', label: 'Bedingungen' },
  { id: 'ionen', label: 'Ionen und Ladungen' },
  { id: 'vertiefung', label: 'Vertiefung' },
];

export interface TaskTarget {
  smiles: string;
  name: string;
  /** Nur bei zwei Schreibweisen: mit erweitertem Oktett oder mit Formalladungen */
  form?: 'erweitert' | 'ladungen';
}

export type TaskCondition = 'dreifach' | 'c2o1' | 'o-drei';

export interface BuildTask {
  id: string;
  level: TaskLevel;
  prompt: string;
  hint: string;
  /** Alle Ziele müssen gebaut werden (Isomere, zwei Schreibweisen) */
  targets?: readonly TaskTarget[];
  condition?: TaskCondition;
  /** Was man daran lernt, nach dem Lösen */
  done: string;
  /** Häufige Fehlversuche mit eigener Meldung */
  near?: readonly { smiles: string; say: string }[];
}

const t = (smiles: string, name: string, form?: TaskTarget['form']): TaskTarget =>
  form ? { smiles, name, form } : { smiles, name };

export const TASKS: readonly BuildTask[] = [
  {
    id: 'wasser',
    level: 'einstieg',
    prompt: 'Baue Wasser.',
    hint: 'Ein Sauerstoffatom, dann „H auffüllen“. Wie viele Wasserstoffatome braucht es?',
    targets: [t('O', 'Wasser')],
    done: 'Sauerstoff hat sechs Außenelektronen. Mit zwei Bindungen hat er acht, zwei freie Paare bleiben.',
  },
  {
    id: 'ammoniak',
    level: 'einstieg',
    prompt: 'Baue Ammoniak.',
    hint: 'Stickstoff mit Wasserstoff. Stickstoff hat fünf Außenelektronen.',
    targets: [t('N', 'Ammoniak')],
    done: 'Drei Bindungen und ein freies Paar. Dieses Paar kann später ein H⁺ binden: So entsteht NH₄⁺.',
  },
  {
    id: 'methan',
    level: 'einstieg',
    prompt: 'Baue Methan.',
    hint: 'Kohlenstoff hat vier Außenelektronen.',
    targets: [t('C', 'Methan')],
    done: 'Vier Bindungen, kein freies Paar. Kohlenstoff ist fast immer vierbindig.',
  },
  {
    id: 'chlorwasserstoff',
    level: 'einstieg',
    prompt: 'Baue Chlorwasserstoff.',
    hint: 'Chlor hat sieben Außenelektronen. Wie viele fehlen bis acht?',
    targets: [t('Cl', 'Chlorwasserstoff')],
    done: 'Eine Bindung, drei freie Paare. So binden alle Halogene.',
  },
  {
    id: 'kohlenstoffdioxid',
    level: 'einstieg',
    prompt: 'Baue Kohlenstoffdioxid, CO₂.',
    hint: 'Kohlenstoff in die Mitte. Eine Bindung antippen macht sie doppelt.',
    targets: [t('O=C=O', 'Kohlenstoffdioxid')],
    done: 'Zwei Doppelbindungen: Kohlenstoff hat vier Bindungen, jeder Sauerstoff zwei.',
  },
  {
    id: 'stickstoff',
    level: 'einstieg',
    prompt: 'Baue ein Stickstoffmolekül, N₂.',
    hint: 'Zwei Stickstoffatome. Jedem fehlen drei Elektronen.',
    targets: [t('N#N', 'Stickstoff')],
    done: 'Eine Dreifachbindung und je ein freies Paar. Sie ist so stabil, dass Stickstoff kaum reagiert.',
  },
  {
    id: 'ethen',
    level: 'einstieg',
    prompt: 'Baue Ethen, C₂H₄.',
    hint: 'Zwei Kohlenstoffatome, mit einer Doppelbindung verbunden. Dann Wasserstoff auffüllen.',
    targets: [t('C=C', 'Ethen')],
    done: 'Die Doppelbindung lässt je Kohlenstoff nur noch zwei Wasserstoffatome zu.',
  },
  {
    id: 'ethin',
    level: 'einstieg',
    prompt: 'Baue Ethin, C₂H₂.',
    hint: 'Zwei Kohlenstoffatome mit einer Dreifachbindung.',
    targets: [t('C#C', 'Ethin')],
    done: 'Eine Dreifachbindung, je ein Wasserstoff. Ethin brennt im Schweißbrenner.',
  },
  {
    id: 'methanal',
    level: 'einstieg',
    prompt: 'Baue Methanal, CH₂O.',
    hint: 'Kohlenstoff mit einer Doppelbindung zum Sauerstoff.',
    targets: [t('C=O', 'Methanal')],
    done: 'Die C=O-Gruppe heißt Carbonylgruppe. Sie steckt auch in Aceton und Zucker.',
  },
  {
    id: 'blausaeure',
    level: 'einstieg',
    prompt: 'Baue Blausäure, HCN.',
    hint: 'Kohlenstoff in der Mitte, Wasserstoff an einer Seite, Stickstoff an der anderen.',
    targets: [t('C#N', 'Blausäure')],
    done: 'H–C≡N: Kohlenstoff und Stickstoff teilen drei Paare.',
  },
  {
    id: 'butan',
    level: 'isomere',
    prompt: 'Baue beide Moleküle mit der Formel C₄H₁₀.',
    hint: 'Vier Kohlenstoffatome als Kette, oder drei als Kette und eines als Abzweig.',
    targets: [t('CCCC', 'Butan'), t('CC(C)C', 'Isobutan')],
    done: 'Gleiche Formel, andere Verknüpfung: Das sind Isomere. Isobutan siedet tiefer als Butan.',
  },
  {
    id: 'c2h6o',
    level: 'isomere',
    prompt: 'Baue beide Moleküle mit der Formel C₂H₆O.',
    hint: 'Der Sauerstoff kann am Ende der Kette sitzen oder zwischen den Kohlenstoffatomen.',
    targets: [t('CCO', 'Ethanol'), t('COC', 'Dimethylether')],
    done: 'Ethanol ist eine Flüssigkeit, Dimethylether ein Gas. Die OH-Gruppe macht den Unterschied.',
  },
  {
    id: 'c3h8o',
    level: 'isomere',
    prompt: 'Baue alle drei Moleküle mit der Formel C₃H₈O.',
    hint: 'Zwei Alkohole und ein Ether: Die OH-Gruppe am Ende oder in der Mitte, oder der Sauerstoff in der Kette.',
    targets: [t('CCCO', 'Propan-1-ol'), t('CC(C)O', 'Propan-2-ol'), t('CCOC', 'Ethylmethylether')],
    done: 'Drei Stoffe, eine Summenformel. Darum braucht die Chemie Strukturformeln.',
  },
  {
    id: 'dreifach',
    level: 'bedingungen',
    prompt: 'Baue ein Molekül mit einer Dreifachbindung.',
    hint: 'Eine Bindung zweimal antippen. Welche Atome haben genug Elektronen frei?',
    condition: 'dreifach',
    done: 'Dreifachbindungen gibt es zwischen C und C, C und N oder N und N.',
  },
  {
    id: 'c2o1',
    level: 'bedingungen',
    prompt:
      'Baue ein Molekül mit genau zwei Kohlenstoffatomen, einem Sauerstoffatom und sonst nur Wasserstoff.',
    hint: 'Es gibt mehrere Lösungen. Probier mehr als eine.',
    condition: 'c2o1',
    done: 'Ethanol, Dimethylether, Ethanal und weitere: Alle passen.',
  },
  {
    id: 'o-drei',
    level: 'bedingungen',
    prompt: 'Baue ein Teilchen, in dem ein Sauerstoffatom drei Bindungen hat.',
    hint: 'Sauerstoff hat sechs Außenelektronen. Mit einer positiven Ladung hat er nur noch fünf.',
    condition: 'o-drei',
    done: 'Das geht nur, wenn der Sauerstoff die Ladung + trägt: im Oxonium-Ion H₃O⁺, wenn Wasser ein H⁺ aufnimmt, aber auch im Ozon und im Kohlenstoffmonoxid.',
  },
  {
    id: 'ammonium',
    level: 'ionen',
    prompt: 'Baue das Ammonium-Ion, NH₄⁺.',
    hint: 'Erst Ammoniak. Dann ein Wasserstoff mit Ladung +1 (Werkzeug „Ladung“) und mit „Koordinativ“ vom Stickstoff zum H⁺ ziehen.',
    targets: [t('[NH4+]', 'Ammonium-Ion')],
    done: 'Stickstoff teilt sein freies Paar mit dem H⁺. Danach trägt der Stickstoff die Ladung: N⁺.',
  },
  {
    id: 'oxonium',
    level: 'ionen',
    prompt: 'Baue das Oxonium-Ion, H₃O⁺.',
    hint: 'Wie beim Ammonium-Ion, nur mit Wasser.',
    targets: [t('[OH3+]', 'Oxonium-Ion')],
    done: 'Wasser nimmt ein H⁺ auf. In jeder sauren Lösung gibt es dieses Ion.',
  },
  {
    id: 'hydroxid',
    level: 'ionen',
    prompt: 'Baue das Hydroxid-Ion, OH⁻.',
    hint: 'Sauerstoff mit Ladung −1 (Werkzeug „Ladung“), dann Wasserstoff auffüllen.',
    targets: [t('[OH-]', 'Hydroxid-Ion')],
    done: 'Ein Wasserstoff, drei freie Paare und die Ladung −1. Dieses Ion macht Laugen basisch.',
  },
  {
    id: 'kohlenstoffmonoxid',
    level: 'ionen',
    prompt: 'Baue Kohlenstoffmonoxid so, dass beide Atome ein Oktett haben.',
    hint: 'Mit einer Doppelbindung hat Kohlenstoff erst sechs Elektronen. Eine koordinative Bindung vom Sauerstoff hilft.',
    targets: [t('[C-]#[O+]', 'Kohlenstoffmonoxid')],
    near: [
      {
        smiles: '[C]=O',
        say: 'Fast: So hat der Kohlenstoff nur sechs Elektronen. Zieh mit „Koordinativ“ ein Paar vom Sauerstoff zum Kohlenstoff.',
      },
    ],
    done: 'Eine Dreifachbindung, eine davon koordinativ. Darum trägt Sauerstoff die Formalladung + und Kohlenstoff −.',
  },
  {
    id: 'ozon',
    level: 'ionen',
    prompt: 'Baue Ozon, O₃, mit Oktett an jedem Atom.',
    hint: 'Drei Sauerstoffatome in einer Kette. Das mittlere teilt ein freies Paar koordinativ.',
    targets: [t('[O-][O+]=O', 'Ozon')],
    done: 'Das mittlere Atom trägt +, ein äußeres −. Welches, ist beliebig: Beide Formeln beschreiben dasselbe Molekül (Mesomerie).',
  },
  {
    id: 'schwefelsaeure',
    level: 'vertiefung',
    prompt: 'Baue Schwefelsäure in beiden Schreibweisen.',
    hint: 'Einmal mit zwei S=O-Doppelbindungen (erweitertes Oktett), einmal nur mit Einfachbindungen und Ladungen (Werkzeug „Koordinativ“ vom Schwefel zum Sauerstoff).',
    targets: [
      t('OS(=O)(=O)O', 'mit erweitertem Oktett', 'erweitert'),
      t('OS(=O)(=O)O', 'mit Formalladungen', 'ladungen'),
    ],
    done: 'Beide Formeln beschreiben dasselbe Molekül. Die Rechnung spricht für die mit Ladungen; viele Schulbücher schreiben die mit Doppelbindungen.',
  },
  {
    id: 'salpetersaeure',
    level: 'vertiefung',
    prompt: 'Baue Salpetersäure, HNO₃.',
    hint: 'Stickstoff kann keine fünf Bindungen eingehen. Eine N–O-Bindung ist koordinativ.',
    targets: [t('O[N+](=O)[O-]', 'Salpetersäure')],
    done: 'Ohne Ladungen geht es nicht: Stickstoff ist in der zweiten Periode und hat höchstens acht Elektronen.',
  },
  {
    id: 'bortrifluorid',
    level: 'vertiefung',
    prompt: 'Baue Bortrifluorid, BF₃.',
    hint: 'Bor hat drei Außenelektronen.',
    targets: [t('FB(F)F', 'Bortrifluorid')],
    done: 'Bor hat nur sechs Elektronen: Elektronenmangel. Darum nimmt BF₃ gern ein freies Paar auf, etwa vom Ammoniak.',
  },
  {
    id: 'stickstoffmonoxid',
    level: 'vertiefung',
    prompt: 'Baue Stickstoffmonoxid, NO.',
    hint: 'Elf Valenzelektronen: Eines bleibt ungepaart.',
    targets: [t('[N]=O', 'Stickstoffmonoxid')],
    done: 'Ein Radikal: Das ungepaarte Elektron macht NO reaktiv. Im Körper ist es ein Botenstoff.',
  },
];

export function taskById(id: string): BuildTask | undefined {
  return TASKS.find((x) => x.id === id);
}

/** Passt die Zeichnung zur verlangten Schreibweise? */
export function formMatches(target: TaskTarget, d: Drawing): boolean {
  if (!target.form) return true;
  const expanded = summarize(d).expanded.length > 0;
  return target.form === 'erweitert' ? expanded : !expanded;
}

/** Bedingungen ohne festes Ziel; nur an einem fertigen Molekül aus einem Teil */
export function conditionMet(condition: TaskCondition, d: Drawing): boolean {
  const s = summarize(d);
  if (!s.complete || s.parts !== 1) return false;
  switch (condition) {
    case 'dreifach':
      return d.bonds.some((b) => b.order === 3);
    case 'c2o1': {
      const count = (x: string) => d.atoms.filter((a) => a.symbol === x).length;
      return (
        count('C') === 2 &&
        count('O') === 1 &&
        d.atoms.every((a) => ['C', 'O', 'H'].includes(a.symbol))
      );
    }
    case 'o-drei':
      // Drei Bindungen: auch eine Doppelbindung und eine einfache (Ozon) oder eine dreifache (CO)
      return d.atoms.some((a, i) => a.symbol === 'O' && atomInfo(d, i).bonds === 3);
  }
}

/** Ist jedes Atom fertig oder bewusst offen (Radikal mit genau einem ungepaarten Elektron)? */
export function settled(d: Drawing): boolean {
  const open = d.atoms.filter((_, i) => atomInfo(d, i).status === 'offen').length;
  return d.atoms.length > 0 && open <= 1;
}
