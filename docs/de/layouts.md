# Layouts

xfetch unterstutzt mehrere visuelle Layouts zur Anzeige von Systeminformationen. Jedes Layout ordnet Module, Gruppen und das Logo unterschiedlich an. Layouts werden uber das Feld `layout` in der Konfigurationsdatei ausgewahlt.

## Layout-Ubersicht

| Konfigurationswert | Beschreibung |
|--------------|-------------|
| `null` oder `"default"` | Klassisch nebeneinander: Logo links, Info rechts |
| `"right"` | Spiegelt das klassische Layout: Info links, Logo rechts |
| `"section"` | Gruppierte Informationen mit Abschnittsuberschriften |
| `"pacman"` | Gerahmtes Layout mit dekorativer Kopf- und Fuzeile |
| `"side-block"` | Zwei Spalten: Icons links, Werte rechts |
| `"tree"` | Hierarchischer Baum mit Verzweigungsverbindern |
| `"box"` | Abgerundete Box um den gesamten Inhalt |
| `"section-box"` | Wie `section`, aber jede Gruppe wird als eigene Box mit Titel im oberen Rand gezeichnet |
| `"custom-x"` | Vollstandig konfigurierbare Rahmenvorlagen (Feld `custom_x`) |
| `"line"` | Klassisch mit `---`-Trennern alle 3 Elemente |
| `"dots"` | Klassisch mit `...`-Trennern alle 3 Elemente |
| `"bottom_line"` | Klassisch mit einer `---`-Linie am unteren Rand |
| `"compact"` | Minimale Ausgabe ohne Rander oder Trennzeichen |
| `"minimal"` | Reines `key: value`-Format, keine Icons oder Farben |
| `"horizontal"` | Logo oberhalb des Inhalts (vertikal gestapelt) |
| `"bottom"` | Inhalt oberhalb des Logos (vertikal gestapelt) |

## Standard / Klassisches Layout

Das Standardlayout platziert das Logo (ASCII-Kunst oder Bild) auf der linken Seite und Informationszeilen auf der rechten Seite, getrennt durch einen zweiraumigen Abstand.

```
__  __                               OS: Arch Linux x86_64
  \ \/ /                             Kernel: 6.6.87.2-arch1-1
   \  /                              Uptime: 2 hours, 15 mins
   /  \                              Packages: 657
  /_/\_\                             Shell: zsh
 /____/linux                         Terminal: WezTerm
---------BEGIN PUBLIC KEY----------   WM: Hyprland
MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMII CPU: Intel i5-7400 @ 3.00GHz (4)
BCgKCAQEAwtU/XOS/xOf/FakeKeyDataFor GPU: NVIDIA GeForce RTX 3060
ArtPutHere+Of/XOSLINUXDISTRO/gD4t4+ Memory: 3.10 GiB / 7.74 GiB (40%)
...                                  Disk: 120.5 GiB / 256 GiB (47%)
----------END PUBLIC KEY-----------   Battery: 85% [Charging]
```

Dies ist die Standardeinstellung, wenn kein Feld `layout` angegeben ist oder wenn es auf `null` gesetzt ist.

## Abschnitts-Layout

Gruppiert Module unter titelierten Abschnitten. Verwendet `------ Title ------`-Uberschriften und rückt Inhalte ein mit einem senkrechten Strich.

```
------ Hardware ------
hostname thinkpad-x1
cpu      Intel i5-7400 @ 3.00GHz (4)
gpu      NVIDIA GeForce RTX 3060
memory   3.10 GiB / 7.74 GiB (40%)
disk     120.5 GiB / 256 GiB (47%) - ext4
battery  85% [Charging]

------ Software ------
os       Arch Linux x86_64
kernel   6.6.87.2-arch1-1
packages 657
shell    zsh
wm       Hyprland
terminal WezTerm

------ Session ------
user     xscriptor
uptime   2 hours, 15 mins
datetime 2026-07-23 14:30:00
```

Konfiguration:

```jsonc
{
    "layout": "section",
    "modules": [
        {
            "type": "group",
            "title": "Hardware",
            "modules": ["hostname", "cpu", "gpu", "memory", "disk", "battery"]
        },
        {
            "type": "group",
            "title": "Software",
            "modules": ["os", "kernel", "packages", "shell", "wm", "terminal"]
        },
        {
            "type": "group",
            "title": "Session",
            "modules": ["user", "uptime", "datetime"]
        }
    ]
}
```

## Section-Box-Layout

Jede Modulgruppe wird als eigene abgerundete Box gezeichnet, mit dem Gruppentitel im oberen Rand. Dies kombiniert die Gruppierung von `section` mit dem umrahmten Look von `box`.

```
╭─── Hardware ─────────────────────╮
│ hostname thinkpad-x1             │
│ cpu      Intel i5-7400 @ 3.00GHz │
│ gpu      NVIDIA GeForce RTX 3060 │
│ memory   3.10 GiB / 7.74 GiB     │
╰──────────────────────────────────╯
╭─── Software ─────────────────────╮
│ os       Arch Linux x86_64       │
│ kernel   6.6.87.2-arch1-1        │
│ shell    zsh                     │
│ terminal WezTerm                 │
╰──────────────────────────────────╯
```

Konfiguration:

```jsonc
{
    "layout": "section-box",
    "modules": [
        {
            "type": "group",
            "title": "Hardware",
            "modules": ["hostname", "cpu", "gpu", "memory"]
        },
        {
            "type": "group",
            "title": "Software",
            "modules": ["os", "kernel", "shell", "terminal"]
        }
    ]
}
```

## Pac-Man-Layout

Ein gerahmtes Layout mit einem dekorativen oberen Rand, der Pac-Man ahnelt, konfigurierbaren Kopf-Icons, einem unteren Rand mit Fusstext und Inhalt dazwischen.

```
╭── ᗧ ● ● ● ● ───────────────────────╮
│                                      │
│ xscriptor@thinkpad-x1                │
│ OS:      Arch Linux x86_64           │
│ Kernel:  6.6.87.2-arch1-1           │
│ Uptime:  2 hours, 15 mins            │
│ Packages: 657                        │
│ Shell:   zsh                         │
│ CPU:     Intel i5-7400               │
│ Memory:  3.10 GiB / 7.74 GiB (40%)  │
│                                      │
╰──────────────────── GAME OVER ───────╯
```

Konfiguration:

```jsonc
{
    "layout": "pacman",
    "header_icons": ["\u15a7", "\u25cf", "\u25cf", "\u25cf", "\u25cf"],
    "footer_text": "GAME OVER",
    "modules": ["header", "os", "kernel", "uptime", "packages", "shell", "cpu", "memory"]
}
```

Das Modul `header` zeigt `user@hostname` an. Das Array `header_icons` fullt den oberen Rand. Der `footer_text` erscheint im unteren Rand.

## Seitenblock-Layout

Zwei ausgerichtete Boxen: Die linke Box enthalt Icons, die rechte Box enthalt Werte. Gruppentitel erscheinen als Abschnittsuberschriften innerhalb der Blocke.

```
┌ Icons ───────────────────┐ ┌ Values ──────────────────────┐
│ \uf17c                   │ │ OS                           │
│ \ue266                   │ │ Memory                       │
│ \uf2db                   │ │ CPU                          │
│ \uf0b9                   │ │ GPU                          │
│ \uf240                   │ │ Battery                      │
└──────────────────────────┘ └──────────────────────────────┘
```

## Baum-Layout

Hierarchisches Layout mit Baumverbindern (`---`, `+-`, `\-`), die die Modulverschachtelung zeigen.

```
\uf17c OS
\uf17c Kernel
\uf109 Hostname
  \uf2db CPU
  \uf0b9 GPU
  \ue266 Memory
  \uf0a0 Disk
  \uf240 Battery
```

Gruppen werden mit ihren Titeln als Elternknoten und Modulen als Kindern dargestellt:

```
DE
  \uf08e Hyprland
  \uf0e7 WezTerm
PC
  \uf2db Intel i5-7400 @ 3.00GHz (4)
  \uf0b9 NVIDIA GeForce RTX 3060
  \ue266 3.10 GiB / 7.74 GiB (40%)
  \uf0a0 120.5 GiB / 256 GiB (47%) - ext4
  \uf240 85% [Charging]
```

## Box-Layout

Der gesamte Inhalt in einer Box mit abgerundeten Ecken:

```
╭──────────────────────────────────────╮
│                                      │
│ OS:      Arch Linux x86_64           │
│ Kernel:  6.6.87.2-arch1-1           │
│ Uptime:  2 hours, 15 mins            │
│ Packages: 657                        │
│ Shell:   zsh                         │
│ CPU:     Intel i5-7400 @ 3.00GHz (4) │
│ Memory:  3.10 GiB / 7.74 GiB (40%)  │
│                                      │
╰──────────────────────────────────────╯
```

## Linien-, Punkte-, Untere-Linie-Layouts

Varianten des klassischen Layouts mit dekorativen Trennzeichen:

### Linien-Layout (Trenner alle 3 Elemente)

```
OS:   Arch Linux x86_64
Kernel: 6.6.87.2-arch1-1
Uptime: 2 hours, 15 mins
─────────────────────────────────────────
Packages: 657
Shell: zsh
Terminal: WezTerm
─────────────────────────────────────────
WM: Hyprland
CPU: Intel i5-7400 @ 3.00GHz (4)
Memory: 3.10 GiB / 7.74 GiB (40%)
```

### Punkte-Layout (Trenner alle 3 Elemente)

```
OS:   Arch Linux x86_64
Kernel: 6.6.87.2-arch1-1
Uptime: 2 hours, 15 mins
...
Packages: 657
Shell: zsh
Terminal: WezTerm
...
WM: Hyprland
CPU: Intel i5-7400 @ 3.00GHz (4)
Memory: 3.10 GiB / 7.74 GiB (40%)
```

### Untere-Linie-Layout (Linie am unteren Rand)

```
OS:   Arch Linux x86_64
Kernel: 6.6.87.2-arch1-1
Uptime: 2 hours, 15 mins
─────────────────────────────────────────
```

## Kompaktes Layout

Minimale Ausgabe ohne Rander, Uberschriften oder Trennzeichen. Nur Icon und Wert pro Zeile.

```
\uf17c Arch Linux x86_64
\uf17c 6.6.87.2-arch1-1
\uf109 thinkpad-x1
\uf2db Intel i5-7400 @ 3.00GHz (4)
\uf0b9 NVIDIA GeForce RTX 3060
\ue266 3.10 GiB / 7.74 GiB (40%)
\uf0a0 120.5 GiB / 256 GiB (47%) - ext4
```

## Minimales Layout

Reines Textformat ohne Icons oder Farben. Verwendet vertikale Stapelung (Logo wird nicht angezeigt).

```
os: Arch Linux x86_64
kernel: 6.6.87.2-arch1-1
hostname: thinkpad-x1
cpu: Intel i5-7400 @ 3.00GHz (4)
memory: 3.10 GiB / 7.74 GiB (40%)
disk: 120.5 GiB / 256 GiB (47%) - ext4
```

## Horizontale und Untere Layouts

Varianten, die die Position des Logos relativ zum Inhalt andern:

- **Horizontal:** Logo oben, Inhalt unten (nutzlich fur breite Terminals)
- **Unten:** Inhalt oben, Logo unten (wie Standard, aber vertikal gestapelt)

Diese Layouts zeigen das Logo nicht nebeneinander an. Stattdessen stapeln sie das Logo und den Inhalt vertikal.

## Rechts-Layout

Spiegelt das klassische Layout: Die Info-Spalte bleibt links und das ASCII- oder Bildlogo wird rechts gerendert. Bildlogos nutzen dieselben Breiten- und Abstandseinstellungen wie das klassische Layout.

```jsonc
{
    "layout": "right",
    "logo_path": "~/.config/xfetch/logo.png",
    "logo_width": 24
}
```

## Modulgruppierung

Für die Layouts `tree` und `section` lassen sich Gruppen in der `modules`-Liste definieren:

```jsonc
"modules": [
    // Einfaches Modul
    "uptime",

    // Gruppe
    {
        "type": "group",
        "title": "Group Title",
        "modules": [
            "os",
            "kernel"
            // Gruppen lassen sich auch verschachteln!
        ]
    }
]
```

## Verfügbare Module

`xfetch --list-modules` zeigt die maßgebliche Registry. Die erweiterten Schlüssel sind Opt-in und können `N/A` zurückgeben, wenn Plattform oder Hardware die Daten nicht liefern; Werte mit mehreren Einträgen sind begrenzt, Anzeigetexte werden bereinigt und Seriennummern weggelassen.

- `os`, `kernel`, `hostname`/`host`, `user`, `datetime`, `uptime`, `shell`, `terminal`, `wm`
- `packages` und `packages:<manager>`
- `cpu`, `cpu:temp`, `cpu:power`, `cpu:vendor`, `cpu:microcode`, `cpu:topology`, `cpu:caches`
- `gpu`, `memory`, `swap`
- `disk`, `disk:health`, `disk:io`, `disk:inodes`, `disk:partitions`, `disk:devices`
- `power_supplies`, `sensors`, `firmware`, `memory:hardware`, `pci`, `displays`, `battery`
- `virtualization`, `cgroup`
- `local_ip`, `local_ip:v6`, `public_ip`, `interfaces`, `interfaces:link`, `neighbors`, `dns`, `wifi`
- `palette`, `header`, `sep`, `plugin:<name>` und Gruppeneinträge
