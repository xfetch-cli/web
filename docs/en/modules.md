# Modules

xfetch provides 49 built-in module keys, including extended hardware and network probes, plus unlimited custom modules through its plugin system. Modules are the individual pieces of information displayed in the output.

Extended keys with a colon (`cpu:*`, `disk:*`, `packages:*`, `interfaces:link`, `local_ip:v6`, `memory:hardware`) are opt-in submodules: their probes only run when the key is present in `modules`, and they return `N/A` when the platform or hardware cannot provide data. Multi-entry values are bounded, display text is sanitized, and serial numbers are omitted. Extended values are available to normal rendering, `--get`, templates, `--json` (optional keys), daemon policies and the TUI. Run `xfetch --list-modules` for the canonical registry and platforms.

## Core System Modules

| Key | Description | Source |
|-----|-------------|--------|
| `os` | Operating system name, version, and architecture | sysinfo crate |
| `kernel` | Kernel version string | sysinfo crate |
| `hostname` or `host` | Machine hostname | sysinfo crate |
| `uptime` | System uptime (e.g., "2 hours, 15 mins") | sysinfo crate |
| `user` | Current username | `$USER` or `$USERNAME` environment variable |
| `datetime` | Current date and time | In-process / platform API |

### Module: `os`

Displays the OS distribution name, version, and architecture.

```
OS: Arch Linux x86_64
OS: Ubuntu 24.04 LTS aarch64
OS: Windows 11 Pro 23H2 x86_64
OS: macOS 15.1 Sequoia arm64
```

### Module: `kernel`

Displays the kernel version string.

```
Kernel: 6.6.87.2-arch1-1
Kernel: 10.0.22631
Kernel: 24.1.0
```

### Module: `hostname`

Displays the system hostname.

```
Hostname: thinkpad-x1
Hostname: DESKTOP-ABC123
```

### Module: `uptime`

Displays the system uptime in human-readable format.

```
Uptime: 2 hours, 15 mins
Uptime: 14 days, 6 hours, 42 mins
```

### Module: `user`

Displays the current username.

```
User: xscriptor
User: john
```

### Module: `datetime`

Displays the current date and time in ISO-like format.

```
Datetime: 2026-07-23 14:30:00
```

## Hardware Modules

| Key | Description | Platform |
|-----|-------------|----------|
| `cpu` | CPU model, core count, and frequency | all |
| `cpu:temp` | CPU temperature from hwmon/thermal zones | Linux |
| `cpu:power` | CPU package power from RAPL/hwmon | Linux |
| `cpu:vendor` | CPU vendor and family/model/stepping | Linux, macOS, Windows |
| `cpu:microcode` | CPU microcode revision | Linux, macOS, Windows |
| `cpu:topology` | CPU sockets, physical cores and threads | Linux, Windows |
| `cpu:caches` | CPU cache levels and sizes | Linux, Windows |
| `virtualization` | Hypervisor and container detection | Linux, macOS, Windows |
| `cgroup` | Current cgroup version, memory/CPU/PID/IO limits and PSI | Linux |
| `gpu` | GPU model(s) | all |
| `memory` | RAM usage: used / total | sysinfo crate |
| `swap` | Swap usage: used / total | sysinfo crate |
| `disk` | First disk: used / total / filesystem | sysinfo crate |
| `disk:health` | SMART health of the first disk | Linux, Windows |
| `disk:io` | I/O counters of the first disk | Linux, Windows |
| `disk:inodes` | Inode usage of the first disk | Linux |
| `disk:partitions` | Mounted partitions with size, filesystem and mount options | Linux, Windows |
| `disk:devices` | Physical storage devices, model, size and HDD/SSD | Linux, Windows |
| `power_supplies` | Batteries, UPS, mains, USB and wireless supplies | Linux, macOS, Windows |
| `sensors` | Hardware sensors (temperature, fan, voltage, power, humidity, energy, PWM) with units and alarms | Linux, macOS |
| `firmware` | BIOS, board and chassis inventory | Linux, Windows |
| `memory:hardware` | SMBIOS memory modules and populated/empty slots | Linux, Windows |
| `pci` | PCI devices with driver, PCIe link, NUMA and IOMMU details | Linux, Windows |
| `displays` | Connected display inventory and physical size | Linux, Windows |
| `battery` | Battery percentage and status | all |

### Module: `cpu`

Displays CPU brand name, physical core count, and operating frequency.

```
CPU: Intel(R) Core(TM) i7-10750H @ 2.60GHz (12)
CPU: Apple M3 Pro (11)
CPU: AMD Ryzen 9 7950X (16) @ 4.50 GHz
```

### CPU extended modules

Opt-in CPU probes read detailed CPU data; values are collected only when the key is present in `modules`:

- `cpu:temp` and `cpu:power` read thermal and power data from hwmon, thermal zones and RAPL (Linux).
- `cpu:vendor` reports vendor and family/model/stepping.
- `cpu:microcode` reports the microcode revision.
- `cpu:topology` reports sockets, physical cores and threads.
- `cpu:caches` reports cache levels and sizes.

```
CPU temp: 47.0 °C
CPU power: 15.2 W
CPU vendor: GenuineIntel family 6 model 158 stepping 10
CPU microcode: 0xf4
CPU topology: 1 socket · 6 cores · 12 threads
CPU caches: L1 384 KiB · L2 1.5 MiB · L3 12 MiB
```

### Module: `gpu`

Displays GPU model(s). Multiple GPUs are joined with " / ".

```
GPU: NVIDIA GeForce RTX 3060 / Intel UHD Graphics 630
GPU: Apple M3 Pro
GPU: Basic Render Driver
```

Detection methods by platform:

| Platform | Command / Source |
|----------|-----------------|
| Linux | `lspci -mm` (parses VGA/3D/Display controllers) |
| Windows | `wmic path win32_videocontroller get name` or PowerShell |
| macOS | `system_profiler SPDisplaysDataType` (parses "Chipset Model") |

### Module: `memory`

Displays RAM usage in GiB with percentage.

```
Memory: 3.10 GiB / 7.74 GiB (40%)
Memory: 16.0 GiB / 32.0 GiB (50%)
```

### Module: `swap`

Displays swap usage in GiB with percentage.

```
Swap: 1.20 GiB / 4.00 GiB (30%)
Swap: 0 B / 0 B (0%)
```

### Module: `disk`

Displays the first detected disk's usage, total capacity, and filesystem type.

```
Disk: 120.5 GiB / 256 GiB (47%) - ext4
Disk: 0.00 GiB / 3.87 GiB (0%) - overlay
```

### Disk extended modules

Opt-in probes for storage:

- `disk:health` reports SMART health, temperature, wear level and power-on hours when the platform/driver exposes them (`N/A` otherwise).
- `disk:io` reports lifetime read/written counters.
- `disk:inodes` reports inode usage (`used / total (percent)`).
- `disk:partitions` lists mounted partitions with size, filesystem and mount options.
- `disk:devices` lists physical storage devices with model, size and HDD/SSD type.

```
Disk health: Healthy · 38.0 °C · 4% wear · 1200 h
Disk I/O: 512.00 GiB read / 340.50 GiB written
Disk inodes: 1.2M / 7.8M (15%)
Disk partitions: / 256 GiB ext4 rw,relatime · /boot 1 GiB vfat rw
Disk devices: /dev/nvme0n1 512 GiB SSD (Samsung 980 PRO)
```

### Virtualization and cgroups

- `virtualization` detects hypervisors and containers (Linux, macOS, Windows).
- `cgroup` reports the current cgroup version, memory/CPU/PID/IO limits and PSI (Linux).

```
Virtualization: KVM / Docker
Cgroup: v2 · memory 8 GiB · cpu.max 400000 100000 · pids 512
```

### Hardware inventory modules

Opt-in hardware inventory modules:

- `power_supplies`: batteries, UPS, mains, USB and wireless supplies (Linux, macOS, Windows).
- `sensors`: hardware sensors (temperature, fan, voltage, power, humidity, energy, PWM) with units and alarms (Linux, macOS).
- `firmware`: BIOS, board and chassis inventory (Linux, Windows).
- `memory:hardware`: SMBIOS memory modules and populated/empty slots (Linux, Windows).
- `pci`: PCI devices with driver, PCIe link, NUMA and IOMMU details (Linux, Windows).
- `displays`: connected display inventory and physical size (Linux, Windows).

These probes bound multi-entry output and omit serial numbers; display text is sanitized.

```
Power supplies: BAT0 85% Charging (51.2 Wh) · AC online
Sensors: cpu 47.0 °C · fan1 1200 RPM · nvme 38.0 °C
Firmware: BIOS 1.2.3 (2026-01-15) · Board X570 · Chassis Desktop
Memory hardware: 2/4 slots used · 16 GiB DDR4-3200 (x2)
PCI: 01:00.0 NVIDIA GA106 (nvidia) · PCIe 4.0 x16 · NUMA 0
Displays: eDP-1 1920x1080 14" (309x174 mm) · HDMI-A-1 2560x1440 27"
```

### Module: `battery`

Displays battery percentage and charging status.

```
Battery: 85% [Charging]
Battery: 42% [Discharging]
Battery: 100% [Charged]
Battery: N/A
```

Detection methods by platform:

| Platform | Source |
|----------|--------|
| Linux | `/sys/class/power_supply/BAT*/capacity` and `status` |
| macOS | `pmset -g batt` |
| Windows | `wmic path Win32_Battery` or PowerShell |

## Software Modules

| Key | Description | Source |
|-----|-------------|--------|
| `packages` | Total package count across all detected managers | Platform-specific commands |
| `packages:<manager>` | Per-manager package count (e.g., `packages:pacman`) | Individual manager commands |
| `shell` | Current shell name | `$SHELL` environment variable |
| `terminal` | Terminal emulator name | `$TERM_PROGRAM`, `$TERM` |
| `wm` | Window manager or desktop environment | `$XDG_CURRENT_DESKTOP` |

### Module: `packages`

Displays the total number of installed packages. When multiple package managers are detected, counts are joined with " + ".

```
Packages: 657 (pacman) + 45 (flatpak) + 12 (snap)
Packages: 128 (brew)
Packages: 24 (scoop)
```

**Supported package managers by platform:**

| Platform | Managers |
|----------|----------|
| Linux | pacman, aur, xpm, xp, xpm-aur, dpkg, rpm, flatpak, snap, apk, nix-env, xbps-query, portage |
| macOS | brew |
| Windows | scoop, winget |

### Module: `packages:<manager>`

Displays a specific package manager's count individually:

```
packages:pacman  ->  657
packages:brew    ->  128
packages:scoop   ->  24
packages:aur     ->  21   (AUR packages, counted via `pacman -Qm`)
```

### Module: `shell`

Displays the current shell name (basename of `$SHELL`).

```
Shell: zsh
Shell: bash
Shell: powershell
Shell: fish
```

### Module: `terminal`

Displays the terminal emulator name.

```
Terminal: WezTerm
Terminal: Windows Terminal
Terminal: iTerm2
Terminal: Alacritty
Terminal: xterm-256color
```

Detection priority: `$TERM_PROGRAM` > `$WT_SESSION` (Windows Terminal) > `$TERM`

### Module: `wm`

Displays the window manager or desktop environment.

```
WM: Hyprland
WM: GNOME
WM: i3
WM: KDE
WM: Explorer
WM: Aqua
```

Detection: reads `$XDG_CURRENT_DESKTOP` and `$DESKTOP_SESSION`. Falls back to "Explorer" on Windows, "Aqua" on macOS.

## Network Modules

| Key | Description | Platform |
|-----|-------------|----------|
| `local_ip` | First non-loopback IPv4 address | all |
| `local_ip:v6` | First non-loopback IPv6 address | all |
| `public_ip` | Public IP address (requires network) | all |
| `interfaces` | Network interface list with MAC addresses and IPs | all |
| `interfaces:link` | Link state, speed, duplex, carrier and drop/error counters | Linux, macOS, Windows |
| `neighbors` | ARP/NDP neighbour table (multicast entries filtered) | Linux, macOS, Windows |
| `dns` | Configured DNS servers | Linux, Windows |
| `wifi` | Wireless SSID, signal and frequency | Linux, Windows |

### Module: `local_ip`

Displays the first non-loopback IPv4 address.

```
Local IP: 192.168.1.42
```

### Module: `local_ip:v6`

Displays the first non-loopback IPv6 address.

```
Local IPv6: 2a01:db8::1234:5678
```

### Module: `public_ip`

Fetches the public IP address from an external service. **Privacy notice:** This makes an HTTP request to a third-party service. Disable with `disable_ip_fetching: true` in your config.

```
Public IP: 203.0.113.42
```

Fallback order: `ifconfig.me` > `api.ipify.org` > `icanhazip.com`

Cached for 5 minutes by default.

### Module: `interfaces`

Displays all detected network interfaces with their MAC addresses and IP addresses.

```
Interfaces: eth0 00:11:22:33:44:55 (192.168.1.42, fe80::211:22ff:fe33:4455)
Interfaces: wlan0 AA:BB:CC:DD:EE:FF (10.0.0.5)
```

### Extended network modules: `interfaces:link` and `neighbors`

- `interfaces:link` reports link state, speed, duplex, carrier and drop/error counters.
- `neighbors` reports the ARP/NDP neighbour table with multicast entries filtered.

```
Interface link: eth0 up · 1000 Mb/s full · carrier 1 · rx errors 0 · tx drops 0
Neighbors: 192.168.1.1 00:11:22:33:44:55 REACHABLE (eth0)
```

### Module: `dns` and `wifi`

Opt-in network probes:

- `dns` prints the configured DNS servers separated by commas.
- `wifi` prints the active wireless SSID, signal (dBm), frequency and
  interface; control and bidirectional-override characters are stripped from
  SSIDs and interface names before rendering.

```
DNS: 1.1.1.1, 9.9.9.9
WiFi: MyNetwork (wlan0) -52 dBm 5180 MHz
```

## Share mode

`--share` hides the identifying modules `user`, `hostname`/`host`, `header`,
`local_ip`, `local_ip:v6`, `public_ip`, `interfaces` (including
`interfaces:link`), `neighbors`, `dns`, `wifi`, `palette` and plugin output by
default. Add more exclusions with `share_hide`.

## Special Modules

| Key | Description |
|-----|-------------|
| `palette` | ANSI color palette display |
| `header` | User@hostname line (used in Pac-Man layout) |
| `sep` | Separator line (rendered as `---`) |
| `plugin:<name>` | Module provided by an installed plugin |

### Module: `palette`

Renders the 8 standard ANSI colors in the configured palette style (squares, circles, triangles, lines, or dots).

### Module: `header`

Displays a `user@hostname` string. Primarily used in the Pac-Man layout as a title.

### Module: `sep`

Inserts a visual separator line (`---`) between module groups.

## Plugin Modules

Plugins provide additional modules using the `plugin:<name>` key prefix:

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

Each plugin can return one or more lines of text that are displayed under its module key. See the [Plugins documentation](plugins.md) for details on all available plugin modules.
