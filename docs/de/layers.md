# Layer

Layer sind vollständige, installierbare Features für xfetch. Ein Layer kann
einen oder mehrere Top-Level-Befehle bereitstellen und – wenn aktiviert – die
Fetch-Pipeline verändern. Aufgerufen werden sie direkt als
`xfetch <name> [args...]`, ohne das `run`-Präfix der Command-Addons.

Eingebaute xfetch-Unterbefehle gewinnen immer. Globale Flags stehen vor dem
Layer-Namen: `xfetch --json demo ...`. Alles nach dem Layer-Namen wird an den
Layer übergeben.

## In diesem Abschnitt

### Autorendokumentation

- [Übersicht](layers/authoring/overview.md)
- [Architektur und Vertrag](layers/authoring/architecture.md)
- [Einen nativen Layer erstellen](layers/authoring/native.md)
- [Einen WebAssembly-Layer erstellen](layers/authoring/wasm.md)
- [Installation, Kataloge und Multi-Repo](layers/authoring/catalogs.md)
- [Sicherheit, Tests und Release](layers/authoring/security-release.md)
- [Fehlerbehebung](layers/authoring/troubleshooting.md)
- [Organisation und Dokumentation](layers/authoring/organization.md)
- [Schnellreferenz](layers/authoring/quick-reference.md)

### Layer-Repositories

- [Discovery-Struktur und Katalog](layers/repos/catalog.md)
- [Dev-Layer](layers/repos/dev.md)
- [Git-Layer](layers/repos/git.md)
- [Security: Übersicht](layers/repos/security-overview.md)
- [Security: Nutzung](layers/repos/security-usage.md)
- [Security: Inventar und Vertrauen](layers/repos/security-inventory.md)
- [Security: Entwicklung](layers/repos/security-development.md)
- [Security: Tests](layers/repos/security-testing.md)
- [Security: Release](layers/repos/security-release.md)
- [Security: Fehlerbehebung](layers/repos/security-troubleshooting.md)
- [Security: Metadaten](layers/repos/security-metadata.md)

## Installation

```bash
xfetch layer install <name>
xfetch layer install ./layers/mein-layer
xfetch layer install https://example.com/releases/layer.wasm --sha256 <64-hex-digest>
xfetch layer install mein-layer --repo https://github.com/user/layers.git
```

Der Installer akzeptiert:

- einen Katalognamen, aufgelöst über den geordneten Routing-Katalog
  `xfetch-layers/catalog` (`dev` zuerst);
- ein lokales Layer-Verzeichnis mit `Cargo.toml` oder `xfetch-layer.json`;
- eine direkte native Binärdatei, Wasm-Datei oder URL;
- ein Repository, wobei `--repo` das Routing umgeht.

Verzeichnisquellen bauen native Layer mit Cargo oder installieren ein
Wasm-Artefakt, wenn das Manifest eines deklariert. Ein Layer-Repository kann die
Quelle im Root halten, sodass ein Repository ein installierbares Bundle mit
mehreren Features ist. Installierte Layer liegen in
`~/.config/xfetch/layers/` als `xfetch-layer-<name>` (oder `.wasm` plus
Sidecar-Manifest).

Remote-Installationen bevorzugen veröffentlichte Prebuilt-Artefakte und prüfen
deren SHA-256. `--source` baut aus dem Quellcode, `--prebuilt` verlangt ein
Artefakt und `--all` installiert jeden gerouteten Layer-Eintrag.

### Katalog-Routing

Ein einfacher Name wird in Routen-Reihenfolge aufgelöst: Der Core liest jede
Kategorie-`index.json` und installiert aus dem passenden Repository. `dev` ist
immer zuerst, danach folgt `security`. Eine Route, deren Index nicht geladen
werden kann, wird gemeldet und übersprungen.

| Variable | Wirkung |
| --- | --- |
| `XFETCH_LAYER_INDEX` | Zentralen Routing-Katalog überschreiben (URL oder lokaler Pfad). |
| `XFETCH_LAYER_REPO` | Fallback-Repository, wenn keine Route passt. |
| `XFETCH_LAYER_DEV_DIR` | Zusätzliches Entwicklungsverzeichnis für die Suche. |

`--offline` blockiert Kataloge und Remote-Installationen. `--repo` umgeht das
Routing für eine Installation.

## Installierte Layer verwalten

```bash
xfetch layer list
xfetch layer list --verbose
xfetch layer info <name>
xfetch layer search <query>
xfetch layer available
xfetch layer update <name>
xfetch layer update --all
xfetch layer update --all --check
xfetch layer rollback <name>
xfetch layer remove <name>
```

Die einheitliche Form ist `xfetch addon layer <action>`; `xfetch layers` und
`xfetch capas` sind Aliase von `xfetch layer`. Jeder installierte Layer besitzt
seine eigene Hilfe: `xfetch <layer> --help` wird an den Layer weitergegeben.

## Einen Layer ausführen

```bash
xfetch demo
xfetch demo hello
xfetch demo --flag value
xfetch --json demo hello
```

Der Core sendet eine JSON-Anfrage über stdin und gibt die Antwort-`stdout` aus.
Native Layer erhalten die Argumente zusätzlich als Prozess-Argumente. Mit
`--json` verpackt der Core das Ergebnis:

```json
{
  "schema_version": 1,
  "layer": "demo",
  "args": ["hello"],
  "exit_code": 0,
  "stdout": "hello\n",
  "stderr": "",
  "render": false
}
```

Ein `exit_code` ungleich null wird als xfetch-Exit-Code weitergegeben. Die
Antwort kann mit `"render": true` verlangen, dass der Core die Ausgabe durch
Layout und Logo rendert.

## Fetch-Hooks

Layer können xfetch über zwei Opt-in-Hooks verändern. Installiere den Layer und
liste ihn dann unter `layers` in der Konfiguration:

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

- `pre_fetch` läuft nach Theme, Config-Providern und CLI-Overrides, vor den
  Probes und dem Rendern. Er erhält die aufgelöste `config` und kann eine
  Ersatz-Konfiguration zurückgeben: Module, Layout, Farben, Labels, Formate,
  Icons, Plugins, Effekte, Logo und mehr.
- `post_render` läuft nach dem Rendern der Inhaltszeilen, vor Intro-Effekten
  und Ausgabe. Er erhält `lines` und kann Ersatzzeilen zurückgeben.

Hooks laufen in Konfigurationsreihenfolge. Ein fehlschlagender Hook oder eine
ungültige Antwort wird auf stderr gemeldet und übersprungen; der Fetch bricht
nie ab. Der Core behält die Nutzer-`layers`-Liste, `--no-color`, `--offline`
und `--no-cache` als autoritativ, sodass ein Pre-Fetch-Layer den Netzwerkzugriff
nicht wieder aktivieren oder sich selbst deaktivieren kann.

`pre_fetch` läuft beim normalen Fetch und in den Ausgabemodi (`--json`,
`--get`, Templates und Daemons, inklusive Live-Daemon-Reloads). `post_render`
gilt nur für das normale Textzeichnen. Keiner der Hooks läuft bei `--share`,
im TUI-Preview oder bei `xfetch run --render`.

## Protokoll

Layer verwenden Protokollversion `1` und `kind: "layer"`. Jede Operation gibt
ein JSON-Objekt zurück.

Request:

```json
{
  "version": 1,
  "kind": "layer",
  "layer": "demo",
  "operation": "command",
  "command": "demo",
  "argv": ["hello"],
  "cwd": "/home/user/project",
  "env": {},
  "args": null,
  "config": null,
  "lines": null,
  "admin": null
}
```

Response:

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

Operationen sind `command`, `describe`, `pre_fetch` und `post_render`.
`describe` liefert `{name, version, kind, description, usage, commands, hooks,
options}`. Native Layer können außerdem `XFETCH_LAYER`,
`XFETCH_LAYER_OPERATION`, `XFETCH_LAYER_COMMAND` und `XFETCH_VERSION` lesen.

## WebAssembly-Layer

Wasm-Layer werden an ihrem Header erkannt und unter der Manifest-Policy
ausgeführt. Fähigkeiten sind standardmäßig verboten. Nutze die `layer`-World in
`xfetch:runtime@0.1.0` für Komponenten oder den JSON-stdin/stdout-Vertrag für
`wasm32-wasip1`-Core-Module. Siehe [WebAssembly-Gäste](wasm) und das
[Layer SDK](https://github.com/xfetch-cli/api/blob/main/docs/layer-sdk.md).

## Offizielle Layer

| Layer | Befehle | Beschreibung |
| --- | --- | --- |
| `dev` | `xfetch dev ...` | Projekterkennung, Tools, Doku-Review, Release-Checks, Zusammenfassung und Test-Runner. |
| `git` | `xfetch git ...` | Repository-Status, Branches, Tags, Historie, Hygiene und Worktrees. |
| `security` | `xfetch security ...` | Offline-Inventar, OpenSSH-signierte Snapshots, Vergleich und Datei-Metadaten. |

Der Katalog liegt in `xfetch-layers/catalog`; jedes Layer-Repository
veröffentlicht seine eigene `index.json`, sein Manifest und seine Doku.

> `dev` und `security` sind die aktuellen Routing-Einträge. `git` wird in `xfetch-layers/git` veröffentlicht; bis seine Route im Katalog ergänzt ist, explizit mit `xfetch layer install git --repo https://github.com/xfetch-layers/git.git` installieren.

## Sicherheit

- Native Layer laufen ohne Sandbox mit deinen Benutzerrechten; installiere nur
  vertrauenswürdige Layer.
- Wasm-Layer sind durch Manifest-Fähigkeiten und Limits sandboxed.
- Befehle sind nach der Installation verfügbar; Hooks laufen nur, wenn sie
  explizit in `layers` gelistet sind.
- Hook-Ausgaben werden validiert, bevor sie die Konfiguration oder die
  gerenderten Zeilen ersetzen.

## Verwandte Dokumente

- [Layer-Autorendokumentation](https://github.com/xfetch-layers/docs)
- [Layer API und SDK](https://github.com/xfetch-cli/api/blob/main/docs/layer-sdk.md)
- [WebAssembly-Gäste](wasm)
- [Daemon-Modus](daemon)
- [CLI-Referenz](cli)
