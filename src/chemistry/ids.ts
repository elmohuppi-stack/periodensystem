/**
 * Nur die Kennungen der Bauaufgaben und der Teilchen des Trainers. Die Adressen der Werkbank
 * prüfen damit, ohne die Aufgaben samt Regeln in Kapitel 1 und 2 zu laden. Ein Test hält die
 * Listen gleich mit `tasks.ts`, `particles.ts`, `reactions.ts` und `weigh.ts`.
 */
export const TASK_IDS: readonly string[] = [
  'wasser',
  'ammoniak',
  'methan',
  'chlorwasserstoff',
  'kohlenstoffdioxid',
  'stickstoff',
  'ethen',
  'ethin',
  'methanal',
  'blausaeure',
  'butan',
  'c2h6o',
  'c3h8o',
  'dreifach',
  'c2o1',
  'o-drei',
  'ammonium',
  'oxonium',
  'hydroxid',
  'kohlenstoffmonoxid',
  'ozon',
  'schwefelsaeure',
  'salpetersaeure',
  'bortrifluorid',
  'stickstoffmonoxid',
];

export const PARTICLE_IDS: readonly string[] = [
  'wasser',
  'ammoniak',
  'methan',
  'chlorwasserstoff',
  'kohlenstoffdioxid',
  'stickstoff',
  'blausaeure',
  'methanal',
  'ethin',
  'wasserstoffperoxid',
  'methanol',
  'ammonium',
  'oxonium',
  'hydroxid',
  'kohlenstoffmonoxid',
  'ozon',
  'schwefeldioxid',
  'salpetersaeure',
  'nitrat',
  'carbonat',
  'sulfat',
  'cyanid',
  'ameisensaeure',
  'hydrazin',
  'bortrifluorid',
  'phosphortrichlorid',
  'phosphorpentachlorid',
  'schwefelhexafluorid',
  'stickstoffmonoxid',
];

/** Reaktionen (Kapitel 7 bis 9) */
export const REACTION_IDS: readonly string[] = [
  'knallgas',
  'methan',
  'propan',
  'octan',
  'ethanol',
  'kohle',
  'kohlenmonoxid',
  'schwefel',
  'magnesium',
  'rost',
  'thermit',
  'ammoniak',
  'chlorwasserstoff',
  'kochsalz',
  'kontakt',
  'stickstoffmonoxid',
  'stickstoffdioxid',
  'distickstofftetroxid',
  'iodwasserstoff',
  'wasserstoffperoxid',
  'elektrolyse',
  'neutralisation',
  'silberchlorid',
  'kuehlkompresse',
  'calciumchlorid',
  'kochsalz-loesen',
  'natronlauge',
  'hydrierung',
  'methanol',
];

/** Stoffe auf der Mol-Waage */
export const WEIGH_IDS: readonly string[] = [
  'wasser',
  'saccharose',
  'glucose',
  'kochsalz',
  'ethanol',
  'kohlenstoffdioxid',
  'sauerstoff',
  'wasserstoff',
  'ammoniak',
  'koffein',
  'kalk',
  'eisen',
  'aluminium',
  'gold',
  'kohlenstoff',
];

/** Reaktionen am Reaktionstisch mit Energiekonto (Kapitel 8) */
export const KONTO_REACTION_IDS: readonly string[] = [
  'knallgas',
  'chlorwasserstoff',
  'ammoniak',
  'hydrierung',
  'elektrolyse',
  'methan',
  'propan',
  'kohlenmonoxid',
];

/** Reaktionen am Berg und die Katalysatoren für Wasserstoffperoxid */
export const HILL_REACTION_IDS: readonly string[] = [
  'wasserstoffperoxid',
  'knallgas',
  'methan',
  'stickstoffmonoxid',
];
export const CATALYST_IDS = ['ohne', 'iodid', 'katalase'] as const;
export type CatalystId = (typeof CATALYST_IDS)[number];

/** Salze der Kühlkompresse */
export const SOLUTE_IDS: readonly string[] = [
  'ammoniumnitrat',
  'calciumchlorid',
  'kochsalz',
  'natriumhydroxid',
];

/** Systeme im Teilchenkasten (Kapitel 9) */
export const BOX_SYSTEM_IDS = ['no2', 'hi'] as const;
export type BoxSystemId = (typeof BOX_SYSTEM_IDS)[number];

/** Säuren und Basen im Protonen-Pingpong (Kapitel 10) */
export const PINGPONG_IDS: readonly string[] = [
  'salzsaeure',
  'flusssaeure',
  'ameisensaeure',
  'essigsaeure',
  'kohlensaeure',
  'ammonium',
  'ammoniak',
  'acetat',
];

/** Säuren am Titrierplatz und die Indikatoren */
export const TITRAND_IDS: readonly string[] = [
  'salzsaeure',
  'essigsaeure',
  'ammonium',
  'phosphorsaeure',
];
export const INDICATOR_IDS: readonly string[] = [
  'methylorange',
  'methylrot',
  'bromthymolblau',
  'phenolphthalein',
];
