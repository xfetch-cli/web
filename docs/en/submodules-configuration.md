# Submodule configuration

Every value xfetch renders is a *submodule*: a module key (for example `cpu`)
that produces a value, an icon and an optional row key. Two config maps control
how submodules look without touching probe logic:

- `labels` renames or hides the row key shown per module.
- `formats` replaces a module's value with a template of `{field}` placeholders.

Both are optional and additive: an empty map keeps the default output
byte-for-byte. Formatting is applied once when the render tree is built, so it
works in every layout (classic and variants, compact, minimal, section,
section-box, tree, custom-x) and in both daemons (animated logo and live stats).

## labels: row keys

The `labels` map renames the key shown for a module. An empty string hides the
key and leaves an icon-only row. Modules without an entry keep their module
name. Colors keep using the raw module key, so renaming never breaks the color
mapping.

| Field | Type | Default | Description |
| --- | --- | --- | --- |
| `labels` | object | `{}` | Per-module key labels. `"cpu": "processor"` renames; `"gpu": ""` hides. |

```jsonc
{
    "labels": {
        "cpu": "processor",
        "gpu": "",
        "memory": "ram"
    }
}
```

## formats: value templates

The `formats` map replaces a module's value with a template string.
`{field}` placeholders are substituted with the module's fields.

- Unknown placeholders render empty.
- `{{` and `}}` escape literal braces.
- Modules without an entry use the default template `{value}`.

| Module | Fields | Example |
| --- | --- | --- |
| every module | `{value}`, `{key}` | `"os": "System: {value}"` |
| `cpu` | `{brand}`, `{model}`, `{cores}`, `{freq}` | `"cpu": "{model} · {cores} cores · {freq}"` |
| `gpu` | `{name}`, `{vendor}`, `{model}`, `{vram}` | `"gpu": "{vendor} {model}"` |
| `memory`, `swap` | `{used}`, `{total}`, `{percent}` | `"memory": "{used} / {total} ({percent}%)"` |
| `disk` | memory fields plus `{fs}` | `"disk": "{used} on {fs}"` |
| `os` | `{distro}`, `{version}`, `{arch}`, `{wsl}` | `"os": "{distro} {version} ({arch})"` |
| `packages` | `{pacman}`, `{aur}`, `{dpkg}`, ... plus `{count}`, `{manager}`, `{managers}` | `"packages": "pkg: {pacman} · aur: {aur}"` |
| `battery` | `{percent}`, `{state}` | `"battery": "{percent}% [{state}]"` |
| `uptime` | `{days}`, `{hours}`, `{mins}` | `"uptime": "{days}d {hours}h {mins}m"` |
| `datetime` | `{date}`, `{time}` | `"datetime": "{date} | {time}"` |

`{model}` is the cleaned brand: `(R)`/`(TM)`, `CPU @ ...` and core-count
suffixes are removed; `{brand}` keeps the raw probe string. `{percent}` is a
bare number; memory and disk `{used}`/`{total}` include units.

```jsonc
{
    "formats": {
        "cpu": "{model} ({cores}) @ {freq}",
        "gpu": "{vendor} {model}",
        "memory": "{value}"
    }
}
```

## Examples

| Module | Raw value | Template | Result |
| --- | --- | --- | --- |
| `cpu` | `Intel(R) Core(TM) i5-7400 CPU @ 3.00GHz (4) @ 3.00 GHz` | `{model}` | `Intel Core i5-7400` |
| `cpu` | `AMD Ryzen 7 5800X 8-Core Processor (8) @ 4.70 GHz` | `{model} ({cores}) @ {freq}` | `AMD Ryzen 7 5800X (8) @ 4.70 GHz` |
| `gpu` | `NVIDIA GeForce GTX 1060 6GB` | `{vendor} {model}` | `NVIDIA GTX 1060` |
| `gpu` | `GP106 [GeForce GTX 1060 6GB]` (lspci) | `{model}` | `GTX 1060` |

## GPU fields per platform

| Platform | Probe | Raw example | Extraction |
| --- | --- | --- | --- |
| Linux | `lspci -mm` | `GP106 [GeForce GTX 1060 6GB]` | `{name}` from the bracketed description, then shared vendor/VRAM/model rules. |
| Windows | `wmic` / PowerShell CIM | `NVIDIA GeForce GTX 1060 6GB` | Plain device name; vendor word and VRAM split off. |
| macOS | `system_profiler` (Chipset Model) | `Apple M2 Pro` | Plain device name; vendor word and VRAM split off. |

Shared rules live in `platform/shared/gpu.rs` and are covered by unit tests.

## Escaping and empty fields

```jsonc
{
    "formats": {
        // {{ and }} produce literal braces:
        "os": "{{ {value} }}",             // "{ Ubuntu 24.04 }"
        // unknown fields render empty:
        "hostname": "[{unknown}] {value}"  // "[ ] myhost"
    }
}
```

## Related documents

- [Configuration](configuration)
- [Layouts](layouts)
- [Modules](modules)
