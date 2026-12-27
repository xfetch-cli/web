# Erweiterungen

Erweiterungen sind eigenständige Binardateien, die in den xfetch-Lebenszyklus auf Konfigurationsebene eingreifen. Anders als Plugins (die Infozeilen bereitstellen oder Logos animieren), empfangen Erweiterungen die vollständig aufgelöste Konfiguration über stdin, modifizieren sie und geben eine modifizierte Version über stdout zurück.

## Architektur

```
xfetch core
  │
  ├─ Lädt config.jsonc
  ├─ Fügt Thema zusammen (falls gesetzt)
  │
  ├─ extension-1 (stdin/stdout JSON)  ← modifiziert Konfiguration
  ├─ extension-2 (stdin/stdout JSON)  ← modifiziert Konfiguration
  ├─ ...
  │
  └─ Rendert finale Konfiguration
```

Erweiterungen werden **nach der Themenzusammenfuhrung, in Deklarationsreihenfolge** ausgefuhrt. Jede Erweiterung erhalt die vom vorherigen Schritt produzierte Konfiguration, sodass sie verkettet werden konnen.

## Installation

Erweiterungen werden in `~/.config/xfetch/extensions/` (bzw. `%APPDATA%\xfetch\extensions\` unter Windows) installiert:

```bash
# Aus dem offiziellen Katalog installieren
xfetch extension install config-roulette

# Oder eine lokale Binärdatei/einen Pfad installieren
xfetch extension install ./path/to/xfetch-extension-config-roulette
xfetch extension list
xfetch extension remove config-roulette
```

Erweiterungsbinärdateien folgen der Namenskonvention `xfetch-extension-<name>` (`.exe` unter Windows). Remote-Installationen per Name laden zuerst das veröffentlichte Prebuilt-Artefakt herunter — Wasm-Erweiterungen pinnen `artifact_url` + `sha256` in ihrem Manifest; native Erweiterungen veröffentlichen URLs und SHA-256-Digests pro Target in `xfetch-artifacts.json` — daher ist keine Rust-Toolchain nötig. Gibt es kein Artefakt für die Plattform oder wird `--source` verwendet, klont xfetch das Repository und baut mit `cargo build --release`. `--prebuilt` verlangt ein veröffentlichtes Artefakt und `--sha256 <64-hex-digest>` pinnt ein direktes oder entferntes Wasm-Artefakt aus einer unabhängigen Quelle. `--all` läuft nach Einzelfehlern weiter und gibt eine Zusammenfassung aus; der Katalog (`index.json`) lässt sich mit `XFETCH_EXTENSION_INDEX` überschreiben, und `--offline` blockiert Katalog- und Remote-Installationen.

### Addon-Lebenszyklus

Installationen schreiben ein `.install.json`-Receipt mit Version, Quelle, Repository, Pfad, SDK-Version und SHA-256 des Artefakts und bewahren das vorherige Artefakt als `.bak` für Rollback auf. Updates bevorzugen das Prebuilt-Artefakt; `--prebuilt` verlangt ein Artefakt und `--source` baut aus der aufgezeichneten Quelle neu. Die vereinheitlichte Form `xfetch addon extension <action>` akzeptiert dieselben Aktionen.

```bash
xfetch extension update --all --check
xfetch extension update <name>
xfetch extension update --source <name>
xfetch extension rollback <name>
xfetch extension install --all --force
xfetch extension info <name>
xfetch extension search <query>
xfetch extension available
xfetch extension list --verbose
```

Kataloge können `repo`, `ref`, `sdk_version` und `min_xfetch_version` deklarieren. Jede Aktion akzeptiert `--json`.

## Konfiguration

Fügen Sie Erweiterungen über das Feld `config_providers` zu Ihrer Konfiguration hinzu:

```jsonc
{
    "config_providers": [
        {
            "extension": "layout-override",
            "args": {
                "layout": "tree"
            }
        },
        {
            "extension": "config-roulette",
            "args": {
                "routes": "~/.config/xfetch/routes.json",
                "strategy": "daily"
            }
        }
    ]
}
```

| Feld | Typ | Beschreibung |
|-------|------|-------------|
| `extension` | `string` | Erweiterungsname (Binardatei: `xfetch-extension-<name>`) |
| `args` | `object` oder `null` | Beliebige JSON-Argumente, die an die Erweiterung übergeben werden |
| `timeout_secs` | `number` oder `null` | Optionale Zeitüberschreitung in Sekunden fur die Erweiterung |

## Protokoll

Erweiterungen kommunizieren über stdin/stdout mit dem JSON-Protokoll, das in `xfetch-extension-api` definiert ist.

### Anfrage (stdin)

```json
{
    "version": 1,
    "kind": "config_provider",
    "config": {
        "layout": "section",
        "modules": ["os", "kernel", "uptime"],
        "colors": { "os": "Cyan" }
    },
    "args": {
        "layout": "tree"
    }
}
```

Das Feld `config` enthält die vollständig aufgelöste xfetch-Konfiguration nach Zusammenführung von Standardwerten, Konfigurationsdatei und ggf. Thema.

### Antwort (stdout)

```json
{
    "config": {
        "layout": "tree",
        "modules": ["os", "kernel", "uptime"],
        "colors": { "os": "Cyan" }
    }
}
```

Die Erweiterung gibt die gesamte modifizierte Konfiguration zurück. Unveränderte Felder sollten unverandert erhalten bleiben.

### Fehlerbehandlung

Fehler sollten auf stderr ausgegeben werden. Der Prozess sollte mit einem Status ungleich null beendet werden. xfetch überspringt die Erweiterung und fährt mit der aktuellen Konfiguration fort, wenn ein Fehler auftritt.

### Admin-Operationen und Ressourcen

Requests können `operation: "apply"` (Standard) oder `operation: "describe"`
tragen, plus ein optionales `admin`-Objekt. Im `describe`-Modus kann ein
Config-Provider `resources: [{ id, name, path, kind, writable, metadata }]`
zurückgeben; die TUI nutzt diese Ressourcen zur isolierten Bearbeitung von
Sub-Configs und ruft `apply` mit einer Ressourcen-ID beim Speichern auf.
Requests ohne diese Felder funktionieren unverändert.

## Verfugbare Erweiterungen

| Erweiterung | Beschreibung |
|-----------|-------------|
| [config-roulette](extensions/config-roulette) | Wählt eine zufällige (oder tägliche) Konfiguration aus einer Liste von Pfaden |
| [layout-override](extensions/layout-override) | Uberschreibt das Layout und/oder die Module beim Laden der Konfiguration |

### WebAssembly-Erweiterungen

WebAssembly-Unterstützung ist nicht in das Kern-Binary gelinkt: Sie lebt in der optionalen `wasm`-Schicht aus `xfetch-layers/wasm`. Installiere sie einmal mit `xfetch install wasm` (oder `xfetch layer install wasm`), bevor du Wasm-Erweiterungen installierst oder ausführst; ohne die Schicht melden Wasm-Erweiterungen einen Installationshinweis. Native Erweiterungen sind nicht betroffen und brauchen sie nicht.

| Erweiterung | Sprache | Beschreibung |
|-------------|---------|--------------|
| [theme-sync](extensions/theme-sync) | Rust | Wendet die aktive equisdots-Palette zur Laufzeit an |
| [wasm-night-mode](extensions/wasm-night-mode) | Rust | Deaktiviert Farben ausserhalb des Tagesfensters |
| [wasm-updates-footer](extensions/wasm-updates-footer) | Go | Hängt die Anzahl ausstehender Updates an die Fusszeile an |
| [wasm-lang-labels](extensions/wasm-lang-labels) | Python-Komponente | Übersetzt Modul-Labels anhand von `LANG`/`LC_ALL` |

## Verzeichnisse

| Plattform | Erweiterungspfad |
|----------|----------------|
| Linux | `~/.config/xfetch/extensions/` |
| macOS | `~/.config/xfetch/extensions/` |
| Windows | `%APPDATA%\xfetch\extensions\` |

## Eigene Erweiterungen schreiben

Erweiterungen mussen:

1. Ein `ConfigProviderRequest` JSON-Objekt von stdin lesen
2. Das `config`-Feld nach Bedarf modifizieren
3. Ein `ConfigProviderResponse` JSON-Objekt auf stdout schreiben
4. Mit Status 0 bei Erfolg, ungleich null bei Fehler beenden

Verwenden Sie das `xfetch-extension-api` Crate von `github.com/xfetch-cli/api` fur typsichere Anfrage-/Antwortbehandlung in Rust.

Das gemeinsame API-Crate ist verfugbar unter: [github.com/xfetch-cli/api](https://github.com/xfetch-cli/api)
