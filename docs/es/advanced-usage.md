# Uso Avanzado

## Modo de Evaluación Comparativa

La bandera `--benchmark` muestra información de tiempo para la fase de sondeo paralelo y la ejecución total:

```bash
xfetch --benchmark
```

Ejemplo de salida:

```
Parallel probes:   127ms
Total time:        189ms
```

La medición de tiempo cubre:

- **Sondeos paralelos:** Detección de GPU, conteo de paquetes y obtención de IP pública (ejecutados concurrentemente mediante `thread::scope`)
- **Tiempo total:** Ejecución completa incluyendo carga de configuración, recopilación de módulos, renderizado y salida

## Sistema de Caché

xfetch almacena en caché ciertos datos para mejorar el rendimiento en ejecuciones repetidas.

### Almacenamiento de Caché

La caché se almacena como un archivo JSON en:

| Plataforma | Ruta |
|------------|------|
| Linux | `~/.cache/xfetch/cache.json` |
| macOS | `~/Library/Caches/xfetch/cache.json` |
| Windows | `%LOCALAPPDATA%/xfetch/cache.json` |

### Datos en Caché

| Dato | TTL | Propósito |
|------|-----|-----------|
| Conteos de paquetes | 5 minutos | Evitar ejecutar múltiples comandos de gestores de paquetes |
| IP pública | 5 minutos | Evitar peticiones HTTP repetidas |

### Gestión de la Caché

```bash
# Limpiar todos los datos en caché
xfetch --clean-cache
```

### Deshabilitar la Caché

Establezca `disable_cache: true` en su configuración para deshabilitar el almacenamiento en caché por completo:

```jsonc
{
    "disable_cache": true
}
```

Esto es útil en entornos donde el estado del sistema cambia frecuentemente o cuando desea los datos más actualizados en cada ejecución.

## Controles de Privacidad

xfetch proporciona opciones para controlar el acceso a la red y la recopilación de datos.

### Deshabilitar la Obtención de IP Pública

El módulo `public_ip` realiza una petición HTTP a un servicio externo. Para deshabilitarlo por privacidad:

```jsonc
{
    "disable_ip_fetching": true
}
```

Cuando está habilitado, el módulo `public_ip` devolverá "Disabled" en lugar de intentar obtener la dirección IP.

El módulo meteorológico basado en plugins también realiza llamadas a API externas. Para deshabilitarlo, simplemente elimine el plugin de su configuración.

### Dependencias de Red por Módulo

| Módulo | Acceso a Red | Servicio Externo |
|--------|--------------|------------------|
| `public_ip` | Sí | ifconfig.me, api.ipify.org, icanhazip.com |
| `plugin:weather` | Sí (si está instalado) | wttr.in |
| `plugin:github-stats` | Sí (si está instalado) | api.github.com |
| Todos los demás módulos | No | N/A |

## Modo share

`--share` produce un informe plano `key: value` sin logo, iconos, colores ni
layouts con cajas, para pegar en issues, chats o documentación. Oculta módulos
identificativos por defecto: `user`, `hostname`/`host`, `header`, `local_ip`,
`local_ip:v6`, `public_ip`, `interfaces`, la fila `palette` y toda la salida de
plugins. Desde 1.0.6 también oculta `dns` y `wifi`.

```bash
xfetch --share
xfetch --share --json
xfetch --share --layout compact
```

`share_hide` añade claves exactas o los selectores de grupo `packages` (todas
las claves `packages:<manager>`) y `plugin` (todas las claves de plugin); la
lista integrada siempre se aplica. El modo share no ejecuta info plugins,
config providers, efectos, animaciones de logo ni hooks `post_render` de capas,
y desactiva el fetch de IP pública. Solo acepta `--json` y `--config`.

## Comportamiento Multiplataforma
## Comportamiento Multiplataforma

xfetch se adapta automáticamente al sistema operativo.

### Comportamiento de Módulos por Plataforma

| Módulo | Linux | macOS | Windows |
|--------|-------|-------|---------|
| GPU | `lspci -mm` | `system_profiler SPDisplaysDataType` | `wmic` o PowerShell |
| Batería | `/sys/class/power_supply/BAT*` | `pmset -g batt` | `wmic path Win32_Battery` |
| Shell | `$SHELL` | `$SHELL` | Recorrido de la cadena de procesos padre |
| Fecha/Hora | Comando `date` | Comando `date` | PowerShell |
| Paquetes | pacman, dpkg, rpm, flatpak, snap, apk, nix-env | brew | scoop, winget |
| Ruta de configuración | `~/.config/xfetch/` | `~/Library/Application Support/xfetch/` | `%APPDATA%/xfetch/` |
| Ruta de caché | `~/.cache/xfetch/` | `~/Library/Caches/xfetch/` | `%LOCALAPPDATA%/xfetch/` |
| Nombre de binario | `xfetch-plugin-<nombre>` | `xfetch-plugin-<nombre>` | `xfetch-plugin-<nombre>.exe` |

### Cadenas de Fallback

xfetch usa cadenas de fallback graceful para funcionalidades específicas de plataforma:

1. **Detección de GPU:** Comando principal > comando de fallback > "Unknown"
2. **Detección de batería:** Ruta principal > comando de fallback > "N/A"
3. **Resolución de pantalla (plugin):** xrandr > wlr-randr > xdpyinfo (Linux); system_profiler (macOS); PowerShell (Windows)
4. **Zona horaria (plugin):** `/etc/timezone` > enlace simbólico `/etc/localtime` > `timedatectl`

### Soporte de Terminal

- **Salida de color:** Todas las terminales con capacidad ANSI
- **Logos de imagen:** iTerm2, Kitty o terminales compatibles con Sixel
- **Logos ASCII:** Todas las terminales
- **Animación:** Requiere TTY. Usa visualización estática como fallback en pipes o contextos sin TTY.

## Modo Daemon

El modo daemon fija una animación en la parte superior de la terminal y la mantiene en loop en segundo plano, de modo que el prompt de la shell sigue siendo utilizable debajo.

```bash
xfetch --daemon      # iniciar el daemon
xfetch --daemon-stop # detenerlo
```

La animación solo se ejecuta en terminales TTY; en pipes o redirecciones se muestra el logo estático. El modo daemon requiere un bloque `logo_animation` con un plugin (p. ej. `animate-logo`). En modo daemon la animación se repite indefinidamente: `duration_ms` y `loop` se ignoran. Para una animación finita que se detenga sola, mantenga el modo daemon desactivado.

> **Nota:** Tanto el daemon animado como el daemon de estadísticas en vivo funcionan en Linux, macOS y Windows. En Windows el proceso padre renderiza el primer frame y lanza un worker que comparte la consola; `--daemon-stop`/`--daemon-live-stop` lo señalan y sale solo cuando la shell abandona la consola.

### Daemon de Estadísticas en Vivo

El daemon de estadísticas en vivo (`daemon_live`) fija un bloque de fetch en la parte superior de la terminal y re-consulta un subconjunto ligero de módulos cada `daemon_live_refresh` segundos. Es un complemento del daemon animado anterior: el daemon animado existente no se toca. Claves de configuración: `daemon_live`, `daemon_live_refresh`, `daemon_live_modules`, `daemon_live_reload` (recarga en caliente de la configuración y del tema activo).

```bash
xfetch --no-daemon-live     # deshabilitar el daemon en vivo aunque esté en la configuración
xfetch --daemon-live-stop   # detener el daemon en vivo en ejecución
xfetch --daemon-live-reload # forzar recarga en caliente
```

## Presentación WSL

En el Subsistema de Windows para Linux, la línea del SO se puede decorar con detalles de WSL mediante `os_wsl_style` (solo Linux):

| Valor | Comportamiento |
|-------|----------------|
| `off` | Nombre del SO sin decoración |
| `minimal` | Agrega `(WSL)` (predeterminado) |
| `full` | Agrega la versión de WSL y WSLg si está presente |

## Efectos de Introducción

`xfetch effects` instala, lista y elimina efectos de introducción que animan las líneas de contenido cuando arranca el fetch. La clave de configuración `effects` (un efecto o una lista) selecciona qué efectos se reproducen y en qué orden:

```bash
xfetch effects install <nombre>   # instalar un efecto
xfetch effects list               # listar efectos instalados
xfetch effects remove <nombre>    # eliminar un efecto
```

```jsonc
{
    "effects": {
        "plugin": "decrypt",
        "duration_ms": 1500,
        "fps": 30
    }
}
```

Consulte la página [Efectos](effects.md) para conocer el protocolo completo, los campos de configuración y cómo escribir efectos personalizados.

## Hooks de capas

Las capas instaladas pueden participar en el fetch cuando se habilitan en
`layers`:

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

- `pre_fetch` reemplaza el config resuelto antes de las sondas y el render.
- `post_render` reemplaza las líneas de contenido antes de efectos y salida.
- Los hooks corren en orden de config; los fallos se informan y se saltan.
- `pre_fetch` corre en renders normales, `--json`, `--get`, plantillas y
  daemons; `post_render` solo en el dibujo de texto normal. Ninguno corre con
  `--share`, en el preview de la TUI ni en `xfetch run --render`.
- Una capa pre-fetch no puede reactivar la red ni deshabilitarse: `layers`,
  `--no-color`, `--offline` y `--no-cache` del usuario siguen siendo
  autoritativos.

Ver [Capas](layers) para el protocolo y la guía de autor.

## Automatización de la CLI
## Automatización de la CLI

La referencia completa de comandos está en [Referencia de la CLI](cli.md). Los puntos de entrada más útiles para automatizar:

```bash
# Salida legible por máquina
xfetch --json
xfetch --json --modules os,kernel,cpu
xfetch --get os,cpu,memory
xfetch --format '{{os}} | {{kernel}} | {{uptime}}'

# Overrides en tiempo de ejecución
xfetch --layout right --theme dracula --no-color
xfetch --offline --no-cache

# Diagnóstico
xfetch doctor --network --json
xfetch config validate
xfetch config set layout right

# Backups
xfetch config backup --compress
xfetch config restore --dry-run
```

`--json` siempre usa `schema_version: 1`. Con `--format`, las plantillas admiten `{{clave}}`, los filtros `upper`/`lower`/`trim`/`count`/`join`/`default` y bloques `{{#if}}`, `{{#unless}}` y `{{#each}}`. `--quiet`, `--verbose` y `--log-level` controlan stderr; `--log-json` emite líneas JSON para que stdout quede limpio para los resultados.

## Optimización de Rendimiento

xfetch emplea varias optimizaciones de rendimiento:

### Sondeo Paralelo

Los siguientes sondeos se ejecutan concurrentemente usando `thread::scope` de Rust:

- Detección de GPU
- Conteo de paquetes
- Obtención de IP pública

Esto reduce el tiempo total de ejecución al ejecutar operaciones de E/S en paralelo.

### Inicialización Perezosa

Los recursos del sistema se inicializan solo cuando se solicita el módulo correspondiente:

- `sysinfo::System` (CPU, memoria, discos, redes) -- inicializado perezosamente
- `sysinfo::Disks` -- inicializado solo si un módulo de disco está configurado
- `sysinfo::Networks` -- inicializado solo si un módulo de red está configurado
- `sysinfo::Components` -- inicializado solo si se configuraron módulos de temperatura

### Almacenamiento en Caché

Los conteos de paquetes y las consultas de IP pública se almacenan en caché con TTL para evitar llamadas redundantes al sistema y peticiones de red.

## Referencia de Variables de Entorno

| Variable | Descripción | Usado Por |
|----------|-------------|-----------|
| `USER` / `LOGNAME` | Nombre de usuario actual | Módulos del núcleo (`user`) |
| `SHELL` | Ruta del shell actual | Módulos del núcleo (`shell`) |
| `HOME` | Ruta del directorio home | Módulos del núcleo, descubrimiento de plugins |
| `TERM_PROGRAM` | Nombre del emulador de terminal | Módulos del núcleo (`terminal`) |
| `TERM` | Tipo de terminal | Módulos del núcleo (`terminal`) |
| `WT_SESSION` | Sesión de Windows Terminal | Módulos del núcleo (`terminal`) |
| `XDG_CURRENT_DESKTOP` | Entorno de escritorio | Módulos del núcleo (`wm`) |
| `DESKTOP_SESSION` | Nombre de la sesión de escritorio | Módulos del núcleo (`wm`) |
| `XFETCH_PLUGIN_REPO` | URL del repositorio de plugins | Instalación de plugins |
| `XFETCH_PLUGIN_DEV_DIR` | Directorio de desarrollo de plugins | Descubrimiento de plugins |
| `XFETCH_LAYER_REPO` | Repositorio de fallback de capas | Instalación de capas |
| `XFETCH_LAYER_INDEX` | URL o ruta del catálogo de enrutamiento | Descubrimiento de capas |
| `XFETCH_LAYER_DEV_DIR` | Directorio de desarrollo de capas | Descubrimiento de capas |
| `XFETCH_BACKUP_PASSPHRASE` | Passphrase de backups cifrados | `config backup`/`restore` |
| `XFETCH_WASM_LOG_LEVEL` | Umbral de logs de invitados wasm (`off`..`debug`) | Runtime wasm |
| `XFETCH_THEME_INDEX` / `XFETCH_LOGOS_URL` | Overrides de registro de temas y catálogo de logos | Comandos de tema/logo |
| `XFETCH_UPDATE_API` | Endpoint de GitHub para updates | `xfetch update` || `XFETCH_PLUGIN_REPO` | URL del repositorio de plugins | Instalación de plugins |
| `XFETCH_PLUGIN_DEV_DIR` | Directorio de desarrollo de plugins | Descubrimiento de plugins |
| `GITHUB_USER` | Nombre de usuario de GitHub | Plugin github-stats |
| `GH_TOKEN` / `GITHUB_TOKEN` | Token de GitHub para elevar el límite de la API de actualizaciones | `xfetch update` |
| `CARGO_NET_GIT_FETCH_WITH_CLI` | Forzar git CLI fetch | Compilaciones de plugins |
