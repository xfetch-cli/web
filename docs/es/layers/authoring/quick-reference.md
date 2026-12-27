# Referencia rápida

## Comandos

```bash
xfetch <layer> [args...]                       # ejecutar una capa instalada
xfetch layer install <source>                  # catálogo, path, archivo, URL, repo
xfetch install <name>                          # alias de layer install <name>
xfetch layer install <source> --repo <url>
xfetch layer install <wasm-url> --sha256 <hex>
xfetch layer install <name> --prebuilt         # exigir artefacto publicado
xfetch layer install <name> --source           # compilar desde source
xfetch layer install --all [--force] [--sequential] [--prebuilt|--source]
xfetch layer list [--verbose]
xfetch layer info <name>
xfetch layer search [query]
xfetch layer available
xfetch layer update <name> [--check] [--force] [--prebuilt|--source]
xfetch layer update --all [--check] [--source]
xfetch layer rollback <name>
xfetch layer remove <name>
```

Aliases:

```bash
xfetch layers ...
xfetch capas ...
xfetch addon layer ...
xfetch install <name>    # igual que xfetch layer install <name>
```

## Paths y nombres

```text
~/.config/xfetch/layers/xfetch-layer-<name>              nativo
~/.config/xfetch/layers/xfetch-layer-<name>.exe          nativo en Windows
~/.config/xfetch/layers/xfetch-layer-<name>.wasm         wasm
~/.config/xfetch/layers/xfetch-layer-<name>.json         manifiesto sidecar (wasm o guest_runtime nativo)
~/.config/xfetch/layers/xfetch-layer-<name>.install.json recibo
```

Layout de source: raíz con `xfetch-layer.json` coincidente, o `layers/<name>`.

## Política de instalación y actualización prebuilt

- Los repos nativos publican `xfetch-artifacts.json` en la raíz del repositorio
  (o `path` de catálogo): `schema_version: 1`, `kind: "layer"`, mapa `artifacts`
  de clave de target → `{url, sha256}`. Los binarios crudos de release se llaman
  `xfetch-layer-<name>-<target-triple>`.
- Los manifiestos de guests/capas wasm usan `artifact_url` + `sha256`; los
  binarios prebuilt de la capa de runtime wasm también usan
  `xfetch-artifacts.json`.
- Las instalaciones de catálogo y `layer update` prefieren un artefacto prebuilt
  verificado para el target del host; el SHA-256 se verifica antes de escribir.
  El `xfetch-layer.json` del repositorio se copia como sidecar si existe.
- `--prebuilt` exige nombre de catálogo + artefacto publicado y falla en vez de
  caer a source (inválido con path local/URL/`--repo`).
- `--source` fuerza build desde source (entra en conflicto con `--prebuilt`).
  `install --all` y `update --all` siguen la misma política.
- Los errores son fail-closed: metadatos de artefacto ausentes/inválidos, URLs
  inseguras, schema no soportado y mismatches de SHA-256 son errores, nunca
  recompilaciones silenciosas desde source. `update` mantiene la versión
  instalada y sale con código distinto de cero.

## Rutas del catálogo

Catálogo de enrutamiento por defecto:
`https://raw.githubusercontent.com/xfetch-layers/catalog/main/index.json`
(`schema_version` 1, `catalog_version` `0.2.0`). Las rutas se buscan en orden:

| Categoría | Prioridad | Descripción | Versión de capa | `min_xfetch_version` |
| --- | --- | --- | --- | --- |
| `dev` | 0 | Developer workflow layers | `0.1.0` | `1.0.5` |
| `security` | 10 | Security, audit and verification layers | `0.1.0` | `1.0.5` |
| `git` | 20 | Git repository inspection layer | `0.2.0` | `1.0.5` |
| `net` | 30 | Local network monitoring toolkit | `0.1.0` | `1.0.5` |
| `wasm` | 40 | WebAssembly guest runtime and tooling | `0.1.0` | `1.0.7` |

`dev` también es el repo de fallback cuando ninguna ruta coincide. El SDK es
`xfetch-layer-api` `0.3.3`. El `catalog_version` del `index.json` de capa
pertenece a cada repo de capa; el `catalog_version` central cambia solo con la
estructura de enrutamiento.

## Capas oficiales

| Capa | Comando | Notas |
| --- | --- | --- |
| `dev` | `xfetch dev ...` | `project`, `tools`, `review`, `release`, `summary`, `check`, `tree`; artefactos prebuilt |
| `git` | `xfetch git ...` | state, history, workflow, hygiene, workspace, `repo` (una búsqueda read-only en GitHub) |
| `security` | `xfetch security ...` | `inventory` offline (collect/schema/sign/verify/compare) + `metadata` de archivos |
| `net` | `xfetch net ...` | `summary`, `interfaces`, `routes`, `neighbors`, `ports`, `dns`, `traffic`, `firewall`, `wireless`, `review`, `probe`, `report`; artifacts vacío en beta |
| `wasm` | `xfetch wasm ...` | `inspect`, `run`, `wit`; capa de runtime opcional para todos los guests wasm; artefactos prebuilt |

Instalá la capa de runtime wasm con `xfetch install wasm` (o `xfetch layer
install wasm`) antes de instalar/ejecutar plugins, efectos, extensiones,
comandos o capas wasm. Sin ella el core rechaza artefactos guest con un aviso de
instalación. El core ya no enlaza wasmtime.

## Entorno

| Variable | Significado |
| --- | --- |
| `XFETCH_LAYER_REPO` | Repositorio de capa por defecto/fallback (`xfetch-layers/dev`) |
| `XFETCH_LAYER_INDEX` | URL o path local del catálogo de enrutamiento |
| `XFETCH_LAYER_DEV_DIR` | Directorio de desarrollo para búsqueda |
| `XFETCH_LAYER` | Nombre de capa, dentro de la capa |
| `XFETCH_LAYER_OPERATION` | Operación, dentro de la capa |
| `XFETCH_LAYER_COMMAND` | Comando, dentro de la capa |
| `XFETCH_VERSION` | Versión del core, dentro de la capa |
| `XFETCH_ALLOW_BUILD` | Confirmar comandos build del manifiesto de forma no interactiva |

## Request de protocolo

```json
{
  "version": 1,
  "kind": "layer",
  "layer": "demo",
  "operation": "command",
  "command": "demo",
  "argv": [],
  "cwd": "/home/user/project",
  "env": {},
  "args": null,
  "config": null,
  "lines": null,
  "admin": null
}
```

## Response de protocolo

```json
{
  "exit_code": 0,
  "stdout": "",
  "stderr": "",
  "render": false,
  "config": null,
  "lines": null
}
```

## Operaciones

| Operación | Payload de request | Payload de response |
| --- | --- | --- |
| `command` | `argv` | `stdout`, `stderr`, `exit_code`, `render` |
| `describe` | `admin` | JSON `LayerDescription` |
| `pre_fetch` | `config`, `args` | `config` |
| `post_render` | `lines`, `args` | `lines` |

El protocolo de provider wasm agrega operaciones privadas core→capa
`xfetch-runtime/1` (`detect`, `describe`, `execute`, `install_file`,
`download_install`, `install_source`, `name_from_path`, `prebuilt_resolve`,
`prebuilt_install`) por stdin/stdout. Los artefactos nativos prebuilt son
política de instalación, no protocolo de capa.

## Config de hooks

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

## Matriz de hooks

| Modo | pre_fetch | post_render |
| --- | --- | --- |
| Texto normal | Sí | Sí |
| `--json` / `--get` / template | Sí | No |
| Daemon / live reload | Sí | No |
| `--share` / preview TUI / `run --render` | No | No |

## Exit codes

| Código | Significado |
| --- | --- |
| `0` | Éxito |
| `1` | Fallo genérico |
| `2` | Error de uso |
| `3` | Error de config |
| `4` | Error de red/offline |
| `5` | Error de addon |
| `6` | Error de update |
| `7` | No encontrado |

## Nombres built-in a evitar

```text
plugin extension command layer run theme logo effects addon install update
doctor modules config completions man schema paths env build-info self-uninstall
```

`install <name>` es un alias built-in de `layer install`. `wasm` ya no está
reservado: es la capa oficial opcional de runtime invocada como `xfetch wasm ...`
tras instalarla.

## Plantilla de manifiesto

`xfetch-layer.json` de capa nativa:

```json
{
  "manifest_version": 1,
  "name": "demo",
  "version": "0.1.0",
  "description": "Demo layer",
  "kind": "layer",
  "runtime": "native",
  "entry": "run",
  "sdk_version": "0.3.3",
  "min_xfetch_version": "1.0.5",
  "limits": {
    "timeout_ms": 30000,
    "memory_mb": 64,
    "output_kb": 128,
    "host_call_kb": 64
  }
}
```

Para wasm, usá `kind: "layer"`, `runtime` `core` o `component`, `artifact` con
el path `.wasm`, `artifact_url`/`sha256` para descargas prebuilt, y declará
capacidades y límites. Una capa de runtime wasm también declara `guest_runtime`
(`id`, `protocol`, `extensions`, `magic_hex`) como la capa oficial `wasm`
(`min_xfetch_version` `1.0.7`).

## Plantilla de entrada de catálogo

`index.json`:

```json
{
  "schema_version": 1,
  "catalog_version": "0.1.0",
  "entries": [
    {
      "name": "demo",
      "description": "Demo layer",
      "version": "0.1.0",
      "kind": "layer",
      "runtime": "native",
      "path": ".",
      "install": "demo",
      "sdk_version": "0.3.3",
      "min_xfetch_version": "1.0.5"
    }
  ]
}
```

`repo`/`ref`/`category` de ruta se completan desde la ruta central cuando se
omiten; `path: "."` significa la raíz del repositorio. `dev` usa `version`
`0.1.0`, `catalog_version` `0.1.0`, SDK `0.3.3`, core mínimo `1.0.5`; `git` usa
versión de capa `0.2.0` con `catalog_version` de `index.json` `0.1.0`.

## Plantilla de artefactos prebuilt

`xfetch-artifacts.json` en la raíz del repositorio:

```json
{
  "schema_version": 1,
  "kind": "layer",
  "artifacts": {
    "x86_64-unknown-linux-gnu": {
      "url": "https://github.com/xfetch-layers/demo/releases/download/v0.1.0/xfetch-layer-demo-x86_64-unknown-linux-gnu",
      "sha256": "<digest-hex-64>"
    }
  }
}
```

Las claves de target se eligen de más específica a menos: triple completo del
host, `<os>-<arch>`, `<arch>-<os>`, y `universal-apple-darwin` en macOS. Usá
binarios crudos de release llamados `xfetch-layer-<name>-<target-triple>`;
verificá assets y digests antes de commitear el sidecar.

## Mini capa nativa

```rust
use xfetch_layer_api::{LayerResponse, read_layer_request, write_layer_response};

fn main() -> Result<(), String> {
    let request = read_layer_request()?;
    let response = match request.operation {
        xfetch_layer_api::LayerOperation::Command => {
            LayerResponse::text(format!("hello {}\n", request.argv.join(" ")))
        }
        xfetch_layer_api::LayerOperation::PreFetch => {
            LayerResponse::config(request.config.unwrap_or_default())
        }
        xfetch_layer_api::LayerOperation::PostRender => {
            LayerResponse::lines(request.lines.unwrap_or_default())
        }
        xfetch_layer_api::LayerOperation::Describe => LayerResponse::default(),
    };
    write_layer_response(&response)
}
```

## Decisión de docs

- Docs compartidos canónicos: `xfetch-layers/docs`
- Contrato: `xfetch-cli/api` (world `layer` en `xfetch:runtime@0.1.0`)
- Comportamiento del core: `xfetch-cli/xfetch` (`docs/en/guides/LAYERS.md`)
- Catálogo de enrutamiento: `xfetch-layers/catalog`
  (`docs/{en,es}/discovery-structure.md` es la referencia de enrutamiento más
  reciente)
- Perfil de org: `xfetch-layers/.github`
- Repos de capa: `dev`, `git`, `security`, `net`, `wasm`
