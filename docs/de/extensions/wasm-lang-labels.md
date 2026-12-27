# wasm-lang-labels

Uebersetzt Modul-Labels anhand der Systemsprache (Python-Komponente).

- **Art:** `config_provider`
- **Artefakt:** `wasm-lang-labels.wasm` (component)
- **Runtime:** WebAssembly-Komponente, bereitgestellt von der optionalen `wasm`-Schicht aus `xfetch-layers/wasm`
- **Faehigkeiten:** `env: LANG, LC_ALL, LC_MESSAGES`
- **Sprache:** Python (componentize-py)

## Installation

WebAssembly-Unterstützung ist nicht in das Kern-Binary gelinkt. Installiere zuerst die optionale `wasm`-Laufzeitschicht mit `xfetch install wasm` (oder `xfetch layer install wasm`); ohne sie melden Wasm-Erweiterungen einen Installationshinweis. Native Erweiterungen brauchen sie nicht.

```bash
xfetch install wasm
xfetch extension install wasm-lang-labels
# oder aus einem lokalen Checkout
xfetch extension install ./extensions/wasm-lang-labels
```

Kataloginstallationen laden das vorgebaute `.wasm`-Artefakt herunter, das durch `artifact_url` und `sha256` im Manifest gepinnt ist; ein lokaler Checkout baut bei Bedarf über das Manifest. `--source` erzwingt einen Build und `--prebuilt` verlangt ein veröffentlichtes Artefakt.

## Konfiguration

```jsonc
{
    "config_providers": [
        {
            "extension": "wasm-lang-labels",
            "args": { "language": "es" }
        }
    ]
}
```

## Argumente

| Feld | Typ | Standard | Beschreibung |
|-------|------|---------|-------------|
| `language` | string | from `LANG` | Ueberschreibt die Erkennung; `es`, `en` und `de` enthalten. |

## Verhalten

Fuellt die `labels`-Map fuer bekannte Module, ohne eigene Labels zu ueberschreiben, auch absichtlich versteckte.
