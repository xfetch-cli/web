# Configuración de submódulos

Cada valor que xfetch renderiza es un *submódulo*: una clave de módulo (por
ejemplo `cpu`) que produce un valor, un icono y una clave de fila opcional. Dos
mapas de configuración controlan su apariencia sin tocar la lógica de las
sondas:

- `labels` renombra u oculta la clave de fila por módulo.
- `formats` reemplaza el valor de un módulo con una plantilla de placeholders
  `{campo}`.

Ambos son opcionales y aditivos: un mapa vacío mantiene la salida por defecto
byte a byte. El formateo se aplica una vez al construir el árbol de render, así
que funciona en todos los layouts (classic y variantes, compact, minimal,
section, section-box, tree, custom-x) y en ambos daemons (logo animado y live
stats).

## labels: claves de fila

El mapa `labels` renombra la clave mostrada para un módulo. Una cadena vacía
oculta la clave y deja una fila solo con icono. Los módulos sin entrada
conservan su nombre. Los colores siguen usando la clave cruda del módulo, así
que renombrar nunca rompe el mapeo de color.

| Campo | Tipo | Default | Descripción |
| --- | --- | --- | --- |
| `labels` | object | `{}` | Labels por módulo. `"cpu": "procesador"` renombra; `"gpu": ""` oculta. |

```jsonc
{
    "labels": {
        "cpu": "procesador",
        "gpu": "",
        "memory": "ram"
    }
}
```

## formats: plantillas de valores

El mapa `formats` reemplaza el valor de un módulo con una plantilla.
Los placeholders `{campo}` se sustituyen por los campos del módulo.

- Los placeholders desconocidos renderizan vacío.
- `{{` y `}}` escapan llaves literales.
- Los módulos sin entrada usan la plantilla por defecto `{value}`.

| Módulo | Campos | Ejemplo |
| --- | --- | --- |
| todos | `{value}`, `{key}` | `"os": "Sistema: {value}"` |
| `cpu` | `{brand}`, `{model}`, `{cores}`, `{freq}` | `"cpu": "{model} · {cores} núcleos · {freq}"` |
| `gpu` | `{name}`, `{vendor}`, `{model}`, `{vram}` | `"gpu": "{vendor} {model}"` |
| `memory`, `swap` | `{used}`, `{total}`, `{percent}` | `"memory": "{used} / {total} ({percent}%)"` |
| `disk` | campos de memoria y `{fs}` | `"disk": "{used} en {fs}"` |
| `os` | `{distro}`, `{version}`, `{arch}`, `{wsl}` | `"os": "{distro} {version} ({arch})"` |
| `packages` | `{pacman}`, `{aur}`, `{dpkg}`, ... y `{count}`, `{manager}`, `{managers}` | `"packages": "pkg: {pacman} · aur: {aur}"` |
| `battery` | `{percent}`, `{state}` | `"battery": "{percent}% [{state}]"` |
| `uptime` | `{days}`, `{hours}`, `{mins}` | `"uptime": "{days}d {hours}h {mins}m"` |
| `datetime` | `{date}`, `{time}` | `"datetime": "{date} | {time}"` |

`{model}` es la marca limpia: se eliminan `(R)`/`(TM)`, `CPU @ ...` y sufijos
de número de núcleos; `{brand}` conserva la cadena cruda. `{percent}` es un
número sin unidad; `{used}`/`{total}` de memoria y disco incluyen unidades.

```jsonc
{
    "formats": {
        "cpu": "{model} ({cores}) @ {freq}",
        "gpu": "{vendor} {model}",
        "memory": "{value}"
    }
}
```

## Ejemplos

| Módulo | Valor crudo | Plantilla | Resultado |
| --- | --- | --- | --- |
| `cpu` | `Intel(R) Core(TM) i5-7400 CPU @ 3.00GHz (4) @ 3.00 GHz` | `{model}` | `Intel Core i5-7400` |
| `cpu` | `AMD Ryzen 7 5800X 8-Core Processor (8) @ 4.70 GHz` | `{model} ({cores}) @ {freq}` | `AMD Ryzen 7 5800X (8) @ 4.70 GHz` |
| `gpu` | `NVIDIA GeForce GTX 1060 6GB` | `{vendor} {model}` | `NVIDIA GTX 1060` |
| `gpu` | `GP106 [GeForce GTX 1060 6GB]` (lspci) | `{model}` | `GTX 1060` |

## Campos GPU por plataforma

| Plataforma | Sonda | Ejemplo crudo | Extracción |
| --- | --- | --- | --- |
| Linux | `lspci -mm` | `GP106 [GeForce GTX 1060 6GB]` | `{name}` desde la descripción entre corchetes y luego las reglas compartidas de vendor/VRAM/model. |
| Windows | `wmic` / PowerShell CIM | `NVIDIA GeForce GTX 1060 6GB` | Nombre del dispositivo; se separan vendor y VRAM. |
| macOS | `system_profiler` (Chipset Model) | `Apple M2 Pro` | Nombre del dispositivo; se separan vendor y VRAM. |

Las reglas compartidas viven en `platform/shared/gpu.rs` y están cubiertas por
tests unitarios.

## Escapes y campos vacíos

```jsonc
{
    "formats": {
        // {{ y }} producen llaves literales:
        "os": "{{ {value} }}",             // "{ Ubuntu 24.04 }"
        // los campos desconocidos renderizan vacío:
        "hostname": "[{unknown}] {value}"  // "[ ] myhost"
    }
}
```

## Documentos relacionados

- [Configuración](configuration)
- [Layouts](layouts)
- [Módulos](modules)
