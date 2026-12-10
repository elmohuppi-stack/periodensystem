#!/usr/bin/env python3
"""Holt die sichtbaren Spektrallinien aller Elemente aus der NIST Atomic Spectra Database.

Für jedes Element die Linien des neutralen Atoms (z. B. „Fe I“) zwischen 380 und 750 nm
mit beobachteter relativer Intensität. Wellenlängen in Luft, wie im Labor gemessen.

Schreibt:
- src/data/spectra.json   je Ordnungszahl die stärksten Linien als [nm, Intensität 0…1]

Rohantworten landen in scripts/.cache/nist/ (nicht im Repo). Erneut holen: Ordner löschen.
Nur Standardbibliothek, Aufruf: python3 scripts/fetch-spectra.py
"""

from __future__ import annotations

import csv
import io
import json
import re
import sys
import time
import urllib.parse
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CACHE = ROOT / "scripts" / ".cache" / "nist"
ELEMENTS = ROOT / "src" / "data" / "elements.json"
OUT = ROOT / "src" / "data" / "spectra.json"
USER_AGENT = "periodensystem-build/0.1 (Lernprojekt; Python urllib)"
LINES_URL = "https://physics.nist.gov/cgi-bin/ASD/lines1.pl"

LOW_NM = 380
HIGH_NM = 750
# Je Element höchstens so viele Linien, die stärksten zuerst
MAX_LINES = 80
# Linien, die näher beieinander liegen, verschmelzen (Feinstruktur ist im Bild unsichtbar)
MERGE_NM = 0.08


def query(symbol: str) -> str:
    """CSV der Linien eines neutralen Atoms. Die Parameter entsprechen dem Formular von NIST."""
    params = {
        "spectra": f"{symbol} I",
        "limits_type": 0,
        "low_w": LOW_NM,
        "upp_w": HIGH_NM,
        "unit": 1,
        "submit": "Retrieve Data",
        "de": 0,
        "I_scale_type": 1,
        "format": 2,
        "line_out": 0,
        "en_unit": 0,
        "output": 0,
        "bibrefs": 1,
        "page_size": 15,
        "show_obs_wl": 1,
        "show_calc_wl": 1,
        "unc_out": 1,
        "order_out": 0,
        "max_low_enrg": "",
        "show_av": 2,
        "max_upp_enrg": "",
        "tsb_value": 0,
        "min_str": "",
        "A_out": 0,
        "f_out": "on",
        "intens_out": "on",
        "max_str": "",
        "allowed_out": 1,
        "forbid_out": 1,
        "min_accur": "",
        "min_intens": "",
        "conf_out": "on",
        "term_out": "on",
        "enrg_out": "on",
        "J_out": "on",
        "g_out": "on",
        "remove_js": "on",
    }
    cached = CACHE / f"{symbol}.csv"
    if cached.exists():
        return cached.read_text(encoding="utf-8")
    url = f"{LINES_URL}?{urllib.parse.urlencode(params)}"
    request = urllib.request.Request(url, headers={"User-Agent": USER_AGENT})
    for attempt in range(4):
        try:
            with urllib.request.urlopen(request, timeout=90) as r:
                text = r.read().decode("utf-8", errors="replace")
            break
        except Exception as exc:  # noqa: BLE001 - Netzfehler einfach wiederholen
            if attempt == 3:
                raise
            print(f"  … {exc}, neuer Versuch", file=sys.stderr)
            time.sleep(3 + attempt * 4)
    # Kein Treffer oder Fehler: NIST antwortet dann mit einer HTML-Seite
    if text.lstrip().startswith("<"):
        text = ""
    CACHE.mkdir(parents=True, exist_ok=True)
    cached.write_text(text, encoding="utf-8")
    time.sleep(1.0)  # NIST nicht überlasten
    return text


def cell(value: str) -> str:
    """NIST schreibt Werte als ="…", damit Tabellenprogramme sie nicht umdeuten."""
    value = (value or "").strip()
    match = re.fullmatch(r'="(.*)"', value)
    return (match.group(1) if match else value).strip()


def number(value: str) -> float | None:
    match = re.match(r"[\d.]+(?:e[+-]?\d+)?", cell(value), re.I)
    if not match:
        return None
    try:
        return float(match.group(0))
    except ValueError:
        return None


def parse(text: str) -> list[tuple[float, float]]:
    """Wellenlänge und relative Intensität aller Linien mit gemessener Intensität"""
    lines: list[tuple[float, float]] = []
    reader = csv.DictReader(io.StringIO(text))
    for row in reader:
        intensity = number(row.get("intens", ""))
        wavelength = number(row.get("obs_wl_air(nm)", "")) or number(row.get("ritz_wl_air(nm)", ""))
        if intensity and wavelength and LOW_NM <= wavelength <= HIGH_NM:
            lines.append((wavelength, intensity))
    return lines


def condense(lines: list[tuple[float, float]]) -> list[list[float]]:
    """Nahe Linien verschmelzen, die stärksten behalten, auf 0…1 normieren"""
    merged: list[list[float]] = []
    for wavelength, intensity in sorted(lines):
        if merged and wavelength - merged[-1][0] < MERGE_NM:
            if intensity > merged[-1][1]:
                merged[-1] = [wavelength, intensity]
            continue
        merged.append([wavelength, intensity])
    strongest = sorted(merged, key=lambda line: -line[1])[:MAX_LINES]
    top = max((line[1] for line in strongest), default=1)
    return [[round(w, 2), round(i / top, 4)] for w, i in sorted(strongest)]


def main() -> None:
    elements = json.loads(ELEMENTS.read_text(encoding="utf-8"))
    result: dict[str, list[list[float]]] = {}
    for e in elements:
        symbol = e["symbol"]
        lines = condense(parse(query(symbol)))
        if lines:
            result[str(e["z"])] = lines
        print(f"{e['z']:>3} {symbol:<3} {len(lines):>3} Linien", file=sys.stderr)
    payload = {
        "source": "NIST Atomic Spectra Database (Kramida, Ralchenko, Reader, NIST ASD Team)",
        "url": "https://physics.nist.gov/asd",
        "range_nm": [LOW_NM, HIGH_NM],
        "medium": "air",
        "lines": result,
    }
    OUT.write_text(json.dumps(payload, ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf-8")
    print(f"{len(result)} Elemente mit Linien → {OUT.relative_to(ROOT)}", file=sys.stderr)


if __name__ == "__main__":
    main()
