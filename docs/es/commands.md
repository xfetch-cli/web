# Comandos addon

Los comandos addon añaden comandos CLI que se instalan y ejecutan a través de
xfetch. A diferencia de plugins, efectos, extensiones y capas, nunca tocan el
pipeline del fetch: el core envía un request JSON y lee líneas de texto plano.

## Instalar y ejecutar

Ambos comandos oficiales son invitados WebAssembly. El soporte WebAssembly no está enlazado en el binario del núcleo: instala primero la capa opcional `wasm` de `xfetch-layers/wasm` con `xfetch install wasm` (o `xfetch layer install wasm`); sin ella, los comandos wasm muestran un aviso de instalación. Los comandos nativos no la necesitan.

```bash
xfetch install wasm
xfetch command install github
xfetch command install confighunter
xfetch command list
xfetch command search github
xfetch command info github
xfetch command update github
xfetch command rollback github
xfetch command remove github

xfetch run github -- rust-lang/rust
xfetch run github -- https://github.com/rust-lang/rust
xfetch run confighunter list
xfetch run confighunter install cyberpunk
```

Las instalaciones remotas prefieren artefactos prebuilt publicados y verifican
su SHA-256 contra `artifact_url` + `sha256` en `xfetch-command.json`. Usa
`--source` para compilar, `--prebuilt` para exigir un artefacto, `--sha256 <64-hex-digest>`
para fijar un artefacto desde un canal independiente, y `--repo <url>` para
instalar desde un fork o mirror. `--offline` bloquea catálogo e instalaciones
remotas. El catálogo por defecto es
`https://raw.githubusercontent.com/xfetch-cli/commands/main/index.json`; la
forma unificada `xfetch addon command <action>` acepta las mismas acciones.

## Renderizar con el layout

La salida de un comando es texto plano, un campo por línea. Añade `--render`
para pasar las líneas por el layout y logo configurados:

```bash
xfetch run github --render -- rust-lang/rust
xfetch --layout right run github --render -- rust-lang/rust
xfetch --json run github -- rust-lang/rust
```

Con `--json`, el core envuelve la salida como
`{schema_version, command, args, lines}`.

## Comandos oficiales

### github

Muestra información de un repositorio de GitHub desde `owner/repo`, una URL de
GitHub o `git@github.com:owner/repo.git`: nombre completo, autor, lenguajes,
estrellas, forks, watchers, issues abiertas, licencia, actualización, URL y
descripción. Corre como WebAssembly core module en sandbox con acceso HTTP
limitado a `https://api.github.com/repos/*` y timeout de petición de 5 s dentro
de un límite de 15 s.

### confighunter

Lista, inspecciona e instala presets completos de `xfetch-cli/configs` (rama
predeterminada `main`):

```bash
xfetch run confighunter list [--branch <branch>]
xfetch run confighunter info <preset> [--branch <branch>]
xfetch run confighunter install <preset> [--branch <branch>] [--no-backup] [--no-progress]
```

`info` imprime el checklist de requisitos (plugins, extensiones, fuentes,
herramientas) y el README del preset. `install` descarga y verifica cada
archivo por SHA-256, decodifica imágenes base64, lo prepara en staging, hace
backup de los archivos reemplazados por defecto, escribe el config en
`~/.config/xfetch` e imprime el README del preset con el checklist de
requisitos. Solo tiene acceso de lectura/escritura a ese directorio y HTTP al
host raw de configs.

## Escribir un comando

Un comando addon es un ejecutable o invitado WebAssembly con un manifiesto
`xfetch-command.json`:

```json
{
  "manifest_version": 1,
  "name": "github",
  "version": "0.1.2",
  "description": "Show GitHub repository information",
  "kind": "command",
  "runtime": "core",
  "build": "cargo build --release --target wasm32-wasip1 -p xfetch-command-github",
  "artifact": "dist/github.wasm",
  "capabilities": {
    "http": { "allow": ["https://api.github.com/repos/*"] }
  },
  "limits": {
    "timeout_ms": 15000,
    "memory_mb": 64,
    "output_kb": 64,
    "host_call_kb": 256
  },
  "artifact_url": "https://github.com/xfetch-cli/commands/releases/download/<tag>/github.wasm",
  "sha256": "<digest-hex-64>"
}
```

- `runtime: "core"` compila a `wasm32-wasip1` y necesita la capa opcional `wasm`
  en runtime; los comandos nativos también se soportan y corren sin sandbox ni
  capa.
- Las capacidades son deny-by-default: declara solo hosts HTTP, programas,
  montajes de filesystem y variables de entorno necesarios.
- `artifact_url` y `sha256` son obligatorios para instalaciones prebuilt.

Request (stdin):

```json
{
  "version": 1,
  "kind": "command",
  "command": "github",
  "args": ["rust-lang/rust"],
  "cwd": "/home/user/project",
  "env": {}
}
```

Response (stdout): texto plano, un campo por línea. No hay envoltura JSON; el
core imprime las líneas tal cual. Usa stderr para diagnósticos y sal con código
distinto de cero ante error. Las peticiones admin `describe` añaden `operation: "describe"`
y un objeto `admin` opcional, e imprimen metadatos JSON con nombre, versión,
kind, descripción y usage. El crate `xfetch-command-api` responde esto
automáticamente en comandos Rust.

## Entorno y catálogos

| Variable | Efecto |
| --- | --- |
| `XFETCH_COMMAND_REPO` | Repositorio de instalación por defecto |
| `XFETCH_COMMAND_INDEX` | URL de catálogo o ruta local |
| `XFETCH_COMMAND_DEV_DIR` | Directorio de desarrollo adicional |

Ver el [Command SDK](https://github.com/xfetch-cli/api/blob/main/docs/command-sdk.md)
y el [repositorio de comandos](https://github.com/xfetch-cli/commands).

## Documentos relacionados

- [Plugins](plugins)
- [Efectos](effects)
- [Extensiones](extensions)
- [Capas](layers)
- [Invitados WebAssembly](wasm)
