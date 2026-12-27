# Capas

Las capas son features completas e instalables para xfetch. Una capa puede
proveer uno o más comandos de nivel superior y, cuando se habilita, transformar
el pipeline del fetch. Se invocan directamente como `xfetch <nombre> [args...]`,
sin el prefijo `run` de los comandos addon.

Los subcomandos built-in de xfetch siempre ganan. Los flags globales van antes
del nombre de la capa: `xfetch --json demo ...`. Todo lo que sigue al nombre de
la capa se pasa como argumentos a la capa.

## En esta sección

**Autoría**

- [Visión general](layers/authoring/overview.md)
- [Arquitectura y contrato](layers/authoring/architecture.md)
- [Crear una capa nativa](layers/authoring/native.md)
- [Crear una capa WebAssembly](layers/authoring/wasm.md)
- [Instalación, catálogos y multirepo](layers/authoring/catalogs.md)
- [Seguridad, pruebas y release](layers/authoring/security-release.md)
- [Solución de problemas](layers/authoring/troubleshooting.md)
- [Organización y documentación](layers/authoring/organization.md)
- [Referencia rápida](layers/authoring/quick-reference.md)

**Repositorios de capas**

- [Catálogo de enrutamiento](layers/repos/catalog.md)
- [Capa dev](layers/repos/dev.md)
- [Capa git](layers/repos/git.md)
- [Capa net](layers/repos/net.md)
- [Capa wasm](layers/repos/wasm.md)
- [Security: visión general](layers/repos/security-overview.md)
- [Security: uso](layers/repos/security-usage.md)
- [Security: inventario y confianza](layers/repos/security-inventory.md)
- [Security: desarrollo](layers/repos/security-development.md)
- [Security: pruebas](layers/repos/security-testing.md)
- [Security: publicación](layers/repos/security-release.md)
- [Security: solución de problemas](layers/repos/security-troubleshooting.md)
- [Security: metadatos](layers/repos/security-metadata.md)

## Instalación

```bash
xfetch layer install <nombre>
xfetch install <nombre>
xfetch layer install ./layers/mi-capa
xfetch layer install https://example.com/releases/layer.wasm --sha256 <digest-hex-64>
xfetch layer install mi-capa --repo https://github.com/user/layers.git
xfetch layer install dev --prebuilt
xfetch layer install dev --source
```

`xfetch install <nombre>` es un alias de `xfetch layer install <nombre>` para
instalar una capa de runtime opcional como `wasm`.

El instalador acepta:

- un nombre de catálogo, resuelto mediante el catálogo de enrutamiento ordenado
  `xfetch-layers/catalog` (`dev` primero);
- un directorio local con `Cargo.toml` o `xfetch-layer.json`;
- un ejecutable nativo, archivo wasm o URL directos;
- un repositorio, con `--repo` para saltar el enrutamiento.

Las fuentes de directorio compilan capas nativas con Cargo o instalan un
artefacto wasm cuando el manifiesto lo declara. Un repositorio de capa puede
mantener el source en la raíz, de modo que un repositorio sea un bundle con
varias features. Las capas instaladas viven en `~/.config/xfetch/layers/` como
`xfetch-layer-<nombre>` (o `.wasm` con manifiesto sidecar).

### Artefactos prebuilt

Las instalaciones de catálogo y `xfetch layer update` prefieren un artefacto
prebuilt publicado antes que compilar desde el código fuente. Las capas nativas
anuncian una URL y un SHA-256 por target en `xfetch-artifacts.json` en la raíz
del repositorio (o en el `path` de la entrada de catálogo); los binarios de
release sin empaquetar se publican como assets de GitHub Release. Las capas wasm
anuncian `artifact_url` y `sha256` en `xfetch-layer.json`. Ambos ficheros se
leen del repositorio en el `ref` de la entrada de catálogo cuando existe, y los
bytes del artefacto se verifican contra el SHA-256 antes de instalar.

- `--prebuilt` exige un artefacto publicado para el target del host. Solo se
  aplica a nombres de catálogo y falla en vez de caer a una compilación desde
  source.
- `--source` compila desde source aunque haya un artefacto prebuilt disponible.
- `--prebuilt` y `--source` son mutuamente excluyentes.
- `xfetch layer update <nombre>` sigue el método registrado en el receipt de
  instalación; `--prebuilt` y `--source` lo reemplazan. `install --all` y
  `update --all` usan la misma política.
- Las instalaciones prebuilt son fail-closed: los metadatos de artefacto
  ausentes o inválidos y los errores de SHA-256 se informan como errores en vez
  de recompilar silenciosamente desde source. Si no hay artefacto publicado para
  la plataforma, una instalación o actualización normal cae a build desde source
  salvo que se haya pedido `--prebuilt`.

`xfetch layer install --all` instala todas las entradas enrutadas del catálogo.
`--force` reinstala las que ya están instaladas y `--sequential` las ejecuta de
una en una.

### Enrutamiento de catálogo

Un nombre simple se resuelve en orden de rutas: el core lee el `index.json` de
cada categoría e instala desde el repositorio que coincide. `dev` va siempre
primero, seguido de `security`, `git`, `net` y `wasm`. Una ruta cuyo índice no
se puede obtener se informa y se salta.

| Variable | Efecto |
| --- | --- |
| `XFETCH_LAYER_INDEX` | Reemplaza el catálogo central de enrutamiento (URL o ruta local). |
| `XFETCH_LAYER_REPO` | Repositorio de fallback cuando ninguna ruta coincide. |
| `XFETCH_LAYER_DEV_DIR` | Directorio de desarrollo adicional para búsquedas. |

`--offline` bloquea catálogos e instalaciones remotas. `--repo` salta el
enrutamiento para una instalación.

## Gestionar capas instaladas

```bash
xfetch layer list
xfetch layer list --verbose
xfetch layer info <nombre>
xfetch layer search <consulta>
xfetch layer available
xfetch layer update <nombre>
xfetch layer update <nombre> --source
xfetch layer update --all
xfetch layer update --all --check
xfetch layer rollback <nombre>
xfetch layer remove <nombre>
```

La forma unificada es `xfetch addon layer <acción>`; `xfetch layers` y
`xfetch capas` son alias de `xfetch layer`, y `xfetch install <nombre>` instala
una capa por nombre como `xfetch layer install <nombre>`. Las actualizaciones de
capas usan el método de instalación registrado, prefieren artefactos prebuilt
cuando la capa los publica y son fail-closed ante errores de metadatos o
SHA-256; `--source` fuerza una recompilación desde source. `--offline` bloquea
catálogos y operaciones remotas. Cada capa instalada es dueña de su ayuda:
`xfetch <capa> --help` se reenvía a la capa.

## Ejecutar una capa

```bash
xfetch demo
xfetch demo hello
xfetch demo --flag value
xfetch --json demo hello
```

El core envía un request JSON por stdin e imprime el `stdout` de la respuesta.
Las capas nativas también reciben los argumentos como argv del proceso. Con
`--json`, el core envuelve el resultado:

```json
{
  "schema_version": 1,
  "layer": "demo",
  "args": ["hello"],
  "exit_code": 0,
  "stdout": "hello\n",
  "stderr": "",
  "render": false
}
```

Un `exit_code` distinto de cero se propaga como código de salida de xfetch. La
respuesta puede pedir al core que renderice la salida con el layout y logo
configurados usando `"render": true`.

## Hooks del fetch

Las capas pueden modificar xfetch con dos hooks opt-in. Instala la capa primero
y luego lísterála en `layers` del config:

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

- `pre_fetch` se ejecuta después del tema, los config providers y los overrides
  de CLI, antes de las sondas y el render. Recibe el `config` resuelto y puede
  devolver un config de reemplazo: módulos, layout, colores, labels, formats,
  iconos, plugins, efectos, logo, etc.
- `post_render` se ejecuta después de renderizar las líneas de contenido, antes
  de los efectos de entrada y de imprimir. Recibe `lines` y puede devolver
  líneas de reemplazo.

Los hooks corren en el orden del config. Un hook que falla o devuelve un payload
inválido se informa en stderr y se salta; nunca aborta el fetch. El core
mantiene autoritativos la lista `layers`, `--no-color`, `--offline` y
`--no-cache`, así que una capa pre-fetch no puede reactivar la red ni
deshabilitarse a sí misma.

`pre_fetch` corre en el fetch normal y sus modos de salida (`--json`, `--get`,
plantillas y daemons, incluidos los reloads del daemon live). `post_render` solo
se aplica al dibujo de texto normal. Ningún hook corre con `--share`, en el
preview de la TUI ni en `xfetch run --render`.

## Protocolo

Las capas usan protocolo versión `1` y `kind: "layer"`. Cada operación devuelve
un objeto JSON.

Request:

```json
{
  "version": 1,
  "kind": "layer",
  "layer": "demo",
  "operation": "command",
  "command": "demo",
  "argv": ["hello"],
  "cwd": "/home/user/project",
  "env": {},
  "args": null,
  "config": null,
  "lines": null,
  "admin": null
}
```

Response:

```json
{
  "exit_code": 0,
  "stdout": "hello\n",
  "stderr": "",
  "render": false,
  "config": null,
  "lines": null
}
```

Las operaciones son `command`, `describe`, `pre_fetch` y `post_render`.
`describe` devuelve `{name, version, kind, description, usage, commands, hooks,
options}`. Las capas nativas también pueden leer `XFETCH_LAYER`,
`XFETCH_LAYER_OPERATION`, `XFETCH_LAYER_COMMAND` y `XFETCH_VERSION`.

## Capas WebAssembly

Las capas wasm se detectan por su cabecera y corren bajo la política del
manifiesto. Las capacidades son deny-by-default. Usa el world `layer` de
`xfetch:runtime@0.1.0` para componentes, o el contrato JSON stdin/stdout para
core modules `wasm32-wasip1`. Ver [Invitados WebAssembly](wasm) y el
[Layer SDK](https://github.com/xfetch-cli/api/blob/main/docs/layer-sdk.md).

El runtime wasm ya no está enlazado en el core de xfetch. Se distribuye como la
capa oficial opcional `wasm`: instálala con `xfetch install wasm` o
`xfetch layer install wasm` antes de instalar o ejecutar plugins, efectos,
extensiones, comandos o capas wasm. Sin la capa de runtime, el core rechaza los
artefactos guest con un aviso accionable de instalación. Ver el
[repositorio de la capa wasm](layers/repos/wasm.md) para sus comandos,
protocolo de provider y librería.

## Capas oficiales

| Capa | Comandos | Descripción |
| --- | --- | --- |
| `dev` | `xfetch dev ...` | Detección de proyecto, herramientas, revisión de docs, release, resumen y runners de test. |
| `git` | `xfetch git ...` | Estado del repositorio, ramas, tags, historial, higiene y workspaces. |
| `net` | `xfetch net ...` | Kit de monitorización de red local: summary, interfaces, routes, neighbors, ports, DNS, traffic, firewall, wireless, review, probe y report. |
| `wasm` | `xfetch wasm ...` | Runtime de invitados WebAssembly y herramientas: inspect, run y wit, política de manifiesto/capacidades, artefactos prebuilt y protocolo de provider del runtime. |
| `security` | `xfetch security ...` | Inventario offline, snapshots firmados con OpenSSH, comparación y metadatos de archivos. |

El catálogo vive en `xfetch-layers/catalog`; cada repositorio de capa publica su
propio `index.json`, manifiesto y documentación. Las cinco rutas están activas:
`dev` (prioridad 0), `security` (10), `git` (20), `net` (30) y `wasm` (40). Los
nombres simples se resuelven en ese orden y pueden reemplazarse por instalación
con `--repo`. `net` publica actualmente un `xfetch-artifacts.json` vacío y
compila desde source hasta que se active su workflow de native artifacts.

Ver las páginas de repositorio para [enrutamiento de catálogo](layers/repos/catalog.md),
[dev](layers/repos/dev.md), [git](layers/repos/git.md),
[net](layers/repos/net.md), [wasm](layers/repos/wasm.md) y
[security](layers/repos/security-overview.md).

## Seguridad

- Las capas nativas corren sin sandbox con tus privilegios; instala solo capas
  de confianza.
- Las capas wasm están aisladas por las capacidades y límites del manifiesto.
- Los comandos están disponibles tras instalar; los hooks solo corren si se
  listan explícitamente en `layers`.
- La salida de los hooks se valida antes de reemplazar el config o las líneas.

## Documentos relacionados

- [Documentación para autores de capas](layers/authoring/overview.md)
- [Layer API y SDK](https://github.com/xfetch-cli/api/blob/main/docs/layer-sdk.md)
- [Invitados WebAssembly](wasm)
- [Modo daemon](daemon)
- [Referencia de la CLI](cli)
