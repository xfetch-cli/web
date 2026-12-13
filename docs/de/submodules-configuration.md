# Submodul-Konfiguration

Jeder von xfetch gerenderte Wert ist ein *Submodul*: ein Modulschlüssel (z. B.
`cpu`), der einen Wert, ein Icon und einen optionalen Zeilenschlüssel liefert.
Zwei Konfigurationsmaps steuern das Aussehen, ohne die Probe-Logik zu ändern:

- `labels` benennt den Zeilenschlüssel pro Modul um oder blendet ihn aus.
- `formats` ersetzt den Modulwert durch ein Template mit `{field}`-Platzhaltern.

Beide sind optional und additiv: Eine leere Map behält die Standardausgabe
bytegenau. Die Formatierung wird einmal beim Aufbau des Render-Baums
angewendet und funktioniert daher in jedem Layout (Classic und Varianten,
Compact, Minimal, Section, Section-Box, Tree, Custom-X) und in beiden Daemons
(animiertes Logo und Live-Statistiken).

## labels: Zeilenschlüssel

Die `labels`-Map benennt den angezeigten Schlüssel eines Moduls um. Ein leerer
String blendet den Schlüssel aus und lässt eine reine Icon-Zeile übrig. Module
ohne Eintrag behalten ihren Namen. Farben verwenden weiterhin den rohen
Modulschlüssel, Umbenennen bricht also nie das Farb-Mapping.

| Feld | Typ | Standard | Beschreibung |
| --- | --- | --- | --- |
| `labels` | object | `{}` | Labels pro Modul. `"cpu": "prozessor"` benennt um; `"gpu": ""` blendet aus. |

```jsonc
{
    "labels": {
        "cpu": "prozessor",
        "gpu": "",
        "memory": "ram"
    }
}
```

## formats: Wert-Templates

Die `formats`-Map ersetzt den Modulwert durch ein Template.
`{field}`-Platzhalter werden durch die Felder des Moduls ersetzt.

- Unbekannte Platzhalter werden leer gerendert.
- `{{` und `}}` escapen literale Klammern.
- Module ohne Eintrag verwenden das Standardtemplate `{value}`.

| Modul | Felder | Beispiel |
| --- | --- | --- |
| alle Module | `{value}`, `{key}` | `"os": "System: {value}"` |
| `cpu` | `{brand}`, `{model}`, `{cores}`, `{freq}` | `"cpu": "{model} · {cores} Kerne · {freq}"` |
| `gpu` | `{name}`, `{vendor}`, `{model}`, `{vram}` | `"gpu": "{vendor} {model}"` |
| `memory`, `swap` | `{used}`, `{total}`, `{percent}` | `"memory": "{used} / {total} ({percent}%)"` |
| `disk` | Memory-Felder plus `{fs}` | `"disk": "{used} auf {fs}"` |
| `os` | `{distro}`, `{version}`, `{arch}`, `{wsl}` | `"os": "{distro} {version} ({arch})"` |
| `packages` | `{pacman}`, `{aur}`, `{dpkg}`, ... plus `{count}`, `{manager}`, `{managers}` | `"packages": "pkg: {pacman} · aur: {aur}"` |
| `battery` | `{percent}`, `{state}` | `"battery": "{percent}% [{state}]"` |
| `uptime` | `{days}`, `{hours}`, `{mins}` | `"uptime": "{days}d {hours}h {mins}m"` |
| `datetime` | `{date}`, `{time}` | `"datetime": "{date} | {time}"` |

`{model}` ist der bereinigte Markenname: `(R)`/`(TM)`, `CPU @ ...` und
Kernzahl-Suffixe werden entfernt; `{brand}` behält den Rohstring. `{percent}`
ist eine reine Zahl; `{used}`/`{total}` bei Memory und Disk enthalten Einheiten.

```jsonc
{
    "formats": {
        "cpu": "{model} ({cores}) @ {freq}",
        "gpu": "{vendor} {model}",
        "memory": "{value}"
    }
}
```

## Beispiele

| Modul | Rohwert | Template | Ergebnis |
| --- | --- | --- | --- |
| `cpu` | `Intel(R) Core(TM) i5-7400 CPU @ 3.00GHz (4) @ 3.00 GHz` | `{model}` | `Intel Core i5-7400` |
| `cpu` | `AMD Ryzen 7 5800X 8-Core Processor (8) @ 4.70 GHz` | `{model} ({cores}) @ {freq}` | `AMD Ryzen 7 5800X (8) @ 4.70 GHz` |
| `gpu` | `NVIDIA GeForce GTX 1060 6GB` | `{vendor} {model}` | `NVIDIA GTX 1060` |
| `gpu` | `GP106 [GeForce GTX 1060 6GB]` (lspci) | `{model}` | `GTX 1060` |

## GPU-Felder pro Plattform

| Plattform | Probe | Rohbeispiel | Extraktion |
| --- | --- | --- | --- |
| Linux | `lspci -mm` | `GP106 [GeForce GTX 1060 6GB]` | `{name}` aus der Klammerbeschreibung, dann gemeinsame Vendor/VRAM/Model-Regeln. |
| Windows | `wmic` / PowerShell CIM | `NVIDIA GeForce GTX 1060 6GB` | Gerätename; Vendor-Wort und VRAM werden abgetrennt. |
| macOS | `system_profiler` (Chipset Model) | `Apple M2 Pro` | Gerätename; Vendor-Wort und VRAM werden abgetrennt. |

Die gemeinsamen Regeln liegen in `platform/shared/gpu.rs` und sind durch
Unit-Tests abgedeckt.

## Escaping und leere Felder

```jsonc
{
    "formats": {
        // {{ und }} erzeugen literale Klammern:
        "os": "{{ {value} }}",             // "{ Ubuntu 24.04 }"
        // unbekannte Felder werden leer gerendert:
        "hostname": "[{unknown}] {value}"  // "[ ] myhost"
    }
}
```

## Verwandte Dokumente

- [Konfiguration](configuration)
- [Layouts](layouts)
- [Module](modules)
