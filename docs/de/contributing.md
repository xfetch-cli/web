# Mitwirken

## Aus dem Quellcode bauen

xfetch ist in Rust (Edition 2024) geschrieben mit einer minimalen Rust-Version von 1.98.0. Abhängigkeiten werden von crates.io aufgelöst: `sinf` 0.1.3 und die vier `xfetch-*-api`-Crates 0.3.3. Ein Geschwister-Checkout von `api` oder ein lokaler `sinf`-Patch sind nicht nötig.

### Voraussetzungen

- Rust-Toolchain 1.98+ (Edition 2024; über `rustup` auf rust-lang.org installieren)
- Cargo (im Rust-Umfang enthalten)
- C-Compiler/Linker

### Klonen und Bauen

```bash
git clone https://github.com/xfetch-cli/xfetch.git
cd xfetch
cargo build --release
```

Das Binary wird unter `target/release/xfetch` abgelegt.

### Aus dem Quellcode installieren

```bash
cargo install --path .
```

Dies installiert das Binary nach `~/.cargo/bin/xfetch`.

## Projektstruktur

Das xfetch-Ökosystem ist als Multi-Repository-Architektur unter den GitHub-Organisationen `xfetch-cli` und `xfetch-layers` organisiert:

```
xfetch-cli/
  xfetch/       # Haupt-CLI-Anwendung (Rust)
  api/          # Gemeinsame API-/SDK-Crates (auf crates.io veröffentlicht)
  configs/      # Öffentliche Preset-Konfigurationen
  plugins/      # Offizielle Plugin-Implementierungen
  effects/      # Offizielle Intro-Effekte
  extensions/   # Offizielle Config-Provider-Erweiterungen
  commands/     # Offizielle Command-Addons
  themes/       # Theme-Registry
  logos/        # ASCII-Logo-Katalog
  web/          # Landingpage und Dokumentation (Next.js)

xfetch-layers/
  catalog/      # Layer-Routing-Katalog
  dev/          # Entwicklungs-Layer
  git/          # Git-Layer
  net/          # Netzwerk-Monitoring-Layer
  wasm/         # Optionaler WebAssembly-Runtime-Layer
  security/     # Security-Layer
```

### Haupt-CLI (`xfetch/`)

Das Core-Binary liegt unter `src/` und ist in fokussierte Verantwortungsordner aufgeteilt (`cli/`, `config/`, `info/`, `ui/`, `addons/`, `plugins/`, `effects/`, `extensions/`, `commands/`, `layers/`, `update/`, `runtime/` sowie Support-Module für Cache, atomare Schreibvorgänge, Hashing, Netzwerk und Subprozesse). Gast-Runtimes werden nicht in den Core gelinkt: Die WebAssembly-Runtime liegt im optionalen `wasm`-Layer und der Core behält nur die generische Naht `src/addons/runtime/`.

Die maßgebliche Architektur, Code-Map, Build-/Release-Pipeline und Entwicklungs-Checkliste stehen in den Upstream-Struktur-Kapiteln:

- [Struktur-Index](https://github.com/xfetch-cli/xfetch/tree/main/docs/en/structure)
- [01 Architektur](https://github.com/xfetch-cli/xfetch/blob/main/docs/en/structure/01-architecture.md)
- [02 Code-Layout](https://github.com/xfetch-cli/xfetch/blob/main/docs/en/structure/02-code-layout.md)
- [03 Build und Release](https://github.com/xfetch-cli/xfetch/blob/main/docs/en/structure/03-build-and-release.md)
- [04 Entwicklung](https://github.com/xfetch-cli/xfetch/blob/main/docs/en/structure/04-development.md)
- [05 Kandidaten und Grenzen](https://github.com/xfetch-cli/xfetch/blob/main/docs/en/structure/05-candidates-and-boundaries.md)

Die spanische Spiegelung liegt unter [`docs/es/structure/`](https://github.com/xfetch-cli/xfetch/tree/main/docs/es/structure) (Map: `docs/es/estructura.md`).

### Dokumentationslayout

Die Upstream-Dokumentation ist in Task-Guides und Maintainer-Struktur-Kapitel aufgeteilt:

```
docs/
  README.md           # Zweisprachiger Dokumentationsindex
  en/
    guides/           # Benutzer- und Addon-Autoren-Guides
    structure/        # Architektur- und Entwicklungskapitel
    structure.md      # Struktur-Map
  es/
    guides/           # Spanische Guides
    structure/        # Spanische Struktur-Kapitel
    estructura.md     # Spanische Struktur-Map
```

Englisch ist die Autorenquelle; aktualisiere die spanische Spiegelung im selben Change. Hilfeausgabe und Dokumentation enthalten keine Emojis.

## Entwicklungsworkflow

### Tests ausführen

```bash
# Alle Tests ausführen
cd xfetch
cargo test

# Tests mit Ausgabe ausführen
cargo test -- --nocapture

# Einen bestimmten Test ausführen
cargo test test_name
```

Unit-Tests liegen neben ihrem Modul in `tests.rs` oder `tests/`-Ordnern. CLI-Integrationstests liegen in `tests/` (`cli.rs`, `share_mode.rs`, `help_snapshots.rs` plus `snapshots/`) und treiben das gebaute Binary mit isolierten `HOME`/`XDG`-Verzeichnissen. `scripts/test-cli-sandbox.sh` ist ein manueller Release-Binary-Check.

### Code-Qualität

```bash
# Lint
cargo clippy --all-targets -- -D warnings

# Formatieren
cargo fmt

# Prüfen (schnelle Kompilierung, kein Binary)
cargo check
```

### Plugins testen

```bash
# Ein Info-Plugin über das JSON-Protokoll testen
echo '{"version":1,"kind":"info_provider","args":null}' \
  | ./target/release/xfetch-plugin-my-plugin

# Ein Logo-Animation-Plugin testen
echo '{"version":1,"kind":"logo_animation","lines":["hello"],"args":{"fps":12}}' \
  | ./target/release/xfetch-plugin-my-plugin
```

Wasm-Gastartefakte benötigen den optionalen `wasm`-Runtime-Layer (`xfetch install wasm`). Autorenguides und SDK-Notizen stehen in der [xfetch-cli/api-Dokumentation](https://github.com/xfetch-cli/api/tree/main/docs).

## Plugins schreiben

### Namenskonvention

Plugin-Binaries müssen der Namenskonvention `xfetch-plugin-<name>` folgen, damit der Kern sie finden kann.

### Plugin-Protokoll

Plugins kommunizieren mit dem xfetch-Kern über ein JSON-Protokoll über stdin/stdout:

1. Der Kern schreibt eine JSON-Anfrage in das stdin des Plugins
2. Das Plugin verarbeitet die Anfrage
3. Das Plugin schreibt eine JSON-Antwort auf stdout
4. Bei einem Fehler schreibt das Plugin auf stderr und beendet sich mit einem Status ungleich Null

### Minimales Info-Plugin-Skelett

```rust
use xfetch_plugin_api::{
    read_info_plugin_args_or_default,
    write_info_lines,
};

#[derive(Debug, Default, serde::Deserialize)]
struct PluginArgs {}

fn main() {
    let _args = match read_info_plugin_args_or_default::<PluginArgs>() {
        Ok(value) => value,
        Err(err) => {
            eprintln!("{}", err);
            std::process::exit(1);
        }
    };

    let lines = vec!["Hello from plugin".to_string()];

    if let Err(err) = write_info_lines(lines) {
        eprintln!("{}", err);
        std::process::exit(1);
    }
}
```

### Cargo.toml für Plugins

```toml
[package]
name = "xfetch-plugin-my-plugin"
version = "0.1.0"
edition = "2024"

[dependencies]
serde = { version = "1", features = ["derive"] }
serde_json = "1"
xfetch-plugin-api = "0.3.3"
```

### Plugin-Standards

- Den gesamten Code und die Dokumentation in Englisch verfassen
- Das gemeinsame `xfetch-plugin-api`-Crate (crates.io) für Protokolltypen verwenden
- Fehler explizit behandeln -- auf stderr schreiben und mit Status ungleich Null beenden
- Keine Anzeige- oder Terminalbibliotheken verwenden (der Kern übernimmt das Rendering)
- Plugins auf eine einzige Verantwortung konzentrieren
- Abhängigkeiten minimieren
- Netzwerk- oder E/A-Fehler elegant mit informativen Meldungen behandeln

## Pull-Request-Prozess

1. Forken Sie das Repository und erstellen Sie einen Feature-Branch vom aktuellen `dev`
2. Implementieren Sie Ihre Änderungen gemäß den Codierungsstandards
3. Stellen Sie sicher, dass `cargo build --release` erfolgreich ist
4. Fügen Sie Tests für neue Funktionen hinzu
5. Führen Sie `cargo test` und `cargo clippy --all-targets -- -D warnings` aus
6. Reichen Sie einen Pull-Request gegen `dev` mit einer klaren Beschreibung Ihrer Änderungen ein

## Tests

### Testkategorien

| Kategorie | Ort | Beschreibung |
|----------|----------|-------------|
| Unit-Tests | Neben Modulen (`tests.rs` / `tests/`) | Tests für einzelne Funktionen |
| CLI-Integrationstests | `tests/` (`cli.rs`, `share_mode.rs`) | End-to-End-Checks mit isoliertem HOME/XDG |
| Hilfe-Snapshots | `tests/help_snapshots.rs`, `tests/snapshots/` | Hilfe- und deterministische Ausgabeverträge |
| Plugin-Protokoll-Tests | `xfetch-cli/api`-Repository | Serialisierungs- und Validierungstests |

### Vorhandene Testabdeckung

- Cache-System: set/get, Ablauf, fehlende Schlüssel, Bereinigung
- Konfigurations-Parsing: Modulbaum, Injektionsprävention
- Layout-Rendering: klassisch, side-block, Baum, leere Fälle
- Logo-Laden: Standard-Logo, Pfaderweiterung
- Info-Module: Hostname, Akku, GPU, Pakete, OS, Kernel, Uptime, Datum/Uhrzeit, Benutzer, Desktop, erweiterte Probes
- Plugin-System: Benennung, Binary-Erkennung, Kandidatenverzeichnisse

## Sicherheit

- Melden Sie Sicherheitslücken an `x@xscriptor.com`
- Antwortziel: innerhalb von 7 Tagen
- Legen Sie keine Geheimnisse oder Token in Plugin-Argumenten in der Versionskontrolle offen
- Verwenden Sie Umgebungsvariablen oder sichere Konfiguration für sensible Daten

## Lizenz

Der xfetch-Kern ist unter GPL-3.0-only lizenziert. Mit Ihrem Beitrag stimmen Sie zu, dass Ihre Beiträge zum Kern unter GPL-3.0-only lizenziert werden. Addons von Drittanbietern können ihre eigenen Lizenzen unter der Addon-Ausnahme verwenden.
