# wasm-matrix

Matrix-style glyph reveal compiled to WebAssembly. Every visible character is
scrambled with deterministic glyphs and resolves ahead of the progress curve;
the final frame always equals the original content.

- **Runtime:** WebAssembly core module (`wasm32-wasip1`), provided by the optional `wasm` layer from `xfetch-layers/wasm`.
- **Artifact:** `xfetch-effect-wasm-matrix.wasm`.
- **Platforms:** Linux, macOS and Windows with the optional `wasm` runtime layer installed (`xfetch install wasm`).
- **Capabilities:** none (pure compute); the manifest declares no hosts.

## Build and install

WebAssembly support is not linked into the core binary. Install the optional `wasm` runtime layer first with `xfetch install wasm` (or `xfetch layer install wasm`); without it, wasm effects report an install hint. Native effects do not need it.

```bash
xfetch install wasm
rustup target add wasm32-wasip1
cargo build --release --target wasm32-wasip1 -p xfetch-effect-wasm-matrix

xfetch effects install wasm-matrix
# or from a local checkout (builds through the manifest when needed)
xfetch effects install ./effects/wasm-matrix
```

Catalog installs download the prebuilt `.wasm` artifact pinned by `artifact_url` and `sha256` in the manifest; a local checkout builds through the manifest when needed. `--source` forces a build and `--prebuilt` requires a published artifact.

## Configuration

```jsonc
{
  "effects": [
    { "plugin": "wasm-matrix", "duration_ms": 900, "fps": 30 }
  ]
}
```

| Field | Type | Default | Description |
| --- | --- | --- | --- |
| `plugin` | string | — | Must be `wasm-matrix`. |
| `duration_ms` | number | `900` | Total animation length in milliseconds. |
| `fps` | number | `30` | Frames per second. |
| `style` | string | none | Accepted by the protocol; unused by this effect. |
| `args` | object | none | Accepted by the protocol; unused by this effect. |
| `timeout_secs` | number | manifest limit | Safety net for the guest run. |

## Behavior

- Frame count is `duration_ms * fps / 1000` (at least one frame).
- ANSI escape sequences stay intact; only visible characters are scrambled.
- The guest answers admin `describe` requests and otherwise follows the effect
  protocol. Guest logs go through the host bridge.

## Protocol

The same `xfetch-effect-api` JSON contract as native effects: this core module
reads the `EffectRequest` JSON from stdin and writes the `EffectResponse` JSON
to stdout; components use the `effect` world from `xfetch:runtime@0.1.0`. See
the [Effect SDK](https://github.com/xfetch-cli/api/blob/main/docs/effect-sdk.md)
and [WebAssembly guests](../wasm.md).
