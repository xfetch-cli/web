# Configuración

xfetch utiliza un archivo de configuración JSONC (JSON con comentarios). La ubicación predeterminada es `~/.config/xfetch/config.jsonc`. Puede generar una configuración predeterminada con `xfetch --gen-config` o usar una ruta personalizada con `xfetch --config <ruta>`.

## Formato del Archivo de Configuración

JSONC extiende JSON estándar permitiendo comentarios de estilo C (`//`) y C++ (`/* */`) y comas finales en objetos y arrays.

## Referencia Completa de Configuración

```jsonc
{
    "layout": "section",
    "modules": [
        {
            "type": "group",
            "title": "Hardware",
            "modules": [
                "hostname",
                "cpu",
                "gpu",
                "memory",
                "swap",
                "disk",
                "battery"
            ]
        },
        {
            "type": "group",
            "title": "Software",
            "modules": [
                "os",
                "kernel",
                "packages",
                "shell",
                "wm",
                "terminal",
                "local_ip"
            ]
        },
        "palette"
    ],
    "show_colors": true,
    "icons": {
        "hostname": "\uf109",
        "cpu": "\uf2db",
        "gpu": "\uf0b9"
    },
    "colors": {
        "hostname": "Green",
        "cpu": "Green",
        "os": "Yellow"
    },
    "palette_style": "squares",
    "logo_path": null,
    "ascii": null,
    "header_icons": null,
    "footer_text": null,
    "disable_ip_fetching": false,
    "disable_cache": false,
    "logo_animation": null,
    "info_plugins": [],
    "effects": [],
    "layers": [],
    "share_hide": ["user"],
    "logo_colors": ["Magenta", "Cyan"]
}
```

## Referencia de Campos

### Campos de Primer Nivel

| Campo | Tipo | Predeterminado | Descripción |
|-------|------|----------------|-------------|
| `layout` | `string` o `null` | `null` (clásico) | Nombre del estilo de diseño |
| `modules` | `array` | (ver abajo) | Lista ordenada de módulos o grupos de módulos |
| `show_colors` | `boolean` | `true` | Habilitar salida de color ANSI |
| `icons` | `object` | (valores internos predeterminados) | Asignaciones de iconos por módulo |
| `colors` | `object` | (valores internos predeterminados) | Asignaciones de colores por módulo |
| `palette_style` | `string` | `"squares"` | Estilo de visualización de la paleta |
| `logo_path` | `string` o `null` | `null` | Ruta a un archivo de logo personalizado |
| `ascii` | `string` o `null` | `null` | Ruta a un archivo de arte ASCII (alternativa a logo_path) |
| `logo_width` | `number` o `null` | `auto` (28% del ancho de la terminal, limitado 12-42) | Ancho máximo para logos de imagen (en columnas de terminal, auto-calculado si no se establece) |
| `logo_height` | `number` o `null` | `null` | Altura máxima para logos de imagen (en filas de terminal) |
| `logo_gap` | `number` o `null` | `12` | Espacio entre el logo/imagen y el texto de información (en columnas) |
| `logo_kitty` | `boolean` o `null` | `true` (en Kitty) | Usar protocolo nativo de Kitty (`true`) o renderizado half-block (`false`). Half-block da menor resolución pero evita problemas de layout |
| `logo_color` | `string` o `null` | `null` | Color aplicado al logo ASCII: nombre (`"Cyan"`), índice 256-colores (`"196"`) o hex RGB (`"#FF0000"`) |
| `logo_padding` | `number` o `null` | `0` | Espacios a la izquierda agregados antes del logo |
| `logo_type` | `string` o `null` | `"auto"` | `"auto"` (por extensión), `"ascii"` (fuerza texto), `"image"` (fuerza imagen) |
| `show_keys` | `boolean` | `false` | Renderiza `clave: valor` en los diseños con iconos |
| `key_width` | `number` o `null` | auto | Rellena la clave hasta esta cantidad de columnas para alinear los valores |
| `labels` | `object` o `null` | `{}` | Renombra la clave de cada fila por módulo; un string vacío oculta la clave |
| `formats` | `object` o `null` | `{}` | Plantillas de valor con placeholders `{campo}` por módulo |
| `header_icons` | `array` o `null` | `null` | Iconos para el borde superior (diseño Pac-Man) |
| `footer_text` | `string` o `null` | `null` | Texto para el borde inferior (diseño Pac-Man) |
| `disable_ip_fetching` | `boolean` | `false` | Deshabilitar la obtención de IP pública por privacidad |
| `disable_cache` | `boolean` | `false` | Deshabilitar el almacenamiento en caché de datos |
| `os_wsl_style` | `string` | `"minimal"` | Presentación del SO en WSL (solo Linux): `off` (nombre simple), `minimal` (añade `(WSL)`), `full` (añade versión de WSL y WSLg) |
| `logo_animation` | `object` o `null` | `null` | Configuración de animación del logo |
| `info_plugins` | `array` | `[]` | Lista de plugins de información a ejecutar |
| `config_providers` | `array` | `[]` | Lista de extensiones proveedoras de configuración a ejecutar después de la fusión del tema |
| `theme` | `string` o `null` | `null` | Nombre del tema a aplicar (solo campos visuales) |
| `daemon` | `boolean` | `false` | Ejecutar en modo daemon animado (fija el fetch en la parte superior de la terminal) |
| `daemon_min_rows` | `number` | `6` | Filas mínimas de terminal requeridas para el daemon animado |
| `daemon_live` | `boolean` | `false` | Fijar un bloque de estadísticas en vivo en la parte superior de la terminal, re-consultando módulos periódicamente |
| `daemon_live_refresh` | `number` o `null` | (por plataforma) | Intervalo de actualización del daemon en vivo en segundos |
| `daemon_live_modules` | `array` o `null` | (por plataforma) | Módulos mostrados por el daemon en vivo |
| `daemon_live_reload` | `boolean` | `false` | Recarga en caliente de la configuración en modo daemon en vivo |
| `custom_x` | `object` o `null` | `null` | Plantillas de borde para el diseño `custom-x` |
| `effects` | `object`, `array` o `null` | `null` | Efectos de introducción aplicados a las líneas de contenido |
| `layers` | `array` | `[]` | Capas habilitadas y los hooks del fetch que ejecutan |
| `share_hide` | `array` | `[]` | Claves de módulo extra que oculta `--share` además del conjunto sensible por defecto (que incluye `user`, `hostname`/`host`, `header`, `local_ip`, `local_ip:v6`, `public_ip`, `interfaces`, `interfaces:link`, `neighbors`, `dns`, `wifi`, `palette` y plugins) |
| `logo_colors` | `array` o `null` | `null` | Colores del logo por fila; la fila `i` usa `logo_colors[i % len]` y gana sobre `logo_color` |
| `logo_kitty_transfer` | `string` o `null` | `"inline"` | Transporte de imagen Kitty: `inline` (escape gráfico) o `file` (archivo temporal); se ignora fuera de Kitty |

### Módulos Predeterminados

Cuando no se especifican módulos, xfetch utiliza:

```
["os", "kernel", "uptime", "packages", "wm", "shell", "disk", "cpu", "gpu", "memory", "battery"]
```

### Módulos Disponibles

Ejecute `xfetch --list-modules` para ver el registro autoritativo. Los módulos con dos puntos (`cpu:*`, `disk:*`, `packages:*`, `interfaces:link`, `local_ip:v6`, `memory:hardware`) son submódulos opt-in: sus sondas solo se ejecutan cuando la clave está presente en `modules` y devuelven `N/A` cuando la plataforma o el hardware no pueden proporcionar datos. Las sondas extendidas acotan la salida de múltiples entradas, sanean el texto de visualización y omiten los números de serie.

| Clave | Descripción | Plataformas |
|-------|-------------|-------------|
| `os` | Nombre y arquitectura del sistema operativo | todas |
| `kernel` | Versión del kernel | todas |
| `hostname` / `host` | Nombre de host de la máquina | todas |
| `user` | Nombre de usuario actual | todas |
| `shell` | Shell actual (bash, zsh, powershell, etc.) | todas |
| `terminal` | Emulador de terminal actual | todas |
| `wm` | Gestor de ventanas / entorno de escritorio | todas |
| `cpu` | Modelo y frecuencia de CPU | todas |
| `cpu:temp` | Temperatura de CPU (hwmon/thermal) | Linux |
| `cpu:power` | Potencia de CPU (RAPL/hwmon) | Linux |
| `cpu:vendor` | Vendor de CPU y family/model/stepping | Linux, macOS, Windows |
| `cpu:microcode` | Revisión de microcódigo de CPU | Linux, macOS, Windows |
| `cpu:topology` | Sockets, núcleos físicos e hilos de CPU | Linux, Windows |
| `cpu:caches` | Niveles y tamaños de caché de CPU | Linux, Windows |
| `virtualization` | Detección de hipervisor y contenedor | Linux, macOS, Windows |
| `cgroup` | Versión de cgroup actual, límites de memoria/CPU/PID/IO y PSI | Linux |
| `gpu` | Modelo de GPU | todas |
| `memory` | Uso de RAM | todas |
| `swap` | Uso de memoria swap | todas |
| `disk` | Uso de disco (primer disco) | todas |
| `disk:health` | Salud SMART del primer disco | Linux, Windows |
| `disk:io` | Contadores de E/S del primer disco | Linux, Windows |
| `disk:inodes` | Uso de inodos del primer disco | Linux |
| `disk:partitions` | Particiones montadas con tamaño, sistema de archivos y opciones | Linux, Windows |
| `disk:devices` | Dispositivos de almacenamiento físicos, modelo, tamaño y HDD/SSD | Linux, Windows |
| `power_supplies` | Baterías, UPS, red eléctrica, USB y suministros inalámbricos | Linux, macOS, Windows |
| `sensors` | Sensores de hardware con unidades y alarmas | Linux, macOS |
| `firmware` | Inventario de BIOS, placa y chasis | Linux, Windows |
| `memory:hardware` | Módulos de memoria SMBIOS y ranuras ocupadas/vacías | Linux, Windows |
| `pci` | Dispositivos PCI con driver, enlace PCIe, NUMA e IOMMU | Linux, Windows |
| `displays` | Inventario de pantallas conectadas y tamaño físico | Linux, Windows |
| `battery` | Porcentaje y estado de la batería | todas |
| `local_ip` | Dirección IPv4 local | todas |
| `local_ip:v6` | Dirección IPv6 local | todas |
| `public_ip` | Dirección IP pública (requiere acceso a red) | todas |
| `interfaces` | Interfaces de red | todas |
| `interfaces:link` | Estado del enlace, velocidad, duplex, carrier y contadores de drops/errores | Linux, macOS, Windows |
| `neighbors` | Tabla de vecinos ARP/NDP | Linux, macOS, Windows |
| `dns` | Servidores DNS configurados | Linux, Windows |
| `wifi` | SSID, señal y frecuencia Wi-Fi | Linux, Windows |
| `uptime` | Tiempo de actividad del sistema | todas |
| `packages` | Conteo total de paquetes en los gestores detectados | todas |
| `packages:<manager>` | Conteo de paquetes de un gestor (ej. `packages:pacman`) | por gestor |
| `datetime` | Fecha y hora actuales | todas |
| `palette` | Paleta de colores | todas |
| `header` | Línea `usuario@hostname` | todas |
| `sep` | Línea separadora | todas |
| `plugin:<name>` | Módulo provisto por un plugin instalado | plugin |

`--share` oculta siempre por defecto `user`, `hostname`/`host`, `header`, `local_ip`, `local_ip:v6`, `public_ip`, `interfaces` (incluida `interfaces:link`), `neighbors`, `dns`, `wifi`, `palette` y la salida de plugins.

### Grupos de Módulos

Los módulos se pueden organizar en grupos con título para los diseños `section`, `tree` y `side-block`:

```jsonc
{
    "type": "group",
    "title": "Hardware",
    "modules": ["cpu", "gpu", "memory"]
}
```

Los grupos se pueden anidar:

```jsonc
{
    "type": "group",
    "title": "System",
    "modules": [
        {
            "type": "group",
            "title": "Hardware",
            "modules": ["cpu", "gpu"]
        },
        {
            "type": "group",
            "title": "Software",
            "modules": ["os", "kernel"]
        }
    ]
}
```

### Iconos

Los iconos asignan nombres de módulos a cadenas de visualización. Los glifos Nerd Font se usan comúnmente, pero cualquier cadena Unicode o de texto funciona.

```jsonc
{
    "icons": {
        "os": "\uf17c",
        "kernel": "\uf17c",
        "hostname": "\uf109",
        "cpu": "\uf2db",
        "gpu": "\uf0b9",
        "memory": "\ue266",
        "swap": "\uf0c5",
        "disk": "\uf0a0",
        "battery": "\uf240",
        "uptime": "\uf253",
        "packages": "\uf187",
        "shell": "\uf0e7",
        "terminal": "\uf0e7",
        "wm": "\uf08e",
        "user": "\uf007",
        "datetime": "\uf017",
        "local_ip": "\uf0ac",
        "palette": "\uf0eb",
        "plugin:<nombre>": "\uf271"
    }
}
```

Las claves de módulo con el prefijo `plugin:` (ej., `plugin:docker`) se usan para información proporcionada por plugins.

### Colores

Los colores asignan nombres de módulos a nombres de colores ANSI:

```jsonc
{
    "colors": {
        "os": "Cyan",
        "kernel": "White",
        "wm": "Blue",
        "shell": "Green",
        "cpu": "Green",
        "gpu": "Green",
        "memory": "Green",
        "disk": "Green",
        "battery": "Green",
        "packages": "Yellow",
        "hostname": "Green",
        "uptime": "Yellow",
        "terminal": "Green",
        "user": "Magenta"
    }
}
```

**Nombres de colores disponibles:**

| Nombre | Código ANSI |
|--------|-------------|
| `Black` | 30 |
| `Red` | 31 |
| `Green` | 32 |
| `Yellow` | 33 |
| `Blue` | 34 |
| `Magenta` | 35 |
| `Cyan` | 36 |
| `White` | 37 |
| `Grey` o `Gray` | 90 |

Los nombres de color no distinguen mayúsculas/minúsculas. El conjunto completo incluye también `DarkGrey`/`DarkGray`, `DarkRed`, `DarkGreen`, `DarkYellow`, `DarkBlue`, `DarkMagenta` y `DarkCyan`. También se aceptan índices 256-colores (`"196"`) y hex RGB (`"#FF0000"`).

### Estilos de Paleta

El módulo `palette` muestra una muestra de color. Estilos disponibles:

| Estilo | Descripción |
|--------|-------------|
| `"squares"` | Bloques de color de fondo (predeterminado) |
| `"circles"` | Círculos de color de primer plano |
| `"triangles"` | Triángulos de color de primer plano |
| `"lines"` | Barras de color horizontales gruesas |

### Configuración de Animación

El campo `logo_animation` habilita la animación del logo ASCII mediante un plugin:

```jsonc
{
    "logo_animation": {
        "plugin": "animate-logo",
        "fps": 12,
        "duration_ms": 1200,
        "loop": false,
        "style": "sweep",
        "frames_path": "~/.config/xfetch/logos/frames.txt"
    }
}
```

| Campo | Tipo | Descripción |
|-------|------|-------------|
| `plugin` | `string` | Nombre del plugin (ej., `"animate-logo"`) |
| `fps` | `number` | Fotogramas por segundo (1-60) |
| `duration_ms` | `number` | Duración total de la animación en milisegundos (ignorado en modo daemon) |
| `loop` | `boolean` | Si se debe repetir la animación en bucle (ignorado en modo daemon) |
| `style` | `string` | Estilo de animación: `"sweep"`, `"wave"`, `"rainbow"`, `"sparkle"`, `"breathing"`, `"frame"`, `"none"` |
| `frames_path` | `string` o `array` | Origen de fotogramas para el estilo `"frame"`: un archivo con fotogramas separados por una línea que contiene `===`, o un array de archivos (uno por fotograma) |
| `timeout_secs` | `number` | Tiempo de espera opcional para el plugin de animación en segundos |

### Integración de Plugins

Los plugins de información se configuran en el array `info_plugins`:

```jsonc
{
    "info_plugins": [
        {
            "plugin": "github-stats",
            "args": {
                "username": "myuser",
                "max_lines": 3
            }
        },
        {
            "plugin": "docker"
        }
    ]
}
```

| Campo | Tipo | Descripción |
|-------|------|-------------|
| `plugin` | `string` | Nombre del plugin (instalado como `xfetch-plugin-<nombre>`) |
| `args` | `object` o `null` | Argumentos JSON arbitrarios pasados al plugin |
| `timeout_secs` | `number` o `null` | Tiempo de espera opcional por plugin en segundos |

Los datos de plugins se acceden mediante claves de módulo con el prefijo `plugin:`:

```jsonc
{
    "modules": ["os", "kernel", "plugin:github-stats", "plugin:docker"]
}
```

### Proveedores de Configuración

El campo `config_providers` permite que extensiones a nivel de configuración modifiquen la configuración antes del renderizado. Las extensiones se ejecutan después de la fusión del tema, en orden de declaración:

```jsonc
{
    "config_providers": [
        {
            "extension": "config-roulette",
            "args": {
                "routes": "~/.config/xfetch/routes.json",
                "strategy": "random"
            }
        },
        {
            "extension": "layout-override",
            "args": {
                "layout": "tree"
            }
        }
    ]
}
```

| Campo | Tipo | Descripción |
|-------|------|-------------|
| `extension` | `string` | Nombre de la extensión (binario: `xfetch-extension-<nombre>`) |
| `args` | `object` o `null` | Argumentos JSON arbitrarios pasados a la extensión |
| `timeout_secs` | `number` o `null` | Tiempo de espera opcional por extensión en segundos |

Las extensiones se comunican mediante stdin/stdout JSON, recibiendo la configuración completamente resuelta y devolviendo una versión modificada. Consulte [Extensiones](extensions) para más detalles.

## Capas y hooks del fetch

El array `layers` habilita capas instaladas para ejecutar hooks opt-in.
Instalar una capa hace disponibles sus comandos de nivel superior; los hooks
solo corren si se listan aquí.

```jsonc
{
    "layers": [
        {
            "layer": "demo",
            "hooks": ["pre_fetch", "post_render"],
            "args": { "mode": "compact" },
            "timeout_secs": 10
        }
    ]
}
```

| Campo | Tipo | Descripción |
| --- | --- | --- |
| `layer` | `string` | Nombre de la capa instalada (`xfetch-layer-<nombre>`). |
| `hooks` | `array` | `pre_fetch` (reemplaza el config resuelto) y/o `post_render` (reemplaza las líneas renderizadas). |
| `args` | `object` o `null` | Argumentos libres pasados a la capa. |
| `timeout_secs` | `number` o `null` | Red de seguridad para capas nativas (por defecto 30); `0` desactiva el límite del core. Las capas wasm mantienen el límite del manifiesto. |

Los hooks corren en orden de configuración; un hook fallido o inválido se
informa y se salta. `pre_fetch` y `post_render` nunca corren con `--share`, en
el preview de la TUI ni en `xfetch run --render`. Instalar una capa basta para
usar sus comandos; las instalaciones y updates de capas prefieren artefactos
nativos prebuilt verificados (`xfetch-artifacts.json` con soporte de ruta raíz,
binarios raw del release, SHA-256) y aceptan `--prebuilt` para exigir un
artefacto o `--source` para compilar desde fuente (ver [Referencia de la
CLI](cli.md)). Ver [Capas](layers.md) para el protocolo.

## Ubicaciones del Archivo de Configuración por Plataforma

| Plataforma | Ruta de Configuración Predeterminada |
|------------|--------------------------------------|
| Linux | `~/.config/xfetch/config.jsonc` |
| macOS | `~/Library/Application Support/xfetch/config.jsonc` |
| Windows | `%APPDATA%\xfetch\config.jsonc` |
