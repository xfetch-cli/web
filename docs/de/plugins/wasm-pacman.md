# wasm-pacman

Repository- und AUR-Paketzahlen aus der lokalen pacman-Datenbank, in Go.

- **Art:** `info_provider`
- **Artefakt:** `wasm-pacman.wasm` (core module)
- **Faehigkeiten:** `exec: pacman`
- **Sprache:** Go (wasip1)

## Installation

WebAssembly-Unterstützung wird von der optionalen `wasm`-Laufzeitschicht bereitgestellt: Installiere sie mit `xfetch install wasm` (oder `xfetch layer install wasm`), bevor du dieses Plugin nutzt. Das Kern-Binary linkt die Wasm-Laufzeit nicht; ohne die Schicht melden Wasm-Plugins einen Installationshinweis. Native Plugins brauchen sie nicht.

```bash
xfetch install wasm
xfetch plugin install wasm-pacman
# oder aus einem lokalen Checkout
xfetch plugin install ./plugins/wasm-pacman
```

Kataloginstallationen laden das vorgebaute `.wasm`-Artefakt herunter, das durch `artifact_url` und `sha256` im Plugin-Manifest gepinnt ist. Ein lokaler Checkout baut bei Bedarf über das Manifest; `--source` erzwingt einen Build und `--prebuilt` verlangt ein veröffentlichtes Artefakt.

## Konfiguration

```jsonc
{
    "info_plugins": [{ "plugin": "wasm-pacman", "args": { "samples": 3 } }],
    "modules": ["plugin:wasm-pacman"]
}
```

## Argumente

| Feld | Typ | Standard | Beschreibung |
|-------|------|---------|-------------|
| `samples` | number | `3` | Fremd-Paketnamen als Beispiellinie. |

## Ausgabe

```
packages: 1084 installed (1066 repo, 18 AUR/foreign)
foreign: android-sdk-cmdline-tools-latest, ...
```

## Hinweise

Das Manifest erlaubt nur das Programm `pacman`; keine Shell. Nur Arch-basierte Distributionen.
