# xfetch Documentation

A cross-platform system information fetching tool written in Rust.

- **Version:** 1.0.7
- **License:** GPL-3.0-only
- **Author:** xscriptor
- **Repository:** github.com/xfetch-cli/xfetch

---

## Table of Contents

1. [Getting Started](getting-started.md)
   - Quick install, first run and the CLI overview
   - Updating xfetch and environment variables
2. [Installation](installation.md)
   - Linux, macOS, Windows, WSL and Android
   - Manual builds, package managers, signatures and shell integration
3. [Config Generation](gen-config.md)
   - `--gen-config`, distro logo detection and offline fallbacks
4. [Configuration](configuration.md)
   - JSONC format and every configuration field
   - Module groups, icons, colors, labels and formats
   - Plugins, extensions, effects, layers and daemon settings
5. [CLI Reference](cli.md)
   - Global options, output modes, runtime overrides and templates
   - Every subcommand, exit codes, logging and environment variables
6. [Modules](modules.md)
   - Core, hardware, software, network and session modules
   - Extended CPU, disk, DNS and Wi-Fi probes
   - Plugin-provided modules
7. [Layouts](layouts.md)
   - Classic, section, Pac-Man, tree, box, compact and more
   - Module grouping and icon behavior
8. [Custom-X Layout](custom-x.md)
   - Border templates, placeholders and section-style variants
9. [Presets](presets.md)
   - Layout and showcase presets
   - Plugin and WebAssembly guest presets
10. [Themes](themes.md)
    - Merge order, theme file format and CLI commands
    - Registry, built-in themes and migration notes
11. [Theme Manager Plugin](theme-manager.md)
    - Listing, searching, inspecting and installing themes
12. [Customization](customization.md)
    - ASCII and image logos, animation, icons, colors and palettes
    - Labels, value templates and per-row logo colors
13. [Advanced Usage](advanced-usage.md)
    - Benchmark, cache, privacy, share mode, TUI and cross-platform behavior
    - Automation and performance tuning
14. [Daemon Mode](daemon.md)
    - Animated logo daemon and live stats daemon
    - Configuration, hot reload and troubleshooting
15. [Layers](layers.md)
    - Installable features invoked as `xfetch <name>`
    - Fetch hooks, protocol, catalogs and WebAssembly layers
    - Authoring:
      - [Overview](layers/authoring/overview.md)
      - [Architecture and contract](layers/authoring/architecture.md)
      - [Creating a native layer](layers/authoring/native.md)
      - [Creating a WebAssembly layer](layers/authoring/wasm.md)
      - [Install, catalogs and multi-repo](layers/authoring/catalogs.md)
      - [Security, testing and release](layers/authoring/security-release.md)
      - [Troubleshooting](layers/authoring/troubleshooting.md)
      - [Organization and documentation](layers/authoring/organization.md)
      - [Quick reference](layers/authoring/quick-reference.md)
    - Layer repositories:
      - [Catalog](layers/repos/catalog.md)
      - [dev](layers/repos/dev.md)
      - [git](layers/repos/git.md)
      - [security overview](layers/repos/security-overview.md)
      - [security usage](layers/repos/security-usage.md)
      - [security inventory and trust](layers/repos/security-inventory.md)
      - [security development](layers/repos/security-development.md)
      - [security testing](layers/repos/security-testing.md)
      - [security release](layers/repos/security-release.md)
      - [security troubleshooting](layers/repos/security-troubleshooting.md)
      - [security metadata](layers/repos/security-metadata.md)
16. [Submodule Configuration](submodules-configuration.md)
    - Labels, formats and per-platform GPU fields
17. [Plugins](plugins.md)
    - Info providers, logo animation and the JSON wire protocol
    - Official plugins:
      - animate-logo
      - banner
      - banner-text
      - chocolatey
      - display-resolution
      - docker
      - gauges
      - github-stats
      - langs
      - music-player
      - temperature
      - theme-detection
      - theme-manager
      - timezone
      - user-info
      - wasm-crypto
      - wasm-ip-geo
      - wasm-pacman
      - wasm-proc
      - weather
18. [WebAssembly Guests](wasm.md)
    - Core modules and components, manifests, capabilities and limits
    - Host calls and tooling
19. [Extensions](extensions.md)
    - Config providers, admin resources and the JSON protocol
    - Official extensions:
      - config-roulette
      - layout-override
      - theme-sync
      - wasm-lang-labels
      - wasm-night-mode
      - wasm-updates-footer
20. [Effects](effects.md)
    - Intro animations, chaining and the JSON protocol
    - Official effects:
      - [decrypt](effects/decrypt.md)
      - [glitch](effects/glitch.md)
      - [wasm-matrix](effects/wasm-matrix.md)
      - [wasm-python-pulse](effects/wasm-python-pulse.md)
21. [Command Addons](commands.md)
    - Official `github` and `confighunter` commands
    - Running with `--render` and authoring commands
22. [Contributing](contributing.md)
    - Building from source, project structure and tests
    - Pull request process
23. [Roadmap](roadmap.md)
    - Past and current phases
    - Future plans
24. [Security](security.md)
    - Reporting vulnerabilities and supported versions
25. [Support](support.md)
    - Getting help and response expectations
26. [Changelog](changelog.md)
    - Version history through 1.0.7
27. [Code of Conduct](code-of-conduct.md)
    - Standards and reporting
28. [License](license.md)
    - GPL-3.0-only terms and the addon exception
29. [Attributions](attributions.md)
    - Dependency versions and licenses
30. [Uninstallation](uninstallation.md)
    - Quick and manual removal on every platform
