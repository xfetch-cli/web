# Plugins Index

xfetch provides a set of official plugins for additional functionality.

## Info Provider Plugins

- [banner-text](banner-text) — Text lines from a file or literal argument
- [docker](docker) — Docker container statistics
- [gauges](gauges) — Memory, swap, disk and battery usage as progress bars
- [github-stats](github-stats) — GitHub user statistics
- [langs](langs) — Languages of a GitHub repository or owner/org with brand colors
- [music-player](music-player) — Currently playing music (MPD / Spotify)
- [weather](weather) — Current weather conditions via wttr.in
- [timezone](timezone) — Timezone, date, and UTC offset
- [user-info](user-info) — User account information
- [display-resolution](display-resolution) — Monitor resolution and refresh rate
- [theme-detection](theme-detection) — Desktop theme detection (GTK / KDE)
- [theme-manager](theme-manager) — Theme registry browser and installer
- [chocolatey](chocolatey) — Chocolatey package count (Windows)
- [temperature](temperature) — CPU/SoC temperature from kernel thermal zones

## Logo Animation Plugins

- [animate-logo](animate-logo) — Animated ASCII logos with color effects
- [banner](banner) — Chinese/Japanese proverb banner under or above the ASCII logo

## WebAssembly Plugins

Sandboxed guests compiled to WebAssembly, each with a manifest that declares its capabilities and limits; see [WebAssembly Guests](../wasm.md). WebAssembly support is an optional layer: install it once with `xfetch install wasm` (or `xfetch layer install wasm`) before installing or running these guests; without it they report an install hint. Native plugins do not need it.

- [wasm-crypto](wasm-crypto) — Crypto spot prices via the allowlisted Coinbase API (Rust)
- [wasm-ip-geo](wasm-ip-geo) — Public IP, location, network and timezone (Python component)
- [wasm-pacman](wasm-pacman) — Repository and AUR package counts (Go)
- [wasm-proc](wasm-proc) — Load average, memory and uptime from /proc (C)

## Install a Plugin

From the default remote repository:

```bash
xfetch plugin install animate-logo
```

By default, `xfetch plugin install <name>` fetches plugins from `https://github.com/xfetch-cli/plugins.git`.

Remote installs use published prebuilt artifacts by default: native plugins publish per-target URLs and SHA-256 digests in `xfetch-artifacts.json`, and wasm plugins pin `artifact_url` + `sha256` in their manifest. Use `--prebuilt` to require a published artifact, `--source` to clone and build from source, and `--sha256 <64-hex-digest>` to pin a direct or remote wasm artifact from an independent channel. The catalog (`index.json`) can be overridden with `XFETCH_PLUGIN_INDEX`; `--offline` blocks catalog and remote installs.

Installed binaries live in `~/.config/xfetch/plugins/` (Linux/macOS) or `%APPDATA%/xfetch/plugins/` (Windows).

See [Platform Compatibility](https://github.com/xfetch-cli/plugins/blob/main/docs/compatibility.md) for which plugins work on Linux, macOS and Windows.

