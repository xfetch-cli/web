# Primeros Pasos con xfetch

xfetch es una herramienta de obtención de información del sistema multiplataforma escrita en Rust. Muestra detalles sobre su sistema operativo, hardware, software y red en una salida de terminal personalizable con arte ASCII o imágenes.

## Instalación Rápida

> La cobertura completa por plataforma, verificación de firmas y comandos de gestores están en [Instalación](installation.md).

Las builds desde fuente requieren **Rust/Cargo 1.98+** (edición 2024); el instalador puede instalarlo con rustup en el espacio del usuario. Las dependencias se resuelven desde crates.io: `sinf` 0.1.3 y los cuatro crates `xfetch-*-api` 0.3.3, así que no hace falta un checkout hermano de la API.

### Linux y macOS

```bash
curl -fsSL https://raw.githubusercontent.com/xfetch-cli/xfetch/main/install.sh | bash
```

Esto instala xfetch en `~/.local/bin/`, genera una primera configuración en `~/.config/xfetch/config.jsonc` con `xfetch --gen-config` y opcionalmente añade el directorio binario a su PATH.

Para personalizar la ruta de instalación:

```bash
curl -fsSL https://raw.githubusercontent.com/xfetch-cli/xfetch/main/install.sh | bash -s -- --prefix ~/myapps
```

Banderas:

| Bandera | Descripción |
|---------|-------------|
| `--local` | Usar el repositorio local en lugar de clonar |
| `--prefix <dir>` | Prefijo de instalación (predeterminado: `~/.local`) |
| `--bin-dir <dir>` | Directorio de binarios (predeterminado: `~/.local/bin`) |
| `--config-dir <dir>` | Directorio de configuración (predeterminado: `~/.config/xfetch`) |
| `--no-modify-path` | No añadir el directorio bin al PATH en el rc del shell |
| `--yes` | Sí automático a todas las indicaciones |
| `--skip-config` | Omitir la copia de la configuración predeterminada |
| `--no-cargo-install` | Usar un binario precompilado en lugar de compilar con Cargo |
| `--install-deps` | Instalar dependencias del sistema faltantes automáticamente |

Binario precompilado (no requiere toolchain de Rust):

```bash
curl -fsSL https://raw.githubusercontent.com/xfetch-cli/xfetch/main/install-prebuilt.sh | bash
```

El instalador prebuilt acepta `--version <v>`, `--prefix <dir>`, `--bin-dir <dir>` y `--no-modify-path`.

### Windows (PowerShell)

Binario precompilado (no requiere Rust):

```powershell
irm https://raw.githubusercontent.com/xfetch-cli/xfetch/main/install-prebuilt.ps1 | iex
```

Desde el código fuente:

```powershell
irm https://raw.githubusercontent.com/xfetch-cli/xfetch/main/install.ps1 | iex
```

### Compilación Manual desde el Código Fuente

```bash
git clone https://github.com/xfetch-cli/xfetch.git
cd xfetch
cargo build --release
cp target/release/xfetch ~/.local/bin/
```

Requiere Rust 1.98+. `sinf` 0.1.3 y los crates `xfetch-*-api` 0.3.3 se descargan desde crates.io; no hace falta un checkout hermano de `api`.

### Arch Linux (AUR)

xfetch está empaquetado en AUR como `xfetch-core-bin` (binario precompilado) y `xfetch-git` (compila desde el código fuente). Con un ayudante AUR como `yay`:

```bash
yay -S xfetch-core-bin   # binario precompilado
yay -S xfetch-git        # compilar desde el código fuente
```

Sin un ayudante AUR:

```bash
git clone https://aur.archlinux.org/xfetch-core-bin.git
cd xfetch-core-bin
makepkg -si
```

### X Linux (xpm-aur)

En X Linux (`ID=x`, `ID_LIKE=arch`) usa `xpm-aur`; el instalador usa `xpm` para las dependencias de compilación y el paquete de Rust, sin caer a pacman:

```bash
xpm-aur -S xfetch-core-bin   # binario precompilado
xpm-aur -S xfetch-git        # compilar desde el código fuente
```

### Gestores de Paquetes

xfetch está disponible mediante Homebrew:

```bash
brew tap xfetch-cli/tap
brew install xfetch
```

Desde crates.io:

```bash
cargo install xfetch-cli
```

## Primera Ejecución

Después de la instalación, simplemente ejecute:

```bash
xfetch
```

Debería ver la información del sistema mostrada junto a un logo ASCII, con una estructura similar a esta:

```
__  __                               OS: Arch Linux x86_64
  \ \/ /                             Kernel: 6.6.87.2-arch1-1
   \  /                              Uptime: 2 hours, 15 mins
   /  \                              Packages: 657 (pacman)
  /_/\_\                             WM: Hyprland
 /____/linux                         Shell: zsh
---------BEGIN PUBLIC KEY----------   CPU: Intel(R) Core(TM) i5-7400 @ 3.00GHz (4)
...                                  GPU: NVIDIA GeForce RTX 3060
----------END PUBLIC KEY-----------   Memory: 3.10 GiB / 7.74 GiB (40%)
                                     Disk: 120.5 GiB / 256 GiB (47%) - ext4
                                     Battery: 85% [Charging]
```

## Interfaz de Línea de Comandos

La referencia completa está en [Referencia de la CLI](cli.md). Esta sección lista las banderas y comandos más comunes.

### Banderas Globales

| Bandera | Descripción |
|---------|-------------|
| `-c, --config <RUTA>` | Ruta a un archivo de configuración personalizado (formato JSONC) |
| `--gen-config` | Generar un archivo de configuración predeterminado en la ruta de configuración estándar |
| `--layout <nombre>` | Diseño a usar con `--gen-config` (predeterminado: `section`) |
| `--logo <id>` | Id del logo (ej., `arch`, `windows-11`) a usar con `--gen-config` (requiere acceso de red al catálogo de logos) |
| `--list-layouts` / `--list-modules` | Mostrar layouts y claves de módulo aceptados |
| `--json` | Salida legible por máquina con `schema_version: 1` |
| `--share` | Informe plano para compartir, ocultando módulos sensibles por defecto |
| `--tui` | Abrir el editor interactivo de configuración (solo TTY) |
| `--get <claves>` | Mostrar solo las claves de módulo indicadas |
| `--modules <lista>` / `--only <lista>` | Sobrescribir la lista de módulos renderizados |
| `--theme <nombre>` | Sobrescribir el tema en tiempo de ejecución |
| `--color <modo>` / `--no-color` | Controlar colores ANSI (`auto`, `always`, `never`) |
| `--offline` | Desactivar la red (IP pública, catálogos, updates, instalaciones remotas) |
| `--no-cache` | Ignorar la caché de paquetes e IP pública en esta ejecución |
| `--quiet` / `--verbose` | Reducir o ampliar la salida informativa |
| `--log-level <nivel>` / `--log-json` | Logging estructurado en stderr |
| `--template <archivo>` / `--format <cadena>` | Renderizar el fetch con una plantilla |
| `--backup` / `--restore` | Respaldar o restaurar la configuración activa |
| `--clean-cache` | Limpiar la base de datos de caché |
| `--benchmark` | Mostrar información de tiempo para sondeos paralelos |
| `--daemon` | Iniciar el daemon animado |
| `--daemon-stop` | Detener el daemon |
| `--no-daemon-live` | Deshabilitar el daemon de estadísticas en vivo aunque esté en la configuración |
| `--daemon-live-stop` | Detener el daemon en vivo en ejecución |
| `--daemon-live-reload` | Forzar recarga en caliente en el daemon en vivo |

### Subcomandos de capas

```
xfetch layer install <nombre>     Instala una capa (catálogo, ruta o URL)
xfetch layer install --prebuilt   Exige un artefacto nativo prebuilt
xfetch layer install --source     Compila desde fuente aunque exista artefacto
xfetch install <nombre>           Alias de xfetch layer install (ej. wasm)
xfetch layer list                 Lista capas instaladas
xfetch layer search <consulta>    Busca en el catálogo enrutado de capas
xfetch layer info <nombre>        Muestra metadatos y hooks
xfetch layer update --all         Actualiza capas instaladas (política prebuilt)
xfetch layer remove <nombre>      Elimina una capa instalada
xfetch <nombre> [args...]         Ejecuta la capa instalada directamente
```

Un nombre simple se resuelve con `xfetch-layers/catalog` (`dev` primero). Las
instalaciones y updates de capas prefieren artefactos nativos prebuilt
verificados de `xfetch-artifacts.json` (ruta raíz soportada), binarios raw del
release y SHA-256; `--prebuilt` exige un artefacto y `--source` compila desde
fuente. Ver [Capas](layers.md) para hooks del fetch y el protocolo.

El runtime WebAssembly es una capa opcional que se instala bajo demanda:

```bash
xfetch install wasm              # o: xfetch layer install wasm
```

Sin la capa, los addons wasm muestran un aviso de instalación; los addons
nativos no la necesitan.

### Subcomandos de Plugins

```
xfetch plugin install <nombre>     Instalar un plugin (ruta local o desde repositorio)
xfetch plugin list                 Listar todos los plugins instalados
xfetch plugin remove <nombre>      Eliminar un plugin instalado
```

### Subcomandos de Extensiones

```
xfetch extension install <nombre>  Instalar una extensión (ruta local o desde repositorio)
xfetch extension list              Listar todas las extensiones instaladas
xfetch extension remove <nombre>   Eliminar una extensión instalada
```

### Subcomandos de Temas

```
xfetch theme list                  Listar temas instalados
xfetch theme set <nombre>          Activar un tema (establece el campo "theme" en config.jsonc)
xfetch theme remove <nombre>       Eliminar un archivo de tema
xfetch theme export <nombre>       Exportar la configuración visual actual como archivo de tema
```

### Subcomandos de Efectos

```
xfetch effects install <nombre>    Instalar un efecto de introducción
xfetch effects list                Listar efectos instalados
xfetch effects remove <nombre>     Eliminar un efecto
```

### Subcomando de Actualización

```
xfetch update                     Comprueba e instala una versión nueva
xfetch update --check             Solo informa; sale 1 si hay versión nueva
xfetch update --check --json      Comprobación legible por máquina
xfetch update --prebuilt          Fuerza la actualización prebuilt in-place
xfetch update --bin-dir <dir>     Directorio del binario junto a --prebuilt
xfetch update --rollback          Restaura el binario anterior
xfetch update --yes               Omite la confirmación
```

### Configuración, Diagnóstico y Addons de Comandos

```
xfetch doctor                     Diagnostica instalación, config, terminal y addons
xfetch doctor --fix --bench       Aplica arreglos seguros y ejecuta el benchmark
xfetch config validate            Valida la configuración y el tema activo
xfetch config print               Imprime la configuración resuelta
xfetch config set layout right    Edita un valor conservando comentarios
xfetch config backup --compress   Respalda config, temas y rutas
xfetch config restore --dry-run   Previsualiza una restauración
xfetch modules                    Lista las claves de módulo
xfetch paths / env / build-info   Imprime rutas, entorno y detalles del build
xfetch schema                     Imprime los JSON Schema de salida máquina
xfetch completions <shell>        Genera autocompletado de shell
xfetch man                        Renderiza la página de manual
xfetch command install <nombre>   Instala un addon de comando
xfetch run <nombre> [--] <args>   Ejecuta un addon de comando (--render usa el layout)
xfetch addon <kind> <action>      Acción unificada plugin/effect/extension/command
xfetch self-uninstall [--purge]   Elimina el binario y opcionalmente sus datos
```

### Gestión de Addons

```
xfetch plugin install <nombre> --all   Instala todas las entradas del catálogo
xfetch plugin update --all --check     Busca actualizaciones de addons
xfetch plugin rollback <nombre>        Restaura el artefacto anterior
xfetch plugin info <nombre>            Muestra capacidades, límites y config
xfetch plugin search <consulta>        Busca en el catálogo remoto
xfetch plugin list --verbose           Lista addons instalados con detalle
```

### Ejemplos de Uso

```bash
# Ejecutar con configuración predeterminada
xfetch

# Ejecutar con una configuración personalizada
xfetch --config ~/.config/xfetch/my-config.jsonc

# Generar una configuración predeterminada
xfetch --gen-config

# Ejecutar en modo de evaluación comparativa
xfetch --benchmark

# Limpiar datos en caché
xfetch --clean-cache

# Instalar un plugin
xfetch plugin install animate-logo

# Listar plugins instalados
xfetch plugin list

# Eliminar un plugin
xfetch plugin remove docker

# Comprobar si hay una versión nueva
xfetch update --check

# Actualizar a la última versión
xfetch update
```

## Variables de Entorno

| Variable | Descripción |
|----------|-------------|
| `XFETCH_PLUGIN_REPO` | Sobrescribir la URL del repositorio git de plugins predeterminada |
| `XFETCH_PLUGIN_DEV_DIR` | Sobrescribir la ruta de búsqueda del directorio de desarrollo de plugins |
| `XFETCH_LOGOS_URL` | Sobrescribir la URL del catálogo de logos (usada por `--logo` con `--gen-config`) |
| `XFETCH_EFFECT_REPO` | Sobrescribir la URL del repositorio git de efectos |
| `XFETCH_WASM_LOG_LEVEL` | Umbral de logs de invitados WebAssembly: `off`, `error`, `warn` (por defecto), `info`, `debug` |
| `XFETCH_UPDATE_API` | Sobrescribe el endpoint de la API de GitHub usado por `xfetch update` (mirrors) |
| `GH_TOKEN` / `GITHUB_TOKEN` | Token de GitHub usado por `xfetch update` para elevar el límite de la API |
| `CARGO_NET_GIT_FETCH_WITH_CLI` | Usar git CLI para la obtención (se establece automáticamente durante la instalación de plugins) |

## Actualización

xfetch puede comprobar e instalar nuevas versiones por si mismo:

```bash
xfetch update --check   # solo informa; sale con 1 si hay versión nueva
xfetch update           # instala la última versión
xfetch update --yes     # omite la confirmación
```

El comando detecta primero cómo se instaló el binario:

- Instalaciones prebuilt (`install-prebuilt.sh` en Unix, `install-prebuilt.ps1` en Windows): descarga el asset del release, lo verifica con `SHA256SUMS` (y cosign cuando existe; `XFETCH_REQUIRE_SIGNATURE=1` falla si falta cosign o el bundle), lo extrae y lo mueve sobre el ejecutable actual. Unix usa rename atómico; Windows usa un helper self-replace. Un único `xfetch.bak` (`xfetch.exe.bak` en Windows) guarda el binario anterior.
- Binarios de `cargo install`: se actualizan con `cargo install xfetch-cli --force --locked`.
- Builds desde fuente (`install.ps1` o `cargo install --path`): se recompilan desde el checkout si aún existe; si no, se imprime el comando de recompilación. Nunca se reemplazan con el release de crates.io.
- Instalaciones `winget` (Windows): se delegan a `winget upgrade --id Xfetch-cli.Xfetch --exact`.
- Instalaciones por gestor de paquetes y copias manuales: nunca se sustituyen; el comando imprime el comando adecuado o la URL del release.

`xfetch update --prebuilt --bin-dir <dir>` fuerza la actualización in-place de `<dir>/xfetch` (o `xfetch.exe` en Windows). Se niega a tocar binarios de cargo o winget y es la salida para un binario descargado manualmente.

## Desinstalación

### Desinstalación Rápida

```bash
curl -fsSL https://raw.githubusercontent.com/xfetch-cli/xfetch/main/uninstall.sh | bash
```

### Desinstalación Manual

```bash
rm ~/.local/bin/xfetch
rm -rf ~/.config/xfetch
```

Luego elimine cualquier modificación del PATH de su archivo rc del shell si el instalador las añadió.
