# wasm-night-mode

Deaktiviert Farben ausserhalb des Tagesfensters (WebAssembly-Konfigurationsanbieter).

- **Art:** `config_provider`
- **Artefakt:** `xfetch-extension-wasm-night-mode.wasm` (core module)
- **Runtime:** WebAssembly-Core-Modul (`wasm32-wasip1`), bereitgestellt von der optionalen `wasm`-Schicht aus `xfetch-layers/wasm`
- **Faehigkeiten:** none (reads the WASI clock)
- **Sprache:** Rust

## Installation

WebAssembly-Unterstützung ist nicht in das Kern-Binary gelinkt. Installiere zuerst die optionale `wasm`-Laufzeitschicht mit `xfetch install wasm` (oder `xfetch layer install wasm`); ohne sie melden Wasm-Erweiterungen einen Installationshinweis. Native Erweiterungen brauchen sie nicht.

```bash
xfetch install wasm
xfetch extension install wasm-night-mode
# oder aus einem lokalen Checkout
xfetch extension install ./extensions/wasm-night-mode
```

Kataloginstallationen laden das vorgebaute `.wasm`-Artefakt herunter, das durch `artifact_url` und `sha256` im Manifest gepinnt ist; ein lokaler Checkout baut bei Bedarf über das Manifest. `--source` erzwingt einen Build und `--prebuilt` verlangt ein veröffentlichtes Artefakt.

## Konfiguration

```jsonc
{
    "config_providers": [
        {
            "extension": "wasm-night-mode",
            "args": {
                "utc_offset": 2,
                "night_start": 22,
                "night_end": 7,
                "dim_colors": true,
                "night_palette": "dots"
            }
        }
    ]
}
```

## Argumente

| Feld | Typ | Standard | Beschreibung |
|-------|------|---------|-------------|
| `night_start` | number | `22` | Erste Stunde (inklusive) des Nachtfensters. |
| `night_end` | number | `7` | Erste Stunde des Tagesfensters; darf Mitternacht ueberschreiten. |
| `utc_offset` | number | `0` | Stunden von UTC statt einer Zeitzonendatenbank. |
| `dim_colors` | bool | `true` | Setzt `show_colors: false` nachts. |
| `night_palette` | string | unchanged | Optionales Palette-Style nachts. |

## Verhalten

Tagsueber bleibt die Konfiguration unveraendert; nachts werden Farben gedimmt (und optional der Palette-Style gewechselt).
