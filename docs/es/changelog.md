# Registro de Cambios



## v1.0.8 · Módulos extendidos, capas prebuilt y sondas más rápidas · 2026-12-26

- Módulos extendidos del core con sinf 0.1.3: `cpu:vendor`, `cpu:microcode`,
  `cpu:topology`, `cpu:caches`, `virtualization`, `cgroup`, `disk:partitions`,
  `disk:devices`, `interfaces:link`, `neighbors`, `power_supplies`, `sensors`,
  `firmware`, `memory:hardware`, `pci` y `displays`. Las sondas son opt-in, los
  valores multi-entrada están acotados, el texto de pantalla está saneado y los
  números de serie se omiten; funcionan en renderizado, `--get`, plantillas,
  `--json` (claves opcionales), políticas de daemon y la TUI. `--share` oculta
  `neighbors` e `interfaces:link` por defecto.
- Las instalaciones y updates de capas ahora prefieren artefactos nativos
  prebuilt: `xfetch-artifacts.json` (ruta raíz soportada), binarios raw del
  release, verificación SHA-256, `--prebuilt` para exigir un artefacto y
  `--source` para compilar desde fuente. `layer update` e `install --all`
  siguen la misma política.
- Añadidos a la TUI: filtros de lista (`/`), paleta de comandos (`:`/`Ctrl-P`),
  overlay de ayuda completo (`?`), confirmación de cambios sin guardar, edición
  de hooks/args/timeout de capas, filas de módulo `plugin:<name>`, nuevos campos
  de config (`header_icons`, `logo_kitty`, `logo_color(s)`, opciones de
  daemon/live, `frames_path` de animación), editor con cursor, undo/redo y
  pegado con bracketed paste, preview real del logo y mejoras de caché de
  preview/logo.
- Guías de benchmark para macOS, Windows y Linux con cargas frente a fastfetch,
  latencia por sonda, todas las herramientas fetch, RSS y tablas de huella;
  flujos reproducibles `scripts/bench-windows.ps1` y `scripts/bench-linux.sh`.
- Rendimiento: sondas extendidas y escaneos de paquetes concurrentes en Linux,
  snapshots selectivos de `sinf`, rutas de GPU/red/hardware en Linux, sondas
  optimizadas en macOS (IOKit, listado rápido de discos, datetime en proceso) y
  ruta nativa de fetch en Windows (cadena de ancestros del shell, raíces
  `%APPDATA%`/`%LOCALAPPDATA%`, snapshot/sondas concurrentes, conteo directo
  de Scoop).
- Las dependencias se resuelven desde releases online: `sinf` 0.1.3 (con su
  feature `hardware`) y los cuatro crates `xfetch-*-api` 0.3.3 desde crates.io.
  Se eliminaron las dependencias locales `../api`, el parche `sinf` de
  `.cargo/config.toml` y los checkouts de API en CI/instaladores; el MSRV es
  Rust 1.98.0.
- El runtime wasm salió del core a la capa opcional `wasm`
  (`xfetch install wasm` / `xfetch layer install wasm`); el catálogo central
  enruta `wasm` y se
  soportan artefactos nativos prebuilt. Sin la capa, los addons wasm muestran un
  aviso de instalación; los addons nativos no la necesitan.
- Seguridad: `wasmtime` y `wasmtime-wasi` actualizados a 52.0.1
  (RUSTSEC-2026-0691, RUSTSEC-2026-0692, RUSTSEC-2026-0693), `viuer` 0.15.0,
  `windows-sys` 0.101.0 y actualizaciones de dependencias.
- Correcciones: las instalaciones directas de capas nativas copian el sidecar
  del manifiesto (addons wasm ejecutan en Linux), los nombres de assets de capas
  en Linux infieren `<name>` para rutas locales y URLs, `--share` oculta
  `neighbors`, seguimiento dirty/tema/filtros/restauración de terminal en la
  TUI, caché de logo y sondas, y builds Windows sin warnings.

## v1.0.7 · Instalaciones prebuilt y updates fail-closed · 2026-12-10

- Las instalaciones y updates remotos de addons prefieren artefactos prebuilt
  publicados: los wasm usan `artifact_url` + `sha256`, los nativos usan URLs y
  digests por target desde `xfetch-artifacts.json`.
- `install --all` descarga prebuilt por defecto, continúa tras fallos
  individuales e imprime resúmenes de instalados/ya instalados/no instalados;
  `--source` compila y `--prebuilt` exige un artefacto.
- Los updates son fail-closed: errores de metadata prebuilt o SHA-256 conservan
  la versión instalada y salen con código distinto de cero en lugar de
  recompilar desde una fuente sin pin. Los fallbacks a source fijan el `ref`
  del catálogo.
- Cambiar de runtime elimina el artefacto obsoleto, los backups incluyen ambos
  runtimes, los nombres del catálogo se validan e `install --all` rechaza
  `--repo`.
- Con `--json`, el progreso y los warnings van a stderr para que stdout siga
  siendo un único documento JSON. Los artefactos Windows usan nombres
  portables.

## v1.0.6 · Capas, módulos extendidos y Android · 2026-12-07

- Nuevas **capas**: features completas instalables invocadas como
  `xfetch <nombre> [args...]`, gestionadas con `xfetch layer ...` y enrutadas
  por el catálogo ordenado `xfetch-layers/catalog` (`dev` primero). Soportan
  runtimes nativo y wasm, `describe` y hooks opt-in `pre_fetch`/`post_render`.
- Módulos extendidos del core con sinf 0.1.1: `cpu:temp`, `cpu:power`,
  `disk:health`, `disk:io`, `disk:inodes`, `dns` y `wifi`. Las sondas extra
  solo corren si el módulo está configurado; `--share` oculta `dns` y `wifi`.
- La TUI lista capas instaladas y sus hooks; `layer info` ejecuta `describe`.
- Soporte Android en `install.sh`: detección de Termux y proot-distro,
  gestores de la distro invitada, fallback a rustup y wasm desactivado por
  defecto en Android.
- X Linux se detecta por separado y usa `xpm` para dependencias y el paquete
  Rust; nunca cae a pacman.

## v1.0.5 · TUI, API de administración y modo share · 2026-12-03

- **Modo share:** `--share` imprime un informe plano `key: value` sin logo,
  iconos, colores ni layouts con cajas y oculta módulos identificativos por
  defecto; `share_hide` añade exclusiones y `--share --json` filtra el JSON.
- **TUI:** `--tui` abre un editor a pantalla completa con preview en vivo,
  edición de temas/layouts/módulos/share, activación de addons,
  labels/icons/colors/formats por módulo, ajustes Custom-X/Advanced y edición
  de recursos de extensiones.
- **API de administración:** plugins, effects y commands responden a
  `describe`; los config providers exponen recursos editables.
- **Seguridad y robustez:** restores confinados, temas validados, descargas
  wasm con SHA-256, catálogos HTTPS, verificación cosign cuando existe, caché
  atómica con lock y PID de daemon validados.


## v1.0.4 · Corrección de layouts con caracteres anchos · 2026-11-07

- Los layouts clásico con recuadro, section-box y side-block ahora miden el ancho visible en terminal con `console::measure_text_width` en lugar de contar valores escalares Unicode. Los valores CJK y emojis (por ejemplo de `banner-text`) mantienen alineados los bordes derechos sin relleno invisible.

## v1.0.3 · CLI, salida JSON, backups y addons de comandos · 2026-11-06

- **Salida legible por máquina:** `--json` (`schema_version: 1`), `--get`, `--list-modules`, el comando `modules` y JSON para consultas de addons, temas y update.
- **Overrides en tiempo de ejecución:** `--layout`, `--theme`, `--modules`/`--only`, `--color`/`--no-color`, `--offline`, `--no-cache`, `--quiet`, `--verbose`, `--template` y `--format`.
- **Diagnóstico y configuración:** `doctor` (con `--fix`, `--bench`, `--image`, `--network`), `config validate|print|get|set|unset|reset|edit|backups|prune`, `paths`, `env`, `build-info`, `schema`, `completions` y `man`.
- **Backup y restauración:** `--backup`/`--restore` y `config backup|restore` con el tema activo, rutas de config-roulette, assets de logo, artefactos de addons, compresión gzip, cifrado con passphrase (Argon2id + XChaCha20-Poly1305) y remapeo de raíz.
- **Ciclo de vida de addons:** recibos de instalación (`.install.json`), `update`, `rollback` e `install --all` para plugins, efectos y extensiones; los catálogos aceptan `repo`, `ref`, `sdk_version` y `min_xfetch_version`.
- **Addons de comandos:** la nueva familia `command` y `xfetch run`, con `--render` para pasar la salida por el layout del core, más un catálogo separado de comandos.
- **Layouts:** se agregó `layout: "right"` (información a la izquierda, logo a la derecha).
- **SDK:** se adoptó xfetch SDK 0.3.1; el protocolo JSON sigue en `1` y el WIT en `0.1.0`.
- **Updater de Windows:** `xfetch update` ahora reemplaza instalaciones prebuilt con `self-replace`, delega instalaciones de winget y recompila checkouts. Se documentó `winget install xfetch`.
- Se agregaron códigos de salida estables, logging estructurado (`--log-level`, `--log-json`), snapshots de ayuda/salida y una prueba sandbox de la CLI.

## v1.0.2 · Actualización de seguridad, conteo de paquetes y herramientas de catálogo · 2026-11-03

- Se actualizaron `wasmtime`/`wasmtime-wasi` a 50.0.1 y `zstd` a 0.13.4, cerrando los avisos de RustSec de 2026. Los binarios de v1.0.1 siguen afectados.
- Se actualizaron `sysinfo` 0.40 y `ureq` 3.5.1 sin cambios visibles en la salida.
- El conteo de paquetes en Linux incorpora `xpm`, `xp` y `xpm-aur`, leyendo bases de datos locales y sin consultar catálogos remotos.
- Se agregó `xfetch --list-layouts` y se corrigió la ayuda de `--layout` (por defecto `section`).
- Las instalaciones de addons muestran el snippet de configuración, capacidades y límites; se agregaron `list --verbose`, `info`, `search`/`available`, `--name`/`--manifest` para orígenes wasm y alias de comandos.

## v1.0.1 · Release de seguridad: dependencias parchadas, releases firmadas e instaladores más seguros · 2026-10-24

- **Cerrados todos los avisos de RustSec del grafo de v1.0.0:** `wasmtime` y `wasmtime-wasi` 48.0.7, `rustls` 0.23.46, `rustls-webpki` 0.103.16, `webpki-roots` 1.0.11, `tokio` 1.54.1 y `yoke-derive` 0.8.4. `cargo audit --deny warnings` reporta 0 vulnerabilidades y 0 warnings.
- **Los binarios de v1.0.0 siguen afectados por estos avisos; actualiza a v1.0.1.**
- **Fijado de artefactos wasm:** los manifiestos aceptan un `sha256` opcional y los comandos de plugins, efectos y extensiones aceptan `--sha256`. El digest se verifica en artefactos descargados, versionados, generados por build y archivos locales; una discrepancia aborta antes de escribir nada. Las instalaciones remotas sin digest siguen funcionando, pero muestran un aviso claro.
- **Endurecimiento de instalaciones remotas:** nombres de invitado validados, directorios temporales privados, `git clone --depth 1 -- <repo>` y avisos explícitos cuando un comando `build` del manifiesto o un plugin nativo se ejecuta sin sandbox.
- **Instalador prebuilt:** SHA-256 portable con `sha256sum`, `shasum` u `openssl`; `SHA256SUMS` es obligatorio; desde v1.0.1 también se exige `SHA256SUMS.bundle` firmado. `--require-signature` hace obligatorio cosign, `--allow-unsigned` es una excepción explícita, y la versión y el asset se derivan del tag y del nombre exacto esperado.
- **Releases firmadas:** firma keyless de cosign para `SHA256SUMS`, attestations de procedencia de GitHub y un gate que comprueba que el tag está en `main`, coincide con `Cargo.toml`, ejecuta tests y `cargo audit`, y re-verifica firma y checksums antes de publicar.
- **Cadena de suministro:** CI con `cargo audit`/`npm audit`, Dependabot, GitHub Actions pineadas por SHA y builds de release con Rust 1.98.1 y `--locked`.

## v1.0.0 · Sondas nativas en Windows, daemons en Windows y actualización de dependencias · 2026-09-18

- **Sondas nativas en Windows:** CPU, fecha, batería y GPU se leen por la API Win32 (`platform/windows/`) en vez de los contadores PDH de sysinfo y los subprocesos de PowerShell/`wmic` — el fetch por defecto pasó de ~575 ms a ~33 ms en caliente en una máquina de 16 hilos, con valores idénticos
- **Daemons en Windows:** los daemons de logo animado y de estadísticas en vivo ya están implementados (`ui/win_daemon.rs`); el worker comparte la consola, `--daemon-stop`/`--daemon-live-stop` señalan su evento de parada y sale solo cuando la shell abandona la consola
- **Los daemons salen al cerrar la terminal** en todas las plataformas: sondean stdout para detectar el cierre del pty en vez de quedarse huérfanos renderizando en un pty muerto, restauran la terminal y borran sus archivos PID/filas
- **Corregido el módulo disk en el daemon en vivo** en todas las plataformas: las listas por defecto decían `"disks"` y la sonda y el renderizador solo conocen `"disk"`
- **`xfetch | head` ya no entra en pánico:** los errores de escritura en stdout se ignoran en la ruta de render estático, igual que en los daemons y la animación
- **Red de seguridad para invitados:** plugins, efectos y extensiones (nativos y wasm) usan 30 s de timeout por defecto si no se define `timeout_secs` (`0` desactiva el límite)
- **Colores de módulos:** ahora aceptan nombres, índices de 256 colores (`"196"`) y RGB hexadecimal (`"#FF8800"`), los mismos formatos que el color del logo
- **Las configs con BOM UTF-8 ya se parsean** (PowerShell 5.1 `Set-Content -Encoding UTF8` y Notepad lo escriben) en vez de caer silenciosamente a los valores por defecto
- **Escrituras atómicas en los instaladores:** binarios y manifiestos se preparan y renombran sobre el destino en ambos instaladores; `install-prebuilt.sh` elige el build musl en distribuciones musl (Alpine)
- **Actualización de dependencias:** `rustls` 0.23.43 → 0.23.45 corrige RUSTSEC-2026-0285; subidas mayores sin cambios de código en `base64` 0.23, `sha2` 0.11, `dirs` 7 y `sysinfo` 0.39; `ureq` se queda en 2.x (v3 requiere migración)
- 218 tests más 6 e2e de wasm, clippy limpio, cero avisos en el lockfile

## v0.9.0 · Invitados WebAssembly, llamadas al host y ejemplos utiles · 2026-09-12

- **Runtime WebAssembly con sandbox:** plugins, efectos y extensiones pueden ser artefactos `.wasm` (módulos core y componentes) ejecutados por wasmtime con capacidades declaradas en el manifiesto y denegadas por defecto (HTTP, ejecución, sistema de archivos, entorno) y limites de tiempo, memoria y salida
- **Mismo protocolo:** los módulos core mantienen el contrato JSON por stdin/stdout; los componentes exportan `run` desde el mundo WIT `xfetch:runtime` con imports tipados
- **Herramientas:** `xfetch wasm inspect`, `xfetch wasm run` y `xfetch wasm wit`; los instaladores aceptan artefactos precompilados, comandos `build`, `artifact_url` o URLs directas
- **Nuevo crate `xfetch-guest-api`** para invitados Rust de modulo core y `with_timeout` compatible con wasm en todos los crates de API
- **Ejemplos utiles en cuatro lenguajes:** precios de cripto, geolocalización de IP, conteo de paquetes pacman y estadisticas de `/proc`, además de las extensiones de modo nocturno, footer de actualizaciones y etiquetas localizadas
- Corregido el glifo `swap` de las configs generadas y eliminados los emojis restantes de presets y docs del clima
- Los logs de los invitados se filtran por defecto (solo se muestran `warn`/`error`); `XFETCH_WASM_LOG_LEVEL` (`off`..`debug`) controla el umbral
- Nuevo comando `xfetch update`: comprueba los releases de GitHub, verifica las descargas prebuilt con SHA256 y solo sustituye instalaciones prebuilt reconocidas (las de `cargo install` y gestores de paquetes no se tocan)
- Instalador prebuilt para Windows (`install-prebuilt.ps1`): descarga el ZIP del release, verifica SHA256 y lo instala por usuario
- Paginas de wiki para el runtime WebAssembly y los nuevos invitados en ingles, espanol y aleman
- 195 tests mas pruebas e2e del CLI para wasm, clippy limpio

## v0.8.0 · Instalación con crates.io, Dependencias más Ligeras e IP Pública por HTTPS · 2026-08-21

- **crates.io:** ahora se admite `cargo install xfetch-cli`
- **Adelgazamiento del árbol de dependencias:** eliminada la cadena del codificador AVIF (`ravif`/`rav1e`/`rayon`) — de 196 a 133 crates, cero vulnerabilidades; códecs de `image` limitados a los que usa el renderizador de logos; crates de API fijadas a un commit concreto
- **IP pública por HTTPS:** las sondas de IP pública ahora usan TLS (raíces de Mozilla) con validación estricta de `IpAddr`, tope de 64 bytes y sin redirecciones
- **Endurecimiento del catálogo de logos:** el arte descargado rechaza secuencias de escape ANSI y caracteres de control, cayendo al logo por defecto
- 147 tests, clippy limpio

## v0.7.0 · Etiquetas y Formatos de Valor Configurables · 2026-08-20

- **Mapa de config `labels`:** renombra la clave mostrada por módulo en todos los layouts; una cadena vacía oculta la clave (fila solo-icono); los colores siguen usando la clave original del módulo
- **Mapa de config `formats`:** plantillas de valor con placeholders `{campo}` por módulo — CPU `{brand}`/`{model}`/`{cores}`/`{freq}`, GPU `{name}`/`{vendor}`/`{model}`/`{vram}`, memoria/swap `{used}`/`{total}`/`{percent}`, disco `{fs}`, os `{distro}`/`{version}`/`{arch}`/`{wsl}`, packages un campo por gestor más `{count}`/`{manager}`/`{managers}`, batería `{percent}`/`{state}`, uptime `{days}`/`{hours}`/`{mins}`, datetime `{date}`/`{time}`; los campos desconocidos se muestran vacíos y `{{`/`}}` escapan llaves literales
- **Corrección de batería (Linux):** las baterías de periféricos (p. ej. Logitech HID++) ya no se cuentan como baterías del sistema
- 141 tests, clippy limpio

## v0.6.0 · Temas, Daemon de Estadísticas en Vivo y Modularización por Plataforma · 2026-08-19

- **Formato de temas simplificado:** `theme set` edita solo la clave `theme`, conservando comentarios y formato; los temas ya no incluyen `icons` (elección de fuente del usuario, se rellenan desde los defaults); nuevos campos `logo_color` y `logo_colors` (por fila)
- **Daemon de estadísticas en vivo (`daemon_live`):** fija la salida arriba de la terminal y vuelve a sondear un subconjunto ligero de módulos cada `daemon_live_refresh` segúndos; hot reload mediante `daemon_live_reload` (observa config y tema); flags `--no-daemon-live`, `--daemon-live-stop`, `--daemon-live-reload`
- **Windows:** `winget` cuenta solo paquetes instalados vía winget; Chocolatey salió de las sondas del núcleo (vuelve como plugin); la detección de shell recorre la cadena de procesos padre (cmd.exe ya no se reporta como PowerShell); el mapeo versión→logo usa números de build
- **Timeouts de plugins y extensiones:** nuevo `subprocess.rs` con drenaje acotado de pipes — los procesos hijos que retienen el pipe ya no pueden colgar xfetch; `timeout_secs` opcional por plugin/extensión en la config; helper `with_timeout` en los crates de la API
- **Modularización por plataforma:** macOS y Linux replican la estructura de Windows (`platform/<os>/version.rs`, `software.rs`, `network.rs`, ...); Arch separa `pacman` (oficial) de la nueva entrada `aur` (`pacman -Qm`); se muestra el conteo de portage en Gentoo; presentación consciente de WSL
- **Efectos:** animaciones de introducción mediante la clave `effects` y los comandos `xfetch effects install/list/remove`

## v0.5.0 · Rendimiento, Gestores de Paquetes y Logos por Distribución · 2026-08-18

- **Rondas de rendimiento:** los conteos de paquetes se leen directamente de las bases de datos de las distros (dpkg/pacman/apk/flatpak, microsegúndos en lugar de subprocesos); pre-chequeo de PATH antes de lanzar sondas; battery/datetime movidos a la sección paralela; hosts de IP pública consultados en paralelo; sondas lanzadas todas y luego unidas (fetch en frío 8.7 s → 0.05 s en WSL)
- **Logos por distribución en `--gen-config`:** obtiene el logo ASCII del OS/distro detectado del nuevo catálogo `xfetch-cli/logos`, con override `--logo <id>` y `XFETCH_LOGOS_URL` para forks
- **Nuevo flag `--layout <name>`** para `--gen-config`; se eliminó la carpeta `configs/` — la plantilla ahora va embebida en el binario y los instaladores generan el primer config con `xfetch --gen-config`
- **Presentación WSL:** nueva clave `os_wsl_style` (`off` / `minimal` / `full`)
- **Más gestores de paquetes:** soporte de Void (base de datos xbps) y Gentoo (portage); las claves de config desconocidas se ignoran
- **Windows:** soporte de `winget` añadido; `choco list --local-only` ya no cuenta de más; `scoop list` cuenta filas correctamente
- **Plugins en paralelo:** los plugins corren en hilos paralelos — API intacta, ningún plugin necesita cambios

## v0.4.0 · Modo Daemon, Nuevos Layouts y Corrección de Cuelgues · 2026-08-17

- **Modo daemon (`--daemon`):** fija el logo animado en una región de scroll fija y sale de inmediato; deténgalo con `--daemon-stop`
- **Timeouts de comandos externos:** `run_cmd_with_timeout()` mata comandos colgados — snap sin el daemon snapd ya no bloquea el fetch; timeouts por comando para gestores de paquetes y sondas de hardware
- **Separación por plataforma:** nueva estructura `src/info/platform/{linux,macos,windows}/` con contrato compartido y maquinaria en `shared/`
- **Nuevos layouts:** `section-box` (cajas con borde por grupo de módulos) y `custom-x` (plantillas de borde totalmente configurables con `{fill}`/`{title}`, ancho auto/full/fijo)
- **Nuevas opciones:** `show_keys`, `key_width`, `logo_color` (nombres, índices 256 y hex RGB), `logo_padding`, `logo_type` (auto/ascii/image)
- **Soporte de XDG_CONFIG_HOME** (corrección para macOS) y scripts de CI local (`scripts/ci.sh`, `scripts/ci.ps1`)

## v0.3.0 · Renderizado de Imágenes y Extensiones · 2026-07-25

- **Renderizado de imágenes en Kitty:** Añadido toggle `logo_kitty` (protocolo nativo vs half-block), `logo_gap` para espaciado configurable entre imagen y texto, `logo_width`/`logo_height` para tamaño explícito, y ancho auto-responsive (28% de la terminal, clamp 12–42 cols)
- **Corrección de posicionamiento del cursor:** Reemplazado `MoveUp`/`MoveToColumn` con `SavePosition`/`RestorePosition` para comportamiento correcto en todos los protocolos de imagen
- **Corrección de layout stacked:** Arreglado `print_stacked_output()` para manejar logos de imagen sin ASCII
- **API de extensiones:** Creado `api/crates/extension-api/` — protocolo `ConfigProviderRequest`/`ConfigProviderResponse`, campo `config_providers[]`, comunicación stdin/stdout JSON
- **Extensión config-roulette:** Elige una configuración aleatoria o diaria de una lista JSON de rutas, soporta más de 100 rutas
- **Extensión layout-override:** Fuerza layout y/o módulos al cargar la configuración
- **CLI de extensiones:** Añadidos comandos `xfetch extension install/list/remove`
- **100 configuraciones basadas en imágenes** para config-roulette con `logo_gap: 3` y `logo_kitty: true`

## Fase 0 · Base y Núcleo

- Inicializar proyecto Rust con dependencias
- Detección multiplataforma de SO (Linux, Windows, macOS)
- Módulo de recopilación de información del sistema
- Sistema de configuración con soporte JSONC
- Motor de renderizado UI con crossterm

## Fase 1 · Módulos de Información del Sistema

- Mostrar nombre del SO y arquitectura
- Detección de versión del kernel
- Resolución de hostname
- Detección y visualización de shell
- Detección de emulador de terminal
- Información del modelo y frecuencia de CPU
- Detección de GPU (discreta e integrada)
- Visualización de uso de memoria y RAM
- Estadísticas de uso de disco
- Estado y porcentaje de batería
- Cálculo de tiempo de actividad del sistema
- Conteo de paquetes para múltiples gestores (pacman, dpkg, scoop)
- Detección de entorno de escritorio / gestor de ventanas

## Fase 2 · Personalización Visual y Diseños

- Soporte de arte ASCII personalizado desde archivos
- Soporte de logotipos SVG/Imagen via viuer
- Códigos de color ANSI en logotipos ASCII
- Personalización de iconos por módulo (Nerd Fonts)
- Personalización de colores por módulo
- Diseño predeterminado (lado a lado)
- Diseño Pac-Man con cabecera/pie personalizado
- Diseño de bloque lateral
- Diseño de árbol para visualización jerárquica
- Diseño de sección para información agrupada
- Paleta de colores con opciones de estilo

## Fase 3 · Documentación y Ejemplos

- Guía de instalación
- Guía de configuración
- Script de instalación rápida para Linux/macOS
- Script de instalación PowerShell para Windows
- 20+ configuraciones de ejemplo
- Logotipos de muestra (texto y SVG)
- Scripts de desinstalación
- Documentación de diseños

## Fase 4 · Expansión de Gestores de Paquetes

- Soporte para gestor RPM (Fedora, RHEL)
- Soporte para gestor APK (Alpine)
- Soporte para gestor Nix
- Soporte para gestor Homebrew (macOS/Linux)
- Soporte para gestor Chocolatey (Windows)
- Detección de múltiples gestores instalados
- Optimización de rendimiento del conteo de paquetes

## Fase 5 · Red y Conectividad

- Detección de dirección IP local
- Obtención de IP pública (con opción de privacidad)
- Soporte IPv6
- Información de interfaces de red
- Opción para deshabilitar obtención de IP por privacidad

## Fase 6 · Módulos Mejorados

- Integración con reproductor de música (soporte MPD)
- Visualización de pista actual de Spotify
- Módulo meteorológico con API de ubicación
- Visualización de zona horaria y reloj mundial
- Información de usuario y estado de inicio de sesión
- Resolución de pantalla y tasa de refresco
- Detección de tema y esquema de colores

## Fase 7 · Diseños Adicionales

- Diseño compacto para salida mínima
- Diseño horizontal
- Diseño inferior con logo debajo de la info
- Diseño minimalista (solo texto)
- Documentación de vista previa de diseños

## Fase 8 · Optimización de Rendimiento

- Sondas lentas de hardware paralelizadas
- Caché de datos de módulos
- Optimización de detección GPU para sistemas multi-GPU
- Carga diferida para módulos opcionales
- Evaluación comparativa y perfilado de rendimiento
- Estructura de archivos modularizada

## Fase 9 · CI/CD y Distribución

- GitHub Actions para compilaciones automatizadas
- Lanzamientos binarios para Linux x86_64, macOS (Intel & ARM) y Windows
- Paquete AUR para Arch Linux
- Homebrew tap para macOS
- Scripts de instalación para todas las plataformas
- Instalación automatizada de Rust en install.ps1 para Windows

## Fase 10 · Comunidad y Ecosistema

- Repositorio y registro de temas
- Gestor de descarga de temas (plugin)
- Herramienta de vista previa de temas en línea
- Proceso de contribución de temas comunitarios
- Sistema de plugins para módulos personalizados
- Plantillas de issues para xfetch, plugins, configs y api
- Guías de contribución

## Fase 11 · Pruebas y Aseguramiento de Calidad

- Pruebas unitarias para el módulo de información
- Pruebas unitarias para el módulo de configuración
- Pruebas de integración para diseños
- 41 pruebas en total, todas exitosas

## Fase 12 · Funciones Avanzadas

> Por respeto a la privacidad de nuestros usuarios: hemos decidido eliminar incluso la posibilidad, mantenemos esto como un registro de lo que no debe hacerse bajo ninguna circunstancia en el futuro.

## Fase 13 · Documentación y Marketing

- Manual de usuario completo
- Sitio web del proyecto con showcase
- Documentación para desarrolladores
