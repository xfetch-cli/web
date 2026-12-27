# wasm-updates-footer

Appends the pending package-update count to the footer (WebAssembly config provider).

- **Kind:** `config_provider`
- **Artifact:** `wasm-updates-footer.wasm` (core module)
- **Runtime:** WebAssembly core module (`wasm32-wasip1` via `GOOS=wasip1`), provided by the optional `wasm` layer from `xfetch-layers/wasm`
- **Capabilities:** `exec: checkupdates, pacman`
- **Language:** Go (wasip1)

## Installation

WebAssembly support is not linked into the core binary. Install the optional `wasm` runtime layer first with `xfetch install wasm` (or `xfetch layer install wasm`); without it, wasm extensions report an install hint. Native extensions do not need it.

```bash
xfetch install wasm
xfetch extension install wasm-updates-footer
# or from a local checkout
xfetch extension install ./extensions/wasm-updates-footer
```

Catalog installs download the prebuilt `.wasm` artifact pinned by `artifact_url` and `sha256` in the manifest; a local checkout builds through the manifest when needed. `--source` forces a build and `--prebuilt` requires a published artifact.

## Configuration

```jsonc
{
    "config_providers": [
        {
            "extension": "wasm-updates-footer",
            "args": {
                "program": "pacman",
                "args": ["-Qu"],
                "prefix": " · ",
                "up_to_date": "up to date"
            },
            "timeout_secs": 15
        }
    ]
}
```

## Arguments

| Field | Type | Default | Description |
|-------|------|---------|-------------|
| `program` | string | `checkupdates` | Allowlisted program; falls back to `pacman -Qu` when missing. |
| `args` | string[] | `[]` | Arguments passed verbatim to the program. |
| `prefix` | string | ` · ` | Separator appended before the count. |
| `up_to_date` | string | `up to date` | Label used when there are no pending updates. |

## Behavior

Prints `12 updates` or `up to date` after the configured footer; failures stay silent and the count is never appended twice.
