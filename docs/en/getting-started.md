# Getting Started with xfetch

xfetch is a cross-platform system information fetching tool written in Rust. It displays details about your operating system, hardware, software, and network in a customizable terminal output with ASCII art or images.

## Quick Install

> Full platform coverage, signature verification and package manager commands live in [Installation](installation.md).

Source builds require **Rust/Cargo 1.98+** (edition 2024); the installer can set it up through rustup in user space. Dependencies resolve from crates.io: `sinf` 0.1.3 and the four `xfetch-*-api` 0.3.3 crates, so no sibling API checkout is needed.

### Linux and macOS

```bash
curl -fsSL https://raw.githubusercontent.com/xfetch-cli/xfetch/main/install.sh | bash
```

This installs xfetch to `~/.local/bin/`, generates a first configuration at `~/.config/xfetch/config.jsonc` with `xfetch --gen-config`, and optionally adds the binary directory to your PATH.

To customize the installation path:

```bash
curl -fsSL https://raw.githubusercontent.com/xfetch-cli/xfetch/main/install.sh | bash -s -- --prefix ~/myapps
```

Flags:

| Flag | Description |
|------|-------------|
| `--local` | Use the local repository instead of cloning |
| `--prefix <dir>` | Installation prefix (default: `~/.local`) |
| `--bin-dir <dir>` | Binary directory (default: `~/.local/bin`) |
| `--config-dir <dir>` | Configuration directory (default: `~/.config/xfetch`) |
| `--no-modify-path` | Do not add bin directory to PATH in shell rc |
| `--yes` | Automatic yes to all prompts |
| `--skip-config` | Skip copying default configuration |
| `--no-cargo-install` | Use a pre-built binary instead of building with Cargo |
| `--install-deps` | Install missing system dependencies automatically |

Prebuilt binary (no Rust toolchain needed):

```bash
curl -fsSL https://raw.githubusercontent.com/xfetch-cli/xfetch/main/install-prebuilt.sh | bash
```

The prebuilt installer accepts `--version <v>`, `--prefix <dir>`, `--bin-dir <dir>` and `--no-modify-path`.

### Windows (PowerShell)

Prebuilt binary (no Rust needed):

```powershell
irm https://raw.githubusercontent.com/xfetch-cli/xfetch/main/install-prebuilt.ps1 | iex
```

From source:

```powershell
irm https://raw.githubusercontent.com/xfetch-cli/xfetch/main/install.ps1 | iex
```

### Manual Build from Source

```bash
git clone https://github.com/xfetch-cli/xfetch.git
cd xfetch
cargo build --release
cp target/release/xfetch ~/.local/bin/
```

Requires Rust 1.98+. `sinf` 0.1.3 and the `xfetch-*-api` 0.3.3 crates are fetched from crates.io; no sibling `api` checkout is required.

### Arch Linux (AUR)

xfetch is packaged in the AUR as `xfetch-core-bin` (precompiled binary) and `xfetch-git` (builds from source). With an AUR helper such as `yay`:

```bash
yay -S xfetch-core-bin   # precompiled binary
yay -S xfetch-git        # build from source
```

Without an AUR helper:

```bash
git clone https://aur.archlinux.org/xfetch-core-bin.git
cd xfetch-core-bin
makepkg -si
```

### X Linux (xpm-aur)

On X Linux (`ID=x`, `ID_LIKE=arch`) use `xpm-aur`; the installer uses `xpm` for missing build dependencies and the Rust package without falling back to pacman:

```bash
xpm-aur -S xfetch-core-bin   # precompiled binary
xpm-aur -S xfetch-git        # build from source
```

### Package Managers

xfetch is available through Homebrew:

```bash
brew tap xfetch-cli/tap
brew install xfetch
```

From crates.io:

```bash
cargo install xfetch-cli
```

## First Run

After installation, simply run:

```bash
xfetch
```

You should see system information displayed alongside an ASCII logo, resembling this structure:

```
__  __                               OS: Arch Linux x86_64
  \ \/ /                             Kernel: 6.6.87.2-arch1-1
   \  /                              Uptime: 2 hours, 15 mins
   /  \                              Packages: 657 (pacman)
  /_/\_\                             WM: Hyprland
 /____/linux                         Shell: zsh
---------BEGIN PUBLIC KEY----------   CPU: Intel(R) Core(TM) i5-7400 @ 3.00GHz (4)
...                                  GPU: NVIDIA GeForce RTX 3060
----------END PUBLIC KEY-----------   Memory: 3.10 GiB / 7.74 GiB (40%)
                                     Disk: 120.5 GiB / 256 GiB (47%) - ext4
                                     Battery: 85% [Charging]
```

## Command-Line Interface

The complete reference is in [CLI Reference](cli.md). This section lists the most common flags and commands.

### Global Flags

| Flag | Description |
|------|-------------|
| `-c, --config <PATH>` | Path to a custom configuration file (JSONC format) |
| `--gen-config` | Generate a default configuration file at the standard config path |
| `--layout <name>` | Layout to use with `--gen-config` (default: `section`) |
| `--logo <id>` | Logo id (e.g. `arch`, `windows-11`) to use with `--gen-config` (requires network access to the logos catalog) |
| `--list-layouts` / `--list-modules` | Print accepted layout and module names |
| `--json` | Machine-readable output with `schema_version: 1` |
| `--share` | Plain report for sharing, hiding sensitive modules by default |
| `--tui` | Open the interactive configuration editor (TTY only) |
| `--get <keys>` | Print only the given module keys |
| `--modules <list>` / `--only <list>` | Override the rendered module list at runtime |
| `--theme <name>` | Override the theme at runtime |
| `--color <mode>` / `--no-color` | Control ANSI colors (`auto`, `always`, `never`) |
| `--offline` | Disable network access (public IP, catalogs, updates, remote installs) |
| `--no-cache` | Bypass the package and public-IP cache for this run |
| `--quiet` / `--verbose` | Reduce or increase informational output |
| `--log-level <level>` / `--log-json` | Structured logging on stderr |
| `--template <file>` / `--format <string>` | Render the fetch with a template |
| `--backup` / `--restore` | Back up or restore the active configuration |
| `--clean-cache` | Clear the cache database |
| `--benchmark` | Print timing information for parallel probes |
| `--daemon` | Start the animated daemon |
| `--daemon-stop` | Stop the daemon |
| `--no-daemon-live` | Disable the live stats daemon even if enabled in config |
| `--daemon-live-stop` | Stop the running live stats daemon |
| `--daemon-live-reload` | Force hot reload in the live stats daemon |

### Layer Subcommands

```
xfetch layer install <name>       Install a layer (catalog name, path or URL)
xfetch layer install --prebuilt   Require a prebuilt native artifact
xfetch layer install --source     Build from source even if an artifact exists
xfetch install <name>             Alias of xfetch layer install (e.g. wasm)
xfetch layer list                 List installed layers
xfetch layer search <query>       Search the routed layer catalog
xfetch layer info <name>          Show metadata and hooks
xfetch layer update --all         Update installed layers (prebuilt policy)
xfetch layer remove <name>        Remove an installed layer
xfetch <name> [args...]           Run the installed layer directly
```

A bare name is resolved through `xfetch-layers/catalog` (`dev` first). Layer
installs and updates prefer verified prebuilt native artifacts from
`xfetch-artifacts.json` (root path supported), raw release binaries and
SHA-256; `--prebuilt` requires an artifact and `--source` compiles from source.
See [Layers](layers.md) for fetch hooks and the protocol.

The WebAssembly runtime is an optional layer installed on demand:

```bash
xfetch install wasm              # or: xfetch layer install wasm
```

Without the layer, wasm addons report an install hint; native addons do not
need it.

### Plugin Subcommands

```
xfetch plugin install <name>      Install a plugin (local path or from repository)
xfetch plugin list                List all installed plugins
xfetch plugin remove <name>       Remove an installed plugin
```

### Extension Subcommands

```
xfetch extension install <name>   Install an extension (local path or from repository)
xfetch extension list             List all installed extensions
xfetch extension remove <name>    Remove an installed extension
```

### Theme Subcommands

```
xfetch theme list                 List installed themes
xfetch theme set <name>           Activate a theme (sets the "theme" field in config.jsonc)
xfetch theme remove <name>        Remove a theme file
xfetch theme export <name>        Export the current visual config as a theme file
```

### Effects Subcommands

```
xfetch effects install <name>     Install an intro effect
xfetch effects list               List installed effects
xfetch effects remove <name>      Remove an effect
```

### Update Subcommand

```
xfetch update                     Check for and install a newer release
xfetch update --check             Only report; exit 1 when an update exists
xfetch update --check --json      Machine-readable update check
xfetch update --prebuilt          Force the in-place prebuilt update
xfetch update --bin-dir <dir>     Directory holding the binary with --prebuilt
xfetch update --rollback          Restore the previous binary
xfetch update --yes               Skip the confirmation prompt
```

### Configuration, Diagnostics and Command Addons

```
xfetch doctor                     Diagnose install, config, terminal and addons
xfetch doctor --fix --bench       Apply safe fixes and run the benchmark
xfetch config validate            Validate the configuration and active theme
xfetch config print               Print the resolved configuration
xfetch config set layout right    Edit one value, preserving comments
xfetch config backup --compress   Back up config, themes and routes
xfetch config restore --dry-run   Preview a restore
xfetch modules                    List module keys
xfetch paths / env / build-info   Print paths, environment and build details
xfetch schema                     Print JSON Schemas for machine output
xfetch completions <shell>        Generate shell completions
xfetch man                        Render the man page
xfetch command install <name>     Install a command addon
xfetch run <name> [--] <args>     Run a command addon (--render uses the layout)
xfetch addon <kind> <action>      Unified plugin/effect/extension/command action
xfetch self-uninstall [--purge]   Remove the binary and optionally its data
```

### Addon Management

```
xfetch plugin install <name> --all   Install every catalog entry
xfetch plugin update --all --check   Check for addon updates
xfetch plugin rollback <name>        Restore the previous artifact
xfetch plugin info <name>            Show capabilities, limits and config
xfetch plugin search <query>         Search the remote catalog
xfetch plugin list --verbose         List installed addons with details
```

### Usage Examples

```bash
# Run with default configuration
xfetch

# Run with a custom configuration
xfetch --config ~/.config/xfetch/my-config.jsonc

# Generate a default configuration
xfetch --gen-config

# Run in benchmark mode
xfetch --benchmark

# Clear cached data
xfetch --clean-cache

# Install a plugin
xfetch plugin install animate-logo

# List installed plugins
xfetch plugin list

# Remove a plugin
xfetch plugin remove docker

# Check for a newer release
xfetch update --check

# Update to the latest release
xfetch update
```

## Environment Variables

| Variable | Description |
|----------|-------------|
| `XFETCH_PLUGIN_REPO` | Override the default plugin git repository URL |
| `XFETCH_PLUGIN_DEV_DIR` | Override the plugin development directory search path |
| `XFETCH_LOGOS_URL` | Override the logos catalog URL (used by `--logo` with `--gen-config`) |
| `XFETCH_EFFECT_REPO` | Override the effects git repository URL |
| `XFETCH_WASM_LOG_LEVEL` | WebAssembly guest log threshold: `off`, `error`, `warn` (default), `info`, `debug` |
| `XFETCH_UPDATE_API` | Override the GitHub API endpoint used by `xfetch update` (mirrors) |
| `GH_TOKEN` / `GITHUB_TOKEN` | GitHub token used by `xfetch update` to raise the API rate limit |
| `CARGO_NET_GIT_FETCH_WITH_CLI` | Use git CLI for fetching (set automatically during plugin install) |

## Updating

xfetch can check for and install newer releases itself:

```bash
xfetch update --check   # only report; exits 1 when a newer release exists
xfetch update           # install the newest release
xfetch update --yes     # skip the confirmation prompt
```

The command detects how the binary was installed first:

- Prebuilt installs (`install-prebuilt.sh` on Unix, `install-prebuilt.ps1` on Windows): the release asset is downloaded, verified against `SHA256SUMS` (and cosign when available; `XFETCH_REQUIRE_SIGNATURE=1` fails if cosign or the bundle is missing), extracted and moved over the current executable. Unix uses an atomic rename; Windows uses a self-replace helper. A single `xfetch.bak` (`xfetch.exe.bak` on Windows) keeps the previous binary.
- `cargo install` binaries: updated with `cargo install xfetch-cli --force --locked`.
- Source builds (`install.ps1` or `cargo install --path`): rebuilt from the source checkout when it still exists; otherwise the rebuild command is printed. They are never replaced with the crates.io release.
- `winget` installs (Windows): delegated to `winget upgrade --id Xfetch-cli.Xfetch --exact`.
- Package-manager installs and manual copies: never replaced; the command prints the right command or release URL.

`xfetch update --prebuilt --bin-dir <dir>` forces the in-place update of `<dir>/xfetch` (or `xfetch.exe` on Windows). It refuses to touch binaries owned by cargo or winget and is the escape hatch for a manually downloaded binary.

## Uninstallation

### Quick Uninstall

```bash
curl -fsSL https://raw.githubusercontent.com/xfetch-cli/xfetch/main/uninstall.sh | bash
```

### Manual Uninstall

```bash
rm ~/.local/bin/xfetch
rm -rf ~/.config/xfetch
```

Then remove any PATH modifications from your shell rc file if the installer added them.
