# Wasm-Layer

## Ein Repository, ein installierbarer Layer

`xfetch-layers/wasm` veröffentlicht **einen installierbaren nativen Layer**
(`wasm`) und ein publizierbares Crate (`xfetch-layer-wasm`, Bibliotheksname
`xfetch_wasm_runtime`). Der Layer hält die wasmtime-Engine, WASI- und
Component-Model-Runner, Capability-Policy, Manifeste, Inspektion, Installer und
Prebuilt-Auflösung aus dem xfetch-Core heraus.

```bash
xfetch install wasm
# oder
xfetch layer install wasm
```

Die Layer-Version ist `0.1.0`, SDK `xfetch-layer-api` `0.3.3` und minimaler Core
`1.0.7`. Das Crate zielt auf Rust 1.98.0 mit Edition 2024 und hat keine
`anyhow`-Abhängigkeit. Der Layer wird aus einem vorgebauten nativen Binary
installiert, wenn eines für den Host veröffentlicht ist, sonst mit Cargo aus
dem Quellcode gebaut.

Der Core behält nur den generischen Seam `src/addons/runtime/`. Wasm-Plugins,
-Effekte, -Extensions, -Command-Addons und -Layer benötigen diesen Runtime-Layer:
Ohne ihn lehnt der Core Gast-Artefakte mit einem umsetzbaren Installationshinweis
(`xfetch install wasm`) ab. Der Befehl `wasm` selbst ist erst nach Installation
des Layers verfügbar.

## Warum die Runtime in einem Layer lebt

- Hält den großen wasmtime/WASI/Component-Model-Abhängigkeitsbaum aus dem
  Core-Binary und dessen Release-Zug heraus.
- Lässt Runtime, WIT-Tooling und Gastvertrag als separat versionierten Layer mit
  eigenen Prebuilt-Binärdateien evolvieren.
- Bewahrt die Abhängigkeitsoberfläche des Cores für Nutzer, die keine Wasm-Gäste
  ausführen.
- Hält eine gemeinsame Runtime-Implementierung für jede Gastart über ein
  privates versioniertes Provider-Protokoll bereit.

## Befehle

| Befehl | Beschreibung |
| --- | --- |
| `xfetch wasm inspect <path> [--json]` | Gibt Art, Manifest, Fähigkeiten und Limits eines Artefakts aus, ohne es auszuführen |
| `xfetch wasm run <path> [--request <JSON> \| --request-file <PATH>] [--timeout <SECS>] [--kind plugin\|effect\|extension\|command\|layer]` | Führt einen Wasm-Gast mit einer rohen JSON-Anfrage aus und gibt dessen Antwort aus. Nützlich für Autoren und Skript-End-to-End-Checks |
| `xfetch wasm wit` | Gibt das WIT-Paket für Component-Gäste aus (`componentize-py`, `componentize-js`, `wit-bindgen`, ...) |
| `xfetch wasm --help` | Gibt Usage und Befehlsliste aus |

`run` nutzt `plugin` als Standard-`--kind`; `--timeout` ist in Sekunden und
überschreibt das Manifest-Limit. Logs, Gast-stderr und Kind-Prozessausgabe gehen
nach stderr; stdout trägt nur die JSON-Layer-Antwort (oder Provider-Antwort).

## Gastverträge

Zwei Artefaktformen werden an der 8-Byte-Wasm-Präambel erkannt, nie am
Dateinamen:

- **Core-Module** (Version `1`, typischerweise `wasm32-wasip1`): Die JSON-Anfrage
  kommt über stdin, die JSON-Antwort geht nach stdout, und Host-Fähigkeiten
  werden über den Import `xfetch.host_call` (`http`, `exec`, `log`, `version`)
  exponiert.
- **Komponenten** (Version `13`, Layer `1`): eine der Worlds `plugin`, `effect`,
  `extension`, `command` oder `layer` in
  [`wit/xfetch-runtime.wit`](https://github.com/xfetch-layers/wasm/blob/main/wit/xfetch-runtime.wit),
  ausgeführt über WASI Preview 2 mit typisierten `host`-Imports.

Beide Formen nutzen den Layer-JSON-Vertrag (`LayerRequest`/`LayerResponse`,
Protokoll `1`, `kind: "layer"`; Command-Gäste geben reine Textzeilen zurück).
Komponenten exportieren `run(request: string) -> result<string, string>` aus
ihrer World und importieren `xfetch:runtime/host` (`fetch`, `exec`, `log`,
`protocol-version`) mit Deny-by-default-Fähigkeiten.

Manifeste werden in dieser Reihenfolge aufgelöst: Sidecar `<stem>.json` (z. B.
`xfetch-plugin-weather.json`), ein eingebetteter Custom-Section
`xfetch:manifest`, dann ein restriktiver Default (kein HTTP, Exec, Filesystem,
Environment oder Args). Fähigkeiten sind deny-by-default. Dasselbe Manifestschema
gilt für Quelldateien namens `xfetch-plugin.json`, `xfetch-effect.json`,
`xfetch-extension.json`, `xfetch-command.json` oder `xfetch-layer.json`.

### Manifest-Fähigkeiten und Limits

- `capabilities.http.allow`: URL-Glob-Muster (`*`, `?`); Redirects werden auf
  jedem Hop erneut geprüft (maximal 5).
- `capabilities.exec.allow`: Programmdateinamen-Muster; argv wird wortwörtlich
  ohne Shell übergeben; `exec.env` erlaubt weiterzugebende Variablen. Timeouts
  beenden den Prozessbaum.
- `capabilities.fs`: Read-only-Pfadstrings oder `{host, guest, mode}`-Preopens
  (`ro`/`rw`).
- `capabilities.env`: exponierte Variablennamen (`["*"]` gibt alles weiter, nicht
  empfohlen).
- `capabilities.args`: ob der Gast `argv[0]` erhält.
- `limits`: `timeout_ms` (Standard 30000), `memory_mb` (256), `output_kb` (4096)
  und `host_call_kb` (4096). Wasmtime-Epoch-Unterbrechung erzwingt die
  Wanduhr-Deadline; `log` und `version` sind immer verfügbar.

`xfetch-artifacts.json` und `xfetch-layer.json` tragen die Packaging-Metadaten des
Layers; Gast-Manifeste gehören zu jedem Gast-Repository.

## Runtime-Provider-Protokoll

Der xfetch-Core steuert den Layer über ein privates versioniertes JSON-Protokoll
auf stdin/stdout. Eine Anfrage wird erkannt, wenn ihr Feld `protocol` mit
`xfetch-runtime/` beginnt:

```json
{ "protocol": "xfetch-runtime/1", "operation": "detect", "args": { "path": "/path/to/guest.wasm" } }
```

Antworten enden immer mit Status `0` (Fehler werden in JSON kodiert):

```json
{ "protocol": "xfetch-runtime/1", "ok": true, "result": { "handles": true, "kind": "core-module" } }
{ "protocol": "xfetch-runtime/1", "ok": false, "error": "unknown runtime operation 'nope'" }
```

| Operation | Argumente | Ergebnis |
| --- | --- | --- |
| `detect` | `path` | `{ handles, kind }` (`core-module`, `component` oder `null`) |
| `describe` | `path` | `{ handles, runtime, manifest_source, info }` spiegelt die Core-`AddonEntry`-Sicht |
| `execute` | `path`, `kind`, `request_base64`, `timeout_ms` | `{ stdout_base64 }` |
| `install_file` | `artifact`, `sha256`, `dest_dir`, `prefix`, `name`, `label` | `{ installed: true }` |
| `download_install` | `url`, `manifest`, `sha256`, `dest_dir`, `prefix`, `name`, `label` | `{ installed: true }` |
| `install_source` | `dir`, `label`, `name`, `sha256`, `dest_dir`, `prefix` | `{ handled }` |
| `name_from_path` | `path` | `{ name }` |
| `prebuilt_resolve` | `kind`, `repo`, `reference`, `path` | `{ found, artifact? }` |
| `prebuilt_install` | `artifact`, `name`, `label`, `sha256_override`, `dest_dir`, `prefix` | `{ installed: true }` |

`describe` meldet `manifest_source` als `sidecar`, `embedded` oder `default`. Bei
`default` sind die Manifestfelder `null`, `timeout_ms` ist `30000`,
`capability_lines` enthält den Deny-by-default-Hinweis und `limits_line` ist
`null`. Andernfalls entsprechen `capability_lines` und `limits_line` wortwörtlich
der historischen `AddonEntry`-Ausgabe. Prebuilt-Auflösung liest
`xfetch-<label>.json` mit `artifact_url` + 64-Hex-`sha256`, erzwingt HTTPS für
Artefakt-URLs (Loopback-HTTP ist für Entwicklung erlaubt) und validiert sichere
Repository-Pfade.

## Bibliotheks-API

Das Crate exponiert die Runtime als Bibliothek `xfetch_wasm_runtime`:

```rust
use std::path::Path;
use std::time::Duration;
use xfetch_wasm_runtime::{GuestKind, inspect, run_request};

fn main() -> Result<(), String> {
    let path = Path::new("guest.wasm");
    let report = inspect::inspect_text(path, true)?;
    println!("{}", report);

    let response = run_request(
        path,
        br#"{"kind":"info_provider"}"#,
        Some(Duration::from_secs(10)),
        GuestKind::Plugin,
    )?;
    println!("{}", String::from_utf8_lossy(&response));
    Ok(())
}
```

Die Fassade re-exportiert den WIT-Vertrag, `GuestKind` und `run_request`; die
Module bieten Inspektion (`inspect.rs`), Erkennung (`detect.rs`),
Manifest-Loading (`manifest/`), Policy (`policy.rs`), gemeinsame Engine
(`engine.rs`), Host-Calls (`host/`), Runner (`runner/`), Installer (`install/`),
Prebuilt-Auflösung (`prebuilt.rs`), Hashing (`hash.rs`) und Plattform-Fassaden
(`platform/`).

## Manifest und Katalogeintrag

`xfetch-layer.json` im Repository-Root:

```json
{
  "manifest_version": 1,
  "name": "wasm",
  "version": "0.1.0",
  "description": "WebAssembly guest runtime and tooling for xfetch",
  "kind": "layer",
  "runtime": "native",
  "entry": "run",
  "sdk_version": "0.3.3",
  "min_xfetch_version": "1.0.7",
  "limits": {
    "timeout_ms": 30000,
    "memory_mb": 64,
    "output_kb": 128,
    "host_call_kb": 64
  },
  "guest_runtime": {
    "id": "wasm",
    "protocol": 1,
    "extensions": ["wasm"],
    "magic_hex": "0061736d"
  }
}
```

`guest_runtime` registriert den Layer als Wasm-Gast-Runtime-Provider des Cores
(Protokoll `1`, `.wasm`-Erweiterung, Wasm-Magic `\0asm`).

`index.json` enthält genau einen Eintrag:

```json
{
  "schema_version": 1,
  "catalog_version": "0.1.0",
  "entries": [
    {
      "name": "wasm",
      "description": "WebAssembly guest runtime and tooling for xfetch",
      "version": "0.1.0",
      "kind": "layer",
      "runtime": "native",
      "path": ".",
      "install": "wasm",
      "sdk_version": "0.3.3",
      "min_xfetch_version": "1.0.7"
    }
  ]
}
```

`path` ist `.`, weil der Repository-Root die Layer-Quelle ist.

### Vorgebaute native Artefakte

`xfetch-artifacts.json` veröffentlicht pro Target eine rohe Release-Binary-URL
und einen SHA-256:

```json
{
  "schema_version": 1,
  "kind": "layer",
  "artifacts": {
    "aarch64-apple-darwin": { "url": "https://github.com/xfetch-layers/wasm/releases/download/v0.1.0/xfetch-layer-wasm-aarch64-apple-darwin", "sha256": "..." },
    "aarch64-unknown-linux-gnu": { "url": "https://github.com/xfetch-layers/wasm/releases/download/v0.1.0/xfetch-layer-wasm-aarch64-unknown-linux-gnu", "sha256": "..." },
    "x86_64-apple-darwin": { "url": "https://github.com/xfetch-layers/wasm/releases/download/v0.1.0/xfetch-layer-wasm-x86_64-apple-darwin", "sha256": "..." },
    "x86_64-pc-windows-msvc": { "url": "https://github.com/xfetch-layers/wasm/releases/download/v0.1.0/xfetch-layer-wasm-x86_64-pc-windows-msvc", "sha256": "..." },
    "x86_64-unknown-linux-gnu": { "url": "https://github.com/xfetch-layers/wasm/releases/download/v0.1.0/xfetch-layer-wasm-x86_64-unknown-linux-gnu", "sha256": "..." }
  }
}
```

Der Release-Workflow füllt den Sidecar, nachdem der erste getaggte Release jedes
Target gebaut und verifiziert hat. `xfetch layer install wasm` /
`xfetch install wasm` und `layer update` bevorzugen das verifizierte
Prebuilt-Binary; wenn kein Artefakt für die Plattform veröffentlicht ist (oder
mit `--source`), baut der Installer den Layer aus dem Quellcode. `--prebuilt`
verlangt ein Artefakt und ist fail-closed; ungültige Metadaten oder
SHA-256-Fehler fallen nie still auf Source zurück. Rohe Binary-Assets werden mit
einem aus dem Repository kopierten Sidecar-Manifest installiert, und ein
benachbartes Manifest eines nativen Binaries bleibt als Sidecar erhalten.

## Repository-Layout

```text
wasm/
├── Cargo.toml, Cargo.lock
├── xfetch-layer.json
├── index.json
├── xfetch-artifacts.json
├── README.md, CHANGELOG.md, LICENSE, SECURITY.md
├── .gitattributes
├── .github/workflows/{ci.yml,security.yml,native-artifacts.yml}
├── scripts/{generate_catalog.py,ci.sh,native-artifacts.sh}
├── tests/wasm_e2e.rs
├── wit/xfetch-runtime.wit          vendored Component-Vertrag (kanonisch: xfetch-cli/api)
└── src/
    ├── lib.rs, main.rs
    ├── layer.rs                    Layer-Protokoll: describe, inspect, run, wit, help, hooks
    ├── provider/                   xfetch-runtime/1 JSON-Provider-Operationen
    ├── detect.rs, inspect.rs, policy.rs, prebuilt.rs, hash.rs, atomic_fs.rs, console.rs, net.rs, subprocess.rs
    ├── manifest/                   Manifestmodell, Sidecar/Embedded-Loading, Defaults
    ├── platform/                   target-selektierte Fassaden; shared/, unix/, windows/
    ├── engine.rs                   gemeinsame wasmtime-Engine, Cache und Epoch-Ticker
    ├── host/                       Host-Call-Dispatch: http, exec, log
    ├── runner/                     WASI-Preview-1-Core-Runner + Component-Model-Runner
    └── install/                    Installationspläne, Downloads, Build, atomare Writes
```

## Build, Tests und Releases

```bash
cargo fmt --all -- --check
cargo clippy --all-targets -- -D warnings
cargo test
bash scripts/ci.sh   # enthält Katalog-/Artefakt-JSON-Checks und optional cargo audit
```

Tests umfassen Unit-Tests für jedes verschobene Modul, Provider-Protokoll-Tests
und eine End-to-End-Suite (`tests/wasm_e2e.rs`), die WAT-Fixtures zur Testzeit
kompiliert und das gebaute Binary durch Layer-Protokoll und Runtime-Provider-
Protokoll treibt. Loopback-HTTP-Server testen Download- und Prebuilt-
Installation ohne externen Netzwerkzugriff.

`.github/workflows/native-artifacts.yml` führt die lokale CI aus, plant die fünf
unterstützten Targets (`aarch64-apple-darwin`, `aarch64-unknown-linux-gnu`,
`x86_64-apple-darwin`, `x86_64-pc-windows-msvc`,
`x86_64-unknown-linux-gnu`), erstellt den GitHub-Release `v<version>`, baut und
lädt rohe `xfetch-layer-wasm-<target>`-Binärdateien hoch und verifiziert dann die
veröffentlichten Assets und schreibt URLs und SHA-256-Digests in
`xfetch-artifacts.json` auf `main`. Der Workflow unterstützt auch manuellen
Dispatch mit Force-Option. Bis der Workflow eine Version veröffentlicht hat,
lässt eine leere `artifacts`-Map (oder ein fehlender Plattformeintrag) Installer
auf einen Source-Build zurückfallen.

## Sicherheit und Vertrauensgrenze

Der Layer ist ein natives Executable (`xfetch-layer-wasm`), das mit den Rechten
des aufrufenden Nutzers läuft; es bettet wasmtime ein und führt Gäste in-process
aus. Gäste starten ohne umgebende Autorität:

- HTTP, Prozessausführung, Filesystem-Preopens, Umgebungsvariablen und argv
  werden nur exponiert, wenn das aufgelöste Manifest (oder die eingebettete
  Section `xfetch:manifest`) sie erlaubt. Jeder Host-Call prüft Policy und
  Aufruf-Deadline erneut.
- HTTP-Redirects werden manuell verfolgt (maximal fünf Hops) und pro Hop gegen
  `http.allow` revalidiert; Antwort- und Host-Call-Größen sind begrenzt.
- Exec nutzt nie eine Shell; Programme müssen per Dateinamen zu `exec.allow`
  passen, die Kind-Umgebung wird aus `exec.env` neu aufgebaut, und Timeouts
  beenden den Prozessbaum.
- Wanduhr-Timeouts nutzen wasmtime-Epoch-Unterbrechung; linearer Speicher,
  stdout-Ausgabe und Host-Call-Größen werden per `limits` gedeckelt.
- Installationsdownloads (`download_install`, `prebuilt_install`) verweigern die
  Installation ohne SHA-256-Digest, verifizieren Bytes vor dem Schreiben,
  begrenzen Downloads auf 64 MiB und validieren den Wasm-Header;
  Prebuilt-Auflösung erfordert HTTPS (Loopback-HTTP ist für Entwicklung erlaubt).

Zwei Pfade verlassen absichtlich die Sandbox und müssen als vertrauenswürdige
Eingabe behandelt werden:

- Manifest-`build`-Befehle laufen auf dem Host mit deinen Rechten. Sie werden
  ausgegeben und verlangen im Terminal Bestätigung, oder `XFETCH_ALLOW_BUILD=1`
  bei nicht-interaktiver Nutzung.
- Das Layer-Binary selbst ist nativ und ohne Sandbox; installiere nur Layer und
  Gäste aus vertrauenswürdigen Repositories und pinne Downloads mit einem Digest
  aus einem separaten vertrauenswürdigen Kanal, wenn Provenienz zählt.

Logs und Kind-Prozessausgabe gehen nach stderr, damit das Protokoll-stdout
parsebar bleibt. Für die vollständige Runtime-Referenz, Gastform-Details,
Host-Call-ABI, Windows-Notizen, Compilation-Cache und Fehlerbehebung siehe
[WebAssembly-Gäste](../../wasm.md) und den vendored WIT-Vertrag. Für API und SDK siehe
[xfetch-cli/api](https://github.com/xfetch-cli/api/tree/main/docs).
