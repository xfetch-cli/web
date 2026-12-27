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
- [Net-Layer](layers/repos/net.md)
- [Wasm-Layer](layers/repos/wasm.md)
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
xfetch install <name>
xfetch layer install ./layers/mein-layer
xfetch layer install https://example.com/releases/layer.wasm --sha256 <64-hex-digest>
xfetch layer install mein-layer --repo https://github.com/user/layers.git
xfetch layer install dev --prebuilt
xfetch layer install dev --source
```

`xfetch install <name>` ist ein Alias für `xfetch layer install <name>`, um einen
optionalen Runtime-Layer wie `wasm` zu installieren.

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

### Prebuilt-Artefakte

Kataloginstallationen und `xfetch layer update` bevorzugen ein veröffentlichtes
Prebuilt-Artefakt gegenüber einer Kompilierung aus dem Quellcode. Native Layer
geben pro Target eine URL und einen SHA-256 in `xfetch-artifacts.json` im
Repository-Root (oder im `path` des Katalogeintrags) an; rohe Release-Binärdateien
werden als GitHub-Release-Assets veröffentlicht. Wasm-Layer geben
`artifact_url` und `sha256` in `xfetch-layer.json` an. Beide Dateien werden aus
dem Repository am `ref` des Katalogeintrags gelesen, falls vorhanden, und die
Artefakt-Bytes werden vor der Installation gegen den SHA-256 geprüft.

- `--prebuilt` verlangt ein veröffentlichtes Artefakt für das Host-Target. Es
  gilt nur für Katalognamen und schlägt fehl, statt auf einen Source-Build
  zurückzufallen.
- `--source` baut aus dem Quellcode, auch wenn ein Prebuilt-Artefakt verfügbar
  ist.
- `--prebuilt` und `--source` schließen sich gegenseitig aus.
- `xfetch layer update <name>` folgt der im Installations-Receipt gespeicherten
  Methode; `--prebuilt` und `--source` überschreiben sie. `install --all` und
  `update --all` verwenden dieselbe Richtlinie.
- Prebuilt-Installationen sind fail-closed: fehlende oder ungültige
  Artefakt-Metadaten und SHA-256-Fehler werden als Fehler gemeldet, statt
  stillschweigend aus dem Quellcode neu zu bauen. Ist für die Plattform kein
  Artefakt veröffentlicht, fällt eine normale Installation oder Aktualisierung
  auf einen Source-Build zurück, sofern nicht `--prebuilt` angegeben wurde.

`xfetch layer install --all` installiert jeden gerouteten Layer-Eintrag. `--force`
installiert bereits vorhandene Einträge neu und `--sequential` führt sie
nacheinander aus.

### Katalog-Routing

Ein einfacher Name wird in Routen-Reihenfolge aufgelöst: Der Core liest jede
Kategorie-`index.json` und installiert aus dem passenden Repository. `dev` ist
immer zuerst, danach folgen `security`, `git`, `net` und `wasm`. Eine Route,
deren Index nicht geladen werden kann, wird gemeldet und übersprungen.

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
xfetch layer update <name> --source
xfetch layer update --all
xfetch layer update --all --check
xfetch layer rollback <name>
xfetch layer remove <name>
```

Die einheitliche Form ist `xfetch addon layer <action>`; `xfetch layers` und
`xfetch capas` sind Aliase von `xfetch layer`, und `xfetch install <name>`
installiert einen Layer per Name wie `xfetch layer install <name>`. Layer-Updates
verwenden die aufgezeichnete Installationsmethode, bevorzugen Prebuilt-Artefakte,
wenn der Layer solche veröffentlicht, und sind bei Metadaten- oder
SHA-256-Fehlern fail-closed; `--source` erzwingt einen Source-Neubau. `--offline`
blockiert Katalog- und Remote-Operationen. Jeder installierte Layer besitzt seine
eigene Hilfe: `xfetch <layer> --help` wird an den Layer weitergegeben.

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

Die Wasm-Runtime ist nicht mehr in den xfetch-Core eingelinkt. Sie wird als
optionaler offizieller Layer `wasm` ausgeliefert: Installiere ihn mit
`xfetch install wasm` oder `xfetch layer install wasm`, bevor du Wasm-Plugins,
-Effekte, -Extensions, -Commands oder -Layer installierst oder ausführst. Ohne
den Runtime-Layer lehnt der Core Gast-Artefakte mit einem umsetzbaren
Installationshinweis ab. Siehe das [Wasm-Layer-Repository](layers/repos/wasm.md)
für Befehle, Provider-Protokoll und Bibliothek.

## Offizielle Layer

| Layer | Befehle | Beschreibung |
| --- | --- | --- |
| `dev` | `xfetch dev ...` | Projekterkennung, Tools, Doku-Review, Release-Checks, Zusammenfassung und Test-Runner. |
| `git` | `xfetch git ...` | Repository-Status, Branches, Tags, Historie, Hygiene und Worktrees. |
| `net` | `xfetch net ...` | Toolkit zur lokalen Netzwerküberwachung: summary, interfaces, routes, neighbors, ports, DNS, traffic, firewall, wireless, review, probe und report. |
| `wasm` | `xfetch wasm ...` | WebAssembly-Gast-Runtime und Tooling: inspect, run und wit, Manifest-/Capability-Policy, Prebuilt-Artefakte und Runtime-Provider-Protokoll. |
| `security` | `xfetch security ...` | Offline-Inventar, OpenSSH-signierte Snapshots, Vergleich und Datei-Metadaten. |

Der Katalog liegt in `xfetch-layers/catalog`; jedes Layer-Repository
veröffentlicht seine eigene `index.json`, sein Manifest und seine Doku. Alle
fünf Routen sind aktiv: `dev` (Priorität 0), `security` (10), `git` (20),
`net` (30) und `wasm` (40). Einfache Namen werden in dieser Reihenfolge
aufgelöst und können pro Installation mit `--repo` überschrieben werden. `net`
veröffentlicht derzeit eine leere `xfetch-artifacts.json` und baut aus dem
Quellcode, bis sein Native-Artifacts-Workflow aktiviert ist.

Siehe die Repository-Seiten für [Katalog-Routing](layers/repos/catalog.md),
[dev](layers/repos/dev.md), [git](layers/repos/git.md),
[net](layers/repos/net.md), [wasm](layers/repos/wasm.md) und
[security](layers/repos/security-overview.md).

## Sicherheit

- Native Layer laufen ohne Sandbox mit deinen Benutzerrechten; installiere nur
  vertrauenswürdige Layer.
- Wasm-Layer sind durch Manifest-Fähigkeiten und Limits sandboxed.
- Befehle sind nach der Installation verfügbar; Hooks laufen nur, wenn sie
  explizit in `layers` gelistet sind.
- Hook-Ausgaben werden validiert, bevor sie die Konfiguration oder die
  gerenderten Zeilen ersetzen.

## Verwandte Dokumente

- [Layer-Autorendokumentation](layers/authoring/overview.md)
- [Layer API und SDK](https://github.com/xfetch-cli/api/blob/main/docs/layer-sdk.md)
- [WebAssembly-Gäste](wasm)
- [Daemon-Modus](daemon)
- [CLI-Referenz](cli)
