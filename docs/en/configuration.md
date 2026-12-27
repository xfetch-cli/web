# Configuration

xfetch uses a JSONC (JSON with Comments) configuration file. The default location is `~/.config/xfetch/config.jsonc`. You can generate a default configuration with `xfetch --gen-config` or use a custom path with `xfetch --config <path>`.

## Config File Format

JSONC extends standard JSON by allowing C-style (`//`) and C++-style (`/* */`) comments and trailing commas in objects and arrays.

## Complete Configuration Reference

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

## Field Reference

### Top-Level Fields

| Field | Type | Default | Description |
|-------|------|---------|-------------|
| `layout` | `string` or `null` | `null` (classic) | Layout style name |
| `modules` | `array` | (see below) | Ordered list of modules or module groups |
| `show_colors` | `boolean` | `true` | Enable ANSI color output |
| `icons` | `object` | (built-in defaults) | Per-module icon mappings |
| `colors` | `object` | (built-in defaults) | Per-module color mappings |
| `palette_style` | `string` | `"squares"` | Palette display style |
| `logo_path` | `string` or `null` | `null` | Path to a custom logo file |
| `ascii` | `string` or `null` | `null` | Path to an ASCII art file (alternative to logo_path) |
| `logo_width` | `number` or `null` | `auto` (28% of terminal width, clamped 12-42) | Width constraint for image logos (in terminal columns, auto-calculated if unset) |
| `logo_height` | `number` or `null` | `null` | Height constraint for image logos (in terminal rows) |
| `logo_gap` | `number` or `null` | `12` | Gap between the logo/image and the info text (in columns) |
| `logo_kitty` | `boolean` or `null` | `true` (in Kitty) | Use Kitty native image protocol (`true`) or half-block rendering (`false`). Half-block gives lower resolution but avoids layout issues |
| `logo_color` | `string` or `null` | `null` | Color applied to the ASCII logo: name (`"Cyan"`), 256-color index (`"196"`) or hex RGB (`"#FF0000"`) |
| `logo_padding` | `number` or `null` | `0` | Leading spaces added before the logo |
| `logo_type` | `string` or `null` | `"auto"` | `"auto"` (by extension), `"ascii"` (force text), `"image"` (force image) |
| `show_keys` | `boolean` | `false` | Render `key: value` in the icon-style layouts |
| `key_width` | `number` or `null` | auto | Pad the key to this many columns so values align |
| `labels` | `object` or `null` | `{}` | Rename a row key per module; an empty string hides the key |
| `formats` | `object` or `null` | `{}` | Value templates with `{field}` placeholders per module |
| `header_icons` | `array` or `null` | `null` | Icons for the top border (Pac-Man layout) |
| `footer_text` | `string` or `null` | `null` | Text for the bottom border (Pac-Man layout) |
| `disable_ip_fetching` | `boolean` | `false` | Disable fetching public IP for privacy |
| `disable_cache` | `boolean` | `false` | Disable data caching |
| `os_wsl_style` | `string` | `"minimal"` | WSL OS presentation (Linux only): `off` (plain name), `minimal` (appends `(WSL)`), `full` (appends WSL version and WSLg) |
| `logo_animation` | `object` or `null` | `null` | Logo animation configuration |
| `info_plugins` | `array` | `[]` | List of info plugins to execute |
| `config_providers` | `array` | `[]` | List of config provider extensions to run after theme merge |
| `theme` | `string` or `null` | `null` | Theme name to apply (visual fields only) |
| `daemon` | `boolean` | `false` | Run in animated daemon mode (pins the fetch at the top of the terminal) |
| `daemon_min_rows` | `number` | `6` | Minimum terminal rows required for the animated daemon |
| `daemon_live` | `boolean` | `false` | Pin a live stats block at the top of the terminal, re-probing modules periodically |
| `daemon_live_refresh` | `number` or `null` | (per-platform) | Live daemon refresh interval in seconds |
| `daemon_live_modules` | `array` or `null` | (per-platform) | Modules displayed by the live daemon |
| `daemon_live_reload` | `boolean` | `false` | Hot-reload the config in live daemon mode |
| `custom_x` | `object` or `null` | `null` | Border templates for the `custom-x` layout |
| `effects` | `object`, `array` or `null` | `null` | Intro effects applied to the content lines |
| `layers` | `array` | `[]` | Enabled layers and the fetch hooks they run |
| `share_hide` | `array` | `[]` | Extra module keys hidden by `--share` in addition to the default sensitive set |
| `logo_colors` | `array` or `null` | `null` | Per-row logo colors; row `i` uses `logo_colors[i % len]` and this wins over `logo_color` |
| `logo_kitty_transfer` | `string` or `null` | `"inline"` | Kitty image transport: `inline` (graphics escape) or `file` (temporary file); ignored outside Kitty |

### Default Modules

When no modules are specified, xfetch uses:

```
["os", "kernel", "uptime", "packages", "wm", "shell", "disk", "cpu", "gpu", "memory", "battery"]
```

### Available Modules

Run `xfetch --list-modules` for the authoritative registry. Modules with a colon (`cpu:*`, `disk:*`, `packages:*`, `interfaces:link`, `local_ip:v6`, `memory:hardware`) are opt-in submodules: their probes run only when the key is present in `modules`, and they return `N/A` when the platform or hardware cannot provide data. Extended probes bound multi-entry output, sanitize display text and omit serial numbers.

| Key | Description | Platforms |
|-----|-------------|-----------|
| `os` | Operating System name and architecture | all |
| `kernel` | Kernel version | all |
| `hostname` / `host` | Hostname of the machine | all |
| `user` | Current username | all |
| `shell` | Current shell (bash, zsh, powershell, etc.) | all |
| `terminal` | Current terminal emulator | all |
| `wm` | Window Manager / Desktop Environment | all |
| `cpu` | CPU model and frequency | all |
| `cpu:temp` | CPU temperature (hwmon/thermal) | Linux |
| `cpu:power` | CPU package power (RAPL/hwmon) | Linux |
| `cpu:vendor` | CPU vendor and family/model/stepping | Linux, macOS, Windows |
| `cpu:microcode` | CPU microcode revision | Linux, macOS, Windows |
| `cpu:topology` | CPU sockets, physical cores and threads | Linux, Windows |
| `cpu:caches` | CPU cache levels and sizes | Linux, Windows |
| `virtualization` | Hypervisor and container detection | Linux, macOS, Windows |
| `cgroup` | Current cgroup version, memory/CPU/PID/IO limits and PSI | Linux |
| `gpu` | GPU model | all |
| `memory` | RAM usage | all |
| `swap` | Swap memory usage | all |
| `disk` | Disk usage (first disk) | all |
| `disk:health` | SMART health of the first disk | Linux, Windows |
| `disk:io` | I/O counters of the first disk | Linux, Windows |
| `disk:inodes` | Inode usage of the first disk | Linux |
| `disk:partitions` | Mounted partitions with size, filesystem and mount options | Linux, Windows |
| `disk:devices` | Physical storage devices, model, size and HDD/SSD | Linux, Windows |
| `power_supplies` | Batteries, UPS, mains, USB and wireless supplies | Linux, macOS, Windows |
| `sensors` | Hardware sensors with units and alarms | Linux, macOS |
| `firmware` | BIOS, board and chassis inventory | Linux, Windows |
| `memory:hardware` | SMBIOS memory modules and populated/empty slots | Linux, Windows |
| `pci` | PCI devices with driver, PCIe link, NUMA and IOMMU details | Linux, Windows |
| `displays` | Connected display inventory and physical size | Linux, Windows |
| `battery` | Battery percentage and status | all |
| `local_ip` | Local IPv4 address | all |
| `local_ip:v6` | Local IPv6 address | all |
| `public_ip` | Public IP address (requires network access) | all |
| `interfaces` | Network interfaces | all |
| `interfaces:link` | Link state, speed, duplex, carrier and drop/error counters | Linux, macOS, Windows |
| `neighbors` | ARP/NDP neighbour table | Linux, macOS, Windows |
| `dns` | Configured DNS servers | Linux, Windows |
| `wifi` | Wireless SSID, signal and frequency | Linux, Windows |
| `uptime` | System uptime | all |
| `packages` | Total package count across detected managers | all |
| `packages:<manager>` | Package count for one manager (e.g. `packages:pacman`) | per manager |
| `datetime` | Current date and time | all |
| `palette` | Color palette | all |
| `header` | `user@hostname` line | all |
| `sep` | Separator line | all |
| `plugin:<name>` | Module provided by an installed plugin | plugin |

`--share` always hides `user`, `hostname`/`host`, `header`, `local_ip`, `local_ip:v6`, `public_ip`, `interfaces` (including `interfaces:link`), `neighbors`, `dns`, `wifi`, `palette` and plugin output by default.

### Module Groups

Modules can be organized into titled groups for the `section` and `tree` layouts:

```jsonc
{
    "type": "group",
    "title": "Hardware",
    "modules": ["cpu", "gpu", "memory"]
}
```

Groups can be nested:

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

Icons map module names to display strings. Nerd Font glyphs are commonly used, but any Unicode or text string works.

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

Module keys prefixed with `plugin:` (e.g., `plugin:docker`) are used for plugin-provided information.

### Colors

Colors map module names to ANSI color names:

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

**Available color names:**

| Name | ANSI Code |
|------|-----------|
| `Black` | 30 |
| `Red` | 31 |
| `Green` | 32 |
| `Yellow` | 33 |
| `Blue` | 34 |
| `Magenta` | 35 |
| `Cyan` | 36 |
| `White` | 37 |
| `Grey` or `Gray` | 90 |

Color names are case-insensitive. The full name set also includes `DarkGrey`/`DarkGray`, `DarkRed`, `DarkGreen`, `DarkYellow`, `DarkBlue`, `DarkMagenta` and `DarkCyan`. 256-color indexes (`"196"`) and hex RGB (`"#FF0000"`) are also accepted.

### Palette Styles

The `palette` module displays a color swatch. Available styles:

| Style | Description |
|-------|-------------|
| `"squares"` | Background color blocks (default) |
| `"circles"` | Foreground color circles |
| `"triangles"` | Foreground color triangles |
| `"lines"` | Thick horizontal color bars |

### Animation Configuration

The `logo_animation` field enables ASCII logo animation via a plugin:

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

| Field | Type | Description |
|-------|------|-------------|
| `plugin` | `string` | Plugin name (e.g., `"animate-logo"`) |
| `fps` | `number` | Frames per second (1-60) |
| `duration_ms` | `number` | Total animation duration in milliseconds (ignored in daemon mode) |
| `loop` | `boolean` | Whether to loop the animation (ignored in daemon mode) |
| `style` | `string` | Animation style: `"sweep"`, `"wave"`, `"rainbow"`, `"sparkle"`, `"breathing"`, `"frame"`, `"none"` |
| `frames_path` | `string` or `array` | Frame source for the `"frame"` style: a single file with frames separated by a line containing `===`, or an array of files (one per frame) |
| `timeout_secs` | `number` | Optional timeout for the animation plugin in seconds |

### Plugin Integration

Info plugins are configured in the `info_plugins` array:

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

| Field | Type | Description |
|-------|------|-------------|
| `plugin` | `string` | Plugin name (installed as `xfetch-plugin-<name>`) |
| `args` | `object` or `null` | Arbitrary JSON arguments passed to the plugin |
| `timeout_secs` | `number` or `null` | Optional per-plugin timeout in seconds |

Plugin data is accessed via module keys prefixed with `plugin:`:

```jsonc
{
    "modules": ["os", "kernel", "plugin:github-stats", "plugin:docker"]
}
```

### Extension Providers

The `config_providers` field allows config-level extensions to modify the configuration before rendering. Extensions run after the theme merge, in declaration order:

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

| Field | Type | Description |
|-------|------|-------------|
| `extension` | `string` | Extension name (binary: `xfetch-extension-<name>`) |
| `args` | `object` or `null` | Arbitrary JSON arguments passed to the extension |
| `timeout_secs` | `number` or `null` | Optional per-extension timeout in seconds |

Extensions communicate via stdin/stdout JSON, receiving the fully resolved config and returning a modified version. See [Extensions](extensions) for details.

## Layers and Fetch Hooks

The `layers` array enables installed layers to run opt-in hooks. Installing a
layer makes its top-level commands available; hooks only run when listed here.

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

| Field | Type | Description |
| --- | --- | --- |
| `layer` | `string` | Installed layer name (`xfetch-layer-<name>`). |
| `hooks` | `array` | `pre_fetch` (replace the resolved config) and/or `post_render` (replace rendered lines). |
| `args` | `object` or `null` | Free-form arguments passed to the layer. |
| `timeout_secs` | `number` or `null` | Safety net for native layers (default 30); `0` disables the core-side cap. Wasm layers keep their manifest limit. |

Hooks run in config order; a failing or invalid hook is reported and skipped.
`pre_fetch` and `post_render` never run for `--share`, the TUI preview or
`xfetch run --render`. Installing a layer is enough to use its commands; layer
installs and updates prefer verified prebuilt native artifacts
(`xfetch-artifacts.json` with root path support, raw release binaries, SHA-256)
and accept `--prebuilt` to require an artifact or `--source` to build from
source (see [CLI Reference](cli.md)). See [Layers](layers.md) for the protocol.

## Config File Locations by Platform

| Platform | Default Config Path |
|----------|-------------------|
| Linux | `~/.config/xfetch/config.jsonc` |
| macOS | `~/Library/Application Support/xfetch/config.jsonc` |
| Windows | `%APPDATA%\xfetch\config.jsonc` |
