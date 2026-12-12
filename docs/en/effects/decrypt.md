# decrypt

Reveals every content line from scrambled glyphs before settling on the final
text. The scramble is deterministic and ANSI escape sequences (colors and Nerd
Font icons) stay intact.

- **Runtime:** native executable (`xfetch-effect-decrypt`).
- **Platforms:** Linux, macOS and Windows.
- **Capabilities:** none; pure computation over the rendered lines.

## Install

```bash
xfetch effects install decrypt
# or from a local checkout
xfetch effects install ./effects/decrypt
```

## Configuration

```jsonc
{
  "effects": {
    "plugin": "decrypt",
    "duration_ms": 1500,
    "fps": 30
  }
}
```

| Field | Type | Default | Description |
| --- | --- | --- | --- |
| `plugin` | string | — | Must be `decrypt`. |
| `duration_ms` | number | `1500` | Total animation length in milliseconds. |
| `fps` | number | `30` | Frames per second. |
| `style` | string | none | Accepted by the protocol; unused by this effect. |
| `args` | object | none | Accepted by the protocol; unused by this effect. |
| `timeout_secs` | number | core default | Safety net for the process. |

Effects are opt-in: without the binary installed, xfetch renders normally.
Chain it with another effect by using an `"effects"` array.

## Behavior

- Frame count is `duration_ms * fps / 1000` (at least one frame).
- Each frame delays `1000 / fps` milliseconds.
- The final frame is exactly the rendered content, so the transition is
  seamless.
- The effect answers admin `describe` requests with its name, version, kind and
  supported options.

## Protocol

The request carries the rendered `lines` plus `style`, `duration_ms`, `fps` and
`args`; the response is a non-empty list of `{ delay_ms, lines }` frames. See the
[Effect SDK](https://github.com/xfetch-cli/api/blob/main/docs/effect-sdk.md).
