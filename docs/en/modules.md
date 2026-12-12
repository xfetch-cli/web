# Modules

xfetch provides 33 built-in module keys and supports unlimited custom modules through its plugin system. Modules are the individual pieces of information displayed in the output.

## Core System Modules

| Key | Description | Source |
|-----|-------------|--------|
| `os` | Operating system name, version, and architecture | sysinfo crate |
| `kernel` | Kernel version string | sysinfo crate |
| `hostname` or `host` | Machine hostname | sysinfo crate |
| `uptime` | System uptime (e.g., "2 hours, 15 mins") | sysinfo crate |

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

## Hardware Modules

| Key | Description | Source |
|-----|-------------|--------|
| `cpu` | CPU model, core count, and frequency | sysinfo crate |
| `cpu:temp` | CPU temperature from hwmon/thermal zones | Linux |
| `cpu:power` | CPU package power from RAPL/hwmon | Linux |
| `gpu` | GPU model(s) | Platform-specific command |
| `memory` | RAM usage: used / total | sysinfo crate |
| `swap` | Swap usage: used / total | sysinfo crate |
| `disk` | First disk: used / total / filesystem | sysinfo crate |
| `disk:health` | SMART health of the first disk | Linux, Windows |
| `disk:io` | I/O counters of the first disk | Linux, Windows |
| `disk:inodes` | Inode usage of the first disk | Linux |
| `battery` | Battery percentage and status | Platform-specific file/command |

### Module: `cpu`

Displays CPU brand name, physical core count, and operating frequency.

```
CPU: Intel(R) Core(TM) i7-10750H @ 2.60GHz (12)
CPU: Apple M3 Pro (11)
CPU: AMD Ryzen 9 7950X (16) @ 4.50 GHz
```

### Module: `cpu:temp` and `cpu:power`

Opt-in Linux probes for CPU thermal and power data, read from hwmon, thermal
zones and RAPL. Values are collected only when the key is present in
`modules`.

```
CPU temp: 47.0 °C
CPU power: 15.2 W
```

### Module: `gpu`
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

### Module: `disk:health`, `disk:io` and `disk:inodes`

Opt-in probes for the first disk:

- `disk:health` reports SMART health, temperature, wear level and power-on
  hours when the platform/driver exposes them (`N/A` otherwise).
- `disk:io` reports lifetime read/written counters.
- `disk:inodes` reports inode usage (`used / total (percent)`).

```
Disk health: Healthy · 38.0 °C · 4% wear · 1200 h
Disk I/O: 512.00 GiB read / 340.50 GiB written
Disk inodes: 1.2M / 7.8M (15%)
```

### Module: `battery`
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
| `packages:<name>` | Per-manager package count (e.g., `packages:pacman`) | Individual manager commands |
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
| Linux | pacman, dpkg, rpm, flatpak, snap, apk, nix-env, xbps-query, portage |
| macOS | brew |
| Windows | scoop, winget |

### Module: `packages:<name>`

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

| Key | Description | Source |
|-----|-------------|--------|
| `local_ip` | First non-loopback IPv4 address | Network interface enumeration |
| `local_ip:v6` | First non-loopback IPv6 address | Network interface enumeration |
| `public_ip` | Public IP address (requires network) | HTTP request to public API |
| `interfaces` | Network interface list with MAC addresses and IPs | Network interface enumeration |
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

Both keys are hidden by `--share` by default.

## User and Session Modules
## User and Session Modules

| Key | Description | Source |
|-----|-------------|--------|
| `user` | Current username | `$USER` or `$USERNAME` environment variable |
| `datetime` | Current date and time | `date` command (Unix) or PowerShell (Windows) |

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

## Special Modules

| Key | Description |
|-----|-------------|
| `palette` | ANSI color palette display |
| `header` | User@hostname line (used in Pac-Man layout) |
| `sep` | Separator line (rendered as `---`) |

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

Each plugin can return one or more lines of text that are displayed under its module key. See the [Plugins documentation](plugins) for details on all available plugin modules.
