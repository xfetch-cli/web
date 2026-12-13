# Schnellreferenz

## Befehle

```bash
xfetch <layer> [args...]                 # einen installierten Layer ausführen
xfetch layer install <source>            # Katalog, Pfad, Datei, URL, Repository
xfetch layer install <source> --repo <url>
xfetch layer install <wasm-url> --sha256 <hex>
xfetch layer list [--verbose]
xfetch layer info <name>
xfetch layer search [query]
xfetch layer available
xfetch layer update <name>
xfetch layer update --all [--check]
xfetch layer rollback <name>
xfetch layer remove <name>
```

Aliase:

```bash
xfetch layers ...
xfetch capas ...
xfetch addon layer ...
```

## Pfade und Namen

```text
~/.config/xfetch/layers/xfetch-layer-<name>          native
~/.config/xfetch/layers/xfetch-layer-<name>.exe      native unter Windows
~/.config/xfetch/layers/xfetch-layer-<name>.wasm     wasm
~/.config/xfetch/layers/xfetch-layer-<name>.json     wasm sidecar
~/.config/xfetch/layers/xfetch-layer-<name>.install.json
```

## Umgebung

| Variable | Bedeutung |
| --- | --- |
| `XFETCH_LAYER_REPO` | Standard-Layer-Repository |
| `XFETCH_LAYER_INDEX` | Layer-Routing-Katalog-URL oder -Pfad |
| `XFETCH_LAYER_DEV_DIR` | Entwicklungs-Suchverzeichnis |
| `XFETCH_LAYER` | Layer-Name, innerhalb des Layers |
| `XFETCH_LAYER_OPERATION` | Operation, innerhalb des Layers |
| `XFETCH_LAYER_COMMAND` | Befehl, innerhalb des Layers |
| `XFETCH_VERSION` | Core-Version, innerhalb des Layers |

## Protokollanfrage

```json
{
  "version": 1,
  "kind": "layer",
  "layer": "demo",
  "operation": "command",
  "command": "demo",
  "argv": [],
  "cwd": "/home/user/project",
  "env": {},
  "args": null,
  "config": null,
  "lines": null,
  "admin": null
}
```

## Protokollantwort

```json
{
  "exit_code": 0,
  "stdout": "",
  "stderr": "",
  "render": false,
  "config": null,
  "lines": null
}
```

## Operationen

| Operation | Anfrage-Payload | Antwort-Payload |
| --- | --- | --- |
| `command` | `argv` | `stdout`, `stderr`, `exit_code`, `render` |
| `describe` | `admin` | `LayerDescription`-JSON |
| `pre_fetch` | `config`, `args` | `config` |
| `post_render` | `lines`, `args` | `lines` |

## Hook-Konfiguration

```jsonc
{
  "layers": [
    {
      "layer": "demo",
      "hooks": ["pre_fetch", "post_render"],
      "args": { "mode": "compact" },
      "timeout_secs": 10
    }
  ]
}
```

## Hook-Matrix

| Modus | pre_fetch | post_render |
| --- | --- | --- |
| Normaler Text | Ja | Ja |
| `--json` / `--get` / Template | Ja | Nein |
| Daemon / Live-Reload | Ja | Nein |
| `--share` / TUI-Vorschau / `run --render` | Nein | Nein |

## Exit-Codes

| Code | Bedeutung |
| --- | --- |
| `0` | Erfolg |
| `1` | Allgemeiner Fehler |
| `2` | Nutzungsfehler |
| `3` | Konfigurationsfehler |
| `4` | Netzwerk-/Offline-Fehler |
| `5` | Addon-Fehler |
| `6` | Update-Fehler |
| `7` | Nicht gefunden |

## Zu vermeidende eingebaute Namen

```text
plugin extension command layer run theme logo effects addon wasm update doctor
modules config completions man schema paths env build-info self-uninstall
```

## Manifest-Vorlage

```json
{
  "manifest_version": 1,
  "name": "demo",
  "version": "0.1.0",
  "description": "Demo layer",
  "kind": "layer",
  "runtime": "native",
  "entry": "run",
  "artifact": "../target/release/xfetch-layer-demo",
  "capabilities": {},
  "limits": {
    "timeout_ms": 30000,
    "memory_mb": 256,
    "output_kb": 4096,
    "host_call_kb": 4096
  }
}
```

Setze für Wasm `runtime` auf `core` oder `component`, `artifact` auf den
`.wasm`-Pfad und deklariere Fähigkeiten.

## Katalog-Eintrag-Vorlage

```json
{
  "name": "demo",
  "description": "Demo layer",
  "version": "0.1.0",
  "kind": "layer",
  "runtime": "native",
  "path": "layers/demo",
  "install": "demo",
  "repo": "https://github.com/xfetch-layers/dev.git",
  "ref": "v0.1.0",
  "sdk_version": "0.3.3",
  "min_xfetch_version": "1.0.5"
}
```

## Mini nativer Layer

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

## Docs-Entscheidung

- Kanonische Docs: `xfetch-layers/docs`
- Vertrag: `xfetch-cli/api`
- Core-Verhalten: `xfetch-cli/xfetch`
- Katalog: `xfetch-layers/catalog`
- Organisationsprofil: `xfetch-layers/.github`
- Layer-Repositories: `xfetch-layers/dev`, `xfetch-layers/security`, ...
