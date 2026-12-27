# Architektur und Vertrag

## Prozessfluss

### Befehlsfluss

```text
main.rs
  -> cli::Cli::parse()
  -> cli::dispatch::run()
     -> settings::init()
     -> overrides::validate()  (keine Konfiguration geladen)
     -> Commands::External(argv)
     -> cli::layer_cmd::run(argv)
        -> layers::find_layer_binary(name)
        -> layers::run_layer_command(name, args)
           -> LayerRequest bauen
           -> native: Prozess mit argv + JSON-stdin starten
           -> wasm: an installierten Runtime-Layer delegieren (xfetch-runtime/1)
           -> LayerResponse parsen
        -> stdout / stderr ausgeben
        -> exit_code weitergeben
```

Der externe Dispatch lädt die Konfiguration nicht, es sei denn, die Antwort
verlangt `render: true`. Er führt jedoch die normalen CLI-Einstellungen und die
Argumentvalidierung aus.

### Fetch-Hook-Fluss

```text
cli::fetch::run()
  -> ctx.load_config()
     -> Defaults -> Datei -> Theme -> Config-Provider -> CLI-Overrides
  -> layers::run_pre_fetch_hooks(&mut config)
     -> jeder konfigurierte pre_fetch-Layer in Reihenfolge
        -> LayerRequest { operation: "pre_fetch", config }
        -> LayerResponse { config }
        -> als Config validieren; bei Erfolg ersetzen
  -> Info::with_config(&config)
  -> ui::draw(&info, &config)
     -> Inhaltszeilen rendern
     -> ANSI entfernen, wenn no_color
     -> layers::run_post_render_hooks(config, lines)
        -> jeder konfigurierte post_render-Layer in Reihenfolge
           -> LayerRequest { operation: "post_render", lines }
           -> LayerResponse { lines }
           -> bei Erfolg ersetzen
     -> Effekte / Logo-Animation / Ausgabe
```

### Hook-Matrix

| Modus | pre_fetch | post_render |
| --- | --- | --- |
| Normaler Text-Fetch | Ja | Ja |
| `--json` | Ja | Nein |
| `--get` | Ja | Nein |
| `--template` / `--format` | Ja | Nein |
| Daemon-Modi | Ja | Nein |
| Live-Daemon-Reload | Ja | Nein |
| `--share` | Nein | Nein |
| TUI-Vorschau | Nein | Nein |
| `xfetch run --render` | Nein | Nein |
| `xfetch <layer>`-Befehl | Nein | Nein |

## Protokollversion und -art

```rust
pub const LAYER_PROTOCOL_VERSION: u32 = 1;
pub const KIND_LAYER: &str = "layer";
```

Anfragen tragen `version: 1` und `kind: "layer"`. Antworten wiederholen
`version` oder `kind` nicht; sie sind reine `LayerResponse`-Objekte.

Das WIT-Paket bleibt bei `xfetch:runtime@0.1.0` und enthält eine
`layer`-World. Wire-Protokoll und Operationen werden durch die
Installationsrichtlinie nicht verändert: vorgebaute native Artefakte,
`--prebuilt`/`--source`, SHA-256-Prüfung und die `xfetch-runtime/1`-Provider-
Delegation sind Core-/Layer-Details, keine neuen Layer-Operationen.

## LayerRequest

```json
{
  "version": 1,
  "kind": "layer",
  "layer": "inventory",
  "operation": "command",
  "command": "inventory",
  "argv": [],
  "cwd": "/home/user/project",
  "env": {
    "XFETCH_LAYER": "inventory",
    "XFETCH_LAYER_OPERATION": "command",
    "XFETCH_LAYER_COMMAND": "inventory",
    "XFETCH_VERSION": "1.0.5"
  },
  "args": null,
  "config": null,
  "lines": null,
  "admin": null
}
```

| Feld | Typ | Erforderlich | Hinweise |
| --- | --- | --- | --- |
| `version` | integer | Ja | Muss `1` sein; standardmäßig `1` beim Deserialisieren |
| `kind` | string | Ja | Muss `"layer"` sein; standardmäßig `"layer"` |
| `layer` | string | In der Praxis ja | Installierter Layer-Name |
| `operation` | string | Nein | `command` (Standard), `describe`, `pre_fetch`, `post_render` |
| `command` | string | Für Befehle/describe | Befehlsname, den der Nutzer aufgerufen hat |
| `argv` | string array | Für Befehle | Argumente nach dem Layer-Namen |
| `cwd` | string/null | Nein | Arbeitsverzeichnis des Core |
| `env` | object | Nein | XFETCH-Kontextvariablen |
| `args` | beliebiges JSON/null | Nein | Freie Hook-Konfiguration |
| `config` | object/null | Für `pre_fetch` | Vollständig aufgelöste Konfiguration |
| `lines` | string array/null | Für `post_render` | Gerenderte Inhaltszeilen |
| `admin` | object/null | Für `describe` | Vom Core bereitgestellte Metadaten |

### Native argv

Native Layer erhalten die Befehlsargumente als Prozessargumente **und** die
JSON-Anfrage über stdin. Ein nativer Layer kann beide Formen verwenden:

```rust
let args: Vec<String> = std::env::args().skip(1).collect();
let request = xfetch_layer_api::read_layer_request()?;
```

Für `describe` und Hook-Operationen übergibt der Core keine Prozessargumente.

### Umgebungsvariablen

Native Layer erben die Umgebung des Elternprozesses und erhalten diese
zusätzlichen Variablen:

| Variable | Wert |
| --- | --- |
| `XFETCH_LAYER` | Installierter Layer-Name |
| `XFETCH_LAYER_OPERATION` | `command`, `describe`, `pre_fetch` oder `post_render` |
| `XFETCH_LAYER_COMMAND` | Aufgerufener Befehlsname; nur bei der Command-Operation |
| `XFETCH_VERSION` | Laufende Core-Version |

Dieselben Werte sind in `request.env` verfügbar.

### Argument-Zugehörigkeit

Globale xfetch-Flags müssen vor dem Layer-Namen stehen:

```bash
xfetch --json inventory        # Core-JSON-Hülle
xfetch inventory --json        # --json gehört zum Layer
```

Flags nach dem Layer-Namen werden vom Core nicht interpretiert. Ein Layer, der
`--config`, `--json`, `--gen-config` oder Ähnliches akzeptieren will, muss sie
selbst parsen oder ablehnen.

## LayerResponse

```json
{
  "exit_code": 0,
  "stdout": "hello\n",
  "stderr": "",
  "render": false,
  "config": null,
  "lines": null
}
```

| Feld | Typ | Standard | Bedeutung |
| --- | --- | --- | --- |
| `exit_code` | integer | `0` | Befehlsexitstatus |
| `stdout` | string | `""` | Vom Core ausgegebener Text oder JSON |
| `stderr` | string | `""` | Vom Core ausgegebene Diagnose |
| `render` | boolean | `false` | `stdout` durch Layout und Logo rendern |
| `config` | object/null | `null` | Ersatzkonfiguration für `pre_fetch` |
| `lines` | string array/null | `null` | Ersatzzeilen für `post_render` |

Die Antwort ist immer JSON. Es gibt keinen Klartext-Fallback. Ein Layer, der
rohen Text statt einer `LayerResponse` ausgibt, wird mit einem Addon-Fehler
abgelehnt.

### Befehlsausgaberegeln

- Der Core gibt `stdout` exakt aus und ergänzt einen Zeilenumbruch, wenn keiner
  vorhanden ist.
- Der Core gibt `stderr` nach stderr aus.
- `exit_code != 0` wird zum xfetch-Exit-Code.
- Mit globalem `--json` gibt der Core aus:

```json
{
  "schema_version": 1,
  "layer": "inventory",
  "args": [],
  "exit_code": 0,
  "stdout": "",
  "stderr": "",
  "render": false
}
```

und gibt weiterhin einen Exit-Code ungleich null weiter.

### render

```json
{
  "exit_code": 0,
  "stdout": "repo: owner/repo\nauthor: owner\n",
  "stderr": "",
  "render": true
}
```

`render: true` schickt die `stdout`-Zeilen mit der aktuellen Konfiguration
durch das konfigurierte Layout und Logo. Es führt Config-Provider aus, aber
keine Layer-Fetch-Hooks.

## Operationen

### command

Standardoperation. Der Core ruft den Layer als CLI-Befehl auf.

Auszug aus der Anfrage:

```json
{
  "operation": "command",
  "command": "inventory",
  "argv": ["sign", "report.json", "--key", "key"]
}
```

Antwort: `stdout`, `stderr`, `exit_code`, `render`.

### describe

Der Core fragt Metadaten ab. Dies wird von `xfetch layer info` und der TUI
verwendet.

Anfrage:

```json
{
  "operation": "describe",
  "command": "inventory",
  "admin": {
    "name": "inventory",
    "version": "0.1.0",
    "description": "Verifiable offline inventory reports"
  }
}
```

Die Antwort ist eine `LayerDescription`, keine `LayerResponse`:

```json
{
  "name": "inventory",
  "version": "0.1.0",
  "kind": "layer",
  "description": "Verifiable offline inventory reports",
  "usage": "xfetch inventory",
  "commands": [
    {
      "name": "inventory",
      "description": "Collect a local report",
      "usage": "xfetch inventory"
    }
  ],
  "hooks": [],
  "options": ["json"]
}
```

Das Rust-SDK kann dies automatisch aus den `admin`-Metadaten über
`read_layer_request()` oder das Makro `describe_if_requested!` beantworten.
Layer, die eine reichere Beschreibung benötigen, behandeln `describe` selbst
mit `parse_layer_request()`.

### pre_fetch

Läuft nach Defaults, Datei, Theme, Config-Providern und CLI-Overrides, vor
Probes und Rendering.

Anfrage:

```json
{
  "operation": "pre_fetch",
  "layer": "dev-context",
  "args": { "profile": "work" },
  "config": { "layout": "section", "modules": ["os", "kernel"] }
}
```

Antwort:

```json
{
  "exit_code": 0,
  "config": { "layout": "minimal", "modules": ["os"] }
}
```

Die zurückgegebene `config` wird als vollständige `Config` geparst. Fehlende
Felder erhalten ihre serde-Standardwerte. Der Core bewahrt:

- die `layers`-Liste des Nutzers;
- `no_color` aus `--no-color` / `--color never`;
- `disable_ip_fetching: Some(true)` aus `--offline`;
- `disable_cache: Some(true)` aus `--no-cache`.

Dies verhindert, dass ein Layer sich selbst deaktiviert oder Netzwerkzugriff
wieder aktiviert, den der Nutzer deaktiviert hat.

### post_render

Läuft nach dem Rendern der Inhalte und dem Entfernen der Farben, vor Effekten
und Ausgabe.

Anfrage:

```json
{
  "operation": "post_render",
  "layer": "dev-decorate",
  "args": { "style": "compact" },
  "lines": ["os: Linux", "cpu: ..."]
}
```

Antwort:

```json
{
  "exit_code": 0,
  "lines": ["os: Linux", "cpu: ...", "layer: dev"]
}
```

Die Rückgabe von `lines: null` lässt den Inhalt unverändert. Die Rückgabe eines
leeren Arrays gibt keine Inhaltszeilen aus.

## Fehlerbehandlung

| Fehler | Verhalten |
| --- | --- |
| Layer nicht gefunden | `unknown command or layer`, Exit-Code `7` |
| Native Binärdatei nicht ausführbar | Addon-Fehler mit dem Pfad |
| Ungültige JSON-Antwort | Addon-Fehler, Exit-Code `5` |
| `exit_code` ungleich null | Wird als xfetch-Exit-Code weitergegeben |
| Hook liefert ungültiges JSON | Warnung, Hook übersprungen |
| Hook endet mit Exit-Code ungleich null | Warnung, Hook übersprungen |
| Hook liefert ungültige Konfiguration | Warnung, Hook übersprungen |
| Hook-Timeout | Warnung, Hook übersprungen |
| Wasm verweigert Fähigkeit | Host-Fehler, gemeldet als Addon-Fehler oder übersprungener Hook |

## Timeouts

| Laufzeit | Standard | `timeout_secs = 0` | `timeout_secs = N` |
| --- | --- | --- | --- |
| Nativer Befehl | 30 s oder `timeout_ms` des Sidecar-Manifests | Deaktiviert | N Sekunden |
| Wasm-Befehl | `timeout_ms` des Manifests oder 30 s ohne Manifest | Manifest-Regel | Manifest-Regel |
| Nativer Hook | 30 s | Deaktiviert | N Sekunden |
| Wasm-Hook | `timeout_ms` des Manifests | Manifest-Regel | Manifest-Regel; Konfigurationswert wird ignoriert |

Native Timeouts beenden den Prozessbaum. Wasm-Timeouts verwenden die
Epoch-Unterbrechung von wasmtime.

## Konfigurationsmodell

Die `Config`-Struktur erhält:

```rust
pub layers: Vec<LayerConfig>,
```

```rust
pub struct LayerConfig {
    pub layer: String,
    pub hooks: Vec<LayerHook>,
    pub args: Option<serde_json::Value>,
    pub timeout_secs: Option<u64>,
}

pub enum LayerHook {
    PreFetch,
    PostRender,
}
```

JSONC-Form:

```jsonc
{
  "layers": [
    {
      "layer": "dev-context",
      "hooks": ["pre_fetch"],
      "args": { "profile": "work" },
      "timeout_secs": 10
    }
  ]
}
```

Unbekannte Hook-Namen lösen das normale Konfigurationsfehlerverhalten für die
Datei aus. Halte `hooks` ausdrücklich.

## Erkennung und Suche

Suchreihenfolge für `xfetch <name>`:

1. Ein ausdrücklicher Pfad mit `/` oder `\`, der existiert. Eine reine Datei im
   aktuellen Verzeichnis verdeckt niemals einen installierten Layer.
2. `~/.config/xfetch/layers/xfetch-layer-<name>` oder `.wasm`.
3. `$XFETCH_LAYER_DEV_DIR/xfetch-layer-<name>` oder `.wasm`.
4. Jeder `PATH`-Eintrag mit `xfetch-layer-<name>` oder `.wasm`.

Namen werden als `[A-Za-z0-9._-]` validiert, wobei `.` und `..` sowie
Pfadtrenner abgelehnt werden.

## Eingebaute Priorität

Bekannte xfetch-Unterbefehle gewinnen:

```bash
xfetch plugin ...    # Core-Plugin-Verwaltung, kein Layer namens plugin
xfetch schema ...    # Core-Schema-Befehl, kein Layer namens schema
xfetch layer ...     # Layer-Verwaltung, kein Layer namens layer
```

Layer-Namen sollten eingebaute und zukünftige Core-Befehle vermeiden.

## WebAssembly-Vertrag

### Komponenten-World

```wit
world layer {
    import host;
    export run: func(request: string) -> result<string, string>;
}
```

Die Anfrage und die Antwort sind die oben genannten JSON-Dokumente.
Host-Fähigkeiten sind dieselben typisierten `fetch`-, `exec`-, `log`- und
`protocol-version`-Imports, die Plugins, Effekte, Erweiterungen und
Command-Addons verwenden.

### Core-Modul

Für `wasm32-wasip1` gebaut, liest der Gast die JSON-Anfrage aus WASI-stdin und
schreibt die JSON-Antwort nach stdout. Er kann `xfetch.host_call` über
`xfetch-guest-api` für HTTP-, Exec-, Log- und Versionsoperationen importieren.
Fähigkeiten sind standardmäßig aus `xfetch-layer.json` verweigert.

## Runtime-Provider und Installationsrichtlinie

Die Wasm-Ausführung ist nicht in den Core eingelinkt. Ein installierter
Runtime-Layer (der offizielle `wasm`-Layer, registriert über `guest_runtime` in
seiner `xfetch-layer.json`) behandelt Erkennung, Beschreibung, Ausführung und
Installation von Gästen über das private JSON-Protokoll `xfetch-runtime/1`. Ohne
Runtime-Layer lehnt der Core Gast-Artefakte mit einem Installationshinweis ab.

Vorgebaute native Artefakte sind Installations-/Update-Richtlinie, nicht Teil des
Layer-Protokolls. Kataloginstallationen und Updates lesen
`xfetch-artifacts.json` im Repository-Root (oder Katalog-`path`) am `ref` des
Eintrags, wählen das Host-Target, laden das rohe Release-Binary herunter,
verifizieren dessen SHA-256 vor dem Schreiben und kopieren die
Repository-`xfetch-layer.json` als Sidecar, wenn vorhanden. `--prebuilt` verlangt
ein veröffentlichtes Artefakt und ist fail-closed; `--source` überspringt die
Prebuilt-Auflösung; sowohl `layer update` als auch `install --all` folgen
derselben Richtlinie.

## SDK-Oberfläche

`xfetch-layer-api` stellt bereit:

```rust
pub const LAYER_PROTOCOL_VERSION: u32 = 1;
pub const KIND_LAYER: &str = "layer";

pub enum LayerOperation { Command, Describe, PreFetch, PostRender }
pub struct LayerRequest { ... }
pub struct LayerResponse { ... }
pub struct LayerDescription { ... }
pub struct LayerCommand { ... }
pub struct AdminInfo { ... }

pub fn read_layer_request() -> Result<LayerRequest, String>;
pub fn parse_layer_request(input: &str) -> Result<LayerRequest, String>;
pub fn read_layer_argv_or_default() -> Result<Vec<String>, String>;
pub fn write_layer_response(response: &LayerResponse) -> Result<(), String>;
pub fn write_layer_description(description: &LayerDescription) -> Result<(), String>;
pub fn write_layer_text(text: &str) -> Result<(), String>;
pub fn write_layer_lines(lines: &[String]) -> Result<(), String>;
pub fn format_lines(lines: &[String]) -> String;
```

`read_layer_request()` beantwortet `describe` automatisch aus den
`admin`-Metadaten und beendet sich. Layer, die eine eigene describe-Ausgabe
wünschen, verwenden `parse_layer_request()`.
