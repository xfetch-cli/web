# wasm-proc

Load Average, Speichernutzung und Uptime aus /proc in freistehendem C.

- **Art:** `info_provider`
- **Artefakt:** `wasm-proc.wasm` (core module, unter 2 KiB)
- **Faehigkeiten:** `fs: /proc` (read-only)
- **Sprache:** C

## Installation

WebAssembly-Unterstützung wird von der optionalen `wasm`-Laufzeitschicht bereitgestellt: Installiere sie mit `xfetch install wasm` (oder `xfetch layer install wasm`), bevor du dieses Plugin nutzt. Das Kern-Binary linkt die Wasm-Laufzeit nicht; ohne die Schicht melden Wasm-Plugins einen Installationshinweis. Native Plugins brauchen sie nicht.

```bash
xfetch install wasm
xfetch plugin install wasm-proc
# oder aus einem lokalen Checkout
xfetch plugin install ./plugins/wasm-proc
```

Kataloginstallationen laden das vorgebaute `.wasm`-Artefakt herunter, das durch `artifact_url` und `sha256` im Plugin-Manifest gepinnt ist. Ein lokaler Checkout baut bei Bedarf über das Manifest; `--source` erzwingt einen Build und `--prebuilt` verlangt ein veröffentlichtes Artefakt.

## Konfiguration

```jsonc
{
    "info_plugins": [{ "plugin": "wasm-proc", "args": {} }],
    "modules": ["plugin:wasm-proc"]
}
```

## Argumente

Keine.

## Ausgabe

```
load: 2.39 2.33 1.63
uptime: 6h 40m
memory: 8% used (7.9 GiB / 93.8 GiB)
```

## Hinweise

Das Manifest oeffnet /proc schreibgeschuetzt. Nur Linux und WSL, da procfs noetig ist.
