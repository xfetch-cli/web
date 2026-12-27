# wasm-updates-footer

Haengt die Anzahl ausstehender Updates an die Fusszeile (WebAssembly-Konfigurationsanbieter).

- **Art:** `config_provider`
- **Artefakt:** `wasm-updates-footer.wasm` (core module)
- **Runtime:** WebAssembly-Core-Modul (`wasm32-wasip1` über `GOOS=wasip1`), bereitgestellt von der optionalen `wasm`-Schicht aus `xfetch-layers/wasm`
- **Faehigkeiten:** `exec: checkupdates, pacman`
- **Sprache:** Go (wasip1)

## Installation

WebAssembly-Unterstützung ist nicht in das Kern-Binary gelinkt. Installiere zuerst die optionale `wasm`-Laufzeitschicht mit `xfetch install wasm` (oder `xfetch layer install wasm`); ohne sie melden Wasm-Erweiterungen einen Installationshinweis. Native Erweiterungen brauchen sie nicht.

```bash
xfetch install wasm
xfetch extension install wasm-updates-footer
# oder aus einem lokalen Checkout
xfetch extension install ./extensions/wasm-updates-footer
```

Kataloginstallationen laden das vorgebaute `.wasm`-Artefakt herunter, das durch `artifact_url` und `sha256` im Manifest gepinnt ist; ein lokaler Checkout baut bei Bedarf über das Manifest. `--source` erzwingt einen Build und `--prebuilt` verlangt ein veröffentlichtes Artefakt.

## Konfiguration

```jsonc
{
    "config_providers": [
        {
            "extension": "wasm-updates-footer",
            "args": {
                "program": "pacman",
                "args": ["-Qu"],
                "prefix": " · ",
                "up_to_date": "up to date"
            },
            "timeout_secs": 15
        }
    ]
}
```

## Argumente

| Feld | Typ | Standard | Beschreibung |
|-------|------|---------|-------------|
| `program` | string | `checkupdates` | Erlaubtes Programm; faellt auf `pacman -Qu` zurueck. |
| `args` | string[] | `[]` | Argumente, unveraendert uebergeben. |
| `prefix` | string | ` · ` | Trennzeichen vor der Anzahl. |
| `up_to_date` | string | `up to date` | Label, wenn keine Updates ausstehen. |

## Verhalten

Schreibt `12 updates` oder `up to date` hinter die Fusszeile; Fehler bleiben still und die Anzahl wird nie doppelt angehaengt.
