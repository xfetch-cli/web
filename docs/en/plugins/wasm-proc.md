# wasm-proc

Load average, memory usage and uptime read from /proc in freestanding C.

- **Kind:** `info_provider`
- **Artifact:** `wasm-proc.wasm` (core module, under 2 KiB)
- **Capabilities:** `fs: /proc` (read-only)
- **Language:** C

## Installation

WebAssembly support is provided by the optional `wasm` runtime layer: install it with `xfetch install wasm` (or `xfetch layer install wasm`) before using this plugin. The core binary does not link the wasm runtime; without the layer, wasm plugins report an install hint. Native plugins do not need it.

```bash
xfetch install wasm
xfetch plugin install wasm-proc
# or from a local checkout
xfetch plugin install ./plugins/wasm-proc
```

Catalog installs download the prebuilt `.wasm` artifact pinned by `artifact_url` and `sha256` in the plugin manifest. A local checkout builds through the manifest when needed; `--source` forces a build and `--prebuilt` requires a published artifact.

## Configuration

```jsonc
{
    "info_plugins": [{ "plugin": "wasm-proc", "args": {} }],
    "modules": ["plugin:wasm-proc"]
}
```

## Arguments

None.

## Output

```
load: 2.39 2.33 1.63
uptime: 6h 40m
memory: 8% used (7.9 GiB / 93.8 GiB)
```

## Notes

The manifest preopens /proc read-only. Linux and WSL only, since it depends on procfs.
