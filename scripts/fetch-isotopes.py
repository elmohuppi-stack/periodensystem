#!/usr/bin/env python3
"""Holt alle bekannten Isotope (Grundzustände) aus der LiveChart of Nuclides der IAEA.

Quelle: IAEA Nuclear Data Section, LiveChart of Nuclides, API „ground_states“.

Schreibt:
- src/data/isotopes.json   je Ordnungszahl alle Isotope, kompakt als Listen (siehe FIELDS)

Die Rohantwort landet in scripts/.cache/ (nicht im Repo). Erneut holen: Datei löschen.
Nur Standardbibliothek, Aufruf: python3 scripts/fetch-isotopes.py
"""

from __future__ import annotations

import csv
import io
import json
import sys
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CACHE = ROOT / "scripts" / ".cache" / "iaea-ground-states.csv"
OUT = ROOT / "src" / "data" / "isotopes.json"
USER_AGENT = "periodensystem-build/0.1 (Lernprojekt; Python urllib)"
URL = "https://nds.iaea.org/relnsd/v1/data?fields=ground_states&nuclides=all"

# Reihenfolge der Werte je Isotop in der JSON-Datei
FIELDS = [
    "n",  # Neutronenzahl
    "halfLife",  # Halbwertszeit in Sekunden; null = stabil oder unbekannt
    "stable",  # 1 = stabil
    "operator",  # "<", ">", "~" oder ""
    "abundance",  # natürliche Häufigkeit in Prozent, null = keine
    "decays",  # [[Art, Prozent oder null], …], Arten wie bei der IAEA: B-, EC+B+, A, SF …
    "binding",  # Bindungsenergie je Nukleon in keV, null = unbekannt
    "spin",  # Spin und Parität, z. B. "0+"
    "discovered",  # Jahr der Entdeckung, null = unbekannt
]

OPERATORS = {"LT": "<", "GT": ">", "AP": "~", "LE": "<", "GE": ">", "?": "~"}


def fetch() -> str:
    if CACHE.exists():
        return CACHE.read_text(encoding="utf-8")
    request = urllib.request.Request(URL, headers={"User-Agent": USER_AGENT})
    with urllib.request.urlopen(request, timeout=120) as r:
        text = r.read().decode("utf-8")
    CACHE.parent.mkdir(parents=True, exist_ok=True)
    CACHE.write_text(text, encoding="utf-8")
    return text


def num(value: str) -> float | None:
    value = (value or "").strip()
    if not value:
        return None
    try:
        return float(value)
    except ValueError:
        return None


def compact(value: float | None, digits: int = 6) -> float | int | None:
    """Zahl mit wenigen gültigen Stellen, damit die Datei klein bleibt"""
    if value is None:
        return None
    rounded = float(f"{value:.{digits}g}")
    return int(rounded) if rounded.is_integer() and abs(rounded) < 1e15 else rounded


def main() -> None:
    rows = list(csv.DictReader(io.StringIO(fetch())))
    result: dict[str, list[list]] = {}
    for row in rows:
        z = int(row["z"])
        if z < 1:
            continue  # das freie Neutron gehört zu keinem Element
        stable = row["half_life"].strip().upper() == "STABLE"
        decays = []
        for k in (1, 2, 3):
            mode = row.get(f"decay_{k}", "").strip()
            if mode:
                decays.append([mode, compact(num(row.get(f"decay_{k}_%", "")), 4)])
        abundance = num(row["abundance"])
        binding = num(row["binding"])
        year = num(row["discovery"])
        result.setdefault(str(z), []).append(
            [
                int(row["n"]),
                None if stable else compact(num(row["half_life_sec"]), 7),
                1 if stable else 0,
                OPERATORS.get(row["operator_hl"].strip().upper(), ""),
                compact(abundance, 6),
                decays,
                compact(binding, 6) if binding else None,
                row["jp"].strip(),
                int(year) if year else None,
            ]
        )
    for isotopes in result.values():
        isotopes.sort(key=lambda iso: iso[0])
    payload = {
        "source": "IAEA Nuclear Data Section, LiveChart of Nuclides",
        "url": "https://www-nds.iaea.org/relnsd/vcharthtml/VChartHTML.html",
        "fields": FIELDS,
        "isotopes": result,
    }
    OUT.write_text(json.dumps(payload, ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf-8")
    total = sum(len(v) for v in result.values())
    print(f"{total} Isotope von {len(result)} Elementen → {OUT.relative_to(ROOT)}", file=sys.stderr)


if __name__ == "__main__":
    main()
