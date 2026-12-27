# wasm-lang-labels

Localizes module labels based on the system language (Python component).

- **Kind:** `config_provider`
- **Artifact:** `wasm-lang-labels.wasm` (component)
- **Runtime:** WebAssembly component, provided by the optional `wasm` layer from `xfetch-layers/wasm`
- **Capabilities:** `env: LANG, LC_ALL, LC_MESSAGES`
- **Language:** Python (componentize-py)

## Installation

WebAssembly support is not linked into the core binary. Install the optional `wasm` runtime layer first with `xfetch install wasm` (or `xfetch layer install wasm`); without it, wasm extensions report an install hint. Native extensions do not need it.

```bash
xfetch install wasm
xfetch extension install wasm-lang-labels
# or from a local checkout
xfetch extension install ./extensions/wasm-lang-labels
```

Catalog installs download the prebuilt `.wasm` artifact pinned by `artifact_url` and `sha256` in the manifest; a local checkout builds through the manifest when needed. `--source` forces a build and `--prebuilt` requires a published artifact.

## Configuration

```jsonc
{
    "config_providers": [
        {
            "extension": "wasm-lang-labels",
            "args": { "language": "es" }
        }
    ]
}
```

## Arguments

| Field | Type | Default | Description |
|-------|------|---------|-------------|
| `language` | string | from `LANG` | Overrides environment detection; `es`, `en` and `de` are included. |

## Behavior

Fills the `labels` map for known modules without overriding labels you already customized, including intentionally hidden ones.
