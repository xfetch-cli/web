# CLI Reference

This page is the reference for the xfetch command line: global options, output modes, runtime overrides, every subcommand, configuration management, diagnostics, exit codes and environment variables. The full generated help is always available with `xfetch --help` and `xfetch <command> --help`.

## Synopsis

```bash
xfetch [OPTIONS] [COMMAND]
```

With no command, xfetch renders the fetch. Global options may appear before or after the subcommand. Invalid combinations exit with code `2`.

## Global Options

| Option | Description |
|--------|-------------|
| `-c, --config <PATH>` | Use a custom config file |
| `--gen-config` | Generate a starter config |
| `--logo <NAME>` | Logo for the generated config (only with `--gen-config`) |
| `--layout <NAME>` | Override the layout at runtime; with `--gen-config`, choose the generated layout |
| `--theme <NAME>` | Override the theme at runtime |
| `--list-layouts` | Print every accepted layout name |
| `--list-modules` | Print every accepted module key |
| `--json` | Emit machine-readable JSON |
| `--share` | Print a plain report for sharing, hiding sensitive modules |
| `--get <KEY>` | Print only the requested keys; repeat the flag or use commas |
| `--modules <LIST>` / `--only <LIST>` | Override the rendered module list |
| `--color <MODE>` | `auto`, `always` or `never` |
| `--no-color` | Same as `--color never` |
| `--tui` | Open the interactive configuration editor (TTY only) |
| `--offline` | Disable network access (public IP, catalogs, updates, remote addon installs) |
| `--no-cache` | Bypass the package and public-IP cache for this run |
| `--quiet` | Suppress informational output |
| `--verbose` | Extra diagnostics on stderr (same as `--log-level debug`) |
| `--log-level <LEVEL>` | `off`, `error`, `warn`, `info`, `debug` or `trace` |
| `--log-json` | JSON log lines on stderr |
| `--template <FILE>` | Render the fetch with a template file |
| `--format <STRING>` | Render the fetch with an inline template |
| `--backup` / `--restore` | Back up or restore the config in use |
| `--benchmark` | Print info collection timings |
| `--clean-cache` | Clear the package and public-IP cache |
| `--daemon` / `--daemon-stop` | Start or stop the animated logo daemon |
| `--no-daemon-live` / `--daemon-live-stop` / `--daemon-live-reload` | Control the live stats daemon |
| `-h, --help`, `-V, --version` | Help and version |

## Interactive TUI

`xfetch --tui` opens a full-screen editor. The top pane previews the configured fetch; the bottom pane edits it. It accepts only an optional `--config <PATH>` and requires an interactive terminal. Unsaved changes are tracked in the title (`[modified]`) and quitting or returning from a dirty resource context asks for confirmation.

| Key | Action |
|-----|--------|
| `↑`/`↓`, `k`/`j` | Move the selection |
| `PgUp`/`PgDn`, `Home`/`End` | Move by page or jump to the first/last row |
| `←`/`→`, `space` | Change a value, toggle a module/addon/hook or move between choices |
| `enter` | Open a submenu, edit the selected field, open layer hooks, or run `describe` for a command |
| `/` | Filter the current list; `enter` applies, `esc` clears, `backspace` edits |
| `:` or `Ctrl-P` | Open the command palette (save, refresh, preview_addons, jump to any menu, help, quit) |
| `?` | Toggle the full key map overlay |
| `J`/`K` | Move the selected module down/up |
| `g` | Create a module group; `enter` renames and `e` edits it |
| `i`/`o` | Indent a module into a group or move it out/dissolve the group |
| `h` | Toggle the selected module in `share_hide` |
| `e` | Edit options for the selected extension |
| `d` | Run `describe` for the selected command or layer without executing it |
| `s` | Save the current config or route with the JSONC-preserving editor |
| `r` | Re-probe the system, bypassing the on-disk Info cache |
| `esc` (and `←` in lists) | Clear an active filter, go back one level, or return to the main config/quit |
| `q` / `Ctrl-C` | Quit; asks before discarding unsaved changes (`y`/`q`/`enter` discard, `s` saves, `n`/`esc` cancels) |

The editor supports cursor movement (`←/→`, `Home/End`, `Ctrl-A/E`), `Backspace`/`Delete`, `Ctrl-U`/`Ctrl-W`, undo/redo (`Ctrl-Z`/`Ctrl-Y`) and bracketed paste. Pasted multiline text is flattened to spaces so JSON args can be pasted without submitting the editor.

Editable options: `layout`, `theme` (including cycling back to none), `show_keys`, `show_colors`, `preview_addons`, module visibility and order (including `plugin:<name>` rows marked `[plugin]`, synced with plugin activation), groups, `share_hide`, logos (`logo_path`, `ascii`, dimensions, gap, padding, type, `logo_kitty`, `logo_kitty_transfer`, `logo_color`, `logo_colors`), `custom_x`, `palette_style`, `key_width`, `footer_text`, `os_wsl_style`, `header_icons`, daemon/live-daemon options (`daemon_min_rows`, `daemon_live_refresh`, `daemon_live_modules`, `daemon_live_reload`), cache/IP options, plugin/effect/extension activation and options (including `logo_animation.frames_path`), layer hooks/args/timeout, and per-module `labels`/`icons`/`colors`/`formats`. Invalid JSON or numeric values are rejected before the draft changes.

The preview renders the core fetch using the real configured logo: ASCII files, raster images (half-block preview, honoring logo dimensions), the first animation frame from `logo_animation.frames_path`, or the default ASCII art when no logo is configured. Missing logo files show a clear placeholder. `preview_addons` optionally runs info plugins; config providers, effects, logo animations and daemons stay disabled in the preview and are never started implicitly. Extensions that implement the resource API expose their sub-configs under **Extensions**; opening one edits that JSONC in an isolated context and `esc` returns to the main config. The **Commands** submenu lists installed command addons; `enter`/`d` only runs their `describe` operation. **Layers** opens a detail editor for `pre_fetch`/`post_render` hooks, `args` and `timeout_secs`; layer hooks are never run in the preview.

## Output Modes

### Normal render

```bash
xfetch
xfetch --layout right
xfetch --modules os,kernel,cpu,memory
xfetch --config ~/.config/xfetch/config.jsonc
```

### JSON

```bash
xfetch --json
xfetch --json --benchmark
xfetch --json --modules os,kernel,cpu
```

`--json` prints one object with `schema_version: 1` and never prints ANSI escapes. `--benchmark` adds a `benchmark` array. `--list-layouts`, `--list-modules`, `modules`, `theme list`, `addon list`, `doctor` and `update --check` also accept `--json`.

Extended module values are emitted as optional keys only when the matching module is configured: `cpu_temperature` (`cpu:temp`), `cpu_power` (`cpu:power`), `cpu_vendor` (`cpu:vendor`), `cpu_microcode` (`cpu:microcode`), `cpu_topology` (`cpu:topology`), `cpu_caches` (`cpu:caches`), `virtualization`, `cgroup`, `disk_health` (`disk:health`), `disk_io` (`disk:io`), `disk_inodes` (`disk:inodes`), `disk_partitions` (`disk:partitions`), `disk_devices` (`disk:devices`), `power_supplies`, `sensors`, `firmware`, `memory_hardware` (`memory:hardware`), `pci`, `displays`, `interface_links` (`interfaces:link`), `neighbors`, `dns_servers` (`dns`) and `wifi`.

### Specific values

```bash
xfetch --get os
xfetch --get os,cpu,memory
xfetch --get version,name
xfetch --json --get os,cpu
```

A single key prints the raw value; multiple keys print `key=value` lines. With `--json` the output is `{ "schema_version": 1, "values": { ... } }`. Supported keys are the module keys from `--list-modules`, plus `version`, `name`, `packages:<manager>` and `plugin:<name>`. Unknown keys exit with code `7`.

### Templates

```bash
xfetch --format 'os={{os}} kernel={{kernel}}'
xfetch --template ~/.config/xfetch/my.tmpl
```

Templates support `{{key}}`, the filters `upper`, `lower`, `trim`, `count`, `join:" / "` and `default:"..."`, plus `{{#if}}`, `{{#unless}}` and `{{#each}}` blocks. Placeholders cover every module key, `packages:<manager>`, `plugin:<name>`, `palette`, `header`, `sep`, `name` and `version`. `--get`, `--template` and `--format` only apply to the default fetch and cannot be combined with a subcommand or daemon mode.

### Runtime overrides

Precedence, highest to lowest:

1. CLI overrides (`--layout`, `--modules`, `--no-color`, `--offline`, `--no-cache`)
2. Config providers (extensions)
3. Theme
4. Config file
5. Built-in defaults

## Share mode

```bash
xfetch --share
xfetch --share --json
xfetch --share --config ~/.config/xfetch/config.jsonc
```

`--share` prints a plain report without the logo, icons or colors and hides
identifying modules by default: `user`, `hostname`/`host`, `header`,
`local_ip`, `local_ip:v6`, `public_ip`, `interfaces` (including
`interfaces:link`), `neighbors`, `dns`, `wifi`, the `palette` row and plugin
output. Add module keys to `share_hide` to hide more. The output is safe to
paste into an issue or chat; `--share --json` yields the filtered
machine-readable report. Share mode does not run info plugins, config
providers, effects, logo animations or `post_render` layer hooks, and it
disables public-IP fetching. It accepts only `--json` and an optional
`--config <PATH>` alongside `--share`.

## Commands

| Command | Purpose |
|---------|---------|
| `plugin` / `plugins` | Manage plugins |
| `layer` / `layers` / `capas` | Manage layers and fetch hooks |
| `effects` / `effect` | Manage intro effects |
| `extension` / `extensions` | Manage config providers |
| `addon <kind> <action>` | Unified addon command (`plugin`, `effect`, `extension`, `command`, `layer`) |
| `command` / `commands` | Manage CLI command addons |
| `run <name> [--] <args>` | Run a command addon; `--render` uses the core layout |
| `theme` | Search, install, update, list, set, remove or export themes |
| `logo` | List and preview logos from the ASCII catalog |
| `install <name>` | Install an optional runtime layer (e.g. `wasm`); alias of `layer install` |
| `wasm` (layer) | Inspect, run or export WIT for WebAssembly guests; provided by the optional `wasm` layer |
| `doctor` | Diagnose install, config, terminal and addons (`--fix`, `--bench`, `--image`, `--network`) |
| `modules` | List module keys |
| `config` | Validate, print, get, set, unset, reset, edit, back up or restore |
| `completions <shell>` | Generate bash/zsh/fish/elvish/PowerShell completions |
| `man` | Render the man page |
| `schema` | Print JSON Schemas for machine-readable outputs |
| `paths` / `env` / `build-info` | Diagnostics for paths, environment and build |
| `update` | Check, install or roll back releases |
| `self-uninstall` | Remove the binary and optionally config, cache and data |

## Addon Management

`plugin`, `effects`, `extension` and `command` share the same actions. The unified form is equivalent:

```bash
xfetch plugin install banner
xfetch effects install decrypt
xfetch extension install config-roulette
xfetch command install github
xfetch addon plugin install banner
xfetch addon effect install decrypt
xfetch addon extension install config-roulette
xfetch addon command install github
```

| Action | Usage | Notes |
|--------|-------|-------|
| `install` | `install [PATH] [--repo <URL>] [--sha256 <HEX>] [--name <NAME>] [--manifest <FILE>] [--all] [--force] [--prebuilt] [--source]` | Catalog name, local directory, repository, wasm file or URL; remote names prefer prebuilt artifacts, `--source` builds and `--prebuilt` refuses a source fallback |
| `update` | `update [NAME] [--all] [--check] [--force] [--prebuilt] [--source]` | Update using the method recorded in the install receipt, or override it with `--prebuilt` (download the published artifact) or `--source` (rebuild from the recorded source); keep `.bak` for rollback |
| `rollback` | `rollback <NAME>` | Restore the previous artifact and receipt |
| `list` | `list [--verbose]` | Installed addons; `--verbose` adds capabilities and limits |
| `info` | `info <NAME>` | Metadata, capabilities, limits and config snippet |
| `search` | `search [QUERY]` (alias `available`) | Search the catalog |
| `remove` | `remove <NAME>` | Remove the artifact and receipt |

Every install writes an `.install.json` receipt beside the addon with the installed version, source, repository, path, catalog reference, SDK version and artifact SHA-256. Catalogs may also declare `repo`, `ref`, `sdk_version` and `min_xfetch_version`. `install --all` installs every catalog entry, skips installed addons unless `--force` is used, keeps going after individual failures and prints the installed/not-installed summary. With `--json`, progress and warnings go to stderr so stdout stays one JSON document.

## Layers

Layers are complete installable features invoked directly as
`xfetch <name>` (no `run` prefix). The layer family supports the same actions as
the other addons plus its own routing catalog:

```bash
xfetch layer install <name>
xfetch layer install <name> --repo <url>
xfetch layer install <name> --prebuilt
xfetch layer install <name> --source
xfetch install wasm
xfetch layer list
xfetch layer info <name>
xfetch layer search <query>
xfetch layer available
xfetch layer update --all
xfetch layer update --all --source
xfetch layer rollback <name>
xfetch layer remove <name>
xfetch demo -- hello
xfetch --json demo hello
```

`xfetch install <name>` is an alias of `xfetch layer install <name>` (for
example `xfetch install wasm` installs the optional WebAssembly runtime layer).

Layer installs and updates prefer published prebuilt native artifacts. Native
layers advertise one URL and SHA-256 per target in `xfetch-artifacts.json`
(the path may be at the repository root); raw release binaries are also
accepted and verified against SHA-256. Use `--prebuilt` to require a prebuilt
artifact instead of falling back to a source build, or `--source` to compile
from source even when an artifact is available. `layer update` and
`install --all` follow the same policy. Wasm layers advertise `artifact_url`
and `sha256` in `xfetch-layer.json`.

A bare name is resolved through the ordered `xfetch-layers/catalog` routing
catalog (`dev` first). Layers can also run opt-in fetch hooks (`pre_fetch`,
`post_render`) when listed in the `layers` config array. See
[Layers](layers.md) for the protocol, lifecycle and hook rules.

## Command Addons

```bash
xfetch command install github
xfetch run github -- rust-lang/rust
xfetch --json run github -- rust-lang/rust
xfetch --layout right run github --render -- rust-lang/rust
```

Command addons return plain text, one field per line. `--render` passes the lines through the configured layout and logo. `--json` wraps the output as `{schema_version, command, args, lines}`. The catalog lives in `xfetch-cli/commands`; `XFETCH_COMMAND_INDEX`, `XFETCH_COMMAND_REPO` and `XFETCH_COMMAND_DEV_DIR` override the defaults.

## Themes and Logos

```bash
xfetch theme search dark
xfetch theme info nord
xfetch theme install nord
xfetch theme install nord --force
xfetch theme update nord --check
xfetch theme update nord --force
xfetch theme update --all
xfetch theme list
xfetch theme set dracula
xfetch theme remove dracula
xfetch theme export my-theme
xfetch logo list
xfetch logo list arch
xfetch logo preview arch
```

The theme registry is `xfetch-cli/themes` (`XFETCH_THEME_INDEX` overrides it). The logo catalog is `xfetch-cli/logos` (`XFETCH_LOGOS_URL` overrides it). Both are blocked by `--offline`.

## Config Management

```bash
xfetch config validate
xfetch config print
xfetch config print --raw
xfetch config get layout
xfetch config get colors.cpu
xfetch config set layout right
xfetch config set modules.1 kernel
xfetch config unset colors.cpu
xfetch config reset --yes
xfetch config edit
xfetch config backups
xfetch config prune --keep 5
xfetch config prune --keep 5 --dry-run
```

`set` and `unset` support dotted keys and array indices, preserve surrounding comments where possible and validate the result before writing. `edit` uses `$VISUAL` or `$EDITOR` after a safety backup.

## Backup and Restore

```bash
xfetch --backup
xfetch --restore
xfetch config backup --output ~/backups
xfetch config backup --with-addons --compress
xfetch config backup --encrypt --passphrase-file ~/.config/xfetch/backup.pass
xfetch config restore --from ~/backups --dry-run
xfetch config restore --from ~/backups --passphrase-file ~/.config/xfetch/backup.pass
xfetch config restore --root ~/restored
```

Backups include the config, active themes, config-roulette routes, referenced logo assets and, with `--with-addons`, addon artifacts and receipts. `--compress` writes gzip; `--encrypt` uses Argon2id and XChaCha20-Poly1305. Restore writes a `pre-restore-*` safety backup and validates the restored config. On Unix backups are written with mode `0600`.

## Doctor

```bash
xfetch doctor
xfetch doctor --json
xfetch doctor --network
xfetch doctor --fix
xfetch doctor --bench
xfetch doctor --image
```

`doctor` checks the binary, config, theme, layout, terminal size, image protocol, addon directories, install receipts and cache. `--fix` generates a missing config and removes an invalid cache file. It exits `1` when any check fails.

## WebAssembly (optional layer)

The `wasm` command is not built into the core binary: it is provided by the
optional `wasm` runtime layer installed with `xfetch install wasm` or
`xfetch layer install wasm`. Without that layer, wasm addons report an install
hint and native addons keep working.

```bash
xfetch install wasm
xfetch wasm inspect ./plugin.wasm
xfetch wasm inspect ./plugin.wasm --json
xfetch wasm run ./plugin.wasm --request '{"version":1,"kind":"info_provider"}'
xfetch wasm run ./plugin.wasm --request-file request.json --timeout 5 --kind plugin
xfetch wasm wit
```

`wasm inspect` prints the resolved kind, manifest, capabilities and limits without executing the guest. `wasm run` executes a guest with a raw JSON request (or `--request-file`) and prints its response; `--timeout` overrides the manifest timeout and `--kind` selects the component world (`plugin`, `effect`, `extension`, `command` or `layer`). `wasm wit` prints the WIT package for component guests.

## Diagnostics and Utilities

```bash
xfetch modules
xfetch modules --json
xfetch paths
xfetch env
xfetch build-info
xfetch schema fetch
xfetch schema all
xfetch self-uninstall
xfetch self-uninstall --purge --yes
```

`modules` lists the accepted module keys; with `--json` it returns objects with `key`, `description` and `platforms`. `paths` prints the resolved config, addon, cache and data paths; `env` prints platform, terminal, environment and runtime settings; `build-info` prints the build version and enabled features. `schema [fetch|backup|addon|update|doctor|config|all]` prints the JSON Schema for the machine-readable outputs. `self-uninstall` removes the binary; `--purge` also removes config, cache and data, and `--yes` skips the confirmation.

## Shell Integration

```bash
xfetch completions bash > ~/.local/share/bash-completion/completions/xfetch
xfetch completions zsh > ~/.zfunc/_xfetch
xfetch completions fish > ~/.config/fish/completions/xfetch.fish
xfetch completions elvish > xfetch.elv
xfetch completions powershell > xfetch.ps1
xfetch man --output ~/.local/share/man/man1/xfetch.1
```

## Update

```bash
xfetch update --check
xfetch update --check --json
xfetch update
xfetch update --yes
xfetch update --prebuilt --bin-dir ~/.local/bin
xfetch update --rollback
```

Prebuilt installs download the release asset, verify `SHA256SUMS` and keep a `xfetch.bak`. `cargo install` is updated through Cargo; Homebrew, winget and AUR are delegated to their package manager.

## Exit Codes

| Code | Meaning |
|------|---------|
| `0` | Success |
| `1` | Generic failure, doctor failure or `update --check` finding a newer release |
| `2` | Usage error: invalid flag, invalid combination or parse error |
| `3` | Configuration error |
| `4` | Network error or a request blocked by `--offline` |
| `5` | Addon error |
| `6` | Update error |
| `7` | Not found: unknown module, config key or addon |

## Logging

```bash
xfetch --log-level debug
xfetch --log-level trace --verbose
xfetch --log-json --log-level debug
xfetch --log-level warn --quiet
```

`--quiet` maps to `warn`, `--verbose` maps to `debug`, and an explicit `--log-level` wins. `--log-json` writes `{"level","target","message"}` lines to stderr so stdout stays clean for command results and `--json`.

## Environment Variables

| Variable | Effect |
|----------|--------|
| `XFETCH_PLUGIN_REPO`, `XFETCH_EFFECT_REPO`, `XFETCH_EXTENSION_REPO`, `XFETCH_COMMAND_REPO` | Default install repositories |
| `XFETCH_PLUGIN_INDEX`, `XFETCH_EFFECT_INDEX`, `XFETCH_EXTENSION_INDEX`, `XFETCH_COMMAND_INDEX` | Catalog URLs or local paths |
| `XFETCH_LAYER_INDEX`, `XFETCH_LAYER_REPO`, `XFETCH_LAYER_DEV_DIR` | Layer routing catalog, fallback repository and development lookup directory |
| `XFETCH_THEME_INDEX`, `XFETCH_LOGOS_URL` | Theme registry and logo catalog overrides |
| `XFETCH_BACKUP_PASSPHRASE` | Passphrase for encrypted config backups |
| `VISUAL`, `EDITOR` | Editor used by `xfetch config edit` |
| `XDG_CONFIG_HOME`, `XDG_CACHE_HOME`, `XDG_STATE_HOME` | Config, cache and state roots |
| `XFETCH_WASM_LOG_LEVEL` | Wasm guest log threshold (`off`..`debug`) |
| `XFETCH_UPDATE_API` | GitHub API endpoint used by `xfetch update` |
| `GH_TOKEN` / `GITHUB_TOKEN` | GitHub token for update rate limits |
| `XFETCH_PLUGIN_DEV_DIR`, `XFETCH_COMMAND_DEV_DIR` | Extra development directories for addon lookup |
| `XPM_AUR_STATE` | Override the xpm-aur state file used for package counts |
| `KITTY_WINDOW_ID` | Enables the Kitty graphics protocol when set |
| `TERM_PROGRAM`, `LC_TERMINAL` | Select iTerm-compatible inline images when supported |

## Security Notes

- Native addons run unsandboxed with your user privileges.
- Wasm addons use a deny-by-default manifest policy with time, memory, output, host-call and capability limits.
- `--sha256` on install is the provenance pin and overrides the manifest digest.
- `--offline` blocks xfetch network calls, but native addons can still make their own requests.
- Backups may contain secrets from your configuration; store encrypted backups and passphrase files securely.

## Related Documents

- [Getting Started](getting-started.md)
- [Configuration](configuration.md)
- [Layouts](layouts.md)
- [Plugins](plugins.md)
- [Extensions](extensions.md)
- [Effects](effects.md)
- [Themes](themes.md)
- [Layers](layers.md)
- [Command addons](commands.md)
- [Daemon mode](daemon.md)
- [WebAssembly Guests](wasm.md)
