# wasm-python-pulse

Line-by-line reveal with a growing block-gradient cursor, written in Python and
compiled to a WebAssembly component with `componentize-py`. The last frame is
exactly the rendered content, so chaining with other effects is seamless.

- **Runtime:** WebAssembly component, world `effect`.
- **Artifact:** `wasm-python-pulse.wasm`.
- **Platforms:** Linux, macOS and Windows on a wasm-enabled xfetch build.
- **Capabilities:** none (`log` only); the host enforces the manifest deadline
  through epoch interruption.
- **Toolchain:** `componentize-py` >= 0.25.

## Build and install

```bash
python3 -m venv .venv
. .venv/bin/activate
pip install -r requirements.txt
componentize-py -d ../../../api/wit -w effect componentize app -p . -o dist/wasm-python-pulse.wasm

xfetch effects install wasm-python-pulse
# or from a local checkout
xfetch effects install ./effects/wasm-python-pulse
```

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
