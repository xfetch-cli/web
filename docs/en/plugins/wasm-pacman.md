# wasm-pacman

Repository and AUR package counts from the local pacman database, written in Go.

- **Kind:** `info_provider`
- **Artifact:** `wasm-pacman.wasm` (core module)
- **Capabilities:** `exec: pacman`
- **Language:** Go (wasip1)

## Installation

WebAssembly support is provided by the optional `wasm` runtime layer: install it with `xfetch install wasm` (or `xfetch layer install wasm`) before using this plugin. The core binary does not link the wasm runtime; without the layer, wasm plugins report an install hint. Native plugins do not need it.

```bash
xfetch install wasm
xfetch plugin install wasm-pacman
# or from a local checkout
xfetch plugin install ./plugins/wasm-pacman
```

Catalog installs download the prebuilt `.wasm` artifact pinned by `artifact_url` and `sha256` in the plugin manifest. A local checkout builds through the manifest when needed; `--source` forces a build and `--prebuilt` requires a published artifact.

## Configuration

```jsonc
{
    "info_plugins": [{ "plugin": "wasm-pacman", "args": { "samples": 3 } }],
    "modules": ["plugin:wasm-pacman"]
}
```

## Arguments

| Field | Type | Default | Description |
|-------|------|---------|-------------|
| `samples` | number | `3` | Foreign package names appended as a sample line. |

## Output

```
packages: 1084 installed (1066 repo, 18 AUR/foreign)
foreign: android-sdk-cmdline-tools-latest, ...
```

## Notes

The manifest only allows the `pacman` program; no shell is involved. Arch-family distributions only.
