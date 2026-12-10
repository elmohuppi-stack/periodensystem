import { useEffect, useState } from 'react';
import { type IsotopeTable, isotopesNow, loadIsotopes } from '../data/isotopes';

/** Isotope aller Elemente; `null`, solange sie noch laden */
export function useIsotopes(): IsotopeTable | null {
  const [table, setTable] = useState<IsotopeTable | null>(isotopesNow);
  useEffect(() => {
    if (table) return;
    let alive = true;
    loadIsotopes().then((t) => {
      if (alive) setTable(t);
    });
    return () => {
      alive = false;
    };
  }, [table]);
  return table;
}
