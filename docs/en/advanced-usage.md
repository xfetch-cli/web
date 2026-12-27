# Advanced Usage

## Benchmark Mode

For measured latency, RSS, footprint and comparisons against fastfetch and other fetch tools on macOS, Windows and Linux, see the [Benchmarks](benchmarks.md) page.

The `--benchmark` flag prints internal collection timings for the current run and configuration:

```bash
xfetch --benchmark
```

Example output:

```
--- Benchmark -------------------------------
  Parallel (probes):             0.012s
  Total:                         0.018s
---------------------------------------------
```

Benchmark timing covers:

- **Parallel (probes):** the concurrent probe phase (GPU, battery, datetime, packages, public IP and info plugins) that runs via `thread::scope`
- **Total:** the info collection step inside `Info::with_config` (snapshot, probe threads, cache resolution and extended module branches)

It excludes process startup, config loading and pre-fetch hooks, info building, rendering and output. It also runs once with your real configuration, so plugins, network probes, cold package caches or extra modules can make it much slower than the isolated, warm-cache, multi-run medians on the [Benchmarks](benchmarks.md) page. To reproduce those numbers on Linux use `bash scripts/bench-linux.sh` from the xfetch repository (Windows: `powershell -File scripts/bench-windows.ps1`), which runs repeated full-process measurements with isolated `HOME`/XDG paths.

## Cache System

xfetch caches certain data to improve performance on repeated runs.

### Cache Storage

The cache is stored as a JSON file at:

| Platform | Path |
|----------|------|
| Linux | `~/.cache/xfetch/cache.json` |
| macOS | `~/Library/Caches/xfetch/cache.json` |
| Windows | `%LOCALAPPDATA%/xfetch/cache.json` |

### Cached Data

| Data | TTL | Purpose |
|------|-----|---------|
| Package counts | 5 minutes | Avoid running multiple package manager commands |
| Public IP | 5 minutes | Avoid repeated HTTP requests |

### Managing the Cache

```bash
# Clear all cached data
xfetch --clean-cache
```

### Disabling the Cache

Set `disable_cache: true` in your configuration to disable caching entirely:

```jsonc
{
    "disable_cache": true
}
```

This is useful for environments where system state changes frequently or when you want the most current data on every run.

## Privacy Controls

xfetch provides options to control network access and data collection.

### Disabling Public IP Fetching

The `public_ip` module makes an HTTP request to an external service. To disable this for privacy:

```jsonc
{
    "disable_ip_fetching": true
}
```

When enabled, the `public_ip` module will return "Disabled" instead of attempting to fetch the IP address.

The plugin-based weather module also makes external API calls. To disable it, simply remove the plugin from your configuration.

### Network Dependencies by Module

| Module | Network Access | External Service |
|--------|---------------|------------------|
| `public_ip` | Yes | ifconfig.me, api.ipify.org, icanhazip.com |
| `plugin:weather` | Yes (if installed) | wttr.in |
| `plugin:github-stats` | Yes (if installed) | api.github.com |
| All other modules | No | N/A |

## Share Mode

`--share` produces a plain `key: value` report without the logo, icons, colors
or boxed layouts, for pasting into issues, chats or documentation. It hides
identifying modules by default: `user`, `hostname`/`host`, `header`,
`local_ip`, `local_ip:v6`, `public_ip`, `interfaces` (including
`interfaces:link`), `neighbors`, `dns`, `wifi`, the `palette` row and all
plugin output. `neighbors` and `interfaces:link` are hidden since 1.0.8, in
addition to `dns` and `wifi` since 1.0.6.

```bash
xfetch --share
xfetch --share --json
xfetch --share --config ~/.config/xfetch/config.jsonc
```

`share_hide` adds exact keys or the group selectors `packages` (all
`packages:<manager>` keys) and `plugin` (all plugin keys); the built-in list is
always applied. Share mode does not run info plugins, config providers, effects,
logo animations or layer `post_render` hooks, and it disables public-IP
fetching. It accepts `--json` and an optional `--config <PATH>` only.

## Cross-Platform Behavior

xfetch automatically adapts to the operating system.

### Platform-Specific Module Behavior

| Module | Linux | macOS | Windows |
|--------|-------|-------|---------|
| GPU | `lspci -mm` | `system_profiler SPDisplaysDataType` | `wmic` or PowerShell |
| Battery | `/sys/class/power_supply/BAT*` | `pmset -g batt` | `wmic path Win32_Battery` |
| Shell | `$SHELL` | `$SHELL` | Parent process chain walk |
| Datetime | `date` command (in-process formats on macOS) | In-process | Native platform API |
| Packages | pacman, aur, xpm, xp, xpm-aur, dpkg, rpm, flatpak, snap, apk, nix-env | brew | scoop, winget |
| Config path | `~/.config/xfetch/` | `~/Library/Application Support/xfetch/` | `%APPDATA%/xfetch/` |
| Cache path | `~/.cache/xfetch/` | `~/Library/Caches/xfetch/` | `%LOCALAPPDATA%/xfetch/` |
| Binary name | `xfetch-plugin-<name>` | `xfetch-plugin-<name>` | `xfetch-plugin-<name>.exe` |

### Fallback Chains

xfetch uses graceful fallback chains for platform-specific features:

1. **GPU detection:** Primary command > fallback command > "Unknown"
2. **Battery detection:** Primary path > fallback command > "N/A"
3. **Display resolution (plugin):** xrandr > wlr-randr > xdpyinfo (Linux); system_profiler (macOS); PowerShell (Windows)
4. **Timezone (plugin):** `/etc/timezone` > `/etc/localtime` symlink > `timedatectl`

### Terminal Support

- **Color output:** All ANSI-capable terminals
- **Image logos:** iTerm2, Kitty, or Sixel-compatible terminals
- **ASCII logos:** All terminals
- **Animation:** Requires TTY. Falls back to static display in pipes or non-TTY contexts.

## Daemon Mode

Daemon mode pins an animated fetch at the top of the terminal and keeps looping it in the background, so the shell prompt stays usable below it.

```bash
xfetch --daemon      # start the daemon
xfetch --daemon-stop # stop it
```

The animation only runs in TTY terminals; on pipes or redirects the static logo is shown. Daemon mode requires a `logo_animation` block with a plugin (e.g. `animate-logo`). In daemon mode the animation loops indefinitely — `duration_ms` and `loop` are ignored. To play a finite animation that stops on its own, keep daemon mode off.

> **Note:** Both the animated daemon and the live stats daemon work on Linux, macOS and Windows. On Windows the parent renders the first frame and spawns a worker that shares the console; `--daemon-stop`/`--daemon-live-stop` signal it and it exits on its own when the shell leaves the console.

### Live Stats Daemon

The live stats daemon (`daemon_live`) pins a fetch block at the top of the terminal and re-probes a lightweight module subset every `daemon_live_refresh` seconds. It is a sibling of the animated daemon above — the existing animated daemon is untouched. Config keys: `daemon_live`, `daemon_live_refresh`, `daemon_live_modules`, `daemon_live_reload` (hot-reload the config and the active theme).

```bash
xfetch --no-daemon-live     # disable the live daemon even if enabled in config
xfetch --daemon-live-stop   # stop the running live daemon
xfetch --daemon-live-reload # force hot reload
```

## WSL Presentation

On Windows Subsystem for Linux, the OS line can be decorated with WSL details via `os_wsl_style` (Linux only):

| Value | Behavior |
|-------|----------|
| `off` | Plain OS name, no decoration |
| `minimal` | Appends `(WSL)` (default) |
| `full` | Appends the WSL version and WSLg if present |

## Intro Effects

`xfetch effects` installs, lists, and removes intro effects that animate the content lines when the fetch starts. The `effects` config key (a single effect or a list) selects which effects play and in what order:

```bash
xfetch effects install <name>   # install an effect
xfetch effects list             # list installed effects
xfetch effects remove <name>    # remove an effect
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

See the [Effects](effects.md) page for the full protocol, configuration fields, and how to write custom effects.

## Layer Hooks

Installed layers can participate in the fetch when enabled in `layers`:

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

- `pre_fetch` replaces the resolved config before probes and rendering.
- `post_render` replaces the rendered content lines before effects and output.
- Hooks run in config order; failures are reported and skipped.
- `pre_fetch` runs for normal renders, `--json`, `--get`, templates and
  daemons; `post_render` only for the normal text draw. Neither runs for
  `--share`, the TUI preview or `xfetch run --render`.
- A pre-fetch layer cannot re-enable network access or disable itself: the
  user's `layers`, `--no-color`, `--offline` and `--no-cache` stay authoritative.

See [Layers](layers) for the protocol and the author guide.

## CLI Automation

The full command reference is in [CLI Reference](cli.md). The most useful automation entry points:

```bash
# Machine-readable output
xfetch --json
xfetch --json --modules os,kernel,cpu
xfetch --get os,cpu,memory
xfetch --format '{{os}} | {{kernel}} | {{uptime}}'

# Runtime overrides
xfetch --layout right --theme dracula --no-color
xfetch --offline --no-cache

# Diagnostics
xfetch doctor --network --json
xfetch config validate
xfetch config set layout right

# Backups
xfetch config backup --compress
xfetch config restore --dry-run
```

`--json` always uses `schema_version: 1`. With `--format`, templates support `{{key}}`, the `upper`/`lower`/`trim`/`count`/`join`/`default` filters and `{{#if}}`, `{{#unless}}` and `{{#each}}` blocks. `--quiet`, `--verbose` and `--log-level` control stderr; `--log-json` emits JSON lines so stdout stays clean for command results.

## Performance Optimization

xfetch employs several performance optimizations:

### Parallel Probing

The following probes run concurrently using Rust's `thread::scope`:

- GPU detection
- Package counting
- Public IP fetching
- Extended opt-in CPU/inventory probes on Linux

This reduces total execution time by running I/O-bound operations in parallel. In 1.0.8 the Linux fetch path resolves GPU names from `/sys/bus/pci/devices` + `pci.ids` (keeping the `lspci -mm` fallback), uses a single `getifaddrs` pass for address-only network modules, runs xpm/pacman package database scans on bounded scoped worker threads and loads only requested `sinf` hardware sections. macOS probes use IOKit for GPU and battery, in-process datetime formatting and the opt-in fast disk listing (`DiskRefreshKind::with_fast_storage()`). The Windows fetch path walks only process ancestors for shell detection, reads `%APPDATA%`/`%LOCALAPPDATA%` directly, runs the sinf snapshot and probe threads concurrently and counts Scoop apps from its apps directories with `scoop list` as fallback. See [Benchmarks](benchmarks.md) for measured results.

### Lazy Initialization

System resources are initialized only when the corresponding module is requested:

- `sysinfo::System` (CPU, memory, disks, networks) -- initialized lazily
- `sysinfo::Disks` -- initialized only if a disk module is configured
- `sysinfo::Networks` -- initialized only if a network module is configured
- `sysinfo::Components` -- initialized only if temperature modules were configured

### Caching

Package counts and public IP lookups are cached with TTLs to avoid redundant system calls and network requests.

## Environment Variables Reference

| Variable | Description | Used By |
|----------|-------------|---------|
| `USER` / `LOGNAME` | Current username | Core modules (`user`) |
| `SHELL` | Current shell path | Core modules (`shell`) |
| `HOME` | Home directory path | Core modules, plugin discovery |
| `TERM_PROGRAM` | Terminal emulator name | Core modules (`terminal`) |
| `TERM` | Terminal type | Core modules (`terminal`) |
| `WT_SESSION` | Windows Terminal session | Core modules (`terminal`) |
| `XDG_CURRENT_DESKTOP` | Desktop environment | Core modules (`wm`) |
| `DESKTOP_SESSION` | Desktop session name | Core modules (`wm`) |
| `XFETCH_PLUGIN_REPO` | Plugin repository URL | Plugin installation |
| `XFETCH_PLUGIN_DEV_DIR` | Plugin development directory | Plugin discovery |
| `XFETCH_LAYER_REPO` | Layer fallback repository | Layer installation |
| `XFETCH_LAYER_INDEX` | Layer routing catalog URL or path | Layer discovery |
| `XFETCH_LAYER_DEV_DIR` | Layer development directory | Layer discovery |
| `XFETCH_BACKUP_PASSPHRASE` | Passphrase for encrypted config backups | `config backup`/`restore` |
| `XFETCH_WASM_LOG_LEVEL` | Wasm guest log threshold (`off`..`debug`) | Wasm runtime |
| `XFETCH_THEME_INDEX` / `XFETCH_LOGOS_URL` | Theme registry and logo catalog overrides | Theme/logo commands |
| `XFETCH_UPDATE_API` | GitHub API endpoint for updates | `xfetch update` |
| `GITHUB_USER` | GitHub username | github-stats plugin |
| `GH_TOKEN` / `GITHUB_TOKEN` | GitHub token to raise the update API rate limit | `xfetch update` |
| `CARGO_NET_GIT_FETCH_WITH_CLI` | Force git CLI fetch | Plugin builds |
