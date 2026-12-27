# wasm-crypto

Crypto spot prices (BTC, ETH, ...) fetched in a sandboxed WebAssembly guest.

- **Kind:** `info_provider`
- **Artifact:** `xfetch-plugin-wasm-crypto.wasm` (core module)
- **Capabilities:** `https://api.coinbase.com/*`
- **Language:** Rust

## Installation

WebAssembly support is provided by the optional `wasm` runtime layer: install it with `xfetch install wasm` (or `xfetch layer install wasm`) before using this plugin. The core binary does not link the wasm runtime; without the layer, wasm plugins report an install hint. Native plugins do not need it.

```bash
xfetch install wasm
xfetch plugin install wasm-crypto
# or from a local checkout
xfetch plugin install ./plugins/wasm-crypto
```

Catalog installs download the prebuilt `.wasm` artifact pinned by `artifact_url` and `sha256` in the plugin manifest. A local checkout builds through the manifest when needed; `--source` forces a build and `--prebuilt` requires a published artifact.

## Configuration

```jsonc
{
    "info_plugins": [{ "plugin": "wasm-crypto", "args": { "assets": ["BTC", "ETH"], "currency": "EUR" } }],
    "modules": ["plugin:wasm-crypto"]
}
```

## Arguments

| Field | Type | Default | Description |
|-------|------|---------|-------------|
| `assets` | string[] | `["BTC","ETH","SOL"]` | Symbols to quote (up to five). |
| `currency` | string | `USD` | Quote currency; symbols for USD, EUR and GBP. |

## Output

```
BTC: $77,331.71
ETH: $2,536.05
```

## Notes

The manifest only allows the Coinbase origin; any other URL is denied. Per-asset failures degrade to an `unavailable` line.
