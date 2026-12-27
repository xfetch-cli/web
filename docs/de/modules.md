# Module

xfetch bietet 49 eingebaute Modulschlüssel, darunter erweiterte Hardware- und Netzwerk-Probes, und unterstützt unbegrenzt viele benutzerdefinierte Module durch sein Plugin-System. Module sind die einzelnen Informationsstücke, die in der Ausgabe angezeigt werden.

Erweiterte Schlüssel mit Doppelpunkt (`cpu:*`, `disk:*`, `packages:*`, `interfaces:link`, `local_ip:v6`, `memory:hardware`) sind Opt-in-Submodule: Ihre Probes laufen nur, wenn der Schlüssel in `modules` steht, und sie liefern `N/A`, wenn Plattform oder Hardware keine Daten liefern können. Werte mit mehreren Einträgen sind begrenzt, Anzeigetexte werden bereinigt und Seriennummern weggelassen. Erweiterte Werte stehen normalem Rendering, `--get`, Templates, `--json` (optionale Schlüssel), Daemon-Policies und der TUI zur Verfügung. `xfetch --list-modules` zeigt die kanonische Registry und Plattformen.

## Kernsystemmodule

| Schlüssel | Beschreibung | Quelle |
|-----|-------------|--------|
| `os` | Betriebssystemname, -version und -architektur | sysinfo Crate |
| `kernel` | Kernel-Versionszeichenkette | sysinfo Crate |
| `hostname` oder `host` | Maschinen-Hostname | sysinfo Crate |
| `uptime` | Systembetriebszeit (z. B. "2 hours, 15 mins") | sysinfo Crate |
| `user` | Aktueller Benutzername | `$USER`- oder `$USERNAME`-Umgebungsvariable |
| `datetime` | Aktuelles Datum und Uhrzeit | In-Process / Plattform-API |

### Modul: `os`

Zeigt den OS-Distributionsnamen, die Version und die Architektur an.

```
OS: Arch Linux x86_64
OS: Ubuntu 24.04 LTS aarch64
OS: Windows 11 Pro 23H2 x86_64
OS: macOS 15.1 Sequoia arm64
```

### Modul: `kernel`

Zeigt die Kernel-Versionszeichenkette an.

```
Kernel: 6.6.87.2-arch1-1
Kernel: 10.0.22631
Kernel: 24.1.0
```

### Modul: `hostname`

Zeigt den System-Hostnamen an.

```
Hostname: thinkpad-x1
Hostname: DESKTOP-ABC123
```

### Modul: `uptime`

Zeigt die Systembetriebszeit in für Menschen lesbarem Format an.

```
Uptime: 2 hours, 15 mins
Uptime: 14 days, 6 hours, 42 mins
```

### Modul: `user`

Zeigt den aktuellen Benutzernamen an.

```
User: xscriptor
User: john
```

### Modul: `datetime`

Zeigt das aktuelle Datum und die Uhrzeit im ISO-ähnlichen Format an.

```
Datetime: 2026-07-23 14:30:00
```

## Hardwaremodule

| Schlüssel | Beschreibung | Plattform |
|-----|-------------|------------|
| `cpu` | CPU-Modell, Kernanzahl und Taktfrequenz | alle |
| `cpu:temp` | CPU-Temperatur aus hwmon/thermal | Linux |
| `cpu:power` | CPU-Paketleistung aus RAPL/hwmon | Linux |
| `cpu:vendor` | CPU-Vendor und Family/Model/Stepping | Linux, macOS, Windows |
| `cpu:microcode` | CPU-Microcode-Revision | Linux, macOS, Windows |
| `cpu:topology` | CPU-Sockets, physische Kerne und Threads | Linux, Windows |
| `cpu:caches` | CPU-Cache-Level und -Größen | Linux, Windows |
| `virtualization` | Hypervisor- und Container-Erkennung | Linux, macOS, Windows |
| `cgroup` | Aktuelle cgroup-Version, Memory/CPU/PID/IO-Limits und PSI | Linux |
| `gpu` | GPU-Modell(e) | alle |
| `memory` | RAM-Nutzung: verwendet / gesamt | sysinfo Crate |
| `swap` | Swap-Nutzung: verwendet / gesamt | sysinfo Crate |
| `disk` | Erste Festplatte: verwendet / gesamt / Dateisystem | sysinfo Crate |
| `disk:health` | SMART-Gesundheit der ersten Festplatte | Linux, Windows |
| `disk:io` | I/O-Zähler der ersten Festplatte | Linux, Windows |
| `disk:inodes` | Inode-Nutzung der ersten Festplatte | Linux |
| `disk:partitions` | Gemountete Partitionen mit Größe, Dateisystem und Mount-Optionen | Linux, Windows |
| `disk:devices` | Physische Speichergeräte, Modell, Größe und HDD/SSD | Linux, Windows |
| `power_supplies` | Akkus, UPS, Netzteil, USB- und Wireless-Versorgung | Linux, macOS, Windows |
| `sensors` | Hardware-Sensoren (Temperatur, Lüfter, Spannung, Leistung, Feuchte, Energie, PWM) mit Einheiten und Alarmen | Linux, macOS |
| `firmware` | BIOS-, Board- und Chassis-Inventar | Linux, Windows |
| `memory:hardware` | SMBIOS-Speichermodule und belegte/leere Slots | Linux, Windows |
| `pci` | PCI-Geräte mit Treiber, PCIe-Link, NUMA und IOMMU-Details | Linux, Windows |
| `displays` | Inventar verbundener Displays und physische Größe | Linux, Windows |
| `battery` | Akkuprozentsatz und -status | alle |

### Modul: `cpu`

Zeigt CPU-Markenname, Anzahl physischer Kerne und Betriebsfrequenz an.

```
CPU: Intel(R) Core(TM) i7-10750H @ 2.60GHz (12)
CPU: Apple M3 Pro (11)
CPU: AMD Ryzen 9 7950X (16) @ 4.50 GHz
```

### Erweiterte CPU-Module

Opt-in-CPU-Probes lesen detaillierte CPU-Daten; Werte werden nur gesammelt, wenn der Schlüssel in `modules` steht:

- `cpu:temp` und `cpu:power` lesen Temperatur und Leistung aus hwmon, Thermal Zones und RAPL (Linux).
- `cpu:vendor` meldet Vendor und Family/Model/Stepping.
- `cpu:microcode` meldet die Microcode-Revision.
- `cpu:topology` meldet Sockets, physische Kerne und Threads.
- `cpu:caches` meldet Cache-Level und -Größen.

```
CPU temp: 47.0 °C
CPU power: 15.2 W
CPU vendor: GenuineIntel family 6 model 158 stepping 10
CPU microcode: 0xf4
CPU topology: 1 socket · 6 cores · 12 threads
CPU caches: L1 384 KiB · L2 1.5 MiB · L3 12 MiB
```

### Modul: `gpu`

Zeigt GPU-Modell(e) an. Mehrere GPUs werden mit " / " verbunden.

```
GPU: NVIDIA GeForce RTX 3060 / Intel UHD Graphics 630
GPU: Apple M3 Pro
GPU: Basic Render Driver
```

Erkennungsmethoden nach Plattform:

| Plattform | Befehl / Quelle |
|----------|-----------------|
| Linux | `lspci -mm` (parst VGA/3D/Display-Controller) |
| Windows | `wmic path win32_videocontroller get name` oder PowerShell |
| macOS | `system_profiler SPDisplaysDataType` (parst "Chipset Model") |

### Modul: `memory`

Zeigt die RAM-Nutzung in GiB mit Prozentsatz an.

```
Memory: 3.10 GiB / 7.74 GiB (40%)
Memory: 16.0 GiB / 32.0 GiB (50%)
```

### Modul: `swap`

Zeigt die Swap-Nutzung in GiB mit Prozentsatz an.

```
Swap: 1.20 GiB / 4.00 GiB (30%)
Swap: 0 B / 0 B (0%)
```

### Modul: `disk`

Zeigt die Nutzung, Gesamtkapazität und den Dateisystemtyp der ersten erkannten Festplatte an.

```
Disk: 120.5 GiB / 256 GiB (47%) - ext4
Disk: 0.00 GiB / 3.87 GiB (0%) - overlay
```

### Erweiterte Disk-Module

Opt-in-Probes für Speicher:

- `disk:health` meldet SMART-Gesundheit, Temperatur, Wear-Level und Power-on-Stunden, wenn Plattform/Treiber sie liefern (`N/A` sonst).
- `disk:io` meldet Lebenszeit-Lese-/Schreibzähler.
- `disk:inodes` meldet Inode-Nutzung (`verwendet / gesamt (Prozent)`).
- `disk:partitions` listet gemountete Partitionen mit Größe, Dateisystem und Mount-Optionen.
- `disk:devices` listet physische Speichergeräte mit Modell, Größe und HDD/SSD-Typ.

```
Disk health: Healthy · 38.0 °C · 4% wear · 1200 h
Disk I/O: 512.00 GiB read / 340.50 GiB written
Disk inodes: 1.2M / 7.8M (15%)
Disk partitions: / 256 GiB ext4 rw,relatime · /boot 1 GiB vfat rw
Disk devices: /dev/nvme0n1 512 GiB SSD (Samsung 980 PRO)
```

### Virtualisierung und cgroups

- `virtualization` erkennt Hypervisoren und Container (Linux, macOS, Windows).
- `cgroup` meldet die aktuelle cgroup-Version, Memory/CPU/PID/IO-Limits und PSI (Linux).

```
Virtualization: KVM / Docker
Cgroup: v2 · memory 8 GiB · cpu.max 400000 100000 · pids 512
```

### Hardware-Inventar-Module

Opt-in-Hardware-Inventarmodule:

- `power_supplies`: Akkus, UPS, Netzteil, USB- und Wireless-Versorgung (Linux, macOS, Windows).
- `sensors`: Hardware-Sensoren (Temperatur, Lüfter, Spannung, Leistung, Feuchte, Energie, PWM) mit Einheiten und Alarmen (Linux, macOS).
- `firmware`: BIOS-, Board- und Chassis-Inventar (Linux, Windows).
- `memory:hardware`: SMBIOS-Speichermodule und belegte/leere Slots (Linux, Windows).
- `pci`: PCI-Geräte mit Treiber, PCIe-Link, NUMA und IOMMU-Details (Linux, Windows).
- `displays`: Inventar verbundener Displays und physische Größe (Linux, Windows).

Diese Probes begrenzen die Ausgabe mit mehreren Einträgen und lassen Seriennummern weg; Anzeigetexte werden bereinigt.

```
Power supplies: BAT0 85% Charging (51.2 Wh) · AC online
Sensors: cpu 47.0 °C · fan1 1200 RPM · nvme 38.0 °C
Firmware: BIOS 1.2.3 (2026-01-15) · Board X570 · Chassis Desktop
Memory hardware: 2/4 slots used · 16 GiB DDR4-3200 (x2)
PCI: 01:00.0 NVIDIA GA106 (nvidia) · PCIe 4.0 x16 · NUMA 0
Displays: eDP-1 1920x1080 14" (309x174 mm) · HDMI-A-1 2560x1440 27"
```

### Modul: `battery`

Zeigt Akkuprozentsatz und Ladestatus an.

```
Battery: 85% [Charging]
Battery: 42% [Discharging]
Battery: 100% [Charged]
Battery: N/A
```

Erkennungsmethoden nach Plattform:

| Plattform | Quelle |
|----------|--------|
| Linux | `/sys/class/power_supply/BAT*/capacity` und `status` |
| macOS | `pmset -g batt` |
| Windows | `wmic path Win32_Battery` oder PowerShell |

## Softwaremodule

| Schlüssel | Beschreibung | Quelle |
|-----|-------------|--------|
| `packages` | Gesamtpaketanzahl über alle erkannten Manager | Plattformspezifische Befehle |
| `packages:<manager>` | Paketanzahl pro Manager (z. B. `packages:pacman`) | Einzelne Manager-Befehle |
| `shell` | Aktueller Shell-Name | `$SHELL`-Umgebungsvariable |
| `terminal` | Terminalemulator-Name | `$TERM_PROGRAM`, `$TERM` |
| `wm` | Fenstermanager oder Desktop-Umgebung | `$XDG_CURRENT_DESKTOP` |

### Modul: `packages`

Zeigt die Gesamtzahl der installierten Pakete an. Wenn mehrere Paketmanager erkannt werden, werden die Anzahlen mit " + " verbunden.

```
Packages: 657 (pacman) + 45 (flatpak) + 12 (snap)
Packages: 128 (brew)
Packages: 24 (scoop)
```

**Unterstützte Paketmanager nach Plattform:**

| Plattform | Manager |
|----------|----------|
| Linux | pacman, aur, xpm, xp, xpm-aur, dpkg, rpm, flatpak, snap, apk, nix-env, xbps-query, portage |
| macOS | brew |
| Windows | scoop, winget |

### Modul: `packages:<manager>`

Zeigt die Anzahl eines bestimmten Paketmanagers einzeln an:

```
packages:pacman  ->  657
packages:brew    ->  128
packages:scoop   ->  24
packages:aur     ->  21   (AUR packages, counted via `pacman -Qm`)
```

### Modul: `shell`

Zeigt den aktuellen Shell-Namen (Basisname von `$SHELL`) an.

```
Shell: zsh
Shell: bash
Shell: powershell
Shell: fish
```

### Modul: `terminal`

Zeigt den Namen des Terminalemulators an.

```
Terminal: WezTerm
Terminal: Windows Terminal
Terminal: iTerm2
Terminal: Alacritty
Terminal: xterm-256color
```

Erkennungspriorität: `$TERM_PROGRAM` > `$WT_SESSION` (Windows Terminal) > `$TERM`

### Modul: `wm`

Zeigt den Fenstermanager oder die Desktop-Umgebung an.

```
WM: Hyprland
WM: GNOME
WM: i3
WM: KDE
WM: Explorer
WM: Aqua
```

Erkennung: Liest `$XDG_CURRENT_DESKTOP` und `$DESKTOP_SESSION`. Fallback auf "Explorer" unter Windows, "Aqua" unter macOS.

## Netzwerkmodule

| Schlüssel | Beschreibung | Plattform |
|-----|-------------|------------|
| `local_ip` | Erste Nicht-Loopback-IPv4-Adresse | alle |
| `local_ip:v6` | Erste Nicht-Loopback-IPv6-Adresse | alle |
| `public_ip` | Öffentliche IP-Adresse (erfordert Netzwerk) | alle |
| `interfaces` | Netzwerkschnittstellenliste mit MAC-Adressen und IPs | alle |
| `interfaces:link` | Link-Status, Geschwindigkeit, Duplex, Carrier und Drop-/Fehlerzähler | Linux, macOS, Windows |
| `neighbors` | ARP/NDP-Nachbartabelle (Multicast-Einträge gefiltert) | Linux, macOS, Windows |
| `dns` | Konfigurierte DNS-Server | Linux, Windows |
| `wifi` | WLAN-SSID, Signal und Frequenz | Linux, Windows |

### Modul: `local_ip`

Zeigt die erste Nicht-Loopback-IPv4-Adresse an.

```
Local IP: 192.168.1.42
```

### Modul: `local_ip:v6`

Zeigt die erste Nicht-Loopback-IPv6-Adresse an.

```
Local IPv6: 2a01:db8::1234:5678
```

### Modul: `public_ip`

Ruft die öffentliche IP-Adresse von einem externen Dienst ab. **Datenschutzhinweis:** Dies führt eine HTTP-Anfrage an einen Drittanbieterdienst durch. Deaktivieren Sie dies mit `disable_ip_fetching: true` in Ihrer Konfiguration.

```
Public IP: 203.0.113.42
```

Fallback-Reihenfolge: `ifconfig.me` > `api.ipify.org` > `icanhazip.com`

Wird standardmäßig 5 Minuten lang zwischengespeichert.

### Modul: `interfaces`

Zeigt alle erkannten Netzwerkschnittstellen mit ihren MAC-Adressen und IP-Adressen an.

```
Interfaces: eth0 00:11:22:33:44:55 (192.168.1.42, fe80::211:22ff:fe33:4455)
Interfaces: wlan0 AA:BB:CC:DD:EE:FF (10.0.0.5)
```

### Erweiterte Netzwerkmodule: `interfaces:link` und `neighbors`

- `interfaces:link` meldet Link-Status, Geschwindigkeit, Duplex, Carrier und Drop-/Fehlerzähler.
- `neighbors` meldet die ARP/NDP-Nachbartabelle mit gefilterten Multicast-Einträgen.

```
Interface link: eth0 up · 1000 Mb/s full · carrier 1 · rx errors 0 · tx drops 0
Neighbors: 192.168.1.1 00:11:22:33:44:55 REACHABLE (eth0)
```

### Modul: `dns` und `wifi`

Opt-in-Netzwerk-Probes:

- `dns` gibt die konfigurierten DNS-Server durch Kommas getrennt aus.
- `wifi` gibt aktive WLAN-SSID, Signal (dBm), Frequenz und Schnittstelle aus;
  Steuer- und Bidirectional-Override-Zeichen werden vor dem Rendern aus SSID
  und Schnittstellennamen entfernt.

```
DNS: 1.1.1.1, 9.9.9.9
WiFi: MyNetwork (wlan0) -52 dBm 5180 MHz
```

## Share-Modus

`--share` blendet standardmäßig die identifizierenden Module `user`,
`hostname`/`host`, `header`, `local_ip`, `local_ip:v6`, `public_ip`,
`interfaces` (einschließlich `interfaces:link`), `neighbors`, `dns`, `wifi`,
`palette` und Plugin-Ausgaben aus. Weitere Ausschlüsse lassen sich über
`share_hide` ergänzen.

## Spezialmodule

| Schlüssel | Beschreibung |
|-----|-------------|
| `palette` | ANSI-Farbpalettenanzeige |
| `header` | Benutzer@Hostname-Zeile (im Pac-Man-Layout verwendet) |
| `sep` | Trennlinie (dargestellt als `---`) |
| `plugin:<name>` | Modul eines installierten Plugins |

### Modul: `palette`

Zeigt die 8 Standard-ANSI-Farben im konfigurierten Palettenstil (Quadrate, Kreise, Dreiecke, Linien oder Punkte) an.

### Modul: `header`

Zeigt eine `user@hostname`-Zeichenkette an. Wird hauptsächlich im Pac-Man-Layout als Titel verwendet.

### Modul: `sep`

Fügt eine visuelle Trennlinie (`---`) zwischen Modulgruppen ein.

## Plugin-Module

Plugins stellen zusätzliche Module mit dem Schlüssel-Präfix `plugin:<name>` bereit:

```jsonc
{
    "modules": [
        "os",
        "kernel",
        "plugin:docker",
        "plugin:github-stats"
    ]
}
```

Jedes Plugin kann eine oder mehrere Textzeilen zurückgeben, die unter seinem Modulschlüssel angezeigt werden. Siehe die [Plugins-Dokumentation](plugins.md) für Details zu allen verfügbaren Plugin-Modulen.
