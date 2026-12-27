# Schnellreferenz

## Befehle

```bash
xfetch <layer> [args...]                       # installierten Layer ausführen
xfetch layer install <source>                  # Katalog, Pfad, Datei, URL, Repo
xfetch install <name>                          # Alias von layer install <name>
xfetch layer install <source> --repo <url>
xfetch layer install <wasm-url> --sha256 <hex>
xfetch layer install <name> --prebuilt         # veröffentlichtes Artefakt verlangen
xfetch layer install <name> --source           # aus dem Quellcode bauen
xfetch layer install --all [--force] [--sequential] [--prebuilt|--source]
xfetch layer list [--verbose]
xfetch layer info <name>
xfetch layer search [query]
xfetch layer available
xfetch layer update <name> [--check] [--force] [--prebuilt|--source]
xfetch layer update --all [--check] [--source]
xfetch layer rollback <name>
xfetch layer remove <name>
```

Aliase:

```bash
xfetch layers ...
xfetch capas ...
xfetch addon layer ...
xfetch install <name>    # dasselbe wie xfetch layer install <name>
```

## Pfade und Namen

```text
~/.config/xfetch/layers/xfetch-layer-<name>              native
~/.config/xfetch/layers/xfetch-layer-<name>.exe          native unter Windows
~/.config/xfetch/layers/xfetch-layer-<name>.wasm         wasm
~/.config/xfetch/layers/xfetch-layer-<name>.json         Sidecar-Manifest (wasm oder native guest_runtime)
~/.config/xfetch/layers/xfetch-layer-<name>.install.json Receipt
```

Quell-Layout: Root mit passender `xfetch-layer.json`, oder `layers/<name>`.

## Prebuilt-Installations- und Update-Richtlinie

- Native Repositories veröffentlichen `xfetch-artifacts.json` im Repository-Root
  (oder Katalog-`path`): `schema_version: 1`, `kind: "layer"`, `artifacts`-Map von
  Target-Schlüssel → `{url, sha256}`. Rohe Release-Binärdateien heißen
  `xfetch-layer-<name>-<target-triple>`.
- Wasm-Gast-/Layer-Manifeste nutzen `artifact_url` + `sha256`; Prebuilt-Binärdateien
  des Wasm-Runtime-Layers nutzen ebenfalls `xfetch-artifacts.json`.
- Kataloginstallationen und `layer update` bevorzugen ein verifiziertes
  Prebuilt-Artefakt für das Host-Target; SHA-256 wird vor dem Schreiben geprüft.
  Die Repository-`xfetch-layer.json` wird als Sidecar kopiert, wenn vorhanden.
- `--prebuilt` verlangt Katalognamen + veröffentlichtes Artefakt und schlägt fehl,
  statt auf Source zurückzufallen (ungültig mit lokalem Pfad/URL/`--repo`).
- `--source` erzwingt einen Source-Build (Konflikt mit `--prebuilt`).
  `install --all` und `update --all` folgen derselben Richtlinie.
- Fehler sind fail-closed: fehlende/ungültige Artefakt-Metadaten, unsichere URLs,
  nicht unterstütztes Schema und SHA-256-Mismatches sind Fehler, nie stille
  Source-Neubauten. `update` behält die installierte Version und endet mit
  Non-Zero-Exit.

## Katalog-Routen

Standard-Routing-Katalog:
`https://raw.githubusercontent.com/xfetch-layers/catalog/main/index.json`
(`schema_version` 1, `catalog_version` `0.2.0`). Routen werden in Reihenfolge
durchsucht:

| Kategorie | Priorität | Beschreibung | Layer-Version | `min_xfetch_version` |
| --- | --- | --- | --- | --- |
| `dev` | 0 | Developer workflow layers | `0.1.0` | `1.0.5` |
| `security` | 10 | Security, audit and verification layers | `0.1.0` | `1.0.5` |
| `git` | 20 | Git repository inspection layer | `0.2.0` | `1.0.5` |
| `net` | 30 | Local network monitoring toolkit | `0.1.0` | `1.0.5` |
| `wasm` | 40 | WebAssembly guest runtime and tooling | `0.1.0` | `1.0.7` |

`dev` ist auch das Fallback-Repository, wenn keine Route passt. SDK ist
`xfetch-layer-api` `0.3.3`. Der `catalog_version` der Layer-`index.json` gehört
zu jedem Layer-Repo; der zentrale `catalog_version` ändert sich nur mit der
Routing-Struktur.

## Offizielle Layer

| Layer | Befehl | Hinweise |
| --- | --- | --- |
| `dev` | `xfetch dev ...` | `project`, `tools`, `review`, `release`, `summary`, `check`, `tree`; Prebuilt-Artefakte |
| `git` | `xfetch git ...` | state, history, workflow, hygiene, workspace, `repo` (ein read-only GitHub-Lookup) |
| `security` | `xfetch security ...` | offline `inventory` (collect/schema/sign/verify/compare) + Datei-`metadata` |
| `net` | `xfetch net ...` | `summary`, `interfaces`, `routes`, `neighbors`, `ports`, `dns`, `traffic`, `firewall`, `wireless`, `review`, `probe`, `report`; `artifacts` in Beta leer |
| `wasm` | `xfetch wasm ...` | `inspect`, `run`, `wit`; optionaler Runtime-Layer für alle Wasm-Gäste; Prebuilt-Artefakte |

Installiere den Wasm-Runtime-Layer mit `xfetch install wasm` (oder
`xfetch layer install wasm`), bevor du Wasm-Plugins, -Effekte, -Extensions,
-Commands oder -Layer installierst/ausführst. Ohne ihn lehnt der Core
Gast-Artefakte mit einem Installationshinweis ab. Der Core linkt wasmtime nicht
mehr.

## Umgebung

| Variable | Bedeutung |
| --- | --- |
| `XFETCH_LAYER_REPO` | Standard-/Fallback-Layer-Repository (`xfetch-layers/dev`) |
| `XFETCH_LAYER_INDEX` | Routing-Katalog-URL oder lokaler Pfad |
| `XFETCH_LAYER_DEV_DIR` | Entwicklungs-Lookup-Verzeichnis |
| `XFETCH_LAYER` | Layer-Name, innerhalb des Layers |
| `XFETCH_LAYER_OPERATION` | Operation, innerhalb des Layers |
| `XFETCH_LAYER_COMMAND` | Befehl, innerhalb des Layers |
| `XFETCH_VERSION` | Core-Version, innerhalb des Layers |
| `XFETCH_ALLOW_BUILD` | Manifest-Build-Befehle nicht-interaktiv bestätigen |

## Protokoll-Request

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

## Protokoll-Response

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

| Operation | Request-Payload | Response-Payload |
| --- | --- | --- |
| `command` | `argv` | `stdout`, `stderr`, `exit_code`, `render` |
| `describe` | `admin` | `LayerDescription`-JSON |
| `pre_fetch` | `config`, `args` | `config` |
| `post_render` | `lines`, `args` | `lines` |

Das Wasm-Provider-Protokoll ergänzt private Core→Layer-`xfetch-runtime/1`-
Operationen (`detect`, `describe`, `execute`, `install_file`, `download_install`,
`install_source`, `name_from_path`, `prebuilt_resolve`, `prebuilt_install`) auf
stdin/stdout. Vorgebaute native Artefakte sind Installationsrichtlinie, nicht
Layer-Protokoll.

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
| `--share` / TUI-Preview / `run --render` | Nein | Nein |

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

## Eingebaute Namen vermeiden

```text
plugin extension command layer run theme logo effects addon install update
doctor modules config completions man schema paths env build-info self-uninstall
```

`install <name>` ist ein eingebauter Alias von `layer install`. `wasm` ist nicht
mehr reserviert: Es ist der offizielle optionale Runtime-Layer, der nach der
Installation als `xfetch wasm ...` aufgerufen wird.

## Manifest-Vorlage

`xfetch-layer.json` eines nativen Layers:

```json
{
  "manifest_version": 1,
  "name": "demo",
  "version": "0.1.0",
  "description": "Demo layer",
  "kind": "layer",
  "runtime": "native",
  "entry": "run",
  "sdk_version": "0.3.3",
  "min_xfetch_version": "1.0.5",
  "limits": {
    "timeout_ms": 30000,
    "memory_mb": 64,
    "output_kb": 128,
    "host_call_kb": 64
  }
}
```

Für Wasm setze `kind: "layer"`, `runtime` auf `core` oder `component`, `artifact`
auf den `.wasm`-Pfad, `artifact_url`/`sha256` für Prebuilt-Downloads und
deklariere Fähigkeiten und Limits. Ein Wasm-Runtime-Provider-Layer deklariert
außerdem `guest_runtime` (`id`, `protocol`, `extensions`, `magic_hex`) wie der
offizielle `wasm`-Layer (`min_xfetch_version` `1.0.7`).

## Katalogeintrag-Vorlage

`index.json`:

```json
{
  "schema_version": 1,
  "catalog_version": "0.1.0",
  "entries": [
    {
      "name": "demo",
      "description": "Demo layer",
      "version": "0.1.0",
      "kind": "layer",
      "runtime": "native",
      "path": ".",
      "install": "demo",
      "sdk_version": "0.3.3",
      "min_xfetch_version": "1.0.5"
    }
  ]
}
```

Route-`repo`/`ref`/`category` werden aus der zentralen Route gefüllt, wenn sie
fehlen; `path: "."` bedeutet Repository-Root. `dev` nutzt `version` `0.1.0`,
`catalog_version` `0.1.0`, SDK `0.3.3`, minimalen Core `1.0.5`; `git` nutzt
Layer-Version `0.2.0` mit `index.json`-`catalog_version` `0.1.0`.

## Prebuilt-Artefakt-Vorlage

`xfetch-artifacts.json` im Repository-Root:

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

Target-Schlüssel werden vom spezifischsten zum allgemeinsten abgeglichen: voller
Host-Triple, `<os>-<arch>`, `<arch>-<os>`, und `universal-apple-darwin` unter
macOS. Nutze rohe Release-Binärdateien namens
`xfetch-layer-<name>-<target-triple>`; verifiziere Assets und Digests, bevor du
die Sidecar-Datei committest.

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

- Kanonische gemeinsame Docs: `xfetch-layers/docs`
- Vertrag: `xfetch-cli/api` (`layer`-World in `xfetch:runtime@0.1.0`)
- Core-Verhalten: `xfetch-cli/xfetch` (`docs/en/guides/LAYERS.md`)
- Routing-Katalog: `xfetch-layers/catalog`
  (`docs/{en,es}/discovery-structure.md` ist die aktuellste Routing-Referenz)
- Org-Profil: `xfetch-layers/.github`
- Layer-Repos: `dev`, `git`, `security`, `net`, `wasm`
