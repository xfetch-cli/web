# WebAssembly-Gäste

WebAssembly-Unterstützung ist nicht mehr in das Core-Binary von xfetch gelinkt. Sie lebt im optionalen `wasm`-Runtime-Layer aus [`xfetch-layers/wasm`](https://github.com/xfetch-layers/wasm), der bei Bedarf installiert wird:

```bash
xfetch install wasm
# oder: xfetch layer install wasm
```

Plugins, Effekte, Erweiterungen, Commands und Layer können weiterhin WebAssembly-Artefakte statt nativer Programme sein. Der Core erkennt sie an der Binaerkopfzeile, reicht sie an den installierten Runtime-Layer (eine wasmtime-Sandbox) weiter und behält dasselbe JSON-Protokoll, denselben WIT-Vertrag, dieselben Manifeste und dieselbe Konfiguration, sodass Auflistung, Timeouts und Installationsbefehle identisch wie bei nativen Gästen funktionieren.

Ohne installierten Runtime-Layer melden Wasm-Addons einen klaren Fehler mit Hinweis zur Installation. Native Addons brauchen ihn nicht. Der zentrale Routing-Katalog löst `wasm` auf, und der Layer selbst unterstützt veröffentlichte vorgebaute native Artefakte über `xfetch-artifacts.json` (Wurzelpfad unterstützt), rohe Release-Binaries und SHA-256-Verifikation; `xfetch layer install wasm --prebuilt` verlangt ein Artefakt und `--source` baut aus dem Quellcode.

## Gast-Formen

| Form | Ziel | Vertrag | Sprachen |
|------|------|---------|----------|
| Core-Modul | `wasm32-wasip1` | JSON-Anfrage über stdin, JSON- oder Klartext-Antwort über stdout, Host-Aufrufe über `xfetch.host_call` | Rust, C, C++, Zig, Go, AssemblyScript, ... |
| Komponente | Component Model | Exportiert `run` aus der Welt `plugin`, `effect`, `extension`, `command` oder `layer` im WIT-Paket `xfetch:runtime` mit typisierten Host-Imports | Python (`componentize-py`), JavaScript (`componentize-js`), Rust/C/Go (`wit-bindgen`), .NET, ... |

Die Erkennung erfolgt inhaltlich: die ersten acht Bytes unterscheiden Core-Module (Version 1) von Komponenten (Version 13, Layer 1). Die Dateiendung spielt keine Rolle.

## Installation

Installiere den Runtime-Layer einmal und danach Gäste wie gewohnt:

```bash
# Runtime-Layer (optional; native Addons funktionieren ohne ihn)
xfetch install wasm
# oder: xfetch layer install wasm
# oder: xfetch layer install wasm --prebuilt / --source

# Aus einem lokalen Checkout (baut bei Bedarf über das Manifest)
xfetch plugin install ./plugins/wasm-pacman
xfetch effects install ./effects/wasm-matrix
xfetch extension install ./extensions/wasm-night-mode
xfetch command install ./commands/github
xfetch layer install ./layers/demo

# Vorgebautes Artefakt von einer URL (SHA-256-Pin empfohlen)
xfetch plugin install https://example.com/releases/plugin.wasm --sha256 <64-hex-digest>
```

Der Installer legt das Artefakt als `xfetch-<art>-<name>.wasm` plus Sidecar-Manifest in `~/.config/xfetch/` ab. Der `wasm`-Layer selbst wird aus einem vorgebauten nativen Binary installiert, wenn eines für das Host-Target veröffentlicht ist, andernfalls mit Cargo aus dem Quellcode gebaut.

## Manifest

Fähigkeiten und Limits werden in einem JSON-Manifest deklariert: Sidecar (`<name>.json` neben dem Artefakt), eingebetteter Abschnitt `xfetch:manifest` oder konservative Standardwerte.

```json
{
  "manifest_version": 1,
  "name": "wasm-hello",
  "kind": "info_provider",
  "runtime": "core",
  "capabilities": {
    "http": { "allow": ["https://api.example.com/*"] },
    "exec": { "allow": ["pacman"], "env": ["PATH"] },
    "fs": [{ "host": "/proc", "guest": "/proc", "mode": "ro" }],
    "env": ["LANG"]
  },
  "limits": {
    "timeout_ms": 15000,
    "memory_mb": 64,
    "output_kb": 64,
    "host_call_kb": 256
  }
}
```

Quell-Repositories nutzen `xfetch-plugin.json`, `xfetch-effect.json`, `xfetch-extension.json`, `xfetch-command.json` oder `xfetch-layer.json` mit demselben Schema; der Installer kopiert es neben das Artefakt.

## Fähigkeiten

Fähigkeiten sind standardmäßig verweigert; leere oder fehlende Felder verweigern die Operation.

| Fähigkeit | Feld | Bedeutung |
|------------|------|-----------|
| HTTP | `http.allow` | Glob-Muster gegen die vollständige URL. Redirects werden bei jedem Sprung geprüft. |
| Prozesse | `exec.allow` | Muster auf den Programmnamen. Keine Shell, Umgebung wird bis auf erlaubte Namen geleert. |
| Dateisystem | `fs` | WASI-Preopens. Strings mounten schreibgeschützt; Objekte wählen `host`, `guest` und `mode` (`ro`/`rw`). |
| Umgebung | `env` | Variablennamen, die der Gast sieht. |
| Argumente | `args` | Bei true erhält der Gast seinen Namen als `argv[0]`. |

Die Operationen `log` und `version` sind immer verfügbar.

## Limits

| Feld | Standard | Bedeutung |
|------|----------|-----------|
| `timeout_ms` | 30000 | Zeitlimit; `timeout_secs` aus der Konfiguration hat Vorrang. |
| `memory_mb` | 256 | Limit des linearen Speichers. Python- und Go-Gäste brauchen Reserve. |
| `output_kb` | 4096 | Limit der JSON-Antwort. |
| `host_call_kb` | 4096 | Limit einer Host-Aufruf-Antwort. |

## Host-Aufrufe

Core-Module rufen `xfetch.host_call` mit einer JSON-Operation auf; Komponenten nutzen die typisierten Imports `fetch`, `exec`, `log` und `protocol-version`. Rust-Module können das Crate `xfetch-guest-api` verwenden. Die vollständige Referenz steht im [wasm-Layer-Repository](https://github.com/xfetch-layers/wasm) (`docs/WASM.md` und `README.md`).

## Werkzeuge

Der Befehl `wasm` wird vom optionalen Runtime-Layer bereitgestellt; ohne ihn ist der Befehl nicht verfügbar und Wasm-Addons melden einen Install-Hinweis.

```bash
xfetch install wasm
xfetch wasm inspect ./plugin.wasm                  # Kopfzeile, Manifest, Fähigkeiten
xfetch wasm inspect ./plugin.wasm --json           # derselbe Bericht als JSON
xfetch wasm run ./plugin.wasm --request '{"version":1,"kind":"info_provider"}'
xfetch wasm run ./plugin.wasm --request-file req.json --kind plugin --timeout 30
xfetch wasm wit                                    # Komponenten-Vertrag
```

`wasm run` akzeptiert `--request` oder `--request-file`, ein optionales `--kind` (`plugin`, `effect`, `extension`, `command` oder `layer`, Standard `plugin`) und ein `--timeout` in Sekunden, das das Manifest-Limit überschreibt. `wasm inspect` gibt Art, Manifest, Fähigkeiten und Limits aus, ohne den Gast auszuführen; mit `--json` denselben Bericht als JSON.

## Logs

Gast-Logs gehen nach stderr; standardmäßig werden nur `warn` und `error` gezeigt. `XFETCH_WASM_LOG_LEVEL` (`off`, `error`, `warn`, `info`, `debug`) ändert die Schwelle.

## Sicherheit

Wasm-Gäste starten ohne Umgebungsrechte: kein Datei-, Netzwerk-, Umgebungs- oder Prozesszugriff ohne Manifest, und Limits begrenzen Zeit, Speicher und Ausgabe. Native Plugins behalten ihre vollen Prozessrechte; wasm zu wählen heißt Sandbox zu wählen. Der Runtime-Layer nutzt wasmtime/wasmtime-wasi 52.0.1, das RUSTSEC-2026-0691, RUSTSEC-2026-0692 und RUSTSEC-2026-0693 schließt. Siehe `SECURITY.md` des wasm-Layers für die vollständige Vertrauensgrenze.

## Beispiele

| Gast | Sprache | Form | Repository |
|------|---------|------|------------|
| `wasm-crypto` | Rust | Core-Modul, HTTP | xfetch-cli/plugins |
| `wasm-ip-geo` | Python | Komponente, HTTP | xfetch-cli/plugins |
| `wasm-pacman` | Go | Core-Modul, exec | xfetch-cli/plugins |
| `wasm-proc` | C | Core-Modul, Dateisystem | xfetch-cli/plugins |
| `wasm-matrix` | Rust | Core-Effekt | xfetch-cli/effects |
| `wasm-python-pulse` | Python | Komponenten-Effekt | xfetch-cli/effects |
| `wasm-night-mode` | Rust | Core-Erweiterung | xfetch-cli/extensions |
| `wasm-updates-footer` | Go | Core-Erweiterung | xfetch-cli/extensions |
| `wasm-lang-labels` | Python | Komponenten-Erweiterung | xfetch-cli/extensions |

Siehe [xfetch-layers/wasm docs/WASM.md](https://github.com/xfetch-layers/wasm/blob/main/docs/WASM.md) und das [README](https://github.com/xfetch-layers/wasm/blob/main/README.md) für die vollständige Runtime-Referenz sowie die [xfetch-cli/api-Dokumentation](https://github.com/xfetch-cli/api/tree/main/docs) für Autorenguides und SDK-Notizen.
