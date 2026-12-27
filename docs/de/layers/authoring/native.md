# Einen nativen Layer erstellen

Ein nativer Layer ist eine gewöhnliche ausführbare Datei, die als
`xfetch-layer-<name>` installiert wird. Er ist die richtige Wahl, wenn das
Feature lokale Dateien, lokale Werkzeuge, Paketmanager, git, `ssh-keygen` oder
Plattform-APIs benötigt.

## Minimales Projekt

```text
layers/inventory/
├── Cargo.toml
├── README.md
└── src/
    └── main.rs
```

`Cargo.toml`:

```toml
[package]
name = "xfetch-layer-inventory"
version = "0.1.0"
edition = "2024"
license = "GPL-3.0-only"
description = "Verifiable offline inventory reports for xfetch"

[dependencies]
serde = { version = "1", features = ["derive"] }
serde_json = "1"
xfetch-layer-api = "0.3.3"
```

Der Binärdateiname muss `xfetch-layer-<name>` sein. Der Paketname kann derselben
Konvention folgen oder unter einem Workspace eingeordnet sein.

```toml
[[bin]]
name = "xfetch-layer-inventory"
path = "src/main.rs"
```

## Einstiegspunkt

```rust
use xfetch_layer_api::{
    LayerOperation, LayerRequest, LayerResponse, parse_layer_request,
    write_layer_response,
};

fn main() {
    if let Err(err) = run() {
        let response = LayerResponse {
            exit_code: 1,
            stderr: err,
            ..LayerResponse::default()
        };
        let _ = write_layer_response(&response);
        std::process::exit(1);
    }
}

fn run() -> Result<(), String> {
    let request = read_request()?;
    match request.operation {
        LayerOperation::Command => command(&request),
        LayerOperation::Describe => describe(&request),
        LayerOperation::PreFetch => pre_fetch(&request),
        LayerOperation::PostRender => post_render(&request),
    }
}

fn read_request() -> Result<LayerRequest, String> {
    // Verwende parse_layer_request statt read_layer_request, wenn du
    // die volle Kontrolle über describe willst.
    let mut input = String::new();
    std::io::stdin()
        .read_to_string(&mut input)
        .map_err(|err| format!("cannot read request: {err}"))?;
    parse_layer_request(&input)
}

fn command(request: &LayerRequest) -> Result<(), String> {
    let output = match request.argv.first().map(String::as_str) {
        None => collect_report()?,
        Some("schema") => schema()?,
        Some("sign") => sign(&request.argv[1..])?,
        Some("verify") => verify(&request.argv[1..])?,
        Some("compare") => compare(&request.argv[1..])?,
        Some(other) => {
            return Err(format!("unknown inventory command '{other}'"));
        }
    };
    write_layer_response(&LayerResponse::text(output))
}

fn describe(request: &LayerRequest) -> Result<(), String> {
    // Das Makro ist eine Alternative für einfache Layer:
    // describe_if_requested!(request, "xfetch inventory [command]");
    let mut description = xfetch_layer_api::LayerDescription::new(
        "inventory",
        env!("CARGO_PKG_VERSION"),
        "Verifiable offline inventory reports",
    );
    description.usage = "xfetch inventory [schema|sign|verify|compare]".to_string();
    description.commands = vec![
        xfetch_layer_api::LayerCommand {
            name: "inventory".to_string(),
            description: "Collect a local report".to_string(),
            usage: "xfetch inventory".to_string(),
        },
        xfetch_layer_api::LayerCommand {
            name: "inventory sign".to_string(),
            description: "Sign a report with OpenSSH".to_string(),
            usage: "xfetch inventory sign <report> --key <key>".to_string(),
        },
    ];
    xfetch_layer_api::write_layer_description(&description)
}

fn pre_fetch(_request: &LayerRequest) -> Result<(), String> {
    Ok(())
}

fn post_render(_request: &LayerRequest) -> Result<(), String> {
    Ok(())
}

fn collect_report() -> Result<String, String> {
    // Untersuche das System und baue dein eigenes versioniertes JSON-Objekt.
    // Halte den Bericht klein und frei von Benutzernamen, Hostnamen, IPs und
    // Seriennummern.
    let report = serde_json::json!({
        "schema_version": 1,
        "xfetch_version": std::env::var("XFETCH_VERSION").unwrap_or_default(),
        "os": std::env::consts::OS,
        "process_architecture": std::env::consts::ARCH,
    });
    serde_json::to_string(&report).map_err(|err| err.to_string())
}

fn schema() -> Result<String, String> {
    Ok(r#"{"schema_version":1}"#.to_string())
}

fn sign(_args: &[String]) -> Result<String, String> {
    Err("sign is not implemented in this template".to_string())
}

fn verify(_args: &[String]) -> Result<String, String> {
    Err("verify is not implemented in this template".to_string())
}

fn compare(_args: &[String]) -> Result<String, String> {
    Err("compare is not implemented in this template".to_string())
}
```

## Die SDK-Helfer verwenden

Für die meisten Layer genügt `read_layer_request()`:

```rust
use xfetch_layer_api::{LayerResponse, read_layer_request, write_layer_response};

fn main() -> Result<(), String> {
    let request = read_layer_request()?;
    let response = match request.operation {
        xfetch_layer_api::LayerOperation::Command => {
            LayerResponse::text(format!("hello {}\n", request.argv.join(" ")))
        }
        xfetch_layer_api::LayerOperation::PreFetch => {
            LayerResponse::config(request.config.unwrap_or_default())
        }
        xfetch_layer_api::LayerOperation::PostRender => {
            LayerResponse::lines(request.lines.unwrap_or_default())
        }
        xfetch_layer_api::LayerOperation::Describe => LayerResponse::default(),
    };
    write_layer_response(&response)
}
```

`read_layer_request()` beantwortet `describe` automatisch und beendet sich.
Verwende `parse_layer_request()`, wenn du eine eigene `LayerDescription`
benötigst.

## Argumente lesen

Native Layer erhalten sowohl JSON als auch Prozess-argv:

```rust
let request = read_request()?;
let args = if request.argv.is_empty() {
    std::env::args().skip(1).collect::<Vec<_>>()
} else {
    request.argv.clone()
};
```

Die JSON-Form ist maßgeblich für Skripting und Tests. Die Prozess-argv-Form ist
praktisch für Shell-Wrapper und Bibliotheken, die argv erwarten.

## Hooks

### pre_fetch-Beispiel

Ein Layer, der ein kompaktes Profil erzwingt:

```rust
fn pre_fetch(request: &LayerRequest) -> Result<(), String> {
    let mut config = request.config.clone().unwrap_or_default();
    config["layout"] = serde_json::json!("compact");
    config["show_keys"] = serde_json::json!(true);
    write_layer_response(&LayerResponse::config(config))
}
```

Der Core parst das zurückgegebene Objekt als vollständige Konfiguration.
Bewahre Felder, die du nicht ändern möchtest. Ein sicheres Muster ist, von der
Anfragekonfiguration zu starten, gezielte Schlüssel zu ändern und das ganze
Objekt zurückzugeben.

### post_render-Beispiel

```rust
fn post_render(request: &LayerRequest) -> Result<(), String> {
    let mut lines = request.lines.clone().unwrap_or_default();
    lines.push("layer: dev".to_string());
    write_layer_response(&LayerResponse::lines(lines))
}
```

## Fehlerbehandlung

Gib eine Antwort mit einem Code ungleich null und einer Meldung zurück:

```rust
return write_layer_response(&LayerResponse {
    exit_code: 2,
    stderr: "usage: xfetch inventory sign <report> --key <key>".to_string(),
    ..LayerResponse::default()
});
```

Der Core gibt `stderr` aus und beendet sich mit `2`.

Bei Hooks sind ein Code ungleich null oder ungültiges JSON eine Warnung, und
der Hook wird übersprungen. Verlasse dich bei Hooks nicht auf zwingende
Seiteneffekte.

## Timeouts

Native Hooks beachten `timeout_secs` aus der `layers`-Konfiguration:

```jsonc
{ "layer": "inventory", "hooks": ["pre_fetch"], "timeout_secs": 10 }
```

Native Befehle verwenden `limits.timeout_ms` aus dem Sidecar-Manifest, wenn
vorhanden, andernfalls 30 Sekunden. `timeout_secs: 0` deaktiviert das Hook-Limit.
Ein Prozessbaum, der das Timeout überschreitet, wird beendet.

## Installieren und testen

Lokale Installation aus einem Crate-Verzeichnis:

```bash
xfetch layer install ./layers/inventory
```

Direkte native Binärdatei:

```bash
cargo build --release --manifest-path layers/inventory/Cargo.toml
xfetch layer install ./target/release/xfetch-layer-inventory
```

Ausführen:

```bash
xfetch inventory
xfetch inventory schema
xfetch layer info inventory
xfetch layer list --verbose
```

Der Installer kopiert die Binärdatei nach `~/.config/xfetch/layers/`, schreibt
ein Receipt und entfernt ein veraltetes Wasm-Artefakt desselben Namens. Enthält
die Quelle `xfetch-layer.json` oder `layer.json`, wird sie als Layer-Sidecar
neben die Binärdatei kopiert; ohne Manifest wird ein veraltetes Sidecar einer
früheren Installation entfernt. Direkte Native-Dateiinstallationen kopieren unter
Windows und Linux ein benachbartes Manifest (`<stem>.json`, `xfetch-layer.json`
oder `layer.json`) als Sidecar, damit von der Layer deklarierte
Guest-Runtime-Provider entdeckt werden.

## Manifest und Prebuilt-Artefakte

`xfetch-layer.json` beschreibt einen nativen Layer (`kind: "layer"`,
`runtime: "native"`, Entry `run`) und trägt `sdk_version` (derzeit `0.3.3`) und
`min_xfetch_version` (für aktuelle offizielle Layer `1.0.5`, oder `1.0.7` für den
Wasm-Runtime-Layer). Das Manifest-Sidecar steuert `limits.timeout_ms` für native
Befehle und exponiert `guest_runtime`-Metadaten, wenn der Layer eine Runtime
bereitstellt.

Ein natives Layer-Repository kann vorgebaute Binärdateien veröffentlichen, damit
Kataloginstallationen weder Rust noch einen Build auf dem Nutzerrechner
benötigen:

```json
{
  "schema_version": 1,
  "kind": "layer",
  "artifacts": {
    "x86_64-unknown-linux-gnu": {
      "url": "https://github.com/xfetch-layers/demo/releases/download/v0.1.0/xfetch-layer-demo-x86_64-unknown-linux-gnu",
      "sha256": "<64-hex-digest>"
    }
  }
}
```

Lege `xfetch-artifacts.json` im Repository-Root ab (oder in den `path` des
Katalogeintrags; Root ist das Standard- und unterstützte Layout). Jeder Eintrag
gibt eine rohe Release-Binary-URL und ihren SHA-256-Digest für einen
Target-Schlüssel an. Target-Schlüssel werden vom spezifischsten zum allgemeinsten
abgeglichen: voller Host-Triple (z. B. `x86_64-unknown-linux-gnu`), dann
`<os>-<arch>`, `<arch>-<os>`, und `universal-apple-darwin` unter macOS. Rohe
Binary-Release-Assets folgen der Namenskonvention
`xfetch-layer-<name>-<target-triple>`; heruntergeladene Linux-Assets mit diesem
Namen leiten den Layer-Namen korrekt ab.

Installations- und Update-Richtlinie (Core-Verhalten v1.0.8):

- Kataloginstallationen und `xfetch layer update` bevorzugen ein veröffentlichtes
  Prebuilt-Artefakt für das Host-Target. Die heruntergeladenen Bytes werden vor
  dem Schreiben gegen den veröffentlichten SHA-256 geprüft; die
  Repository-`xfetch-layer.json` wird geladen und als installierter Sidecar
  geschrieben, wenn vorhanden.
- `--prebuilt` verlangt einen Katalognamen und ein veröffentlichtes Artefakt für
  den Host. Es lehnt lokale Pfade, URLs und `--repo` ab und schlägt fehl, statt
  auf einen Source-Build zurückzufallen. Ohne `--prebuilt` baut ein fehlendes
  Artefakt für die Plattform oder `--source` aus dem Quellcode.
- `--source` erzwingt einen Source-Build, auch wenn ein Artefakt existiert, und
  steht in Konflikt mit `--prebuilt`. Dieselben Flags gelten für `layer update`
  und `install --all`.
- `xfetch layer update <name>` folgt standardmäßig der Receipt-Methode;
  `--prebuilt`/`--source` überschreiben sie. `update --all` und `install --all`
  nutzen dieselbe Richtlinie (und `install --all` lädt standardmäßig
  Prebuilt-Artefakte).
- Prebuilt-Installationen sind fail-closed: ungültige oder unsichere
  Artefakt-Metadaten, eine nicht unterstützte `schema_version`, eine unsichere
  Artefakt-URL und SHA-256-Mismatches sind Fehler. `update` ist bei
  Metadaten-/Digest-Fehlern fail-closed: es behält die installierte Version und
  endet mit Non-Zero-Exit, statt stillschweigend aus einer ungepinnten
  Source-Revision neu zu bauen.
- Direkte URL-/Dateiinstallationen nutzen `xfetch-artifacts.json` nicht; sie
  werden direkt kopiert und können `--sha256` für einen expliziten Digest-Pin
  verwenden.

## Checkliste für native Layer

- [ ] Der Binärdateiname ist `xfetch-layer-<name>`.
- [ ] Paketname und Beschreibung in `Cargo.toml` sind gesetzt.
- [ ] `xfetch-layer-api` ist auf `0.3.3` gepinnt (oder das aktuell
      veröffentlichte SDK).
- [ ] `xfetch-layer.json` hat `kind: "layer"`, `runtime: "native"`, exakte
      `sdk_version` und `min_xfetch_version`.
- [ ] `main` gibt für jeden Pfad eine `LayerResponse` zurück.
- [ ] `describe` liefert aussagekräftige Befehle/Hooks oder nutzt den
      Auto-Helfer.
- [ ] Befehle validieren ihre eigenen Argumente.
- [ ] Fehler verwenden `stderr` und einen `exit_code` ungleich null.
- [ ] Es werden keine Secrets geloggt oder eingecheckt.
- [ ] Dateilesevorgänge sind begrenzt, wo Nutzereingaben den Pfad steuern.
- [ ] Der Layer kontaktiert das Netzwerk nur, wenn das Feature es erfordert.
- [ ] Der Layer geht nicht davon aus, das Terminal zu besitzen.
- [ ] Tests decken Befehle, describe und Hook-Payloads ab.
- [ ] Wenn Prebuilt-Binärdateien veröffentlicht werden, hat
      `xfetch-artifacts.json` verifizierte URLs und SHA-256-Digests für jedes
      unterstützte Target.
- [ ] Die README dokumentiert Installation, Nutzung und Sicherheitshinweise.
