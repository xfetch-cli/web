# Effekte

Intro-Effekte animieren die Inhaltszeilen beim Start des Fetch. Statt das Ergebnis sofort auszugeben, transformiert ein Effekt jede Zeile von einem verschlüsselten Zustand in seinen endgültigen Text über eine kurze Dauer.

## Architektur im Überblick

Effekte sind eigenständige ausführbare Dateien mit dem Namen `xfetch-effect-<name>` (bzw. `xfetch-effect-<name>.exe` unter Windows). Sie erhalten die gerenderten Inhaltszeilen vom xfetch-Kern und geben eine Folge von Frames zurück.

```
xfetch core  --->  stdin (JSON request)     --->  effect process
xfetch core  <---  stdout (JSON response)   <---  effect process
```

Effekte sind **optional**: Wenn die konfigurierte Effekt-Datei fehlt oder fehlschlägt, rendert xfetch die Ausgabe normal — nichts bricht ab.

## Installation

```bash
# Aus dem offiziellen Effekt-Repository installieren
xfetch effects install decrypt

# Aus einem lokalen Verzeichnis installieren
xfetch effects install ./my-effect

# Aus einem benutzerdefinierten Git-Repository installieren
xfetch effects install my-effect --repo https://github.com/user/effects.git

# Installierte Effekte auflisten
xfetch effects list

# Einen Effekt entfernen
xfetch effects remove glitch
```

Installierte Effekte liegen in `~/.config/xfetch/effects/` (bzw. `%APPDATA%\xfetch\effects\` unter Windows). Das Standard-Repository ist `https://github.com/xfetch-cli/effects.git`, überschreibbar mit `XFETCH_EFFECT_REPO`; der Katalog (`index.json`) lässt sich mit `XFETCH_EFFECT_INDEX` überschreiben. Remote-Installationen per Name laden zuerst das veröffentlichte Prebuilt-Artefakt herunter — Wasm-Effekte pinnen `artifact_url` + `sha256` in ihrem Manifest; native Effekte veröffentlichen URLs und SHA-256-Digests pro Target in `xfetch-artifacts.json` — daher ist keine Rust-Toolchain nötig. Gibt es kein Artefakt für die Plattform oder wird `--source` verwendet, klont xfetch das Repository und baut mit `cargo build --release`. `--prebuilt` verlangt ein veröffentlichtes Artefakt und `--sha256 <64-hex-digest>` pinnt ein direktes oder entferntes Wasm-Artefakt aus einer unabhängigen Quelle.

```bash
xfetch effects install --all          # läuft nach Einzelfehlern weiter und gibt eine Zusammenfassung aus
```

### Addon-Lebenszyklus

Installationen schreiben ein `.install.json`-Receipt mit Version, Quelle, Repository, Pfad, SDK-Version und SHA-256 des Artefakts und bewahren das vorherige Artefakt als `.bak` für Rollback auf. Updates bevorzugen das Prebuilt-Artefakt; `--prebuilt` verlangt ein Artefakt und `--source` baut aus der aufgezeichneten Quelle neu. `--offline` blockiert Katalog- und Remote-Installationen, und die vereinheitlichte Form `xfetch addon effect <action>` akzeptiert dieselben Aktionen.

```bash
xfetch effects update --all --check
xfetch effects update <name>
xfetch effects update --source <name>
xfetch effects rollback <name>
xfetch effects install --all --force
xfetch effects info <name>
xfetch effects search <query>
xfetch effects available
xfetch effects list --verbose
```

Kataloge können `repo`, `ref`, `sdk_version` und `min_xfetch_version` deklarieren. Jede Aktion akzeptiert `--json`.

## Konfiguration

Der Konfigurationsschlüssel `effects` akzeptiert einen einzelnen Effekt oder eine Liste von Effekten, die in Folge abgespielt werden:

```jsonc
{
    "effects": {
        "plugin": "decrypt",
        "duration_ms": 1500,
        "fps": 30
    }
}
```

Mehrere Effekte spielen nacheinander:

```jsonc
{
    "effects": [
        {
            "plugin": "glitch",
            "duration_ms": 800,
            "fps": 30
        },
        {
            "plugin": "decrypt",
            "duration_ms": 1500,
            "fps": 30
        }
    ]
}
```

### Felder

| Feld | Typ | Beschreibung |
|------|-----|--------------|
| `plugin` | `string` | Effektname (installiert als `xfetch-effect-<name>`) |
| `style` | `string` oder `null` | Effekt-spezifischer Stilhinweis |
| `duration_ms` | `number` oder `null` | Gesamtdauer der Animation in Millisekunden |
| `fps` | `number` oder `null` | Bilder pro Sekunde |
| `args` | `object` oder `null` | Freie effektspezifische Argumente |
| `timeout_secs` | `number` oder `null` | Sicherheitsnetz in Sekunden: Der Kern beendet den Effektprozess, wenn er länger läuft. Ohne Angabe gilt der 30-s-Standard; `0` deaktiviert das Limit |

## JSON-Drahtprotokoll

**Protokollversion:** 1

### Anfrage (stdin)

```json
{
    "version": 1,
    "kind": "effect",
    "lines": [
        "os: Arch Linux x86_64",
        "kernel: 6.6.87.2-arch1-1"
    ],
    "args": {
        "style": null,
        "duration_ms": 1500,
        "fps": 30,
        "args": null
    }
}
```

Das Feld `lines` enthält die gerenderten Inhaltszeilen (Icon + Wert pro Zeile), die der Effekt transformiert. Das Feld `args` trägt die Parameter des Effekts.

### Antwort (stdout)

```json
{
    "frames": [
        {
            "delay_ms": 33,
            "lines": ["scrambled line 1", "scrambled line 2"]
        },
        {
            "delay_ms": 33,
            "lines": ["os: Arch Linux x86_64", "kernel: 6.6.87.2-arch1-1"]
        }
    ]
}
```

Jeder Frame hat ein `delay_ms` (wie lange er angezeigt wird) und `lines` (den Frame-Inhalt). Die Antwort muss nicht leer sein, und der letzte Frame sollte den ursprünglichen endgültigen Inhalt erreichen — der Kern stabilisiert sich nach dem Abspielen exakt auf den finalen Inhalt.

Admin-`describe`-Anfragen werden automatisch von `xfetch-effect-api` 0.3.2+ über `read_effect_request()` beantwortet und liefern Metadaten (`name`, `version`, `kind`, `description`, optional `options`) statt Frames.

### Fehlerbehandlung

Effekte müssen Fehler auf stderr schreiben und mit einem Nicht-Null-Statuscode enden. xfetch überspringt den Effekt und rendert die normale Ausgabe, wenn ein Fehler auftritt.

## Offizielle Effekte

| Effekt | Beschreibung |
|--------|--------------|
| [decrypt](effects/decrypt) | Deckt jede Zeile von verschlüsselten Glyphen zum echten Text auf (sanftes Decodieren). Standard: `duration_ms` 1500, `fps` 30. |
| [glitch](effects/glitch) | Ruckartiges verschlüsseltes Flackern mit Korruptionsausbrüchen, horizontalen Streifen und fallengelassenen Zeilen. Standard: `duration_ms` 800, `fps` 30. Erhält ANSI-Escape-Sequenzen intakt. |

### WebAssembly-Effekte

WebAssembly-Unterstützung ist nicht in das Kern-Binary gelinkt: Sie lebt in der optionalen `wasm`-Schicht aus `xfetch-layers/wasm`. Installiere sie einmal mit `xfetch install wasm` (oder `xfetch layer install wasm`), bevor du Wasm-Effekte installierst oder ausführst; ohne die Schicht melden Wasm-Effekte einen Installationshinweis. Native Effekte sind nicht betroffen und brauchen sie nicht.

[wasm-matrix](effects/wasm-matrix) (Rust) und
[wasm-python-pulse](effects/wasm-python-pulse) (Python-Komponente) sind
WebAssembly-Effekte, die Frames genau wie die nativen erzeugen; ihre
Manifeste deklarieren die Laufzeitlimits. Siehe [WebAssembly-Gäste](wasm) und
die [Effekte-Repo-Doku](https://github.com/xfetch-cli/effects/tree/main/docs).

## Eigene Effekte schreiben

### Benennungskonvention der Binärdatei

```
xfetch-effect-<name>          (Linux/macOS)
xfetch-effect-<name>.exe     (Windows)
```

### Minimales Effekt-Gerüst (Rust)

```toml
[package]
name = "xfetch-effect-my-effect"
version = "0.1.0"
edition = "2024"

[dependencies]
serde_json = "1"
xfetch-effect-api = "0.3"
```

```rust
use xfetch_effect_api::{read_effect_request, write_effect_frames, EffectFrame};

fn main() {
    let request = match read_effect_request() {
        Ok(value) => value,
        Err(err) => {
            eprintln!("{}", err);
            std::process::exit(1);
        }
    };

    let duration_ms = request.args.duration_ms.unwrap_or(1000).max(1);
    let fps = request.args.fps.unwrap_or(30).max(1);
    let frame_count = ((duration_ms * fps) / 1000).max(1);
    let frame_delay = (1000.0 / fps as f64) as u64;

    let mut frames = Vec::with_capacity(frame_count as usize + 1);
    for i in 0..=frame_count {
        let progress = i as f64 / frame_count as f64;
        let lines: Vec<String> = request.lines.iter()
            .map(|line| reveal(line, progress, i))
            .collect();
        frames.push(EffectFrame::new(frame_delay, lines));
    }

    if let Err(err) = write_effect_frames(&frames) {
        eprintln!("{}", err);
        std::process::exit(1);
    }
}
```

### Effekt-API-Crate

Das Crate `xfetch-effect-api` (Quellcode unter `github.com/xfetch-cli/api`) bietet die Protokolltypen und Helfer:

- **Protokolltypen:** `EffectArgs`, `EffectFrame`, `EffectRequest`, `EffectResponse`, `KIND_EFFECT`
- **Einstiegspunkt-Helfer:** `read_effect_request()`, `write_effect_frames()`
- **Argument-Parsing:** `EffectArgs::parse_args()` und `EffectArgs::parse_args_or_default()`
- **Timeout-Helfer:** `with_timeout()` und der `TimedOut`-Fehler

Das gemeinsame Crate `xfetch-effects-lib` bietet ANSI-sichere Helfer (`SCRAMBLE_GLYPHS`, `tokenize`, `reveal`, ...), damit Effekte Text verschlüsseln und aufdecken können, ohne Terminal-Escape-Sequenzen zu brechen.

### Richtlinien

- Halten Sie Effekte auf einen einzigen visuellen Stil fokussiert
- Schreiben Sie Fehler auf stderr und enden Sie mit Nicht-Null-Status
- Geben Sie ein nicht leeres `frames`-Array zurück, dessen letzter Frame dem finalen Inhalt entspricht
- Bewahren Sie ANSI-Escape-Sequenzen über die Frames hinweg
- Behandeln Sie Timeouts elegant mit `with_timeout()`
