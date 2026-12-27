# Einen WebAssembly-Layer erstellen

Wasm-Layer laufen in wasmtime. Sie sind portabel, und ihre Fähigkeiten sind
standardmäßig verweigert: HTTP, Prozessausführung, Dateisystem-Mounts,
Umgebungsvariablen und Argumente müssen durch das Layer-Manifest gewährt
werden. Wähle Wasm, wenn das Feature keinen uneingeschränkten lokalen Zugriff
benötigt.

Die Wasm-Runtime ist nicht in den xfetch-Core eingelinkt. Sie wird als optionaler
offizieller Layer `wasm` ausgeliefert; installiere ihn mit `xfetch install wasm`
oder `xfetch layer install wasm`, bevor du Gäste ausführst oder `xfetch wasm
inspect/run/wit` nutzt. Der Layer registriert sich über `guest_runtime` in seiner
`xfetch-layer.json`, und der Core lehnt Gast-Artefakte mit einem umsetzbaren
Installationshinweis ab, wenn kein Runtime-Layer installiert ist. Siehe das
[Wasm-Layer-Repository](../repos/wasm.md) für Befehle, Provider-Protokoll und
Prebuilt-Artefakte.

Es gibt zwei Gast-Formen:

| Form | Ziel | Anfrage/Antwort | Host-Aufrufe |
| --- | --- | --- | --- |
| Core-Modul | `wasm32-wasip1` | JSON über WASI-stdin/stdout | JSON-Brücke `xfetch.host_call` |
| Komponente | Component Model | `run(request: string)` | Typisierte WIT-`host`-Imports |

Beide verwenden dieselben JSON-Dokumente `LayerRequest` und `LayerResponse`.

## Komponenten-World

Der kanonische Vertrag steht in `xfetch-cli/api/wit/xfetch-runtime.wit`:

```wit
world layer {
    import host;
    export run: func(request: string) -> result<string, string>;
}
```

Die Host-Schnittstelle wird mit Plugins, Effekten, Erweiterungen und Commands
geteilt:

```wit
fetch: func(req: http-request) -> result<http-response, host-error>;
exec: func(req: exec-request) -> result<exec-result, host-error>;
log: func(level: string, message: string);
protocol-version: func() -> u32;
```

`log` und `protocol-version` sind immer verfügbar. `fetch` und `exec`
erfordern Allowlists im Manifest.

## Core-Modul (wasm32-wasip1)

Ein Core-Modul ist ein WASI-Command. Der Core schreibt die Anfrage nach stdin
und liest die Antwort aus stdout.

`Cargo.toml`:

```toml
[package]
name = "xfetch-layer-inventory"
version = "0.1.0"
edition = "2024"
license = "GPL-3.0-only"
description = "Verifiable offline inventory reports for xfetch"

[[bin]]
name = "xfetch-layer-inventory"
path = "src/main.rs"

[dependencies]
serde = { version = "1", features = ["derive"] }
serde_json = "1"
xfetch-layer-api = "0.3"
xfetch-guest-api = "0.3"
```

Bauen:

```bash
rustup target add wasm32-wasip1
cargo build --release --target wasm32-wasip1
```

`src/main.rs` oder der WASI-Einstiegspunkt:

```rust
use xfetch_layer_api::{LayerOperation, LayerResponse, read_layer_request, write_layer_response};

fn main() -> Result<(), String> {
    let request = read_layer_request()?;
    let response = match request.operation {
        LayerOperation::Command => {
            LayerResponse::text(format!("wasm layer args: {:?}\n", request.argv))
        }
        LayerOperation::PreFetch => LayerResponse::config(request.config.unwrap_or_default()),
        LayerOperation::PostRender => LayerResponse::lines(request.lines.unwrap_or_default()),
        LayerOperation::Describe => LayerResponse::default(),
    };
    write_layer_response(&response)
}
```

Wenn das Modul `xfetch-guest-api` verwendet, sind die Host-Bridge-Imports nur
auf `wasm32` verfügbar; native Builds kompilieren einen Stub, der
`Unsupported` zurückgibt.

```rust
use xfetch_guest_api::{exec, log};

log("info", "running inventory layer");
let result = exec("ssh-keygen", &["-Y", "verify", "-n", "xfetch-inventory"], None, &[], Some(5_000))?;
```

## Komponenten-Gast

Eine Rust-Komponente kann `wit-bindgen` verwenden:

```rust
wit_bindgen::generate!({
    path = "../api/wit/xfetch-runtime.wit",
    world: "layer",
});

struct Layer;

impl exports::xfetch::runtime::layer::Guest for Layer {
    fn run(request: String) -> Result<String, String> {
        // Anfrage parsen, Antwort bauen
        Ok(response_json)
    }
}

export!(Layer);
```

Die genauen generierten Modulnamen hängen von der `wit-bindgen`-Version und dem
WIT-Paket ab. Halte die WIT-Datei mit `xfetch-cli/api/wit/xfetch-runtime.wit`
synchron.

## Manifest

Platziere `xfetch-layer.json` neben der Quelle oder liefere es mit dem Artefakt
aus.

```json
{
  "manifest_version": 1,
  "name": "inventory",
  "version": "0.1.0",
  "description": "Verifiable offline inventory reports",
  "kind": "layer",
  "runtime": "core",
  "entry": "run",
  "build": "cargo build --release --target wasm32-wasip1",
  "artifact": "target/wasm32-wasip1/release/xfetch-layer-inventory.wasm",
  "capabilities": {
    "http": { "allow": [] },
    "exec": { "allow": ["ssh-keygen"], "env": ["HOME"] },
    "fs": [
      {
        "host": "~/.config/xfetch",
        "guest": "/config",
        "mode": "ro"
      }
    ],
    "env": ["HOME"],
    "args": true
  },
  "limits": {
    "timeout_ms": 10000,
    "memory_mb": 64,
    "output_kb": 64,
    "host_call_kb": 256
  },
  "sha256": null
}
```

| Feld | Bedeutung |
| --- | --- |
| `manifest_version` | Muss `1` sein |
| `name` | Gastname |
| `version` | Informative Version |
| `description` | Informative Beschreibung |
| `kind` | Muss `"layer"` für Layer-Quellen sein |
| `runtime` | Hinweis `core`, `component` oder `wasm`; die Erkennung liest den Header |
| `entry` | Komponentenexport, Standard `run` |
| `build` | Build-Befehl, den der Installer ausführt, wenn kein Artefakt existiert |
| `artifact` | Relativer Pfad zum Wasm-Artefakt |
| `artifact_url` | URL eines vorgebauten Artefakts, wenn das Repository nicht bauen kann |
| `capabilities.http.allow` | URL-Glob-Muster |
| `capabilities.exec.allow` | Muster für Programmdateinamen |
| `capabilities.exec.env` | Umgebungsnamen, die für Kindprozesse erlaubt sind |
| `capabilities.fs` | Schreibgeschützte Strings oder `{ host, guest, mode }`-Mounts |
| `capabilities.env` | Umgebungsnamen, die dem Gast offengelegt werden |
| `capabilities.args` | Ob der Gast argv sehen darf |
| `limits.timeout_ms` | Frist für den Aufruf |
| `limits.memory_mb` | Limit des linearen Speichers |
| `limits.output_kb` | Limit der stdout-Antwort |
| `limits.host_call_kb` | Limit der Host-Aufruf-Antwort |
| `sha256` | Integritäts-Pin; verwende `--sha256` für Provenance |

Fähigkeiten sind standardmäßig verweigert. Ein fehlendes Manifest gewährt
nichts.

## Bauen und installieren

```bash
cargo build --release --target wasm32-wasip1
xfetch layer install ./layers/inventory
xfetch inventory
```

Direkte Wasm-Datei:

```bash
xfetch layer install ./xfetch-layer-inventory.wasm
xfetch layer install https://example.com/releases/xfetch-layer-inventory.wasm \
  --sha256 <64-hex-digest>
```

Der Installer schreibt:

```text
~/.config/xfetch/layers/xfetch-layer-inventory.wasm
~/.config/xfetch/layers/xfetch-layer-inventory.json
```

## Hooks in Wasm

Hooks verwenden dieselben Operationen:

```json
{
  "operation": "pre_fetch",
  "config": { "layout": "section" }
}
```

```json
{
  "config": { "layout": "compact" }
}
```

Wasm-Hooks behalten ihr Manifest-`timeout_ms`; der Konfigurationswert
`timeout_secs` gilt nur für native Layer.

## Sicherheitshinweise

- Installiere den Runtime-Layer aus einer vertrauenswürdigen Quelle
  (`xfetch install wasm`); der Layer ist ein natives Executable, das wasmtime
  einbettet und mit deinen Rechten läuft, während Gäste deny-by-default sind.
- Ein Manifest-`build`-Befehl läuft auf dem Host mit deinen Rechten und verlangt
  Bestätigung im Terminal (oder `XFETCH_ALLOW_BUILD=1` nicht-interaktiv).
- Heruntergeladene Gast-Artefakte erfordern einen SHA-256-Digest; der Layer
  verifiziert Bytes vor dem Schreiben, begrenzt Downloads auf 64 MiB und
  validiert den Wasm-Header.
- Halte `http.allow` leer, es sei denn, der Layer benötigt Netzwerkzugriff.
- Beschränke `exec.allow` auf die exakt benötigten Programme.
- Mounte nur die Verzeichnisse, die der Layer lesen oder schreiben muss.
- Gewähre `["*"]`-Umgebungsweiterleitung nur, wenn das Feature sie wirklich
  benötigt.
- Setze konservative `limits`.
- Pinne Downloads mit `--sha256` aus einem vom Artefakt unabhängigen Kanal.
- Ein eingechecktes Artefakt wird verifiziert, wenn ein Digest deklariert ist.

## Wasm-Checkliste

- [ ] `xfetch-layer.json` hat `kind: "layer"`.
- [ ] Das Artefakt baut für `wasm32-wasip1` oder das Component Model.
- [ ] Fähigkeiten sind minimal und standardmäßig verweigert.
- [ ] Limits passen zur Aufgabe.
- [ ] Der Gast gibt gültiges `LayerResponse`-JSON zurück.
- [ ] `describe` funktioniert über den SDK-Helfer oder eine eigene
      Beschreibung.
- [ ] Hooks geben eine vollständige Konfiguration oder ein Zeilenarray zurück.
- [ ] Host-Aufrufe werden gegen die Manifest-Richtlinie getestet.
- [ ] Die README dokumentiert Fähigkeiten und Limits.
