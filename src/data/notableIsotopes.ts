/**
 * Kurze Geschichten zu Isotopen, die man kennen sollte: wofür man sie braucht oder was an
 * ihnen besonders ist. Schlüssel ist „Symbol-Massenzahl“.
 */
const NOTABLE: Record<string, string> = {
  'H-1':
    'Der einfachste Kern: nur ein Proton, kein Neutron. Über 99,98 % allen Wasserstoffs sind so gebaut.',
  'H-2':
    'Deuterium, „schwerer Wasserstoff“: Etwa jedes 6.400. Wasserstoffatom hat ein Neutron dabei. Es steckt in schwerem Wasser und ist Brennstoff für die Kernfusion.',
  'H-3':
    'Tritium ist radioaktiv und zerfällt mit gut 12 Jahren Halbwertszeit. Es leuchtet in manchen Uhrenzeigern und Notausgangsschildern und soll in Fusionsreaktoren mit Deuterium verschmelzen.',
  'He-4':
    'Der Heliumkern ist besonders fest gebunden. Als „Alphateilchen“ fliegt er beim Alpha-Zerfall aus schweren Kernen heraus. Fast alles Helium auf der Erde stammt aus solchen Zerfällen.',
  'Li-6': 'Wird für Fusionsreaktoren gebraucht: Fängt Lithium-6 ein Neutron ein, entsteht Tritium.',
  'Be-10':
    'Entsteht hoch in der Luft durch kosmische Strahlung. Aus Eis und Gestein lässt sich damit ablesen, wie lange etwas an der Oberfläche lag.',
  'C-12': 'Seit 1961 der Maßstab für alle Atommassen: Ein Kohlenstoff-12-Atom wiegt genau 12 u.',
  'C-14':
    'Entsteht ständig in der Luft. Lebewesen nehmen es auf, solange sie leben; danach zerfällt es mit 5.700 Jahren Halbwertszeit. So bestimmt man das Alter von Holz, Knochen und Stoff bis etwa 50.000 Jahre zurück (Radiokarbonmethode).',
  'O-18':
    'Im Eis der Polkappen verrät das Verhältnis von Sauerstoff-18 zu Sauerstoff-16, wie warm es war, als der Schnee fiel.',
  'F-18':
    'Hält nur knapp zwei Stunden. In Zucker eingebaut zeigt es bei der PET-Untersuchung, wo im Körper viel Energie verbraucht wird, etwa in Tumoren.',
  'K-40':
    'Radioaktives Kalium steckt in jeder Banane und in uns selbst: In einem Menschen zerfallen davon jede Sekunde rund 4.000 Kerne. Auch das Alter von Gestein lässt sich damit bestimmen.',
  'Fe-56':
    'Gehört zu den am festesten gebundenen Kernen. In großen Sternen endet die Kernfusion beim Eisen: Danach liefert Verschmelzen keine Energie mehr.',
  'Ni-62':
    'Hat die höchste Bindungsenergie je Kernteilchen aller Kerne, knapp vor Eisen-58 und Eisen-56.',
  'Co-60':
    'Sendet kräftige Gammastrahlung aus. Damit bestrahlt man Tumore und macht medizinische Geräte und Lebensmittel keimfrei.',
  'Sr-90':
    'Entsteht bei der Kernspaltung und war nach Atomtests und Tschernobyl gefürchtet: Der Körper baut es wie Calcium in die Knochen ein.',
  'Tc-99':
    'Technetium hat kein einziges stabiles Isotop. Die angeregte Form Technetium-99m (6 Stunden) ist das meistgenutzte Mittel der Nuklearmedizin, etwa um Knochen sichtbar zu machen.',
  'I-131':
    'Zerfällt in 8 Tagen zur Hälfte. Die Schilddrüse sammelt Iod; darum behandelt man damit Schilddrüsenkrebs, und nach Reaktorunfällen schützen Iodtabletten davor, dass sie es aufnimmt.',
  'Cs-137':
    'Halbwertszeit 30 Jahre. Der größte Teil der Strahlung, die von Tschernobyl und Fukushima noch heute im Boden ist, stammt von Caesium-137.',
  'Pb-206': 'Hier endet die lange Zerfallsreihe von Uran-238.',
  'Pb-208':
    'Der schwerste stabile Kern. 82 Protonen und 126 Neutronen sind beides „magische Zahlen“, bei denen ein Kern besonders fest hält.',
  'Bi-209':
    'Galt lange als stabil. Erst 2003 maß man, dass es doch zerfällt: mit einer Halbwertszeit, die über eine Milliarde Mal länger ist als das Alter des Universums.',
  'Po-210':
    'Äußerst giftig, weil es im Körper Alphastrahlung abgibt. Marie Curie entdeckte Polonium 1898 und benannte es nach ihrer Heimat Polen.',
  'Rn-222':
    'Ein radioaktives Gas, das aus dem Uran im Boden entsteht und sich in Kellern sammeln kann. Nach dem Rauchen ist es die häufigste Ursache für Lungenkrebs.',
  'Ra-226':
    'Marie und Pierre Curie fanden Radium 1898. Früher ließ man damit Zifferblätter leuchten, bis man merkte, wie gefährlich es ist.',
  'Th-232':
    'Das häufigste Thorium. Seine Halbwertszeit ist etwa so lang wie das Alter des Universums.',
  'U-235':
    'Nur 0,7 % des natürlichen Urans, aber das spaltbare: Trifft ein langsames Neutron den Kern, zerbricht er und setzt neue Neutronen frei. Darauf beruhen Kernkraftwerke.',
  'U-238':
    'Über 99 % des natürlichen Urans. Seine Halbwertszeit von 4,5 Milliarden Jahren ist etwa das Alter der Erde. Am Ende seiner Zerfallsreihe steht Blei-206.',
  'Pu-238':
    'Wird warm, weil es zerfällt. Diese Wärme liefert Strom für Raumsonden wie Voyager und für den Mars-Rover Curiosity.',
  'Pu-239': 'Entsteht im Kernreaktor aus Uran-238 und ist spaltbar wie Uran-235.',
  'Am-241':
    'Steckt in vielen Rauchmeldern: Seine Alphastrahlung macht die Luft in einer kleinen Kammer leitend, Rauch stört das, und der Melder schlägt an.',
  'Cf-252':
    'Spaltet sich von selbst und gibt dabei Neutronen ab. Damit startet man Kernreaktoren und untersucht Gestein und Gepäck.',
  'Og-294':
    'Der schwerste Kern, der je hergestellt wurde. Nur eine Handvoll Atome gab es bisher, jedes zerfiel nach etwa einer Millisekunde.',
};

export function notableIsotope(symbol: string, a: number): string | undefined {
  return NOTABLE[`${symbol}-${a}`];
}
