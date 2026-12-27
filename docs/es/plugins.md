# Plugins

xfetch tiene un sistema de plugins que permite extender la funcionalidad a través de ejecutables independientes. Los plugins se comunican con el núcleo mediante un protocolo JSON sobre stdin/stdout.

## Resumen de la Arquitectura

Los plugins son ejecutables independientes llamados `xfetch-plugin-<nombre>` (o `xfetch-plugin-<nombre>.exe` en Windows). Son iniciados como procesos hijo por el núcleo de xfetch.

```
núcleo xfetch  --->  stdin (petición JSON)     --->  proceso plugin
núcleo xfetch  <---  stdout (respuesta JSON)   <---  proceso plugin
núcleo xfetch  <---  stderr (mensajes error)   <---  proceso plugin
```

### Tipos de Plugins

Hay dos tipos de plugins:

| Tipo | Identificador | Propósito |
|------|---------------|-----------|
| Animación de Logo | `logo_animation` | Anima logos ASCII con efectos de color |
| Proveedor de Información | `info_provider` | Devuelve líneas de información del sistema o externas |

## Protocolo JSON Wire

**Versión del Protocolo:** 1

### Protocolo de Proveedor de Información

Petición:

```json
{
    "version": 1,
    "kind": "info_provider",
    "args": {
        "username": "xscriptor",
        "max_lines": 3
    }
}
```

El campo `args` contiene argumentos específicos del plugin provenientes de la configuración. Si no se configuran argumentos, `args` es `null`.

Respuesta:

```json
{
    "lines": [
        "\uf09b X (@xscriptor)",
        "\uf005 114 stars",
        "\uf441 33 repos"
    ]
}
```

### Protocolo de Animación de Logo

Petición:

```json
{
    "version": 1,
    "kind": "logo_animation",
    "lines": [
        "  __  __",
        "  \\ \\/ /",
        "   \\  /"
    ],
    "frames": [
        ["frame 1 line 1", "frame 1 line 2"],
        ["frame 2 line 1", "frame 2 line 2"]
    ],
    "args": {
        "fps": 12,
        "duration_ms": 1200,
        "loop": false,
        "style": "sweep"
    }
}
```

El campo `lines` contiene el logo ASCII actual. El campo `frames` contiene conjuntos de fotogramas precargados opcionales. El campo `args` contiene parámetros de animación.

Respuesta:

```json
{
    "frames": [
        {
            "delay_ms": 83,
            "lines": ["\u001b[31mcolored line\u001b[0m", "\u001b[32mnext line\u001b[0m"]
        }
    ]
}
```

Cada fotograma tiene un `delay_ms` (cuánto tiempo mostrar el fotograma) y `lines` (el contenido del fotograma, potencialmente con códigos de escape ANSI para colores).

### Operaciones de administración

Las peticiones pueden llevar `operation: "apply"` (valor por defecto) o `operation: "describe"`, más un objeto `admin` opcional. En modo `describe` un plugin devuelve metadatos (`name`, `version`, `kind`, `description` y `options` opcional) en lugar de la salida del fetch; los plugins construidos con `xfetch-plugin-api` 0.3.2+ responden esto automáticamente mediante los ayudantes `read_*_request`. Las peticiones sin estos campos siguen funcionando igual.

### Manejo de Errores

Los plugins deben escribir mensajes de error a stderr y salir con un código de estado distinto de cero en caso de fallo.

## Descubrimiento de Plugins

Al ejecutar un plugin, xfetch busca el binario en este orden:

1. **Ruta explícita:** Si el nombre del plugin contiene un separador de ruta, se usa como ruta de archivo directa
2. **PATH:** Busca `xfetch-plugin-<nombre>` en `$PATH`
3. **Directorio de plugins del usuario:** `~/.config/xfetch/plugins/` (Linux/macOS) o `%APPDATA%/xfetch/plugins/` (Windows)
4. **Directorios target del espacio de trabajo:** Varias rutas relativas al directorio de trabajo actual, incluyendo `./plugins/<nombre>/target/release/`
5. **Directorios de desarrollo:** Búsqueda en directorios ancestros para configuraciones de desarrollo

## Instalación de Plugins

```bash
# Instalar desde un directorio local
xfetch plugin install ./my-plugin

# Instalar desde el repositorio oficial de plugins
xfetch plugin install animate-logo

# Instalar desde un repositorio git personalizado
xfetch plugin install my-plugin --repo https://github.com/user/plugins.git
```

### Proceso de Instalación

1. Si el nombre del plugin es una ruta local, se usa directamente.
2. En caso contrario, busca localmente en `./<nombre>/`, `./plugins/<nombre>/` o `./plugins/plugins/<nombre>/` (`XFETCH_PLUGIN_DEV_DIR` añade otro directorio de desarrollo).
3. Para un nombre de catálogo, las instalaciones remotas descargan primero el artefacto prebuilt publicado: los plugins wasm fijan `artifact_url` + `sha256` en su manifiesto, y los plugins nativos publican una URL y SHA-256 por cada target en `xfetch-artifacts.json`. Una máquina nueva no necesita Git ni toolchain de Rust.
4. Si no hay artefacto publicado para la plataforma, o si se pasa `--source`, clona el repositorio de plugins (`https://github.com/xfetch-cli/plugins.git` por defecto), compila con `cargo build --release` y copia el binario compilado a `~/.config/xfetch/plugins/xfetch-plugin-<nombre>`.
5. Usa `--prebuilt` para exigir un artefacto publicado (falla en lugar de volver a compilar), `--sha256 <64-hex-digest>` para fijar un artefacto wasm directo/remoto desde un canal independiente, `--all` para instalar todas las entradas del catálogo (continúa tras fallos individuales e imprime un resumen) y `--force` para reinstalar las existentes.

Los repositorios personalizados sin artefactos publicados mantienen el flujo de compilación desde fuente. El catálogo (`index.json`) se puede sobrescribir con `XFETCH_PLUGIN_INDEX`, y `--offline` bloquea catálogo e instalaciones remotas. La forma unificada `xfetch addon plugin <action>` acepta las mismas acciones.

### Gestión de Plugins

```bash
# Listar plugins instalados
xfetch plugin list

# Eliminar un plugin
xfetch plugin remove animate-logo
```

### Ciclo de vida de addons

Cada instalación escribe un recibo `.install.json` junto al plugin con la versión instalada, fuente, repositorio, ruta, referencia de catálogo, versión del SDK y SHA-256 del artefacto. Las mismas acciones existen para plugins, efectos, extensiones y addons de comandos.

```bash
xfetch plugin update --all --check   # informa actualizaciones disponibles
xfetch plugin update <nombre>        # actualiza usando el método registrado
xfetch plugin update --source <nombre> # recompila desde la fuente registrada
xfetch plugin rollback <nombre>      # restaura el artefacto anterior
xfetch plugin install --all --force  # instala todo el catálogo, reinstalando lo existente
xfetch plugin info <nombre>          # capacidades, límites y snippet de config
xfetch plugin search banner          # busca en el catálogo remoto
xfetch plugin available              # lista el catálogo completo
xfetch plugin list --verbose         # addons instalados con detalle
```

Las actualizaciones prefieren el artefacto prebuilt publicado y guardan el binario anterior como `.bak` para rollback; `--prebuilt` exige un artefacto y `--source` recompila desde la fuente registrada. Los catálogos pueden declarar los campos opcionales `repo`, `ref`, `sdk_version` y `min_xfetch_version`. Todas las acciones aceptan `--json` con `schema_version: 1`.

## Plugins Oficiales

Cada plugin tiene su propia página de referencia con detalles completos de configuración, argumentos y ejemplos de salida.

| Plugin | Tipo | Descripción |
|--------|------|-------------|
| [animate-logo](plugins/animate-logo) | `logo_animation` | Logos ASCII animados con efectos de color (sweep, wave, rainbow, sparkle, breathing, frame) |
| [banner](plugins/banner) | `logo_animation` | Banner de proverbio chino/japonés debajo o encima del logo ASCII |
| [banner-text](plugins/banner-text) | `info_provider` | Líneas de texto desde un archivo o argumento literal; funciona con logos de imagen |
| [docker](plugins/docker) | `info_provider` | Estadísticas de contenedores Docker (total, running, paused, stopped) |
| [gauges](plugins/gauges) | `info_provider` | Memoria, swap, disco y batería como barras de progreso de texto |
| [github-stats](plugins/github-stats) | `info_provider` | Estadísticas de perfil de GitHub (stars, repos, PRs, issues, followers) |
| [langs](plugins/langs) | `info_provider` | Lenguajes de un repositorio de GitHub o agregados de un usuario/org con colores de marca |
| [music-player](plugins/music-player) | `info_provider` | Música reproduciéndose actualmente desde MPD y/o Spotify |
| [weather](plugins/weather) | `info_provider` | Clima actual vía wttr.in (condición, temp, viento, humedad) |
| [timezone](plugins/timezone) | `info_provider` | Hora local, fecha, zona horaria y offset UTC |
| [user-info](plugins/user-info) | `info_provider` | Información de cuenta de usuario (UID, GID, home, shell, grupos) |
| [display-resolution](plugins/display-resolution) | `info_provider` | Resolución y tasa de refresco del monitor (multiplataforma) |
| [theme-detection](plugins/theme-detection) | `info_provider` | Detección de tema del escritorio (GTK, KDE Plasma) |
| [theme-manager](plugins/theme-manager) | `info_provider` | Explorador e instalador de temas del registro |
| [chocolatey](plugins/chocolatey) | `info_provider` | Conteo de paquetes de Chocolatey (Windows) |
| [temperature](plugins/temperature) | `info_provider` | Temperatura de CPU/SoC desde las zonas térmicas del kernel |

### Plugins WebAssembly

Los siguientes plugins de referencia están compilados a WebAssembly y se
ejecutan en un sandbox con capacidades declaradas en su manifiesto:

| Plugin | Lenguaje | Descripción |
|--------|----------|-------------|
| `wasm-crypto` | Rust | Precios de criptomonedas mediante la API de Coinbase permitida |
| `wasm-ip-geo` | Componente Python | IP pública, ubicación, red y zona horaria vía ipapi.co |
| `wasm-pacman` | Go | Paquetes de repositorio y AUR mediante `pacman` permitido |
| `wasm-proc` | C | Carga media, uptime y memoria desde `/proc` en solo lectura |

El soporte WebAssembly no está enlazado en el binario del núcleo: vive en la capa opcional `wasm` de `xfetch-layers/wasm`. Instálala una vez con `xfetch install wasm` (o `xfetch layer install wasm`) antes de instalar o ejecutar addons `.wasm`; sin la capa, los plugins wasm muestran un aviso de instalación. Los plugins nativos no se ven afectados y no la necesitan.

Los invitados wasm reutilizan el mismo protocolo JSON y admiten llamadas al
host (HTTP, procesos, archivos, entorno) y límites por invitado. Consulta
[Invitados WebAssembly](wasm.md) para las formas de invitado, los manifiestos
y las herramientas `xfetch wasm`, disponibles tras instalar la capa.

### Addons de Comandos

Los addons de comandos extienden la CLI de xfetch con nuevos subcomandos. Usan el mismo ciclo de instalación, update, rollback, list, info, search y remove, y se ejecutan bajo demanda:

```bash
xfetch command install github
xfetch run github -- rust-lang/rust
xfetch --json run github -- rust-lang/rust
xfetch --layout right run github --render -- rust-lang/rust
```

Los addons de comandos oficiales viven en `xfetch-cli/commands`; el catálogo está en `main/index.json` (`XFETCH_COMMAND_INDEX` lo sobrescribe). `--offline` bloquea el catálogo y las instalaciones remotas. Consulta la [Referencia de la CLI](cli.md).

## Escritura de Plugins Personalizados

### Convención de Nomenclatura de Binarios

```
xfetch-plugin-<nombre>          (Linux/macOS)
xfetch-plugin-<nombre>.exe     (Windows)
```

### Esqueleto Mínimo de Plugin (Rust)

```toml
[package]
name = "xfetch-plugin-my-plugin"
version = "0.1.0"
edition = "2024"

[dependencies]
serde = { version = "1", features = ["derive"] }
serde_json = "1"
xfetch-plugin-api = "0.3"
```

```rust
use xfetch_plugin_api::{
    read_info_plugin_args_or_default,
    write_info_lines,
};

#[derive(Debug, Default, serde::Deserialize)]
struct PluginArgs {}

fn main() {
    let _args = match read_info_plugin_args_or_default::<PluginArgs>() {
        Ok(value) => value,
        Err(err) => {
            eprintln!("{}", err);
            std::process::exit(1);
        }
    };

    if let Err(err) = write_info_lines(vec!["Hello from plugin".to_string()]) {
        eprintln!("{}", err);
        std::process::exit(1);
    }
}
```

### Pruebas de Plugins

```bash
# Probar un plugin de información
echo '{"version":1,"kind":"info_provider","args":null}' \
  | ./target/release/xfetch-plugin-my-plugin

# Probar un plugin de animación de logo
echo '{"version":1,"kind":"logo_animation","lines":["hello"],"args":{"fps":12}}' \
  | ./target/release/xfetch-plugin-my-plugin
```

### Crate de API para Plugins

El crate `xfetch-plugin-api` (fuente en `github.com/xfetch-cli/api`) proporciona todos los tipos y ayudantes necesarios para el desarrollo de plugins:

- **Tipos de protocolo:** `AnimationFrame`, `EmptyArgs`, `InfoPluginRequest`, `InfoPluginResponse`, `LogoAnimationArgs`, `LogoAnimationRequest`, `LogoAnimationResponse`, `PluginKind`
- **Ayudantes de punto de entrada:** `read_logo_animation_request()`, `read_info_plugin_request()`, `read_info_plugin_args_or_default()`, `write_logo_animation_frames()`, `write_info_lines()`
- **Ayudantes de E/S:** `read_json_from_stdin()`, `write_json_to_stdout()`
- **Ayudantes de tiempo de espera:** `with_timeout()` y el error `TimedOut` — ejecutan el trabajo del plugin bajo un presupuesto de tiempo y responden con elegancia cuando se agota
- **Tipos de error:** Enum `PluginApiError` con variantes Io, Serialize, Deserialize, InvalidProtocolVersion, InvalidPluginKind, InvalidArgs, EmptyAnimationFrames

La clave de configuración opcional `timeout_secs` aplica a `info_plugins`, `logo_animation` y `config_providers` como red de seguridad en segúndos: el núcleo mata el proceso del plugin si tarda más, mientras que el presupuesto `with_timeout` propio del plugin es el control principal.

### Directrices

- Mantenga los plugins enfocados en una única responsabilidad
- Escriba errores a stderr y salga con estado distinto de cero
- No use librerías de visualización o terminal (el núcleo maneja el renderizado)
- Minimice las dependencias
- Use el crate compartido `xfetch-plugin-api` para los tipos de protocolo
- Maneje fallos de red o E/S de forma graceful
