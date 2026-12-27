# Extensions

Extensions are standalone binaries that hook into the xfetch lifecycle at the config level. Unlike plugins (which provide info lines or animate logos), extensions receive the fully resolved configuration via stdin, modify it, and return a modified version via stdout.

## Architecture

```
xfetch core
  │
  ├─ Load config.jsonc
  ├─ Merge theme (if set)
  │
  ├─ extension-1 (stdin/stdout JSON)  ← modifies config
  ├─ extension-2 (stdin/stdout JSON)  ← modifies config
  ├─ ...
  │
  └─ Render final config
```

Extensions run **after theme merge, in declaration order**. Each extension receives the config produced by the previous step, so they can chain together.

## Installation

Extensions are installed to `~/.config/xfetch/extensions/` (or `%APPDATA%\xfetch\extensions\` on Windows):

```bash
# Install from the official catalog
xfetch extension install config-roulette

# Or install a local binary/path
xfetch extension install ./path/to/xfetch-extension-config-roulette
xfetch extension list
xfetch extension remove config-roulette
```

Extension binaries follow the naming convention `xfetch-extension-<name>` (`.exe` on Windows). Remote name installs download the published prebuilt artifact first — wasm extensions pin `artifact_url` + `sha256` in their manifest; native extensions publish per-target URLs and SHA-256 digests in `xfetch-artifacts.json` — so no Rust toolchain is needed. If no artifact exists for the platform, or with `--source`, xfetch clones the repository and builds with `cargo build --release`. Use `--prebuilt` to require a published artifact and `--sha256 <64-hex-digest>` to pin a direct or remote wasm artifact from an independent channel. `--all` continues after individual failures and prints a summary; the catalog (`index.json`) can be overridden with `XFETCH_EXTENSION_INDEX`, and `--offline` blocks catalog and remote installs.

### Addon Lifecycle

Installs write an `.install.json` receipt with the version, source, repository, path, SDK version and artifact SHA-256, and keep the previous artifact as `.bak` for rollback. Updates prefer the prebuilt artifact; `--prebuilt` requires an artifact and `--source` rebuilds from the recorded source. The unified form `xfetch addon extension <action>` accepts the same actions.

```bash
xfetch extension update --all --check
xfetch extension update <name>
xfetch extension update --source <name>
xfetch extension rollback <name>
xfetch extension install --all --force
xfetch extension info <name>
xfetch extension search <query>
xfetch extension available
xfetch extension list --verbose
```

Catalogs may declare `repo`, `ref`, `sdk_version` and `min_xfetch_version`. Every action accepts `--json`.

## Configuration

Add extensions to your config via the `config_providers` field:

```jsonc
{
    "config_providers": [
        {
            "extension": "layout-override",
            "args": {
                "layout": "tree"
            }
        },
        {
            "extension": "config-roulette",
            "args": {
                "routes": "~/.config/xfetch/routes.json",
                "strategy": "daily"
            }
        }
    ]
}
```

| Field | Type | Description |
|-------|------|-------------|
| `extension` | `string` | Extension name (binary: `xfetch-extension-<name>`) |
| `args` | `object` or `null` | Arbitrary JSON arguments passed to the extension |
| `timeout_secs` | `number` or `null` | Optional timeout in seconds for the extension |

## Protocol

Extensions communicate via stdin/stdout using the JSON wire protocol defined in `xfetch-extension-api`.

### Request (stdin)

```json
{
    "version": 1,
    "kind": "config_provider",
    "config": {
        "layout": "section",
        "modules": ["os", "kernel", "uptime"],
        "colors": { "os": "Cyan" }
    },
    "args": {
        "layout": "tree"
    }
}
```

The `config` field contains the fully resolved xfetch configuration after merging defaults, the config file, and any theme.

### Response (stdout)

```json
{
    "config": {
        "layout": "tree",
        "modules": ["os", "kernel", "uptime"],
        "colors": { "os": "Cyan" }
    }
}
```

The extension returns the entire modified config. Unchanged fields should be preserved as-is.

### Error Handling

Errors should be printed to stderr. The process should exit with a non-zero status code. xfetch will skip the extension and continue with the current config if an error occurs.

### Admin operations and resources

Requests may carry `operation: "apply"` (default) or `operation: "describe"`,
plus an optional `admin` object. In `describe` mode a config provider can return
`resources: [{ id, name, path, kind, writable, metadata }]`; the TUI uses those
resources to edit sub-configs in isolation and calls `apply` with a resource id
when the user saves. Requests without these fields keep working unchanged.

## Available Extensions

| Extension | Description |
|-----------|-------------|
| [config-roulette](extensions/config-roulette) | Picks a random (or daily) config from a list of paths |
| [layout-override](extensions/layout-override) | Overrides the layout and/or modules at config load time |

### WebAssembly Extensions

WebAssembly support is not linked into the core binary: it lives in the optional `wasm` layer from `xfetch-layers/wasm`. Install it once with `xfetch install wasm` (or `xfetch layer install wasm`) before installing or running wasm extensions; without the layer, wasm extensions report an install hint. Native extensions are unaffected and do not need the layer.

| Extension | Language | Description |
|-----------|----------|-------------|
| [theme-sync](extensions/theme-sync) | Rust | Applies the active equisdots palette at runtime |
| [wasm-night-mode](extensions/wasm-night-mode) | Rust | Disables colors outside the daytime window |
| [wasm-updates-footer](extensions/wasm-updates-footer) | Go | Appends the pending package-update count to the footer |
| [wasm-lang-labels](extensions/wasm-lang-labels) | Python component | Localizes module labels from `LANG`/`LC_ALL` |

## Directories

| Platform | Extensions Path |
|----------|----------------|
| Linux | `~/.config/xfetch/extensions/` |
| macOS | `~/.config/xfetch/extensions/` |
| Windows | `%APPDATA%\xfetch\extensions\` |

## Writing Custom Extensions

Extensions must:

1. Read a `ConfigProviderRequest` JSON object from stdin
2. Modify the `config` field as needed
3. Write a `ConfigProviderResponse` JSON object to stdout
4. Exit with status 0 on success, non-zero on error

Use the `xfetch-extension-api` crate from `github.com/xfetch-cli/api` for type-safe request/response handling in Rust.

The shared API crate is available at: [github.com/xfetch-cli/api](https://github.com/xfetch-cli/api)
