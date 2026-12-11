/**
 * Die Moleküle der Galerie: Namen, Gruppen und Texte. Die Struktur (Atome, Bindungen,
 * Koordinaten) liegt in src/data/molecules.json, erzeugt von scripts/fetch-molecules.py, und
 * wird erst mit der Galerie geladen. Diese Liste ist klein und reicht, um Adressen zu lesen.
 *
 * Namen nach der Nomenklatur der Schulbücher, Trivialnamen dazu, wo sie üblich sind
 * (Plan, Abschnitt 6.2).
 */

export type MoleculeGroupId =
  | 'klein'
  | 'kohlenwasserstoffe'
  | 'sauerstoff'
  | 'saeuren'
  | 'alltag'
  | 'leben';

export const MOLECULE_GROUPS: readonly { id: MoleculeGroupId; label: string }[] = [
  { id: 'klein', label: 'Klein und wichtig' },
  { id: 'kohlenwasserstoffe', label: 'Kohlenwasserstoffe' },
  { id: 'sauerstoff', label: 'Mit Sauerstoff' },
  { id: 'saeuren', label: 'Säuren' },
  { id: 'alltag', label: 'Alltag' },
  { id: 'leben', label: 'Leben' },
];

/** Wie die Lewis-Formel Atome mit mehr als vier Bindungen schreibt (Plan, Abschnitt 6.2) */
export type LewisConvention = 'ladungen' | 'aufweitung';

/**
 * Korrektur der Werte aus PubChem. Der Median dort mischt manchmal Lösungen, Salze oder
 * Zersetzung mit hinein; jede Korrektur sagt, warum.
 */
export interface MoleculeFix {
  /** Schmelzpunkt in °C, `null` = gibt es nicht */
  melting?: number | null;
  /** Siedepunkt in °C, `null` = gibt es nicht */
  boiling?: number | null;
  /** Sublimiert bei Normaldruck bei dieser Temperatur in °C, statt zu schmelzen oder zu sieden */
  sublimes?: number;
  /** Zersetzt sich beim Schmelzen oder Sieden */
  decomposes?: boolean;
  /** Gibt es nur gelöst in Wasser */
  dissolvedOnly?: boolean;
  why: string;
}

export interface MoleculeInfo {
  id: string;
  name: string;
  /** Systematischer Name, wo er vom gebräuchlichen abweicht */
  systematic?: string;
  group: MoleculeGroupId;
  /**
   * Summenformel, wie sie im Schulbuch steht, wo sie von der Hill-Reihenfolge abweicht
   * (H₂SO₄ statt H₂O₄S). Ziffern werden beim Anzeigen tiefgestellt.
   */
  formula?: string;
  /** „Wo begegnet dir das?“ */
  uses: string;
  /** Was an diesem Molekül besonders ist oder wofür die gezeigte Form steht */
  note?: string;
  /** Die Lewis-Formel ist eine von mehreren Grenzformeln; nur bei dieser Schreibweise */
  resonance?: { text: string; only?: LewisConvention };
  fix?: MoleculeFix;
}

const ZWEI_GRENZFORMELN =
  'Eine von zwei Grenzformeln: Die Doppelbindung kann ebenso gut zum anderen äußeren Sauerstoffatom zeigen. In Wirklichkeit sind beide Bindungen gleich, die Elektronen sind über beide verteilt (Mesomerie).';

export const MOLECULES: readonly MoleculeInfo[] = [
  // Klein und wichtig
  {
    id: 'wasserstoff',
    name: 'Wasserstoff',
    group: 'klein',
    uses: 'Das leichteste Gas. In der Sonne verschmilzt Wasserstoff zu Helium; auf der Erde treibt er Brennstoffzellen an und steckt gebunden in jedem Wassermolekül.',
  },
  {
    id: 'sauerstoff',
    name: 'Sauerstoff',
    group: 'klein',
    uses: 'Ein Fünftel der Luft. Du atmest ihn ein, und ohne ihn brennt kein Feuer.',
    note: 'Die Lewis-Formel mit Doppelbindung ist die des Schulbuchs. Genau genommen hat Sauerstoff zwei ungepaarte Elektronen, darum wird flüssiger Sauerstoff von einem Magneten angezogen; das erklärt erst das Orbitalmodell.',
  },
  {
    id: 'stickstoff',
    name: 'Stickstoff',
    group: 'klein',
    uses: 'Vier Fünftel der Luft. Die Dreifachbindung macht ihn so reaktionsträge, dass Chipstüten damit gefüllt werden, damit nichts verdirbt.',
  },
  {
    id: 'chlor',
    name: 'Chlor',
    group: 'klein',
    uses: 'Ein giftiges, gelbgrünes Gas. In winzigen Mengen hält es das Wasser im Schwimmbad keimfrei.',
  },
  {
    id: 'wasser',
    name: 'Wasser',
    group: 'klein',
    uses: 'Bedeckt zwei Drittel der Erde und macht etwa 60 Prozent deines Körpers aus.',
  },
  {
    id: 'kohlenstoffdioxid',
    name: 'Kohlenstoffdioxid',
    group: 'klein',
    uses: 'Du atmest es aus, und Pflanzen bauen daraus Zucker. Es sprudelt im Mineralwasser und ist das wichtigste Treibhausgas, das der Mensch freisetzt.',
    fix: {
      melting: null,
      boiling: null,
      sublimes: -78.5,
      why: 'Wird bei Normaldruck nie flüssig: Trockeneis geht bei −78,5 °C direkt in Gas über (PubChem).',
    },
  },
  {
    id: 'kohlenstoffmonoxid',
    name: 'Kohlenstoffmonoxid',
    group: 'klein',
    uses: 'Entsteht, wenn etwas ohne genug Sauerstoff verbrennt. Es riecht nach nichts und ist sehr giftig, darum gibt es CO-Melder.',
  },
  {
    id: 'ammoniak',
    name: 'Ammoniak',
    group: 'klein',
    formula: 'NH3',
    uses: 'Riecht stechend, etwa in manchen Putzmitteln. Aus Ammoniak wird der meiste Dünger der Welt hergestellt (Haber-Bosch-Verfahren).',
  },
  {
    id: 'methan',
    name: 'Methan',
    group: 'klein',
    uses: 'Der Hauptbestandteil von Erdgas. Kühe und Reisfelder geben es ab; als Treibhausgas wirkt es viel stärker als Kohlenstoffdioxid.',
  },
  {
    id: 'chlorwasserstoff',
    name: 'Chlorwasserstoff',
    group: 'klein',
    formula: 'HCl',
    uses: 'Ein Gas; in Wasser gelöst heißt es Salzsäure. Die steckt auch in deinem Magen.',
  },
  {
    id: 'ozon',
    name: 'Ozon',
    group: 'klein',
    uses: 'Hoch oben in der Stratosphäre schirmt es UV-Licht ab, am Boden reizt es an heißen Sommertagen die Lunge.',
    resonance: { text: ZWEI_GRENZFORMELN },
  },
  {
    id: 'wasserstoffperoxid',
    name: 'Wasserstoffperoxid',
    group: 'klein',
    uses: 'Bleicht Haare und desinfiziert. Zerfällt leicht in Wasser und Sauerstoff.',
  },
  {
    id: 'schwefeldioxid',
    name: 'Schwefeldioxid',
    group: 'klein',
    formula: 'SO2',
    uses: 'Entsteht beim Verbrennen schwefelhaltiger Kohle und macht sauren Regen. In Wein und Trockenobst schützt es als Zusatz E 220 vor dem Verderben.',
    resonance: { text: ZWEI_GRENZFORMELN, only: 'ladungen' },
  },
  // Kohlenwasserstoffe
  {
    id: 'ethan',
    name: 'Ethan',
    group: 'kohlenwasserstoffe',
    uses: 'Steckt nach Methan am meisten im Erdgas und ist Ausgangsstoff für Kunststoffe.',
  },
  {
    id: 'propan',
    name: 'Propan',
    group: 'kohlenwasserstoffe',
    uses: 'Das Gas in Campingkochern und Grillflaschen.',
  },
  {
    id: 'butan',
    name: 'Butan',
    group: 'kohlenwasserstoffe',
    uses: 'Das Gas in Feuerzeugen. Unter Druck wird es flüssig, darum siehst du es im durchsichtigen Feuerzeug schwappen.',
  },
  {
    id: 'isobutan',
    name: 'Isobutan',
    systematic: '2-Methylpropan',
    group: 'kohlenwasserstoffe',
    uses: 'Kühlmittel in vielen Kühlschränken. Gleiche Summenformel wie Butan, aber verzweigt: ein Isomer, und darum siedet es bei einer anderen Temperatur.',
  },
  {
    id: 'octan',
    name: 'Octan',
    group: 'kohlenwasserstoffe',
    uses: 'Ein Bestandteil von Benzin. Die Oktanzahl sagt, wie klopffest ein Benzin ist, gemessen an einem verzweigten Isomer des Octans.',
  },
  {
    id: 'ethen',
    name: 'Ethen',
    systematic: 'Ethylen',
    group: 'kohlenwasserstoffe',
    uses: 'Das Reifegas: Äpfel geben es ab und lassen Bananen daneben schneller reifen. Aus Ethen wird Polyethylen, der häufigste Kunststoff.',
  },
  {
    id: 'ethin',
    name: 'Ethin',
    systematic: 'Acetylen',
    group: 'kohlenwasserstoffe',
    uses: 'Brennt mit reinem Sauerstoff so heiß, über 3000 °C, dass man damit Stahl schweißen kann.',
    fix: {
      melting: null,
      boiling: null,
      sublimes: -84,
      why: 'Wird bei Normaldruck nicht flüssig, sondern sublimiert bei −84 °C (PubChem); der Median zählte einen Schmelzpunkt unter Druck mit.',
    },
  },
  {
    id: 'cyclohexan',
    name: 'Cyclohexan',
    group: 'kohlenwasserstoffe',
    uses: 'Ein Lösemittel und Ausgangsstoff für Nylon.',
    note: 'Der Ring ist nicht flach: Er faltet sich zur Sesselform, damit jeder Bindungswinkel nahe am Tetraederwinkel bleibt. Dreh das Molekül, um es zu sehen.',
  },
  {
    id: 'benzol',
    name: 'Benzol',
    systematic: 'Benzen',
    group: 'kohlenwasserstoffe',
    uses: 'Früher ein Lösemittel, heute als krebserregend streng begrenzt. Aus Benzol werden Farbstoffe, Kunststoffe und Arzneistoffe hergestellt.',
    note: 'Anders als Cyclohexan ist der Ring ganz flach.',
    resonance: {
      text: 'Eine von zwei Grenzformeln (nach Kekulé). In Wirklichkeit sind alle sechs Bindungen gleich lang, die sechs Elektronen der Doppelbindungen gehören dem ganzen Ring. Darum zeichnet man oft einen Kreis in den Ring.',
    },
  },
  // Mit Sauerstoff
  {
    id: 'methanol',
    name: 'Methanol',
    group: 'sauerstoff',
    uses: 'Lösemittel und Kraftstoff. Schon wenige Milliliter können blind machen, darum ist gepanschter Schnaps gefährlich.',
  },
  {
    id: 'ethanol',
    name: 'Ethanol',
    group: 'sauerstoff',
    uses: 'Der Alkohol in Bier und Wein, außerdem in Desinfektionsmitteln und als Zusatz im Benzin (E10).',
  },
  {
    id: 'glycerin',
    name: 'Glycerin',
    systematic: 'Propan-1,2,3-triol',
    group: 'sauerstoff',
    uses: 'Süßlich und zähflüssig; hält Cremes und Zahnpasta feucht. Gebunden steckt es in jedem Fett.',
  },
  {
    id: 'diethylether',
    name: 'Diethylether',
    systematic: 'Ethoxyethan',
    group: 'sauerstoff',
    uses: 'Früher das Narkosemittel bei Operationen. Siedet schon bei 35 °C und ist sehr leicht entzündlich.',
  },
  {
    id: 'methanal',
    name: 'Methanal',
    systematic: 'Formaldehyd',
    group: 'sauerstoff',
    uses: 'In Wasser gelöst heißt es Formalin und konserviert Präparate in der Biologie. Es steckt in Klebern mancher Spanplatten.',
  },
  {
    id: 'aceton',
    name: 'Aceton',
    systematic: 'Propanon',
    group: 'sauerstoff',
    uses: 'Das Lösemittel in vielen Nagellackentfernern.',
  },
  {
    id: 'ameisensaeure',
    name: 'Ameisensäure',
    systematic: 'Methansäure',
    group: 'sauerstoff',
    uses: 'Damit wehren sich Ameisen, auch Brennnesseln enthalten sie. Im Haushalt löst sie Kalk.',
  },
  {
    id: 'essigsaeure',
    name: 'Essigsäure',
    systematic: 'Ethansäure',
    group: 'sauerstoff',
    uses: 'Gibt Essig den sauren Geschmack; Haushaltsessig enthält etwa 5 Prozent davon.',
  },
  {
    id: 'essigsaeureethylester',
    name: 'Essigsäureethylester',
    systematic: 'Ethylethanoat',
    group: 'sauerstoff',
    uses: 'Riecht fruchtig. Lösemittel in Klebstoffen und Nagellackentfernern, Aroma in Bonbons.',
  },
  {
    id: 'milchsaeure',
    name: 'Milchsäure',
    systematic: '2-Hydroxypropansäure',
    group: 'sauerstoff',
    uses: 'Bakterien bilden sie in Joghurt und Sauerkraut, deine Muskeln, wenn sie ohne genug Sauerstoff arbeiten.',
    note: 'Gezeigt ist L-Milchsäure. Sie hat ein Spiegelbild, die D-Milchsäure; Lebewesen bilden fast nur eine von beiden.',
    fix: {
      melting: 53,
      boiling: null,
      why: 'PubChem nennt nur 16,8 °C, den Wert des Gemischs aus beiden Spiegelbildern. Reine L-Milchsäure schmilzt bei etwa 53 °C (Merck, ChemicalBook). Beim Erhitzen bildet sie Ketten, statt zu sieden.',
    },
  },
  {
    id: 'citronensaeure',
    name: 'Citronensäure',
    systematic: '2-Hydroxypropan-1,2,3-tricarbonsäure',
    group: 'sauerstoff',
    uses: 'Macht Zitronen sauer. Im Haushalt ein Entkalker, in Lebensmitteln der Zusatz E 330.',
  },
  // Säuren
  {
    id: 'schwefelsaeure',
    name: 'Schwefelsäure',
    group: 'saeuren',
    formula: 'H2SO4',
    uses: 'Die meistproduzierte Chemikalie der Welt: für Dünger, in Autobatterien und in vielen Fabriken.',
    fix: {
      boiling: 337,
      decomposes: true,
      why: 'PubChem nennt 337 °C bei Normaldruck; der Median zählte verdünnte Säure mit, die bei 100 °C siedet. Beim Sieden zerfällt ein Teil in Wasser und Schwefeltrioxid.',
    },
  },
  {
    id: 'salpetersaeure',
    name: 'Salpetersäure',
    group: 'saeuren',
    uses: 'Ausgangsstoff für Dünger und Sprengstoffe. Sie löst Silber, aber nicht Gold; damit hat man früher Gold geprüft.',
    note: 'Stickstoff kann höchstens vier Bindungen eingehen. Darum geht die Lewis-Formel hier nur mit Ladungen, in jeder Schreibweise.',
    resonance: { text: ZWEI_GRENZFORMELN },
  },
  {
    id: 'phosphorsaeure',
    name: 'Phosphorsäure',
    group: 'saeuren',
    formula: 'H3PO4',
    uses: 'Gibt Cola den sauren Geschmack (E 338) und steckt in Rostumwandlern.',
    fix: {
      boiling: null,
      why: 'Siedet nicht: Beim Erhitzen spaltet sie Wasser ab und wird zu längeren Phosphorsäuren. PubChem nennt dafür Werte zwischen 158 und 407 °C.',
    },
  },
  {
    id: 'kohlensaeure',
    name: 'Kohlensäure',
    group: 'saeuren',
    formula: 'H2CO3',
    uses: 'Entsteht, wenn sich Kohlenstoffdioxid in Wasser löst, aber nur zu einem winzigen Teil. Das Prickeln im Sprudel kommt vom gelösten Gas, nicht von der Säure.',
    fix: {
      melting: null,
      boiling: null,
      dissolvedOnly: true,
      why: 'Lässt sich bei Zimmertemperatur nicht als reiner Stoff fassen, sie zerfällt in Wasser und Kohlenstoffdioxid. Die 720 °C in PubChem gehören zu einem Salz.',
    },
  },
  // Alltag
  {
    id: 'koffein',
    name: 'Koffein',
    group: 'alltag',
    uses: 'Macht in Kaffee, Tee, Cola und Energydrinks munter: Es besetzt im Gehirn die Andockstellen eines Stoffs, der müde macht.',
    fix: {
      boiling: null,
      sublimes: 178,
      why: 'Die 178 °C in PubChem sind kein Siedepunkt: Ab dieser Temperatur sublimiert Koffein.',
    },
  },
  {
    id: 'acetylsalicylsaeure',
    name: 'Acetylsalicylsäure',
    group: 'alltag',
    uses: 'Der Wirkstoff von Aspirin, gegen Schmerzen und Fieber. Das Vorbild war ein Stoff aus der Weidenrinde.',
    fix: {
      boiling: null,
      decomposes: true,
      why: 'Zersetzt sich ab etwa 140 °C; die 140 °C in PubChem sind kein Siedepunkt.',
    },
  },
  {
    id: 'paracetamol',
    name: 'Paracetamol',
    group: 'alltag',
    uses: 'Ein Wirkstoff gegen Schmerzen und Fieber. Zu viel davon schädigt die Leber.',
    fix: {
      boiling: null,
      why: 'Für den Siedepunkt nennt PubChem nur einen geschätzten Wert.',
    },
  },
  {
    id: 'vanillin',
    name: 'Vanillin',
    group: 'alltag',
    uses: 'Der Hauptduftstoff der Vanille. Das meiste Vanillin wird heute künstlich hergestellt.',
  },
  {
    id: 'menthol',
    name: 'Menthol',
    group: 'alltag',
    uses: 'Gibt Pfefferminze ihre Frische: Es reizt die Kältesensoren der Haut, ohne dass es wirklich kälter wird.',
    note: 'Gezeigt ist (−)-Menthol, die Form aus der Pfefferminze.',
  },
  {
    id: 'capsaicin',
    name: 'Capsaicin',
    group: 'alltag',
    uses: 'Macht Chili scharf. Es reizt die Sensoren für Hitze, darum fühlt sich Schärfe wie Brennen an.',
    fix: {
      boiling: null,
      why: 'PubChem nennt nur einen Siedepunkt bei stark vermindertem Druck.',
    },
  },
  {
    id: 'nikotin',
    name: 'Nikotin',
    group: 'alltag',
    uses: 'Der Stoff im Tabak, der süchtig macht. Die Pflanze bildet ihn, um sich gegen Insekten zu wehren.',
  },
  {
    id: 'glucose',
    name: 'Glucose',
    systematic: 'Traubenzucker',
    group: 'alltag',
    uses: 'Pflanzen bauen sie aus Kohlenstoffdioxid und Wasser, und deine Zellen gewinnen aus ihr Energie.',
    note: 'Gezeigt ist β-D-Glucose, die häufigste Form in Wasser: ein Ring aus fünf Kohlenstoffatomen und einem Sauerstoffatom.',
    fix: {
      melting: 148,
      why: 'PubChem nennt 146 bis 150 °C; der Median zählte 83 °C mit, den Wert der wasserhaltigen Kristalle.',
    },
  },
  {
    id: 'saccharose',
    name: 'Saccharose',
    systematic: 'Haushaltszucker',
    group: 'alltag',
    uses: 'Der Zucker aus Zuckerrüben und Zuckerrohr: ein Molekül Glucose und ein Molekül Fructose, verbunden über ein Sauerstoffatom.',
    fix: {
      melting: 185.5,
      decomposes: true,
      why: 'PubChem nennt 185,5 °C und Zersetzung; der Median zählte den Anfang eines breiten Bereichs mit. Beim Schmelzen beginnt Zucker zu karamellisieren.',
    },
  },
  // Leben
  {
    id: 'harnstoff',
    name: 'Harnstoff',
    group: 'leben',
    uses: 'Damit scheidet dein Körper Stickstoff im Urin aus. 1828 der erste Stoff aus Lebewesen, den man im Labor herstellte. Heute Dünger und Zusatz in Hautcremes.',
    fix: { decomposes: true, why: 'Zersetzt sich kurz über dem Schmelzpunkt (PubChem).' },
  },
  {
    id: 'glycin',
    name: 'Glycin',
    group: 'leben',
    uses: 'Die einfachste Aminosäure, ein Baustein der Eiweiße. Im Kollagen von Haut und Knochen ist fast jede dritte Aminosäure ein Glycin.',
    fix: {
      melting: 233,
      decomposes: true,
      why: 'Zersetzt sich beim Schmelzen; PubChem nennt je nach Heizrate 233 bis 290 °C, der Median zählte ein Salz mit.',
    },
  },
  {
    id: 'alanin',
    name: 'Alanin',
    group: 'leben',
    uses: 'Eine Aminosäure, Baustein aller Eiweiße.',
    note: 'Gezeigt ist L-Alanin, die Form, die Lebewesen in ihre Eiweiße einbauen.',
    fix: {
      boiling: null,
      decomposes: true,
      why: 'Zersetzt sich beim Schmelzen; die 250 °C in PubChem sind kein Siedepunkt.',
    },
  },
  {
    id: 'adenin',
    name: 'Adenin',
    group: 'leben',
    uses: 'Eine der vier Basen der DNA, das A im genetischen Code. Es steckt auch im Energieträger ATP.',
    fix: { decomposes: true, why: 'Zersetzt sich beim Schmelzen (PubChem).' },
  },
];

const BY_ID = new Map(MOLECULES.map((m) => [m.id, m]));

export function moleculeInfo(id: string): MoleculeInfo | undefined {
  return BY_ID.get(id);
}

/** Erstes Molekül der Galerie, wenn keines gewählt ist */
export const DEFAULT_GALLERY_MOLECULE = 'ethanol';
