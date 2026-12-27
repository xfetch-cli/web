# Fortgeschrittene Nutzung

## Benchmark-Modus

Für gemessene Latenz-, RSS-, Footprint- und Vergleichsergebnisse gegen fastfetch und andere Fetch-Tools unter macOS, Windows und Linux siehe die Seite [Benchmarks](benchmarks.md).

Das Flag `--benchmark` gibt interne Erfassungszeiten für den aktuellen Lauf und die aktuelle Konfiguration aus:

```bash
xfetch --benchmark
```

Beispielausgabe:

```
--- Benchmark -------------------------------
  Parallel (probes):             0.012s
  Total:                         0.018s
---------------------------------------------
```

Die Zeitmessung umfasst:

- **Parallel (probes):** die gleichzeitige Probe-Phase (GPU, Akku, Datum/Uhrzeit, Pakete, öffentliche IP und Info-Plugins), ausgeführt über `thread::scope`
- **Total:** den Schritt der Informationserfassung innerhalb von `Info::with_config` (Snapshot, Probe-Threads, Cache-Auflösung und Zweige erweiterter Module)

Sie schließt Prozessstart, Konfigurationsladen und `pre_fetch`-Hooks, den Aufbau von `Info`, Rendering und Ausgabe nicht ein. Außerdem läuft sie einmalig mit deiner echten Konfiguration, sodass Plugins, Netzwerk-Probes, ein kalter Paket-Cache oder zusätzliche Module sie deutlich langsamer machen können als die Mediane auf der Seite [Benchmarks](benchmarks.md), die mit isolierter Konfiguration, warmem Cache und vielen Wiederholungen gemessen werden. Um diese Zahlen unter Linux zu reproduzieren, nutze `bash scripts/bench-linux.sh` aus dem xfetch-Repository (Windows: `powershell -File scripts/bench-windows.ps1`); es misst wiederholt den gesamten Prozess mit isolierten `HOME`/XDG-Pfaden.

## Cache-System

xfetch zwischenspeichert bestimmte Daten, um die Leistung bei wiederholten Ausfuhrungen zu verbessern.

### Cache-Speicher

Der Cache wird als JSON-Datei gespeichert unter:

| Plattform | Pfad |
|----------|------|
| Linux | `~/.cache/xfetch/cache.json` |
| macOS | `~/Library/Caches/xfetch/cache.json` |
| Windows | `%LOCALAPPDATA%/xfetch/cache.json` |

### Zwischengespeicherte Daten

| Daten | TTL | Zweck |
|------|-----|---------|
| Paketanzahlen | 5 Minuten | Vermeidet mehrfache Ausfuhrung von Paketmanager-Befehlen |
| Offentliche IP | 5 Minuten | Vermeidet wiederholte HTTP-Anfragen |

### Cache verwalten

```bash
# Alle zwischengespeicherten Daten loschen
xfetch --clean-cache
```

### Cache deaktivieren

Setzen Sie `disable_cache: true` in Ihrer Konfiguration, um das Caching vollstandig zu deaktivieren:

```jsonc
{
    "disable_cache": true
}
```

Dies ist nutzlich fur Umgebungen, in denen sich der Systemzustand haufig andert, oder wenn Sie bei jeder Ausfuhrung die aktuellsten Daten wunschen.

## Datenschutzeinstellungen

xfetch bietet Optionen zur Steuerung des Netzwerkzugriffs und der Datenerfassung.

### Abruf der offentlichen IP deaktivieren

Das Modul `public_ip` fuhrt eine HTTP-Anfrage an einen externen Dienst durch. Um dies aus Datenschutzgrunden zu deaktivieren:

```jsonc
{
    "disable_ip_fetching": true
}
```

Wenn aktiviert, gibt das Modul `public_ip` "Disabled" zuruck, anstatt zu versuchen, die IP-Adresse abzurufen.

Das pluginbasierte Wettermodul fuhrt ebenfalls externe API-Aufrufe durch. Um es zu deaktivieren, entfernen Sie einfach das Plugin aus Ihrer Konfiguration.

### Netzwerkabhangigkeiten nach Modul

| Modul | Netzwerkzugriff | Externer Dienst |
|--------|---------------|------------------|
| `public_ip` | Ja | ifconfig.me, api.ipify.org, icanhazip.com |
| `plugin:weather` | Ja (falls installiert) | wttr.in |
| `plugin:github-stats` | Ja (falls installiert) | api.github.com |
| Alle anderen Module | Nein | N/A |

## Share-Modus

`--share` erzeugt einen einfachen `key: value`-Bericht ohne Logo, Icons, Farben
oder Box-Layouts, zum Einfügen in Issues, Chats oder Dokumentation. Er blendet
identifizierende Module standardmäßig aus: `user`, `hostname`/`host`, `header`,
`local_ip`, `local_ip:v6`, `public_ip`, `interfaces` (einschließlich
`interfaces:link`), `neighbors`, `dns`, `wifi`, die `palette`-Zeile und alle
Plugin-Ausgaben. Seit 1.0.8 werden zusätzlich `neighbors` und `interfaces:link`
ausgeblendet, neben `dns` und `wifi` seit 1.0.6.

```bash
xfetch --share
xfetch --share --json
xfetch --share --config ~/.config/xfetch/config.jsonc
```

`share_hide` ergänzt exakte Schlüssel oder die Gruppenselektoren `packages`
(alle `packages:<manager>`-Schlüssel) und `plugin` (alle Plugin-Schlüssel); die
eingebaute Liste wird immer angewendet. Der Share-Modus führt keine
Info-Plugins, Config-Provider, Effekte, Logo-Animationen oder
`post_render`-Layer-Hooks aus und deaktiviert den Public-IP-Abruf. Er akzeptiert
nur `--json` und ein optionales `--config <PATH>`.

## Plattformübergreifendes Verhalten

xfetch passt sich automatisch an das Betriebssystem an.

### Plattformspezifisches Modulverhalten

| Modul | Linux | macOS | Windows |
|--------|-------|-------|---------|
| GPU | `lspci -mm` | `system_profiler SPDisplaysDataType` | `wmic` oder PowerShell |
| Akku | `/sys/class/power_supply/BAT*` | `pmset -g batt` | `wmic path Win32_Battery` |
| Shell | `$SHELL` | `$SHELL` | Prozess-Elternkette durchlaufen |
| Datum/Uhrzeit | `date`-Befehl (In-Process-Formate unter macOS) | In-Process | Native Plattform-API |
| Pakete | pacman, aur, xpm, xp, xpm-aur, dpkg, rpm, flatpak, snap, apk, nix-env | brew | scoop, winget |
| Konfigurationspfad | `~/.config/xfetch/` | `~/Library/Application Support/xfetch/` | `%APPDATA%/xfetch/` |
| Cache-Pfad | `~/.cache/xfetch/` | `~/Library/Caches/xfetch/` | `%LOCALAPPDATA%/xfetch/` |
| Binary-Name | `xfetch-plugin-<name>` | `xfetch-plugin-<name>` | `xfetch-plugin-<name>.exe` |

### Fallback-Ketten

xfetch verwendet abgestufte Fallback-Ketten fur plattformspezifische Funktionen:

1. **GPU-Erkennung:** Primarer Befehl > Fallback-Befehl > "Unknown"
2. **Akku-Erkennung:** Primarer Pfad > Fallback-Befehl > "N/A"
3. **Bildschirmauflosung (Plugin):** xrandr > wlr-randr > xdpyinfo (Linux); system_profiler (macOS); PowerShell (Windows)
4. **Zeitzone (Plugin):** `/etc/timezone` > `/etc/localtime`-Symlink > `timedatectl`

### Terminalunterstutzung

- **Farbausgabe:** Alle ANSI-fahigen Terminals
- **Bildlogos:** iTerm2, Kitty oder Sixel-kompatible Terminals
- **ASCII-Logos:** Alle Terminals
- **Animation:** Erfordert TTY. Fallback auf statische Anzeige in Pipes oder Nicht-TTY-Kontexten.

## Daemon-Modus

Der Daemon-Modus fixiert eine Animation oben im Terminal und loopt sie im Hintergrund, sodass die Shell-Eingabeaufforderung darunter nutzbar bleibt.

```bash
xfetch --daemon      # Daemon starten
xfetch --daemon-stop # Daemon stoppen
```

Die Animation lauft nur in TTY-Terminals; bei Pipes oder Umleitungen wird das statische Logo angezeigt. Der Daemon-Modus erfordert einen `logo_animation`-Block mit einem Plugin (z. B. `animate-logo`). Im Daemon-Modus loopt die Animation unbegrenzt — `duration_ms` und `loop` werden ignoriert. Fur eine endliche Animation, die von selbst stoppt, den Daemon-Modus deaktiviert lassen.

> **Hinweis:** Sowohl der animierte Daemon als auch der Live-Statistik-Daemon funktionieren unter Linux, macOS und Windows. Unter Windows rendert der Elternprozess das erste Frame und startet einen Worker, der die Konsole teilt; `--daemon-stop`/`--daemon-live-stop` signalisieren ihn und er beendet sich selbst, wenn die Shell die Konsole verlässt.

### Live-Statistik-Daemon

Der Live-Statistik-Daemon (`daemon_live`) fixiert einen Fetch-Block am oberen Terminalrand und fragt alle `daemon_live_refresh` Sekunden eine leichte Modul-Teilmenge neu ab. Er ist ein Geschwister des obigen animierten Daemons — der vorhandene animierte Daemon bleibt unverandert. Konfigurationsschlussel: `daemon_live`, `daemon_live_refresh`, `daemon_live_modules`, `daemon_live_reload` (Hot-Reload der Konfiguration und des aktiven Themes).

```bash
xfetch --no-daemon-live     # Live-Daemon deaktivieren, auch wenn er in der Konfiguration aktiviert ist
xfetch --daemon-live-stop   # laufenden Live-Daemon stoppen
xfetch --daemon-live-reload # Hot-Reload erzwingen
```

## WSL-Darstellung

Unter dem Windows-Subsystem fur Linux kann die OS-Zeile uber `os_wsl_style` (nur Linux) mit WSL-Details dekoriert werden:

| Wert | Verhalten |
|-------|----------|
| `off` | Schlichter OS-Name, keine Dekoration |
| `minimal` | Fügt `(WSL)` an (Standard) |
| `full` | Fügt die WSL-Version und WSLg (falls vorhanden) an |

## Intro-Effekte

`xfetch effects` installiert, listet und entfernt Intro-Effekte, die die Inhaltszeilen beim Start des Fetch animieren. Der Konfigurationsschlussel `effects` (ein einzelner Effekt oder eine Liste) bestimmt, welche Effekte in welcher Reihenfolge abgespielt werden:

```bash
xfetch effects install <name>   # Effekt installieren
xfetch effects list             # installierte Effekte auflisten
xfetch effects remove <name>    # Effekt entfernen
```

```jsonc
{
    "effects": {
        "plugin": "decrypt",
        "duration_ms": 1500,
        "fps": 30
    }
}
```

Siehe die Seite [Effekte](effects.md) für das vollständige Protokoll, die Konfigurationsfelder und das Schreiben eigener Effekte.

## Layer-Hooks

Installierte Layer können am Fetch teilnehmen, wenn sie in `layers` aktiviert
sind:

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

- `pre_fetch` ersetzt die aufgelöste Konfiguration vor Probes und Rendern.
- `post_render` ersetzt die gerenderten Inhaltszeilen vor Effekten und Ausgabe.
- Hooks laufen in Konfigurationsreihenfolge; Fehler werden gemeldet und
  übersprungen.
- `pre_fetch` läuft bei normalen Renders, `--json`, `--get`, Templates und
  Daemons; `post_render` nur beim normalen Textzeichnen. Keiner läuft bei
  `--share`, im TUI-Preview oder bei `xfetch run --render`.
- Ein Pre-Fetch-Layer kann den Netzwerkzugriff nicht wieder aktivieren oder
  sich selbst deaktivieren: `layers`, `--no-color`, `--offline` und
  `--no-cache` des Nutzers bleiben autoritativ.

Siehe [Layer](layers) für das Protokoll und die Autorendokumentation.

## CLI-Automatisierung

Die vollständige Befehlsreferenz steht in [CLI-Referenz](cli.md). Die wichtigsten Automatisierungspunkte:

```bash
# Maschinenlesbare Ausgabe
xfetch --json
xfetch --json --modules os,kernel,cpu
xfetch --get os,cpu,memory
xfetch --format '{{os}} | {{kernel}} | {{uptime}}'

# Laufzeit-Overrides
xfetch --layout right --theme dracula --no-color
xfetch --offline --no-cache

# Diagnose
xfetch doctor --network --json
xfetch config validate
xfetch config set layout right

# Backups
xfetch config backup --compress
xfetch config restore --dry-run
```

`--json` verwendet immer `schema_version: 1`. Mit `--format` unterstützen Templates `{{key}}`, die Filter `upper`/`lower`/`trim`/`count`/`join`/`default` sowie `{{#if}}`, `{{#unless}}`- und `{{#each}}`-Blöcke. `--quiet`, `--verbose` und `--log-level` steuern stderr; `--log-json` gibt JSON-Zeilen aus, damit stdout für Befehlsausgaben sauber bleibt.

## Leistungsoptimierung

xfetch verwendet mehrere Leistungsoptimierungen:

### Paralleles Probing

Die folgenden Proben laufen gleichzeitig mit Rusts `thread::scope`:

- GPU-Erkennung
- Paketzählung
- Öffentlicher IP-Abruf
- Erweiterte Opt-in-CPU-/Inventar-Probes unter Linux

Dies reduziert die Gesamtausführungszeit durch parallele Ausführung von E/A-gebundenen Operationen. In 1.0.8 löst der Linux-Fetch-Pfad GPU-Namen aus `/sys/bus/pci/devices` + `pci.ids` auf (mit `lspci -mm`-Fallback), nutzt einen einzigen `getifaddrs`-Durchlauf für reine Adress-Netzwerkmodule, führt xpm/pacman-Paketdatenbank-Scans auf begrenzten Scoped-Worker-Threads aus und lädt nur die angeforderten `sinf`-Hardware-Abschnitte. macOS-Probes nutzen IOKit für GPU und Akku, In-Process-Datetime und das Opt-in-Fast-Disk-Listing (`DiskRefreshKind::with_fast_storage()`). Der Windows-Fetch-Pfad durchläuft nur Prozess-Ahnen für die Shell-Erkennung, liest `%APPDATA%`/`%LOCALAPPDATA%` direkt, startet sinf-Snapshot und Probe-Threads parallel und zählt Scoop-Apps direkt aus seinen Apps-Verzeichnissen mit `scoop list` als Fallback. Siehe [Benchmarks](benchmarks.md) für gemessene Ergebnisse.

### Lazy Initialization

Systemressourcen werden nur initialisiert, wenn das entsprechende Modul angefordert wird:

- `sysinfo::System` (CPU, Arbeitsspeicher, Festplatten, Netzwerke) -- wird lazy initialisiert
- `sysinfo::Disks` -- wird nur initialisiert, wenn ein Festplattenmodul konfiguriert ist
- `sysinfo::Networks` -- wird nur initialisiert, wenn ein Netzwerkmodul konfiguriert ist
- `sysinfo::Components` -- wird nur initialisiert, wenn Temperaturmodule konfiguriert waren

### Caching

Paketanzahlen und offentliche IP-Abfragen werden mit TTLs zwischengespeichert, um redundante Systemaufrufe und Netzwerkanfragen zu vermeiden.

## Umgebungsvariablen-Referenz

| Variable | Beschreibung | Verwendet von |
|----------|-------------|---------|
| `USER` / `LOGNAME` | Aktueller Benutzername | Kernmodule (`user`) |
| `SHELL` | Aktueller Shell-Pfad | Kernmodule (`shell`) |
| `HOME` | Home-Verzeichnispfad | Kernmodule, Plugin-Erkennung |
| `TERM_PROGRAM` | Terminalemulator-Name | Kernmodule (`terminal`) |
| `TERM` | Terminaltyp | Kernmodule (`terminal`) |
| `WT_SESSION` | Windows-Terminal-Sitzung | Kernmodule (`terminal`) |
| `XDG_CURRENT_DESKTOP` | Desktop-Umgebung | Kernmodule (`wm`) |
| `DESKTOP_SESSION` | Desktop-Sitzungsname | Kernmodule (`wm`) |
| `XFETCH_PLUGIN_REPO` | Plugin-Repository-URL | Plugin-Installation |
| `XFETCH_PLUGIN_DEV_DIR` | Plugin-Entwicklungsverzeichnis | Plugin-Erkennung |
| `XFETCH_LAYER_REPO` | Layer-Fallback-Repository | Layer-Installation |
| `XFETCH_LAYER_INDEX` | Layer-Routing-Katalog (URL oder Pfad) | Layer-Discovery |
| `XFETCH_LAYER_DEV_DIR` | Layer-Entwicklungsverzeichnis | Layer-Discovery |
| `XFETCH_BACKUP_PASSPHRASE` | Passphrase für verschlüsselte Backups | `config backup`/`restore` |
| `XFETCH_WASM_LOG_LEVEL` | Log-Schwelle für Wasm-Gäste (`off`..`debug`) | Wasm-Runtime |
| `XFETCH_THEME_INDEX` / `XFETCH_LOGOS_URL` | Overrides für Theme-Registry und Logo-Katalog | Theme-/Logo-Befehle |
| `XFETCH_UPDATE_API` | GitHub-API-Endpunkt für Updates | `xfetch update` |
| `GITHUB_USER` | GitHub-Benutzername | github-stats-Plugin |
| `GH_TOKEN` / `GITHUB_TOKEN` | GitHub-Token, um das API-Rate-Limit für Updates zu erhöhen | `xfetch update` |
| `CARGO_NET_GIT_FETCH_WITH_CLI` | Git-CLI-Abruf erzwingen | Plugin-Builds |
