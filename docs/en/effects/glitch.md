# glitch

Stutters the content through scrambled glyphs with random corruption bursts,
horizontal slice shifts and dropped rows before settling on the real text. ANSI
escape sequences remain intact at every frame.

- **Runtime:** native executable (`xfetch-effect-glitch`).
- **Platforms:** Linux, macOS and Windows.
- **Capabilities:** none; pure computation over the rendered lines.

## Install

```bash
xfetch effects install glitch
# or from a local checkout
xfetch effects install ./effects/glitch
```

## Configuration

```jsonc
{
  "effects": {
    "plugin": "glitch",
    "duration_ms": 800,
    "fps": 30
  }
}
```

| Field | Type | Default | Description |
| --- | --- | --- | --- |
| `plugin` | string | — | Must be `glitch`. |
| `duration_ms` | number | `800` | Total animation length in milliseconds. |
| `fps` | number | `30` | Frames per second. |
| `style` | string | none | Accepted by the protocol; unused by this effect. |
| `args` | object | none | Accepted by the protocol; unused by this effect. |
| `timeout_secs` | number | core default | Safety net for the process. |

## Chaining

Effects play in sequence. A short glitch burst followed by a clean reveal is a
common combination:

```jsonc
{
  "effects": [
    { "plugin": "glitch", "duration_ms": 700, "fps": 30 },
    { "plugin": "decrypt", "duration_ms": 1000, "fps": 30 }
  ]
}
```

## Behavior

- Frame count is `duration_ms * fps / 1000` (at least one frame).
- Each frame delays `1000 / fps` milliseconds.
- The last frame is the untouched rendered content.
- The effect answers admin `describe` requests with its name, version, kind and
  supported options.

## Protocol

Speaks `xfetch-effect-api`: one `EffectRequest` JSON object in, one
`EffectResponse` with a non-empty `frames` list out. See the
[Effect SDK](https://github.com/xfetch-cli/api/blob/main/docs/effect-sdk.md).
