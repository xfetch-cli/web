# wasm-python-pulse

Line-by-line reveal with a growing block-gradient cursor, written in Python and
compiled to a WebAssembly component with `componentize-py`. The last frame is
exactly the rendered content, so chaining with other effects is seamless.

- **Runtime:** WebAssembly component, world `effect`, provided by the optional `wasm` layer from `xfetch-layers/wasm`.
- **Artifact:** `wasm-python-pulse.wasm`.
- **Platforms:** Linux, macOS and Windows with the optional `wasm` runtime layer installed (`xfetch install wasm`).
- **Capabilities:** none (`log` only); the host enforces the manifest deadline
  through epoch interruption.
- **Toolchain:** `componentize-py` >= 0.25.

## Build and install

WebAssembly support is not linked into the core binary. Install the optional `wasm` runtime layer first with `xfetch install wasm` (or `xfetch layer install wasm`); without it, wasm effects report an install hint. Native effects do not need it.

```bash
xfetch install wasm
python3 -m venv .venv
. .venv/bin/activate
pip install -r requirements.txt
componentize-py -d ../../../api/wit -w effect componentize app -p . -o dist/wasm-python-pulse.wasm

xfetch effects install wasm-python-pulse
# or from a local checkout
xfetch effects install ./effects/wasm-python-pulse
```

Catalog installs download the prebuilt `.wasm` artifact pinned by `artifact_url` and `sha256` in the manifest; a local checkout builds through the manifest when needed. `--source` forces a build and `--prebuilt` requires a published artifact.

## Configuration

```jsonc
{
  "effects": [
    { "plugin": "wasm-python-pulse", "duration_ms": 800, "fps": 30 }
  ]
}
```

| Field | Type | Default | Description |
| --- | --- | --- | --- |
| `plugin` | string | — | Must be `wasm-python-pulse`. |
| `duration_ms` | number | `800` | Total animation length in milliseconds. |
| `fps` | number | `30` | Frames per second. |
| `style` | string | none | Accepted by the protocol; unused by this effect. |
| `args` | object | none | Accepted by the protocol; unused by this effect. |
| `timeout_secs` | number | manifest limit | Safety net for the guest run. |

## Behavior

- Reveals one line at a time at `lines shown = ceil(progress * total)`.
- Appends a block cursor (`▁▂▃▄▅▆▇█`) until the last line is shown.
- The penultimate frames delay `1000 / fps`; the final frame is immediate and
  identical to the rendered content.
- Answers admin `describe` requests with the effect name, version, kind,
  description and the supported options.

## Protocol

Reads an `EffectRequest` JSON string and returns an `EffectResponse` JSON
string; the final frame must match the original lines. See the
[Effect SDK](https://github.com/xfetch-cli/api/blob/main/docs/effect-sdk.md).
