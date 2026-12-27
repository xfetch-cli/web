# Capa wasm

## Un repositorio, una capa instalable

`xfetch-layers/wasm` publica **una capa nativa instalable** (`wasm`) y un crate
publicable (`xfetch-layer-wasm`, nombre de librería `xfetch_wasm_runtime`). La
capa mantiene el motor wasmtime, los runners WASI y component-model, la política
de capacidades, los manifiestos, la inspección, los instaladores y la resolución
de prebuilt fuera del core de xfetch.

```bash
xfetch install wasm
# o
xfetch layer install wasm
```

La versión de capa es `0.1.0`, SDK `xfetch-layer-api` `0.3.3` y core mínimo
`1.0.7`. El crate apunta a Rust 1.98.0 con edition 2024 y no tiene dependencia
`anyhow`. La capa se instala desde un binario nativo prebuilt cuando hay uno
publicado para el host, o se compila desde source con Cargo si no.

El core mantiene solo el seam genérico `src/addons/runtime/`. Los plugins,
efectos, extensiones, comandos addon y capas wasm requieren esta capa de
runtime: sin ella el core rechaza los artefactos guest con un aviso accionable
de instalación (`xfetch install wasm`). El comando `wasm` en sí solo está
disponible tras instalar la capa.

## Por qué el runtime vive en una capa

- Mantiene el árbol grande de dependencias wasmtime/WASI/component-model fuera
  del binario core y de su tren de release.
- Permite que el runtime, el tooling WIT y el contrato guest evolucionen como una
  capa versionada aparte con sus propios binarios prebuilt.
- Preserva la superficie de dependencias del core para usuarios que no ejecutan
  invitados Wasm.
- Mantiene una única implementación compartida de runtime para cada tipo de
  guest mediante un protocolo privado de provider versionado.

## Comandos

| Comando | Descripción |
| --- | --- |
| `xfetch wasm inspect <path> [--json]` | Imprime el tipo resuelto, manifiesto, capacidades y límites de un artefacto sin ejecutarlo |
| `xfetch wasm run <path> [--request <JSON> \| --request-file <PATH>] [--timeout <SECS>] [--kind plugin\|effect\|extension\|command\|layer]` | Ejecuta un guest wasm con una petición JSON cruda e imprime su respuesta. Útil para autores y chequeos end-to-end con scripts |
| `xfetch wasm wit` | Imprime el paquete WIT para guests component (`componentize-py`, `componentize-js`, `wit-bindgen`, ...) |
| `xfetch wasm --help` | Imprime uso y lista de comandos |

`run` usa `plugin` como `--kind` por defecto; `--timeout` está en segundos y
reemplaza el límite del manifiesto. Logs, stderr del guest y salida de
subprocesos hijos van a stderr; stdout solo lleva la respuesta JSON de capa (o la
respuesta del provider).

## Contratos de guest

Se reconocen dos formas de artefacto por el preámbulo wasm de 8 bytes, nunca por
el nombre del archivo:

- **Core modules** (versión `1`, típicamente `wasm32-wasip1`): la petición JSON
  llega por stdin, la respuesta JSON va a stdout, y las capacidades del host se
  exponen mediante el import `xfetch.host_call` (`http`, `exec`, `log`,
  `version`).
- **Componentes** (versión `13`, layer `1`): uno de los worlds `plugin`,
  `effect`, `extension`, `command` o `layer` en
  [`wit/xfetch-runtime.wit`](https://github.com/xfetch-layers/wasm/blob/main/wit/xfetch-runtime.wit),
  ejecutados mediante WASI preview 2 con imports `host` tipados.

Ambas formas usan el contrato JSON de capa (`LayerRequest`/`LayerResponse`,
protocolo `1`, `kind: "layer"`; los comandos guest devuelven líneas de texto
plano). Los componentes exportan `run(request: string) -> result<string, string>`
desde su world e importan `xfetch:runtime/host` (`fetch`, `exec`, `log`,
`protocol-version`) con capacidades deny-by-default.

Los manifiestos se resuelven en orden: sidecar `<stem>.json` (por ejemplo
`xfetch-plugin-weather.json`), una sección custom `xfetch:manifest` embebida, y
luego un default restrictivo (sin HTTP, exec, filesystem, environment ni args).
Las capacidades son deny-by-default. El mismo esquema de manifiesto se usa para
archivos fuente llamados `xfetch-plugin.json`, `xfetch-effect.json`,
`xfetch-extension.json`, `xfetch-command.json` o `xfetch-layer.json`.

### Capacidades y límites del manifiesto

- `capabilities.http.allow`: patrones glob de URL (`*`, `?`); los redirects se
  re-chequean en cada hop (máximo 5).
- `capabilities.exec.allow`: patrones de nombre de programa; argv se pasa
  literalmente sin shell; `exec.env` permite qué variables se reenvían. Los
  timeouts matan el árbol de procesos.
- `capabilities.fs`: strings de paths read-only o preopens `{host, guest, mode}`
  (`ro`/`rw`).
- `capabilities.env`: nombres de variables expuestas (`["*"]` reenvía todo, no
  recomendado).
- `capabilities.args`: si el guest recibe `argv[0]`.
- `limits`: `timeout_ms` (default 30000), `memory_mb` (256), `output_kb` (4096)
  y `host_call_kb` (4096). La interrupción por epochs de wasmtime aplica el
  deadline de reloj; `log` y `version` están siempre disponibles.

`xfetch-artifacts.json` y `xfetch-layer.json` llevan la metadata de empaquetado
de la capa; los manifiestos guest pertenecen a cada repositorio de guest.

## Protocolo de provider del runtime

El core de xfetch maneja la capa mediante un protocolo JSON privado y versionado
por stdin/stdout. Una petición se reconoce cuando su campo `protocol` empieza con
`xfetch-runtime/`:

```json
{ "protocol": "xfetch-runtime/1", "operation": "detect", "args": { "path": "/path/to/guest.wasm" } }
```

Las respuestas siempre salen con estado `0` (los errores se codifican en JSON):

```json
{ "protocol": "xfetch-runtime/1", "ok": true, "result": { "handles": true, "kind": "core-module" } }
{ "protocol": "xfetch-runtime/1", "ok": false, "error": "unknown runtime operation 'nope'" }
```

| Operación | Argumentos | Resultado |
| --- | --- | --- |
| `detect` | `path` | `{ handles, kind }` (`core-module`, `component` o `null`) |
| `describe` | `path` | `{ handles, runtime, manifest_source, info }` espejando la vista `AddonEntry` del core |
| `execute` | `path`, `kind`, `request_base64`, `timeout_ms` | `{ stdout_base64 }` |
| `install_file` | `artifact`, `sha256`, `dest_dir`, `prefix`, `name`, `label` | `{ installed: true }` |
| `download_install` | `url`, `manifest`, `sha256`, `dest_dir`, `prefix`, `name`, `label` | `{ installed: true }` |
| `install_source` | `dir`, `label`, `name`, `sha256`, `dest_dir`, `prefix` | `{ handled }` |
| `name_from_path` | `path` | `{ name }` |
| `prebuilt_resolve` | `kind`, `repo`, `reference`, `path` | `{ found, artifact? }` |
| `prebuilt_install` | `artifact`, `name`, `label`, `sha256_override`, `dest_dir`, `prefix` | `{ installed: true }` |

`describe` informa `manifest_source` como `sidecar`, `embedded` o `default`. En
`default` los campos del manifiesto son `null`, `timeout_ms` es `30000`,
`capability_lines` contiene el aviso deny-by-default y `limits_line` es `null`.
En los demás casos `capability_lines` y `limits_line` coinciden verbatim con la
salida histórica de `AddonEntry`. La resolución prebuilt lee
`xfetch-<label>.json` con `artifact_url` + `sha256` de 64 hex, exige HTTPS para
URLs de artefactos (HTTP loopback permitido para desarrollo) y valida paths
seguros de repositorio.

## API de librería

El crate expone el runtime como librería `xfetch_wasm_runtime`:

```rust
use std::path::Path;
use std::time::Duration;
use xfetch_wasm_runtime::{GuestKind, inspect, run_request};

fn main() -> Result<(), String> {
    let path = Path::new("guest.wasm");
    let report = inspect::inspect_text(path, true)?;
    println!("{}", report);

    let response = run_request(
        path,
        br#"{"kind":"info_provider"}"#,
        Some(Duration::from_secs(10)),
        GuestKind::Plugin,
    )?;
    println!("{}", String::from_utf8_lossy(&response));
    Ok(())
}
```

La fachada re-exporta el contrato WIT, `GuestKind` y `run_request`; los módulos
proveen inspección (`inspect.rs`), detección (`detect.rs`), carga de manifiestos
(`manifest/`), política (`policy.rs`), motor compartido (`engine.rs`), host calls
(`host/`), runners (`runner/`), instaladores (`install/`), resolución prebuilt
(`prebuilt.rs`), hashing (`hash.rs`) y fachadas de plataforma (`platform/`).

## Manifiesto y entrada de catálogo

`xfetch-layer.json` en la raíz del repositorio:

```json
{
  "manifest_version": 1,
  "name": "wasm",
  "version": "0.1.0",
  "description": "WebAssembly guest runtime and tooling for xfetch",
  "kind": "layer",
  "runtime": "native",
  "entry": "run",
  "sdk_version": "0.3.3",
  "min_xfetch_version": "1.0.7",
  "limits": {
    "timeout_ms": 30000,
    "memory_mb": 64,
    "output_kb": 128,
    "host_call_kb": 64
  },
  "guest_runtime": {
    "id": "wasm",
    "protocol": 1,
    "extensions": ["wasm"],
    "magic_hex": "0061736d"
  }
}
```

`guest_runtime` registra la capa como provider de runtime de guests Wasm del core
(protocolo `1`, extensión `.wasm`, magic wasm `\0asm`).

`index.json` contiene exactamente una entrada:

```json
{
  "schema_version": 1,
  "catalog_version": "0.1.0",
  "entries": [
    {
      "name": "wasm",
      "description": "WebAssembly guest runtime and tooling for xfetch",
      "version": "0.1.0",
      "kind": "layer",
      "runtime": "native",
      "path": ".",
      "install": "wasm",
      "sdk_version": "0.3.3",
      "min_xfetch_version": "1.0.7"
    }
  ]
}
```

`path` es `.` porque la raíz del repositorio es el source de la capa.

### Artefactos nativos prebuilt

`xfetch-artifacts.json` publica una URL de binario crudo de release y SHA-256
por target:

```json
{
  "schema_version": 1,
  "kind": "layer",
  "artifacts": {
    "aarch64-apple-darwin": { "url": "https://github.com/xfetch-layers/wasm/releases/download/v0.1.0/xfetch-layer-wasm-aarch64-apple-darwin", "sha256": "..." },
    "aarch64-unknown-linux-gnu": { "url": "https://github.com/xfetch-layers/wasm/releases/download/v0.1.0/xfetch-layer-wasm-aarch64-unknown-linux-gnu", "sha256": "..." },
    "x86_64-apple-darwin": { "url": "https://github.com/xfetch-layers/wasm/releases/download/v0.1.0/xfetch-layer-wasm-x86_64-apple-darwin", "sha256": "..." },
    "x86_64-pc-windows-msvc": { "url": "https://github.com/xfetch-layers/wasm/releases/download/v0.1.0/xfetch-layer-wasm-x86_64-pc-windows-msvc", "sha256": "..." },
    "x86_64-unknown-linux-gnu": { "url": "https://github.com/xfetch-layers/wasm/releases/download/v0.1.0/xfetch-layer-wasm-x86_64-unknown-linux-gnu", "sha256": "..." }
  }
}
```

El workflow de release completa el sidecar después de que el primer release
tageado compile y verifique cada target. `xfetch layer install wasm` /
`xfetch install wasm` y `layer update` prefieren el binario prebuilt verificado;
cuando no hay artefacto publicado para la plataforma (o con `--source`), el
instalador compila la capa desde source. `--prebuilt` exige un artefacto y es
fail-closed; metadatos inválidos o errores de SHA-256 nunca caen silenciosamente
a source. Los assets binarios crudos se instalan con un manifiesto sidecar
copiado del repositorio, y el manifiesto adyacente a un binario nativo se
conserva como su sidecar.

## Layout del repositorio

```text
wasm/
├── Cargo.toml, Cargo.lock
├── xfetch-layer.json
├── index.json
├── xfetch-artifacts.json
├── README.md, CHANGELOG.md, LICENSE, SECURITY.md
├── .gitattributes
├── .github/workflows/{ci.yml,security.yml,native-artifacts.yml}
├── scripts/{generate_catalog.py,ci.sh,native-artifacts.sh}
├── tests/wasm_e2e.rs
├── wit/xfetch-runtime.wit          contrato component vendorizado (canónico: xfetch-cli/api)
└── src/
    ├── lib.rs, main.rs
    ├── layer.rs                    protocolo de capa: describe, inspect, run, wit, help, hooks
    ├── provider/                   operaciones del provider JSON xfetch-runtime/1
    ├── detect.rs, inspect.rs, policy.rs, prebuilt.rs, hash.rs, atomic_fs.rs, console.rs, net.rs, subprocess.rs
    ├── manifest/                   modelo de manifiesto, carga sidecar/embedded, defaults
    ├── platform/                   fachadas por target; shared/, unix/, windows/
    ├── engine.rs                   motor wasmtime compartido, cache y epoch ticker
    ├── host/                       dispatch de host calls: http, exec, log
    ├── runner/                     runner core WASI preview 1 + runner component-model
    └── install/                    planes de instalación, descargas, build, escrituras atómicas
```

## Build, tests y releases

```bash
cargo fmt --all -- --check
cargo clippy --all-targets -- -D warnings
cargo test
bash scripts/ci.sh   # incluye chequeos JSON de catálogo/artefactos y cargo audit opcional
```

Los tests incluyen unit tests de cada módulo movido, tests del protocolo de
provider y una suite end-to-end (`tests/wasm_e2e.rs`) que compila fixtures WAT en
tiempo de test y maneja el binario construido a través del protocolo de capa y
del protocolo de provider. Servidores HTTP loopback ejercitan descarga e
instalación prebuilt sin acceso a red externa.

`.github/workflows/native-artifacts.yml` corre la CI local, planifica los cinco
targets soportados (`aarch64-apple-darwin`, `aarch64-unknown-linux-gnu`,
`x86_64-apple-darwin`, `x86_64-pc-windows-msvc`,
`x86_64-unknown-linux-gnu`), crea el GitHub release `v<version>`, compila y sube
binarios crudos `xfetch-layer-wasm-<target>`, y luego verifica los assets
publicados y escribe sus URLs y digests SHA-256 en `xfetch-artifacts.json` en
`main`. El workflow también soporta dispatch manual con opción force. Hasta que
el workflow publique una versión, un mapa `artifacts` vacío (o una entrada de
plataforma faltante) hace que los instaladores caigan a build desde source.

## Seguridad y límite de confianza

La capa es un ejecutable nativo (`xfetch-layer-wasm`) que corre con los permisos
del usuario invocador; embebe wasmtime y ejecuta guests in-process. Los guests
arrancan sin autoridad ambiental:

- HTTP, ejecución de procesos, preopens de filesystem, variables de entorno y
  argv se exponen solo cuando el manifiesto resuelto (o la sección embebida
  `xfetch:manifest`) los permite. Cada host call re-chequea la política y el
  deadline de invocación.
- Los redirects HTTP se siguen manualmente (máximo cinco hops) y se revalidan
  contra `http.allow` en cada hop; tamaños de respuesta y host-call son acotados.
- Exec nunca usa shell; los programas coinciden con `exec.allow` por nombre de
  archivo, el entorno hijo se reconstruye desde `exec.env`, y los timeouts matan
  el árbol de procesos.
- Los timeouts de reloj usan interrupción por epochs de wasmtime; memoria lineal,
  salida stdout y tamaños de host-call se limitan por `limits`.
- Las descargas de instalación (`download_install`, `prebuilt_install`) rechazan
  instalar sin digest SHA-256, verifican bytes antes de escribir, limitan la
  descarga a 64 MiB y validan la cabecera wasm; la resolución prebuilt exige
  HTTPS (HTTP loopback permitido para desarrollo).

Dos caminos salen intencionalmente del sandbox y deben tratarse como entrada
confiable:

- Los comandos `build` del manifiesto corren en el host con tus privilegios. Se
  imprimen y piden confirmación en terminal, o `XFETCH_ALLOW_BUILD=1` en modo
  no interactivo.
- El binario de la capa es nativo y sin sandbox; instalá solo la capa y guests
  de repositorios confiables y fijá descargas con un digest de un canal confiable
  separado cuando importe la procedencia.

Logs y salida de subprocesos hijos van a stderr para que el stdout del protocolo
siga parseable. Para la referencia completa del runtime, detalles de formas de
guest, ABI de host calls, notas Windows, cache de compilación y troubleshooting,
ver [Invitados WebAssembly](../../wasm.md) y el contrato WIT vendorizado. Para la API y
SDK, ver [xfetch-cli/api](https://github.com/xfetch-cli/api/tree/main/docs).
