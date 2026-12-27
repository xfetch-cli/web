# Extensiones

Las extensiones son binarios independientes que se enganchan en el ciclo de vida de xfetch a nivel de configuración. A diferencia de los plugins (que proporcionan líneas de información o animan logos), las extensiones reciben la configuración completamente resuelta por stdin, la modifican y devuelven una versión modificada por stdout.

## Arquitectura

```
xfetch core
  │
  ├─ Carga config.jsonc
  ├─ Fusiona tema (si está definido)
  │
  ├─ extension-1 (stdin/stdout JSON)  ← modifica la configuración
  ├─ extension-2 (stdin/stdout JSON)  ← modifica la configuración
  ├─ ...
  │
  └─ Renderiza la configuración final
```

Las extensiones se ejecutan **después de la fusión del tema, en orden de declaración**. Cada extensión recibe la configuración producida por el paso anterior, por lo que pueden encadenarse.

## Instalación

Las extensiones se instalan en `~/.config/xfetch/extensions/` (o `%APPDATA%\xfetch\extensions\` en Windows):

```bash
# Instalar desde el catálogo oficial
xfetch extension install config-roulette

# O instalar un binario/ruta local
xfetch extension install ./ruta/a/xfetch-extension-config-roulette
xfetch extension list
xfetch extension remove config-roulette
```

Los binarios de extensión siguen la convención `xfetch-extension-<nombre>` (`.exe` en Windows). Las instalaciones remotas por nombre descargan primero el artefacto prebuilt publicado — las extensiones wasm fijan `artifact_url` + `sha256` en su manifiesto; las extensiones nativas publican URLs y digests SHA-256 por target en `xfetch-artifacts.json` — así que no hace falta toolchain de Rust. Si no hay artefacto para la plataforma, o con `--source`, xfetch clona el repositorio y compila con `cargo build --release`. Usa `--prebuilt` para exigir un artefacto publicado y `--sha256 <64-hex-digest>` para fijar un artefacto wasm directo o remoto desde un canal independiente. `--all` continúa tras fallos individuales e imprime un resumen; el catálogo (`index.json`) se puede sobrescribir con `XFETCH_EXTENSION_INDEX`, y `--offline` bloquea catálogo e instalaciones remotas.

### Ciclo de vida de addons

Las instalaciones escriben un recibo `.install.json` con la versión, fuente, repositorio, ruta, versión del SDK y SHA-256 del artefacto, y guardan el artefacto anterior como `.bak` para rollback. Las actualizaciones prefieren el artefacto prebuilt; `--prebuilt` exige un artefacto y `--source` recompila desde la fuente registrada. La forma unificada `xfetch addon extension <action>` acepta las mismas acciones.

```bash
xfetch extension update --all --check
xfetch extension update <nombre>
xfetch extension update --source <nombre>
xfetch extension rollback <nombre>
xfetch extension install --all --force
xfetch extension info <nombre>
xfetch extension search <consulta>
xfetch extension available
xfetch extension list --verbose
```

Los catálogos pueden declarar `repo`, `ref`, `sdk_version` y `min_xfetch_version`. Todas las acciones aceptan `--json`.

## Configuración

Agregue extensiones a su configuración mediante el campo `config_providers`:

```jsonc
{
    "config_providers": [
        {
            "extension": "layout-override",
            "args": {
                "layout": "tree"
            }
        },
        {
            "extension": "config-roulette",
            "args": {
                "routes": "~/.config/xfetch/routes.json",
                "strategy": "daily"
            }
        }
    ]
}
```

| Campo | Tipo | Descripción |
|-------|------|-------------|
| `extension` | `string` | Nombre de la extensión (binario: `xfetch-extension-<nombre>`) |
| `args` | `object` o `null` | Argumentos JSON arbitrarios pasados a la extensión |
| `timeout_secs` | `number` o `null` | Tiempo de espera opcional en segúndos para la extensión |

## Protocolo

Las extensiones se comunican mediante stdin/stdout usando el protocolo JSON definido en `xfetch-extension-api`.

### Solicitud (stdin)

```json
{
    "version": 1,
    "kind": "config_provider",
    "config": {
        "layout": "section",
        "modules": ["os", "kernel", "uptime"],
        "colors": { "os": "Cyan" }
    },
    "args": {
        "layout": "tree"
    }
}
```

El campo `config` contiene la configuración de xfetch completamente resuelta después de fusionar los valores predeterminados, el archivo de configuración y cualquier tema.

### Respuesta (stdout)

```json
{
    "config": {
        "layout": "tree",
        "modules": ["os", "kernel", "uptime"],
        "colors": { "os": "Cyan" }
    }
}
```

La extensión devuelve la configuración completa modificada. Los campos no modificados deben preservarse tal cual.

### Manejo de Errores

Los errores deben imprimirse en stderr. El proceso debe salir con un código de estado distinto de cero. xfetch omitirá la extensión y continuará con la configuración actual si ocurre un error.

### Operaciones de administración y recursos

Los requests pueden llevar `operation: "apply"` (default) o
`operation: "describe"`, más un objeto opcional `admin`. En modo `describe` un
config provider puede devolver `resources: [{ id, name, path, kind, writable,
metadata }]`; la TUI usa esos recursos para editar sub-configs de forma aislada
y llama a `apply` con el id del recurso al guardar. Los requests sin estos
campos siguen funcionando igual.

## Extensiones Disponibles

| Extensión | Descripción |
|-----------|-------------|
| [config-roulette](extensions/config-roulette) | Elige una configuración aleatoria (o diaria) de una lista de rutas |
| [layout-override](extensions/layout-override) | Sobrescribe el diseño y/o los módulos al cargar la configuración |

### Extensiones WebAssembly

El soporte WebAssembly no está enlazado en el binario del núcleo: vive en la capa opcional `wasm` de `xfetch-layers/wasm`. Instálala una vez con `xfetch install wasm` (o `xfetch layer install wasm`) antes de instalar o ejecutar extensiones wasm; sin la capa, las extensiones wasm muestran un aviso de instalación. Las extensiones nativas no se ven afectadas y no la necesitan.

| Extension | Lenguaje | Descripción |
|-----------|----------|-------------|
| [theme-sync](extensions/theme-sync) | Rust | Aplica la paleta activa de equisdots en runtime |
| [wasm-night-mode](extensions/wasm-night-mode) | Rust | Desactiva los colores fuera de la ventana diurna |
| [wasm-updates-footer](extensions/wasm-updates-footer) | Go | Añade el número de actualizaciones pendientes al footer |
| [wasm-lang-labels](extensions/wasm-lang-labels) | Componente Python | Traduce las etiquetas de módulos según `LANG`/`LC_ALL` |

## Directorios

| Plataforma | Ruta de Extensiones |
|------------|---------------------|
| Linux | `~/.config/xfetch/extensions/` |
| macOS | `~/.config/xfetch/extensions/` |
| Windows | `%APPDATA%\xfetch\extensions\` |

## Escribir Extensiones Personalizadas

Las extensiones deben:

1. Leer un objeto JSON `ConfigProviderRequest` de stdin
2. Modificar el campo `config` según sea necesario
3. Escribir un objeto JSON `ConfigProviderResponse` en stdout
4. Salir con estado 0 en caso de éxito, distinto de cero en caso de error

Use el crate `xfetch-extension-api` de `github.com/xfetch-cli/api` para el manejo tipado de solicitudes/respuestas en Rust.

El crate de API compartido está disponible en: [github.com/xfetch-cli/api](https://github.com/xfetch-cli/api)
