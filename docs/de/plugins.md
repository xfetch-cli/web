# Plugins

xfetch hat ein Plugin-System, das die Erweiterung der Funktionalität durch eigenständige ausführbare Programme ermoglicht. Plugins kommunizieren mit dem Kern über ein JSON-Protokoll über stdin/stdout.

## Architektur-Ubersicht

Plugins sind eigenständige ausführbare Programme namens `xfetch-plugin-<name>` (oder `xfetch-plugin-<name>.exe` unter Windows). Sie werden als untergeordnete Prozesse vom xfetch-Kern gestartet.

```
xfetch core  --->  stdin (JSON request)     --->  plugin process
xfetch core  <---  stdout (JSON response)   <---  plugin process
xfetch core  <---  stderr (error messages)  <---  plugin process
```

### Plugin-Arten

Es gibt zwei Arten von Plugins:

| Art | Identifikator | Zweck |
|------|------------|---------|
| Logo-Animation | `logo_animation` | Animiert ASCII-Logos mit Farbeffekten |
| Info-Anbieter | `info_provider` | Gibt System- oder externe Informationszeilen zurück |

## JSON-Drahtprotokoll

**Protokollversion:** 1

### Info-Anbieter-Protokoll

Anfrage:

```json
{
    "version": 1,
    "kind": "info_provider",
    "args": {
        "username": "xscriptor",
        "max_lines": 3
    }
}
```

Das Feld `args` enthält pluginspezifische Argumente aus der Konfiguration. Wenn keine Argumente konfiguriert sind, ist `args` `null`.

Antwort:

```json
{
    "lines": [
        "\uf09b X (@xscriptor)",
        "\uf005 114 stars",
        "\uf441 33 repos"
    ]
}
```

### Logo-Animation-Protokoll

Anfrage:

```json
{
    "version": 1,
    "kind": "logo_animation",
    "lines": [
        "  __  __",
        "  \\ \\/ /",
        "   \\  /"
    ],
    "frames": [
        ["frame 1 line 1", "frame 1 line 2"],
        ["frame 2 line 1", "frame 2 line 2"]
    ],
    "args": {
        "fps": 12,
        "duration_ms": 1200,
        "loop": false,
        "style": "sweep"
    }
}
```

Das Feld `lines` enthält das aktuelle ASCII-Logo. Das Feld `frames` enthält optionale vorab geladene Frame-Sets. Das Feld `args` enthält Animationsparameter.

Antwort:

```json
{
    "frames": [
        {
            "delay_ms": 83,
            "lines": ["\u001b[31mcolored line\u001b[0m", "\u001b[32mnext line\u001b[0m"]
        }
    ]
}
```

Jeder Frame hat einen `delay_ms` (wie lange der Frame angezeigt wird) und `lines` (den Frame-Inhalt, moglicherweise mit ANSI-Escape-Codes fur Farben).

### Admin-Operationen

Anfragen können `operation: "apply"` (Standard) oder `operation: "describe"` sowie ein optionales `admin`-Objekt tragen. Im `describe`-Modus gibt ein Plugin Metadaten (`name`, `version`, `kind`, `description` und optional `options`) statt Fetch-Ausgabe zurück; mit `xfetch-plugin-api` 0.3.2+ gebaute Plugins beantworten dies automatisch über die `read_*_request`-Helfer. Anfragen ohne diese Felder funktionieren unverändert.

### Fehlerbehandlung

Plugins müssen Fehlermeldungen auf stderr schreiben und bei Fehlern mit einem Statuscode ungleich Null beenden.

## Plugin-Erkennung

Bei der Ausfuhrung eines Plugins durchsucht xfetch das Binary in dieser Reihenfolge:

1. **Expliziter Pfad:** Wenn der Plugin-Name einen Pfadtrenner enthält, wird er als direkter Dateipfad verwendet
2. **PATH:** Durchsucht `$PATH` nach `xfetch-plugin-<name>`
3. **Benutzer-Plugin-Verzeichnis:** `~/.config/xfetch/plugins/` (Linux/macOS) oder `%APPDATA%/xfetch/plugins/` (Windows)
4. **Workspace-Zielverzeichnisse:** Verschiedene Pfade relativ zum aktuellen Arbeitsverzeichnis, einschließlich `./plugins/<name>/target/release/`
5. **Entwicklungsverzeichnisse:** Durchsucht übergeordnete Verzeichnisse fur Entwicklungssetups

## Plugin-Installation

```bash
# Aus einem lokalen Verzeichnis installieren
xfetch plugin install ./my-plugin

# Aus dem offiziellen Plugin-Repository installieren
xfetch plugin install animate-logo

# Aus einem benutzerdefinierten Git-Repository installieren
xfetch plugin install my-plugin --repo https://github.com/user/plugins.git
```

### Installationsprozess

1. Wenn der Plugin-Name ein lokaler Pfad ist, diesen direkt verwenden.
2. Andernfalls lokal in `./<name>/`, `./plugins/<name>/` oder `./plugins/plugins/<name>/` suchen (`XFETCH_PLUGIN_DEV_DIR` fügt ein weiteres Entwicklungsverzeichnis hinzu).
3. Bei einem Katalognamen laden Remote-Installationen zuerst das veröffentlichte Prebuilt-Artefakt herunter: Wasm-Plugins pinnen `artifact_url` + `sha256` im Manifest, native Plugins veröffentlichen pro Target eine URL und einen SHA-256-Digest in `xfetch-artifacts.json`. Ein frisches System braucht weder Git noch eine Rust-Toolchain.
4. Gibt es kein Artefakt für die Plattform oder wird `--source` übergeben, wird das Plugin-Repository geklont (`https://github.com/xfetch-cli/plugins.git` standardmäßig), mit `cargo build --release` gebaut und das Binary nach `~/.config/xfetch/plugins/xfetch-plugin-<name>` kopiert.
5. `--prebuilt` verlangt ein veröffentlichtes Artefakt (schlägt fehl statt auf einen Build zurückzufallen), `--sha256 <64-hex-digest>` pinnt ein direktes/entferntes Wasm-Artefakt aus einer unabhängigen Quelle, `--all` installiert alle Katalogeinträge (läuft nach Einzelfehlern weiter und gibt eine Zusammenfassung aus) und `--force` installiert vorhandene Einträge neu.

Eigene Repositories ohne veröffentlichte Artefakte behalten den Quellcode-Build-Weg. Der Katalog (`index.json`) lässt sich mit `XFETCH_PLUGIN_INDEX` überschreiben, und `--offline` blockiert Katalog- und Remote-Installationen. Die vereinheitlichte Form `xfetch addon plugin <action>` akzeptiert dieselben Aktionen.

### Plugin-Verwaltung

```bash
# Installierte Plugins auflisten
xfetch plugin list

# Ein Plugin entfernen
xfetch plugin remove animate-logo
```

### Addon-Lebenszyklus

Jede Installation schreibt ein `.install.json`-Receipt neben das Plugin mit installierter Version, Quelle, Repository, Pfad, Katalogreferenz, SDK-Version und SHA-256 des Artefakts. Dieselben Aktionen gelten für Plugins, Effekte, Erweiterungen und Command-Addons.

```bash
xfetch plugin update --all --check   # verfügbare Updates melden
xfetch plugin update <name>          # mit der aufgezeichneten Methode aktualisieren
xfetch plugin update --source <name> # aus der aufgezeichneten Quelle neu bauen
xfetch plugin rollback <name>        # vorheriges Artefakt wiederherstellen
xfetch plugin install --all --force  # jeden Katalogeintrag installieren, vorhandene neu installieren
xfetch plugin info <name>            # Fähigkeiten, Limits und Config-Snippet
xfetch plugin search banner          # Remote-Katalog durchsuchen
xfetch plugin available              # den gesamten Katalog auflisten
xfetch plugin list --verbose         # installierte Addons mit Details
```

Updates bevorzugen das veröffentlichte Prebuilt-Artefakt und bewahren das vorherige Binary als `.bak` für Rollback auf; `--prebuilt` verlangt ein Artefakt und `--source` baut aus der aufgezeichneten Quelle neu. Kataloge können optionale Felder `repo`, `ref`, `sdk_version` und `min_xfetch_version` deklarieren. Jede Aktion akzeptiert `--json` mit `schema_version: 1`.

## Offizielle Plugins

Jedes Plugin hat eine eigene Referenzseite mit vollständigen Konfigurationsdetails, Argumenten und Ausgabebeispielen.

| Plugin | Art | Beschreibung |
|--------|------|-------------|
| [animate-logo](plugins/animate-logo) | `logo_animation` | Animierte ASCII-Logos mit Farbeffekten (sweep, wave, rainbow, sparkle, breathing, frame) |
| [banner](plugins/banner) | `logo_animation` | Chinesisch/japanisches Sprichwort-Banner unter oder über dem ASCII-Logo |
| [banner-text](plugins/banner-text) | `info_provider` | Textzeilen aus einer Datei oder einem Literal-Argument; funktioniert mit Bildlogos |
| [docker](plugins/docker) | `info_provider` | Docker-Container-Statistiken (total, running, paused, stopped) |
| [gauges](plugins/gauges) | `info_provider` | Speicher, Swap, Disk und Akku als Text-Fortschrittsbalken |
| [github-stats](plugins/github-stats) | `info_provider` | GitHub-Profilstatistiken (stars, repos, PRs, issues, followers) |
| [langs](plugins/langs) | `info_provider` | Sprachen eines GitHub-Repositories oder Owners/Orgs mit Markenfarben |
| [music-player](plugins/music-player) | `info_provider` | Aktuelle Musikwiedergabe von MPD und/oder Spotify |
| [weather](plugins/weather) | `info_provider` | Aktuelles Wetter über wttr.in (Zustand, Temp, Wind, Luftfeuchtigkeit) |
| [timezone](plugins/timezone) | `info_provider` | Ortszeit, Datum, Zeitzonenname und UTC-Offset |
| [user-info](plugins/user-info) | `info_provider` | Benutzerkontoinformationen (UID, GID, Home, Shell, Gruppen) |
| [display-resolution](plugins/display-resolution) | `info_provider` | Monitorauflösung und Bildwiederholfrequenz (plattformübergreifend) |
| [theme-detection](plugins/theme-detection) | `info_provider` | Desktop-Theme-Erkennung (GTK, KDE Plasma) |
| [theme-manager](plugins/theme-manager) | `info_provider` | Theme-Registry-Browser und Installer |
| [chocolatey](plugins/chocolatey) | `info_provider` | Chocolatey-Paketzahl (Windows) |
| [temperature](plugins/temperature) | `info_provider` | CPU/SoC-Temperatur aus den thermischen Zonen des Kernels |

### WebAssembly-Plugins

Die folgenden Referenz-Plugins sind nach WebAssembly kompiliert und laufen in
einer Sandbox mit im Manifest deklarierten Fähigkeiten:

| Plugin | Sprache | Beschreibung |
|--------|---------|--------------|
| `wasm-crypto` | Rust | Krypto-Spotpreise über die erlaubte Coinbase-API |
| `wasm-ip-geo` | Python-Komponente | Öffentliche IP, Standort, Netzwerk und Zeitzone über ipapi.co |
| `wasm-pacman` | Go | Repository- und AUR-Paketzahlen über erlaubtes `pacman` |
| `wasm-proc` | C | Load Average, Uptime und Speicher aus einem schreibgeschützten `/proc` |

WebAssembly-Unterstützung ist nicht in das Kern-Binary gelinkt: Sie lebt in der optionalen `wasm`-Schicht aus `xfetch-layers/wasm`. Installiere sie einmal mit `xfetch install wasm` (oder `xfetch layer install wasm`), bevor du `.wasm`-Addons installierst oder ausführst; ohne die Schicht melden Wasm-Plugins einen Installationshinweis. Native Plugins sind nicht betroffen und brauchen sie nicht.

Wasm-Gäste nutzen dasselbe JSON-Protokoll und unterstützen Host-Aufrufe
(HTTP, Prozesse, Dateien, Umgebung) sowie Limits pro Gast. Die Referenz für
[WebAssembly-Gäste](wasm.md) beschreibt die Gastformen, Manifeste und die
`xfetch wasm`-Werkzeuge, die nach der Installation der Schicht verfügbar sind.

### Command-Addons

Command-Addons erweitern die xfetch-CLI um neue Unterbefehle. Sie nutzen denselben Install-, Update-, Rollback-, List-, Info-, Search- und Remove-Lebenszyklus und laufen bei Bedarf:

```bash
xfetch command install github
xfetch run github -- rust-lang/rust
xfetch --json run github -- rust-lang/rust
xfetch --layout right run github --render -- rust-lang/rust
```

Offizielle Command-Addons liegen in `xfetch-cli/commands`; der Katalog ist unter `main/index.json` (`XFETCH_COMMAND_INDEX` überschreibt ihn). `--offline` blockiert Katalog und Remote-Installationen. Siehe [CLI-Referenz](cli.md).

## Eigene Plugins schreiben

### Binary-Namenskonvention

```
xfetch-plugin-<name>          (Linux/macOS)
xfetch-plugin-<name>.exe     (Windows)
```

### Minimales Plugin-Skelett (Rust)

```toml
[package]
name = "xfetch-plugin-my-plugin"
version = "0.1.0"
edition = "2024"

[dependencies]
serde = { version = "1", features = ["derive"] }
serde_json = "1"
xfetch-plugin-api = "0.3"
```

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

    if let Err(err) = write_info_lines(vec!["Hello from plugin".to_string()]) {
        eprintln!("{}", err);
        std::process::exit(1);
    }
}
```

### Plugins testen

```bash
# Ein Info-Plugin testen
echo '{"version":1,"kind":"info_provider","args":null}' \
  | ./target/release/xfetch-plugin-my-plugin

# Ein Logo-Animation-Plugin testen
echo '{"version":1,"kind":"logo_animation","lines":["hello"],"args":{"fps":12}}' \
  | ./target/release/xfetch-plugin-my-plugin
```

### Plugin-API-Crate

Das `xfetch-plugin-api`-Crate (Quelle unter `github.com/xfetch-cli/api`) bietet alle Typen und Helfer, die für die Plugin-Entwicklung benötigt werden:

- **Protokolltypen:** `AnimationFrame`, `EmptyArgs`, `InfoPluginRequest`, `InfoPluginResponse`, `LogoAnimationArgs`, `LogoAnimationRequest`, `LogoAnimationResponse`, `PluginKind`
- **Einstiegspunkt-Helfer:** `read_logo_animation_request()`, `read_info_plugin_request()`, `read_info_plugin_args_or_default()`, `write_logo_animation_frames()`, `write_info_lines()`
- **IO-Helfer:** `read_json_from_stdin()`, `write_json_to_stdout()`
- **Timeout-Helfer:** `with_timeout()` und der `TimedOut`-Fehler — führen die Plugin-Arbeit mit einem Zeitbudget aus und antworten elegant, wenn es abläuft
- **Fehlertypen:** `PluginApiError`-Enum mit Varianten für Io, Serialize, Deserialize, InvalidProtocolVersion, InvalidPluginKind, InvalidArgs, EmptyAnimationFrames

Die optionale Konfigurationsoption `timeout_secs` gilt für `info_plugins`, `logo_animation` und `config_providers` als Sicherheitsnetz in Sekunden: Der Kern beendet den Plugin-Prozess, wenn er länger läuft, während das eigene `with_timeout`-Budget des Plugins die primäre Kontrolle ist.

### Richtlinien

- Plugins auf eine einzige Verantwortung konzentrieren
- Fehler auf stderr schreiben und mit Status ungleich Null beenden
- Keine Anzeige- oder Terminalbibliotheken verwenden (der Kern übernimmt das Rendering)
- Abhängigkeiten minimieren
- Das gemeinsame `xfetch-plugin-api`-Crate für Protokolltypen verwenden
- Netzwerk- oder E/A-Fehler elegant behandeln
