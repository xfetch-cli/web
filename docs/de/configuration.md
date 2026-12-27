# Konfiguration

xfetch verwendet eine JSONC (JSON mit Kommentaren) Konfigurationsdatei. Der Standardspeicherort ist `~/.config/xfetch/config.jsonc`. Sie konnen eine Standardkonfiguration mit `xfetch --gen-config` generieren oder einen benutzerdefinierten Pfad mit `xfetch --config <pfad>` verwenden.

## Konfigurationsdatei-Format

JSONC erweitert standard JSON um C-Style (`//`) und C++-Style (`/* */`) Kommentare sowie nachgestellte Kommas in Objekten und Arrays.

## Vollstandige Konfigurationsreferenz

```jsonc
{
    "layout": "section",
    "modules": [
        {
            "type": "group",
            "title": "Hardware",
            "modules": [
                "hostname",
                "cpu",
                "gpu",
                "memory",
                "swap",
                "disk",
                "battery"
            ]
        },
        {
            "type": "group",
            "title": "Software",
            "modules": [
                "os",
                "kernel",
                "packages",
                "shell",
                "wm",
                "terminal",
                "local_ip"
            ]
        },
        "palette"
    ],
    "show_colors": true,
    "icons": {
        "hostname": "\uf109",
        "cpu": "\uf2db",
        "gpu": "\uf0b9"
    },
    "colors": {
        "hostname": "Green",
        "cpu": "Green",
        "os": "Yellow"
    },
    "palette_style": "squares",
    "logo_path": null,
    "ascii": null,
    "header_icons": null,
    "footer_text": null,
    "disable_ip_fetching": false,
    "disable_cache": false,
    "logo_animation": null,
    "info_plugins": [],
    "effects": [],
    "layers": [],
    "share_hide": ["user"],
    "logo_colors": ["Magenta", "Cyan"]
}
```

## Feldreferenz

### Felder der obersten Ebene

| Feld | Typ | Standard | Beschreibung |
|-------|------|---------|-------------|
| `layout` | `string` oder `null` | `null` (classic) | Layout-Stil-Name |
| `modules` | `array` | (siehe unten) | Geordnete Liste von Modulen oder Modulgruppen |
| `show_colors` | `boolean` | `true` | ANSI-Farbausgabe aktivieren |
| `icons` | `object` | (eingebaute Standards) | Modulspezifische Icon-Zuordnungen |
| `colors` | `object` | (eingebaute Standards) | Modulspezifische Farbzuordnungen |
| `palette_style` | `string` | `"squares"` | Paletten-Anzeigestil |
| `logo_path` | `string` oder `null` | `null` | Pfad zu einer benutzerdefinierten Logodatei |
| `ascii` | `string` oder `null` | `null` | Pfad zu einer ASCII-Kunst-Datei (Alternative zu logo_path) |
| `logo_width` | `number` oder `null` | `auto` (28% der Terminalbreite, begrenzt 12-42) | Breitenbeschränkung fur Bildlogos (in Terminal-Spalten, automatisch berechnet wenn nicht gesetzt) |
| `logo_height` | `number` oder `null` | `null` | Hohenbeschränkung fur Bildlogos (in Terminal-Zeilen) |
| `logo_gap` | `number` oder `null` | `12` | Abstand zwischen dem Logo/Bild und dem Infotext (in Spalten) |
| `logo_kitty` | `boolean` oder `null` | `true` (in Kitty) | Kitty natives Bildprotokoll verwenden (`true`) oder Half-Block-Rendering (`false`). Half-Block hat geringere Auflosung, vermeidet aber Layout-Probleme |
| `logo_color` | `string` oder `null` | `null` | Farbe fur das ASCII-Logo: Name (`"Cyan"`), 256-Farben-Index (`"196"`) oder Hex-RGB (`"#FF0000"`) |
| `logo_padding` | `number` oder `null` | `0` | Fuhrende Leerzeichen vor dem Logo |
| `logo_type` | `string` oder `null` | `"auto"` | `"auto"` (nach Endung), `"ascii"` (Text erzwingen), `"image"` (Bild erzwingen) |
| `show_keys` | `boolean` | `false` | Rendert `Schlussel: Wert` in den Icon-Layouts |
| `key_width` | `number` oder `null` | auto | Fullt den Schlussel auf diese Spaltenbreite, um Werte auszurichten |
| `labels` | `object` oder `null` | `{}` | Benennt den Schlussel einer Zeile pro Modul um; ein leerer String blendet den Schlussel aus |
| `formats` | `object` oder `null` | `{}` | Wertvorlagen mit `{feld}`-Platzhaltern pro Modul |
| `header_icons` | `array` oder `null` | `null` | Icons fur den oberen Rand (Pac-Man-Layout) |
| `footer_text` | `string` oder `null` | `null` | Text fur den unteren Rand (Pac-Man-Layout) |
| `disable_ip_fetching` | `boolean` | `false` | Abrufen der offentlichen IP aus Datenschutzgrunden deaktivieren |
| `disable_cache` | `boolean` | `false` | Daten-Caching deaktivieren |
| `os_wsl_style` | `string` | `"minimal"` | WSL-OS-Darstellung (nur Linux): `off` (einfacher Name), `minimal` (fugt `(WSL)` hinzu), `full` (fugt WSL-Version und WSLg hinzu) |
| `logo_animation` | `object` oder `null` | `null` | Logo-Animationskonfiguration |
| `info_plugins` | `array` | `[]` | Liste der auszufuhrenden Info-Plugins |
| `config_providers` | `array` | `[]` | Liste der Konfigurations-Provider-Erweiterungen, die nach der Themenzusammenfuhrung ausgefuhrt werden |
| `theme` | `string` oder `null` | `null` | Theme-Name zum Anwenden (nur visuelle Felder) |
| `daemon` | `boolean` | `false` | Im animierten Daemon-Modus ausfuhren (fixiert den Fetch am oberen Terminalrand) |
| `daemon_min_rows` | `number` | `6` | Mindestterminalzeilen fur den animierten Daemon |
| `daemon_live` | `boolean` | `false` | Live-Statistikblock am oberen Terminalrand fixieren und Module periodisch neu abfragen |
| `daemon_live_refresh` | `number` oder `null` | (plattformabhangig) | Aktualisierungsintervall des Live-Daemons in Sekunden |
| `daemon_live_modules` | `array` oder `null` | (plattformabhangig) | Vom Live-Daemon angezeigte Module |
| `daemon_live_reload` | `boolean` | `false` | Hot-Reload der Konfiguration im Live-Daemon-Modus |
| `custom_x` | `object` oder `null` | `null` | Rahmenvorlagen fur das `custom-x`-Layout |
| `effects` | `object`, `array` oder `null` | `null` | Intro-Effekte, die auf die Inhaltszeilen angewendet werden |
| `layers` | `array` | `[]` | Aktivierte Layer und die Fetch-Hooks, die sie ausführen |
| `share_hide` | `array` | `[]` | Zusätzliche Modulschlüssel, die `--share` neben dem standardmäßigen sensiblen Satz ausblendet (u. a. `user`, `hostname`/`host`, `header`, `local_ip`, `local_ip:v6`, `public_ip`, `interfaces`, `interfaces:link`, `neighbors`, `dns`, `wifi`, `palette` und Plugins) |
| `logo_colors` | `array` oder `null` | `null` | Logo-Farben pro Zeile; Zeile `i` nutzt `logo_colors[i % len]` und gewinnt gegen `logo_color` |
| `logo_kitty_transfer` | `string` oder `null` | `"inline"` | Kitty-Bildtransport: `inline` (Graphics-Escape) oder `file` (temporäre Datei); außerhalb von Kitty ignoriert |

### Standardmodule

Wenn keine Module angegeben sind, verwendet xfetch:

```
["os", "kernel", "uptime", "packages", "wm", "shell", "disk", "cpu", "gpu", "memory", "battery"]
```

### Verfügbare Module

`xfetch --list-modules` zeigt die maßgebliche Registry. Module mit Doppelpunkt (`cpu:*`, `disk:*`, `packages:*`, `interfaces:link`, `local_ip:v6`, `memory:hardware`) sind Opt-in-Submodule: Ihre Probes laufen nur, wenn der Schlüssel in `modules` steht, und sie liefern `N/A`, wenn Plattform oder Hardware keine Daten liefern können. Erweiterte Probes begrenzen die Ausgabe mit mehreren Einträgen, bereinigen Anzeigetexte und lassen Seriennummern weg.

| Schlüssel | Beschreibung | Plattformen |
|-----------|--------------|-------------|
| `os` | Name und Architektur des Betriebssystems | alle |
| `kernel` | Kernel-Version | alle |
| `hostname` / `host` | Hostname der Maschine | alle |
| `user` | Aktueller Benutzername | alle |
| `shell` | Aktuelle Shell (bash, zsh, powershell, etc.) | alle |
| `terminal` | Aktueller Terminalemulator | alle |
| `wm` | Fenstermanager / Desktop-Umgebung | alle |
| `cpu` | CPU-Modell und Frequenz | alle |
| `cpu:temp` | CPU-Temperatur (hwmon/thermal) | Linux |
| `cpu:power` | CPU-Paketleistung (RAPL/hwmon) | Linux |
| `cpu:vendor` | CPU-Vendor und Family/Model/Stepping | Linux, macOS, Windows |
| `cpu:microcode` | CPU-Microcode-Revision | Linux, macOS, Windows |
| `cpu:topology` | CPU-Sockets, physische Kerne und Threads | Linux, Windows |
| `cpu:caches` | CPU-Cache-Level und -Größen | Linux, Windows |
| `virtualization` | Hypervisor- und Container-Erkennung | Linux, macOS, Windows |
| `cgroup` | Aktuelle cgroup-Version, Memory/CPU/PID/IO-Limits und PSI | Linux |
| `gpu` | GPU-Modell | alle |
| `memory` | RAM-Nutzung | alle |
| `swap` | Swap-Nutzung | alle |
| `disk` | Disk-Nutzung (erste Festplatte) | alle |
| `disk:health` | SMART-Gesundheit der ersten Festplatte | Linux, Windows |
| `disk:io` | I/O-Zähler der ersten Festplatte | Linux, Windows |
| `disk:inodes` | Inode-Nutzung der ersten Festplatte | Linux |
| `disk:partitions` | Gemountete Partitionen mit Größe, Dateisystem und Mount-Optionen | Linux, Windows |
| `disk:devices` | Physische Speichergeräte, Modell, Größe und HDD/SSD | Linux, Windows |
| `power_supplies` | Akkus, UPS, Netzteil, USB- und Wireless-Versorgung | Linux, macOS, Windows |
| `sensors` | Hardware-Sensoren mit Einheiten und Alarmen | Linux, macOS |
| `firmware` | BIOS-, Board- und Chassis-Inventar | Linux, Windows |
| `memory:hardware` | SMBIOS-Speichermodule und belegte/leere Slots | Linux, Windows |
| `pci` | PCI-Geräte mit Treiber, PCIe-Link, NUMA und IOMMU-Details | Linux, Windows |
| `displays` | Inventar verbundener Displays und physische Größe | Linux, Windows |
| `battery` | Akkuprozentsatz und -status | alle |
| `local_ip` | Lokale IPv4-Adresse | alle |
| `local_ip:v6` | Lokale IPv6-Adresse | alle |
| `public_ip` | Öffentliche IP-Adresse (erfordert Netzwerk) | alle |
| `interfaces` | Netzwerkschnittstellen | alle |
| `interfaces:link` | Link-Status, Geschwindigkeit, Duplex, Carrier und Drop-/Fehlerzähler | Linux, macOS, Windows |
| `neighbors` | ARP/NDP-Nachbartabelle | Linux, macOS, Windows |
| `dns` | Konfigurierte DNS-Server | Linux, Windows |
| `wifi` | WLAN-SSID, Signal und Frequenz | Linux, Windows |
| `uptime` | Systembetriebszeit | alle |
| `packages` | Gesamtpaketanzahl über erkannte Manager | alle |
| `packages:<manager>` | Paketanzahl eines Managers (z. B. `packages:pacman`) | pro Manager |
| `datetime` | Aktuelles Datum und Uhrzeit | alle |
| `palette` | Farbpalette | alle |
| `header` | `user@hostname`-Zeile | alle |
| `sep` | Trennlinie | alle |
| `plugin:<name>` | Modul eines installierten Plugins | Plugin |

`--share` blendet standardmäßig immer `user`, `hostname`/`host`, `header`, `local_ip`, `local_ip:v6`, `public_ip`, `interfaces` (einschließlich `interfaces:link`), `neighbors`, `dns`, `wifi`, `palette` und Plugin-Ausgaben aus.

### Modulgruppen

Module konnen fur die Layouts `section`, `tree` und `side-block` in benannte Gruppen organisiert werden:

```jsonc
{
    "type": "group",
    "title": "Hardware",
    "modules": ["cpu", "gpu", "memory"]
}
```

Gruppen konnen verschachtelt werden:

```jsonc
{
    "type": "group",
    "title": "System",
    "modules": [
        {
            "type": "group",
            "title": "Hardware",
            "modules": ["cpu", "gpu"]
        },
        {
            "type": "group",
            "title": "Software",
            "modules": ["os", "kernel"]
        }
    ]
}
```

### Icons

Icons bilden Modulnamen auf Anzeigezeichenketten ab. Nerd Font Glyphen werden haufig verwendet, aber jede Unicode- oder Textzeichenkette funktioniert.

```jsonc
{
    "icons": {
        "os": "\uf17c",
        "kernel": "\uf17c",
        "hostname": "\uf109",
        "cpu": "\uf2db",
        "gpu": "\uf0b9",
        "memory": "\ue266",
        "swap": "\uf0c5",
        "disk": "\uf0a0",
        "battery": "\uf240",
        "uptime": "\uf253",
        "packages": "\uf187",
        "shell": "\uf0e7",
        "terminal": "\uf0e7",
        "wm": "\uf08e",
        "user": "\uf007",
        "datetime": "\uf017",
        "local_ip": "\uf0ac",
        "palette": "\uf0eb",
        "plugin:<name>": "\uf271"
    }
}
```

Modulschussel mit dem Prefix `plugin:` (z. B. `plugin:docker`) werden fur pluginbereitgestellte Informationen verwendet.

### Farben

Farben bilden Modulnamen auf ANSI-Farbnamen ab:

```jsonc
{
    "colors": {
        "os": "Cyan",
        "kernel": "White",
        "wm": "Blue",
        "shell": "Green",
        "cpu": "Green",
        "gpu": "Green",
        "memory": "Green",
        "disk": "Green",
        "battery": "Green",
        "packages": "Yellow",
        "hostname": "Green",
        "uptime": "Yellow",
        "terminal": "Green",
        "user": "Magenta"
    }
}
```

**Verfugbare Farbnamen:**

| Name | ANSI-Code |
|------|-----------|
| `Black` | 30 |
| `Red` | 31 |
| `Green` | 32 |
| `Yellow` | 33 |
| `Blue` | 34 |
| `Magenta` | 35 |
| `Cyan` | 36 |
| `White` | 37 |
| `Grey` oder `Gray` | 90 |

Farbnamen sind unabhängig von der Groß-/Kleinschreibung. Das vollständige Set enthält auch `DarkGrey`/`DarkGray`, `DarkRed`, `DarkGreen`, `DarkYellow`, `DarkBlue`, `DarkMagenta` und `DarkCyan`. Auch 256-Farben-Indizes (`"196"`) und Hex-RGB (`"#FF0000"`) werden akzeptiert.

### Palettenstile

Das Modul `palette` zeigt ein Farbmuster an. Verfugbare Stile:

| Stil | Beschreibung |
|-------|-------------|
| `"squares"` | Hintergrundfarbblocke (Standard) |
| `"circles"` | Vordergrundfarbkreise |
| `"triangles"` | Vordergrundfarbdreiecke |
| `"lines"` | Dicke horizontale Farbbalken |

### Animationskonfiguration

Das Feld `logo_animation` aktiviert ASCII-Logo-Animation uber ein Plugin:

```jsonc
{
    "logo_animation": {
        "plugin": "animate-logo",
        "fps": 12,
        "duration_ms": 1200,
        "loop": false,
        "style": "sweep",
        "frames_path": "~/.config/xfetch/logos/frames.txt"
    }
}
```

| Feld | Typ | Beschreibung |
|-------|------|-------------|
| `plugin` | `string` | Plugin-Name (z. B. `"animate-logo"`) |
| `fps` | `number` | Bilder pro Sekunde (1-60) |
| `duration_ms` | `number` | Gesamte Animationsdauer in Millisekunden (wird im Daemon-Modus ignoriert) |
| `loop` | `boolean` | Ob die Animation wiederholt werden soll (wird im Daemon-Modus ignoriert) |
| `style` | `string` | Animationsstil: `"sweep"`, `"wave"`, `"rainbow"`, `"sparkle"`, `"breathing"`, `"frame"`, `"none"` |
| `frames_path` | `string` oder `array` | Frame-Quelle für den Stil `"frame"`: eine Datei mit Frames getrennt durch eine Zeile mit `===`, oder ein Array von Dateien (eine pro Frame) |
| `timeout_secs` | `number` | Optionale Zeituberschreitung fur das Animations-Plugin in Sekunden |

### Plugin-Integration

Info-Plugins werden im Array `info_plugins` konfiguriert:

```jsonc
{
    "info_plugins": [
        {
            "plugin": "github-stats",
            "args": {
                "username": "myuser",
                "max_lines": 3
            }
        },
        {
            "plugin": "docker"
        }
    ]
}
```

| Feld | Typ | Beschreibung |
|-------|------|-------------|
| `plugin` | `string` | Plugin-Name (installiert als `xfetch-plugin-<name>`) |
| `args` | `object` oder `null` | Beliebige JSON-Argumente, die an das Plugin ubergeben werden |
| `timeout_secs` | `number` oder `null` | Optionale Zeituberschreitung pro Plugin in Sekunden |

Plugin-Daten werden uber Modulschussel mit dem Prefix `plugin:` abgerufen:

```jsonc
{
    "modules": ["os", "kernel", "plugin:github-stats", "plugin:docker"]
}
```

### Konfigurationsanbieter

Das Feld `config_providers` ermoglicht Erweiterungen auf Konfigurationsebene, die Konfiguration vor dem Rendering zu andern. Erweiterungen werden nach der Themenzusammenfuhrung in Deklarationsreihenfolge ausgefuhrt:

```jsonc
{
    "config_providers": [
        {
            "extension": "config-roulette",
            "args": {
                "routes": "~/.config/xfetch/routes.json",
                "strategy": "random"
            }
        },
        {
            "extension": "layout-override",
            "args": {
                "layout": "tree"
            }
        }
    ]
}
```

| Feld | Typ | Beschreibung |
|-------|------|-------------|
| `extension` | `string` | Erweiterungsname (Binardatei: `xfetch-extension-<name>`) |
| `args` | `object` oder `null` | Beliebige JSON-Argumente, die an die Erweiterung ubergeben werden |
| `timeout_secs` | `number` oder `null` | Optionale Zeituberschreitung pro Erweiterung in Sekunden |

Erweiterungen kommunizieren uber stdin/stdout JSON, empfangen die vollstandig aufgeloste Konfiguration und geben eine modifizierte Version zuruck. Siehe [Erweiterungen](extensions) fur Details.

## Layer und Fetch-Hooks

Das `layers`-Array aktiviert installierte Layer für Opt-in-Hooks. Die
Installation eines Layers macht seine Top-Level-Befehle verfügbar; Hooks laufen
nur, wenn sie hier gelistet sind.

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

| Feld | Typ | Beschreibung |
| --- | --- | --- |
| `layer` | `string` | Installierter Layer-Name (`xfetch-layer-<name>`). |
| `hooks` | `array` | `pre_fetch` (ersetzt die aufgelöste Konfiguration) und/oder `post_render` (ersetzt gerenderte Zeilen). |
| `args` | `object` oder `null` | Freie Argumente für den Layer. |
| `timeout_secs` | `number` oder `null` | Sicherheitsnetz für native Layer (Standard 30); `0` deaktiviert das Core-Limit. Wasm-Layer behalten ihr Manifest-Limit. |

Hooks laufen in Konfigurationsreihenfolge; ein fehlschlagender oder ungültiger
Hook wird gemeldet und übersprungen. `pre_fetch` und `post_render` laufen nie
bei `--share`, im TUI-Preview oder bei `xfetch run --render`. Die Installation
eines Layers genügt für seine Befehle; Layer-Installationen und -Updates
bevorzugen verifizierte vorgebaute native Artefakte (`xfetch-artifacts.json`
mit Wurzelpfad-Unterstützung, rohe Release-Binaries, SHA-256) und akzeptieren
`--prebuilt` für ein Pflicht-Artefakt oder `--source` für einen Quell-Build
(siehe [CLI-Referenz](cli.md)). Siehe [Layer](layers.md) für das Protokoll.

## Konfigurationsdatei-Speicherorte nach Plattform

| Plattform | Standard-Konfigurationspfad |
|----------|-------------------|
| Linux | `~/.config/xfetch/config.jsonc` |
| macOS | `~/Library/Application Support/xfetch/config.jsonc` |
| Windows | `%APPDATA%\xfetch\config.jsonc` |
