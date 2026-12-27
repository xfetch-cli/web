# Invitados WebAssembly

El soporte de WebAssembly ya no está enlazado en el binario principal de xfetch. Reside en la capa opcional de runtime `wasm` de [`xfetch-layers/wasm`](https://github.com/xfetch-layers/wasm), que se instala bajo demanda:

```bash
xfetch install wasm
# o: xfetch layer install wasm
```

Los plugins, efectos, extensiones, comandos y capas pueden seguir siendo artefactos WebAssembly en lugar de ejecutables nativos. El core los detecta por la cabecera del binario, los delega a la capa de runtime instalada (un runtime wasmtime con sandbox) y mantiene el mismo protocolo JSON, contrato WIT, manifiestos y configuración, así que el listado, los timeouts y los comandos de instalación funcionan igual que con invitados nativos.

Sin la capa de runtime instalada, los addons wasm muestran un error claro que explica cómo instalarla. Los addons nativos no la necesitan. El catálogo central de enrutamiento resuelve `wasm`, y la propia capa soporta artefactos nativos prebuilt publicados mediante `xfetch-artifacts.json` (ruta raíz soportada), binarios raw del release y verificación SHA-256; `xfetch layer install wasm --prebuilt` exige un artefacto y `--source` compila desde fuente.

## Formatos de invitado

| Formato | Objetivo | Contrato | Lenguajes |
|---------|----------|----------|-----------|
| Módulo core | `wasm32-wasip1` | Petición JSON por stdin, respuesta JSON o texto plano por stdout, host calls vía `xfetch.host_call` | Rust, C, C++, Zig, Go, AssemblyScript, ... |
| Componente | Component model | Exporta `run` desde el mundo `plugin`, `effect`, `extension`, `command` o `layer` del paquete WIT `xfetch:runtime` con imports tipados | Python (`componentize-py`), JavaScript (`componentize-js`), Rust/C/Go (`wit-bindgen`), .NET, ... |

La detección es por contenido: los primeros ocho bytes distinguen módulos core (versión 1) de componentes (versión 13, capa 1). La extensión del archivo da igual.

## Instalación

Instala la capa de runtime una vez y después instala invitados como siempre:

```bash
# Capa de runtime (opcional; los addons nativos funcionan sin ella)
xfetch install wasm
# o: xfetch layer install wasm
# o: xfetch layer install wasm --prebuilt / --source

# Desde un checkout local (compila con el manifiesto si hace falta)
xfetch plugin install ./plugins/wasm-pacman
xfetch effects install ./effects/wasm-matrix
xfetch extension install ./extensions/wasm-night-mode
xfetch command install ./commands/github
xfetch layer install ./layers/demo

# Artefacto precompilado desde una URL (pin SHA-256 recomendado)
xfetch plugin install https://example.com/releases/plugin.wasm --sha256 <64-hex-digest>
```

El instalador coloca el artefacto como `xfetch-<tipo>-<nombre>.wasm` junto a un manifiesto sidecar en `~/.config/xfetch/`. La capa `wasm` se instala desde un binario nativo prebuilt cuando hay uno publicado para el target del host, o se compila desde fuente con Cargo en caso contrario.

## Manifiesto

Las capacidades y los límites se declaran en un manifiesto JSON: sidecar (`<nombre>.json` junto al artefacto), sección embebida `xfetch:manifest`, o valores por defecto conservadores si no existe.

```json
{
  "manifest_version": 1,
  "name": "wasm-hello",
  "kind": "info_provider",
  "runtime": "core",
  "capabilities": {
    "http": { "allow": ["https://api.example.com/*"] },
    "exec": { "allow": ["pacman"], "env": ["PATH"] },
    "fs": [{ "host": "/proc", "guest": "/proc", "mode": "ro" }],
    "env": ["LANG"]
  },
  "limits": {
    "timeout_ms": 15000,
    "memory_mb": 64,
    "output_kb": 64,
    "host_call_kb": 256
  }
}
```

Los repositorios de origen usan `xfetch-plugin.json`, `xfetch-effect.json`, `xfetch-extension.json`, `xfetch-command.json` o `xfetch-layer.json` con el mismo esquema; el instalador lo copia junto al artefacto.

## Capacidades

Las capacidades se deniegan por defecto; un campo vacío o ausente deniega la operación.

| Capacidad | Campo | Semántica |
|-----------|-------|-----------|
| HTTP | `http.allow` | Patrones glob contra la URL completa. Las redirecciones se revisan en cada salto. |
| Procesos | `exec.allow` | Patrones sobre el nombre del programa. No hay shell y el entorno se limpia salvo los nombres permitidos. |
| Sistema de archivos | `fs` | Preopens WASI. Las cadenas montan en solo lectura; los objetos eligen `host`, `guest` y `mode` (`ro`/`rw`). |
| Entorno | `env` | Nombres de variables expuestos al invitado. |
| Argumentos | `args` | Si es true, el invitado recibe su nombre como `argv[0]`. |

Las operaciones `log` y `version` están siempre disponibles.

## Límites

| Campo | Por defecto | Significado |
|-------|-------------|-------------|
| `timeout_ms` | 30000 | Límite de tiempo; `timeout_secs` de la config lo sobrescribe. |
| `memory_mb` | 256 | Límite de memoria lineal. Los invitados de Python y Go necesitan margen. |
| `output_kb` | 4096 | Límite de la respuesta JSON. |
| `host_call_kb` | 4096 | Límite de una respuesta de host call. |

## Host calls

Los módulos core llaman a `xfetch.host_call` con una operación JSON; los componentes usan los imports tipados `fetch`, `exec`, `log` y `protocol-version`. Los módulos Rust pueden usar el crate `xfetch-guest-api`. La referencia completa está en el [repositorio de la capa wasm](https://github.com/xfetch-layers/wasm) (`docs/WASM.md` y su `README.md`).

## Herramientas

El comando `wasm` lo provee la capa opcional de runtime; sin ella el comando no está disponible y los addons wasm muestran un aviso de instalación.

```bash
xfetch install wasm
xfetch wasm inspect ./plugin.wasm                  # cabecera, manifiesto, capacidades
xfetch wasm inspect ./plugin.wasm --json           # el mismo informe en JSON
xfetch wasm run ./plugin.wasm --request '{"version":1,"kind":"info_provider"}'
xfetch wasm run ./plugin.wasm --request-file req.json --kind plugin --timeout 30
xfetch wasm wit                                    # contrato de componentes
```

`wasm run` acepta `--request` o `--request-file`, un `--kind` opcional (`plugin`, `effect`, `extension`, `command` o `layer`, por defecto `plugin`) y un `--timeout` en segundos que sobrescribe el límite del manifiesto. `wasm inspect` imprime el tipo resuelto, el manifiesto, las capacidades y los límites sin ejecutar al invitado; con `--json` imprime el mismo informe en JSON.

## Logs

Los logs de los invitados van a stderr; por defecto solo se muestran `warn` y `error`. Ajusta `XFETCH_WASM_LOG_LEVEL` a `off`, `error`, `warn`, `info` o `debug` para cambiar el umbral.

## Seguridad

Los invitados wasm no tienen autoridad ambiental: sin acceso a archivos, red, entorno o procesos salvo lo que permita el manifiesto, y con límites de tiempo, memoria y salida. Los plugins nativos conservan sus privilegios de proceso; elegir wasm es elegir el sandbox. La capa de runtime usa wasmtime/wasmtime-wasi 52.0.1, que cierran RUSTSEC-2026-0691, RUSTSEC-2026-0692 y RUSTSEC-2026-0693. Consulta `SECURITY.md` de la capa wasm para el límite de confianza completo.

## Ejemplos

| Invitado | Lenguaje | Formato | Repositorio |
|----------|----------|---------|-------------|
| `wasm-crypto` | Rust | Módulo core, HTTP | xfetch-cli/plugins |
| `wasm-ip-geo` | Python | Componente, HTTP | xfetch-cli/plugins |
| `wasm-pacman` | Go | Módulo core, exec | xfetch-cli/plugins |
| `wasm-proc` | C | Módulo core, filesystem | xfetch-cli/plugins |
| `wasm-matrix` | Rust | Efecto core | xfetch-cli/effects |
| `wasm-python-pulse` | Python | Efecto componente | xfetch-cli/effects |
| `wasm-night-mode` | Rust | Extensión core | xfetch-cli/extensions |
| `wasm-updates-footer` | Go | Extensión core | xfetch-cli/extensions |
| `wasm-lang-labels` | Python | Extensión componente | xfetch-cli/extensions |

Consulta [xfetch-layers/wasm docs/WASM.md](https://github.com/xfetch-layers/wasm/blob/main/docs/WASM.md) y su [README](https://github.com/xfetch-layers/wasm/blob/main/README.md) para la referencia completa del runtime, y la [documentación de xfetch-cli/api](https://github.com/xfetch-cli/api/tree/main/docs) para guías de autoría y notas del SDK.
