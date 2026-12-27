# wasm-ip-geo

Public IP, location, network and timezone via ipapi.co, built as a Python component.

- **Kind:** `info_provider`
- **Artifact:** `wasm-ip-geo.wasm` (component)
- **Capabilities:** `https://ipapi.co/*`
- **Language:** Python (componentize-py)

## Installation

WebAssembly support is provided by the optional `wasm` runtime layer: install it with `xfetch install wasm` (or `xfetch layer install wasm`) before using this plugin. The core binary does not link the wasm runtime; without the layer, wasm plugins report an install hint. Native plugins do not need it.

```bash
xfetch install wasm
xfetch plugin install wasm-ip-geo
# or from a local checkout
xfetch plugin install ./plugins/wasm-ip-geo
```

Catalog installs download the prebuilt `.wasm` artifact pinned by `artifact_url` and `sha256` in the plugin manifest. A local checkout builds through the manifest when needed; `--source` forces a build and `--prebuilt` requires a published artifact.

## Configuration

```jsonc
{
    "info_plugins": [{ "plugin": "wasm-ip-geo", "args": { "fields": ["ip", "location", "org", "timezone"] } }],
    "modules": ["plugin:wasm-ip-geo"]
}
```

## Arguments

| Field | Type | Default | Description |
|-------|------|---------|-------------|
| `fields` | string[] | all four | Any of `ip`, `location`, `org`, `timezone`. |

## Output

```
ip: 203.0.113.42 (IPv4)
location: Madrid, MD - Spain
network: Example Telecom S.A.
timezone: Europe/Madrid (UTC+0200)
```

## Notes

Only ipapi.co is allowlisted. The component needs about 256 MiB of memory because it embeds CPython.
