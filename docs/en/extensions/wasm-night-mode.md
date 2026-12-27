# wasm-night-mode

Turns colors off outside the daytime window (WebAssembly config provider).

- **Kind:** `config_provider`
- **Artifact:** `xfetch-extension-wasm-night-mode.wasm` (core module)
- **Runtime:** WebAssembly core module (`wasm32-wasip1`), provided by the optional `wasm` layer from `xfetch-layers/wasm`
- **Capabilities:** none (reads the WASI clock)
- **Language:** Rust

## Installation

WebAssembly support is not linked into the core binary. Install the optional `wasm` runtime layer first with `xfetch install wasm` (or `xfetch layer install wasm`); without it, wasm extensions report an install hint. Native extensions do not need it.

```bash
xfetch install wasm
xfetch extension install wasm-night-mode
# or from a local checkout
xfetch extension install ./extensions/wasm-night-mode
```

Catalog installs download the prebuilt `.wasm` artifact pinned by `artifact_url` and `sha256` in the manifest; a local checkout builds through the manifest when needed. `--source` forces a build and `--prebuilt` requires a published artifact.

## Configuration

```jsonc
{
    "config_providers": [
        {
            "extension": "wasm-night-mode",
            "args": {
                "utc_offset": 2,
                "night_start": 22,
                "night_end": 7,
                "dim_colors": true,
                "night_palette": "dots"
            }
        }
    ]
}
```

## Arguments

| Field | Type | Default | Description |
|-------|------|---------|-------------|
| `night_start` | number | `22` | First hour (inclusive) of the night window. |
| `night_end` | number | `7` | First hour of the day window; may wrap midnight. |
| `utc_offset` | number | `0` | Hours from UTC, used instead of a timezone database. |
| `dim_colors` | bool | `true` | Sets `show_colors: false` at night. |
| `night_palette` | string | unchanged | Optional palette style applied at night. |

## Behavior

During the day the config is returned untouched; at night colors are dimmed (and the palette style is switched when configured).
