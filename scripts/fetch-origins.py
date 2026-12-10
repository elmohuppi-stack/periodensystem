#!/usr/bin/env python3
"""Holt die Herkunft der Elemente (Nukleosynthese) aus der Grafik von Cmglee auf Wikimedia Commons.

Die Grafik „Nucleosynthesis periodic table.svg“ beruht auf Daten von Jennifer Johnson
(Ohio State University). Je Element steht im Tooltip (<title>), welcher Anteil des heutigen
Vorkommens im Sonnensystem aus welcher Quelle stammt. Lizenz: CC BY-SA 3.0.

Schreibt:
- src/data/origins.json   je Ordnungszahl die Anteile in Prozent je Quelle

Elemente ab 104 fehlen in der Grafik; sie haben wie alle ohne stabile Isotope die Quelle
„labor“. Die Rohdatei landet in scripts/.cache/ (nicht im Repo). Erneut holen: Datei löschen.
Nur Standardbibliothek, Aufruf: python3 scripts/fetch-origins.py
"""

from __future__ import annotations

import html
import json
import re
import sys
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CACHE = ROOT / "scripts" / ".cache" / "nucleosynthesis-periodic-table.svg"
OUT = ROOT / "src" / "data" / "origins.json"
ELEMENTS = ROOT / "src" / "data" / "elements.json"
USER_AGENT = "periodensystem-build/0.1 (Lernprojekt; Python urllib)"
URL = "https://upload.wikimedia.org/wikipedia/commons/3/31/Nucleosynthesis_periodic_table.svg"
PAGE = "https://commons.wikimedia.org/wiki/File:Nucleosynthesis_periodic_table.svg"

# Quelle in der Grafik → Schlüssel im Projekt
SOURCES = {
    "Big Bang fusion": "urknall",
    "Cosmic ray fission": "kosmisch",
    "Dying low-mass stars": "sterbende",
    "Exploding massive stars": "supernova",
    "Exploding white dwarfs": "weisse-zwerge",
    "Merging neutron stars": "neutronensterne",
    "Human synthesis No stable isotopes": "labor",
}


def load() -> str:
    if not CACHE.exists():
        CACHE.parent.mkdir(parents=True, exist_ok=True)
        request = urllib.request.Request(URL, headers={"User-Agent": USER_AGENT})
        with urllib.request.urlopen(request, timeout=60) as response:
            CACHE.write_bytes(response.read())
    return CACHE.read_text(encoding="utf-8")


def main() -> None:
    svg = load()
    symbols = {e["z"]: e["symbol"] for e in json.loads(ELEMENTS.read_text(encoding="utf-8"))}
    pattern = re.compile(
        r"<text[^>]*><tspan>([A-Z][a-z]?)</tspan><tspan[^>]*>(\d+)</tspan></text>\s*<title>(.*?)</title>",
        re.S,
    )
    origins: dict[str, dict[str, float]] = {}
    for symbol, number, title in pattern.findall(svg):
        z = int(number)
        if symbols.get(z) != symbol:
            sys.exit(f"Symbol passt nicht: {z} ist {symbols.get(z)}, in der Grafik {symbol}")
        parts: dict[str, float] = {}
        for percent, source in re.findall(r"([\d.]+)%\s*([^,\n]+)", html.unescape(title)):
            parts[SOURCES[source.strip()]] = float(percent)
        total = sum(parts.values())
        if abs(total - 100) > 0.6:
            sys.exit(f"{symbol}: Anteile ergeben {total} %")
        origins[str(z)] = parts
    for z in symbols:
        origins.setdefault(str(z), {"labor": 100.0})
    data = {
        "source": "Jennifer Johnson (Ohio State University), Grafik von Cmglee, Wikimedia Commons, CC BY-SA 3.0",
        "url": PAGE,
        "origins": {k: origins[k] for k in sorted(origins, key=int)},
    }
    OUT.write_text(json.dumps(data, ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf-8")
    print(f"✅ {len(origins)} Elemente nach {OUT.relative_to(ROOT)} ({OUT.stat().st_size} Bytes)")


if __name__ == "__main__":
    main()
