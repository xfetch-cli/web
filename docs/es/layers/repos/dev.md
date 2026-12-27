# Estructura del layer dev

## Un repositorio, una capa, varias features

`xfetch-layers/dev` es **una sola capa**. Se instala una vez:

```bash
xfetch layer install dev
```

y expone siete features para desarrolladores:

```bash
xfetch dev project [detect]
xfetch dev project doctor
xfetch dev tools [versions]
xfetch dev review doc <path> [--format ...]
xfetch dev release [check]
xfetch dev summary [--lines]
xfetch dev check [--list|--run]
xfetch dev tree [path]
```

Las features son módulos de un mismo crate. No son capas independientes y no
tienen entradas de catálogo independientes. Añadir una feature es actualizar la
misma capa `dev`. El estado de Git vive en la capa `git` independiente publicada
desde `xfetch-layers/git`; usá `xfetch git ...` para los comandos de
repositorio.

## Por qué este modelo

- Una instalación, una actualización, una versión.
- Parseo de argumentos, salida JSON, ayuda y tests compartidos.
- Sin ruido de catálogo: una entrada, `dev`.
- Los límites de cada feature quedan dentro de `src/features/`; la lógica pura de
  texto reutilizable vive en el crate externo `reviewers` y el escaneo/render de
  árboles en `dirrs`.
- La capa puede crecer sin multiplicar repositorios ni pasos de instalación.

## Arquitectura y patrón de diseño

La capa es un **monolito modular** pragmático organizado **feature-first**
(package-by-feature, no package-by-layer). Cada directorio de primer nivel bajo
`src/features/` es una rebanada vertical que es dueña de los comandos, el
parseo, la IO y la salida de un dominio de desarrollo. Añadir una feature añade
una rebanada; no añade un crate, un repositorio ni una entrada de catálogo.

Dentro de una rebanada el código sigue cuatro ideas:

1. **Fachada de módulo.** Una carpeta de feature expone una superficie chica y
   estable desde su `mod.rs`. El `mod.rs` de la feature posee la implementación
   de `Feature`, el dispatch de comandos y la ayuda de la feature. Las fachadas
   de grupo como `health/mod.rs` solo declaran submódulos y reexportan con
   `pub(crate) use` lo que otro código puede usar; los módulos de feature
   reexportan solo sus puntos de entrada curados.
2. **Una responsabilidad por módulo.** Cada subcomando vive en su propia carpeta
   con el nombre del comando (`doctor/`, `container/`, `check/`, ...), con
   módulos de soporte cortos dentro cuando hace falta (`detect.rs`, `render.rs`,
   `options.rs`). La validación pura de texto se delega a `reviewers`. Los
   helpers compartidos por comandos hermanos quedan junto a esas carpetas
   (`files.rs`, `paths.rs`); los helpers de toda la feature viven en la raíz de
   la feature (`walk.rs`, `format.rs`, `versions.rs`) en lugar de un `utils`
   cajón de sastre.
3. **Command pattern.** Cada feature implementa el trait interno `Feature`
   (`name`, `summary`, `run`, `describe`) y expone un `static FEATURE`. La
   función `execute` de la feature parsea el primer argumento y despacha al
   subcomando correspondiente; `describe` devuelve la metadata `LayerCommand`
   que usan el `--help` y el registro de la capa. La ayuda es progresiva:
   `xfetch dev --help` lista features, la ayuda de una feature lista sus
   comandos y la de un comando muestra solo su uso y opciones.
4. **Collect → model → render.** La colección de datos (filesystem, subprocesos
   acotados) está separada del parseo y de la presentación. Los comandos arman
   un modelo/DTO chico y lo renderizan como texto o JSON. Los parsers y
   validadores están aislados de la IO.

Convenciones:

- Los tests viven junto al módulo que prueban en archivos `tests.rs` hermanos
  declarados con `#[cfg(test)] mod tests;`. No se usan módulos de test inline.
- El texto de ayuda se separa por nivel en archivos `help.rs`:
  `features/help.rs` para la capa, `<feature>/help.rs` para una feature y
  `<command>/help.rs` para un comando.
- **El código queda libre de Markdown.** La documentación de features vive en
  `docs/en/features/<feature>.md` y `docs/es/features/<feature>.md`; no hay
  archivos `.md` bajo `src/`.
- **Un subcomando = una carpeta con su nombre.**
- Los límites y constantes viven en el módulo que los posee.
- `main.rs`, `layer.rs`, `registry.rs` y `feature.rs` se mantienen finos.
- `util/` se divide por incumbencia (`args`, `process`, `fs`, `toolchain`,
  `semver`) y se re-exporta mediante una fachada.

Esto no es un setup de ports-and-adapters ni de arquitectura limpia: es un
**monolito modular feature-first con fachadas de módulo y dispatch explícito de
comandos**, con código y documentación de features en árboles separados.

## Layout del repositorio

```text
dev/
├── Cargo.toml, Cargo.lock
├── xfetch-layer.json
├── index.json
├── xfetch-artifacts.json
├── README.md, CHANGELOG.md, LICENSE
├── .github/workflows/
│   ├── ci.yml
│   ├── security.yml
│   └── native-artifacts.yml
├── scripts/
│   ├── generate_catalog.py
│   ├── ci.sh
│   └── native-artifacts.sh
├── docs/
│   ├── README.md
│   ├── en/{01-overview,02-usage,03-feature-contracts,04-development,05-testing,06-release,07-troubleshooting}.md
│   ├── en/structure.md, en/structure/*.md
│   ├── en/features/{project,tools,review,release,summary,check,tree}.md
│   └── es/ (espejo en español: guías, estructura.md, features/)
└── src/
    ├── main.rs
    └── features/
        ├── mod.rs, feature.rs, layer.rs, registry.rs, help.rs
        ├── util/{args,fs,process,semver,toolchain}.rs
        ├── project/  (detect, health/*, hygiene/*, ecosystem/*, scripts/, languages/, frameworks/, walk.rs, format.rs)
        ├── tools/    (versions/, env/, paths/, toolchain/)
        ├── review/   (doc/, links/, hygiene/, imports/, lines/, manifest/, all/, shell/, changelog/, toc/, schema/, files.rs)
        ├── release/  (check/, semver/, notes/, versions.rs)
        ├── summary/
        ├── check/    (detect.rs, render.rs)
        └── tree/     (options.rs)
```

Cada carpeta de subcomando tiene `mod.rs`, `help.rs` y, cuando hay tests, un
`tests.rs` hermano. Los crates externos `reviewers` y `dirrs` viven en sus
propios repositorios y ciclos de release.

## Referencia de comandos

Convenciones compartidas por la capa:

- `xfetch dev --help` imprime la lista de features; `xfetch dev <feature> --help`
  imprime la ayuda de la feature; `xfetch dev <feature> <command> --help`
  imprime la ayuda del comando.
- Cada feature acepta `--json` donde un resultado estructurado es útil; los
  comandos soportan `-h`/`--help`.
- Las rutas se resuelven contra el working directory de la petición de capa
  (`cwd`).
- La salida humana va a stdout; los diagnósticos a stderr.
- Read-only y offline: no instala herramientas, no escribe archivos ni imprime
  secretos (incluidos valores de `.env`).
- Exit code `0` es éxito; `2` es entrada inválida o fallo de validación. Un
  `xfetch dev check --run` fallido también sale con `2`.
- Los recorridos de árbol se detienen a 50.000 archivos y profundidad 24,
  ignoran symlinks y saltan `.git`, `target`, `node_modules`, `.venv`, `venv`,
  `dist`, `build`, `.next`, `.cache`, `vendor`, `.tox`, `.mypy_cache`,
  `.pytest_cache` y `__pycache__`.

### `project`

```text
xfetch dev project [detect|project] [--json]
xfetch dev project doctor [--json]
xfetch dev project readme [--json]
xfetch dev project license [--json]
xfetch dev project editorconfig [--json]
xfetch dev project structure [--json]
xfetch dev project gitignore [--json]
xfetch dev project env [--json]
xfetch dev project todo [--json]
xfetch dev project scripts [path] [--json] [--type <list>] [--limit N] [--glyphs|--no-glyphs]
xfetch dev project languages [path] [--primary] [--json] [--limit N] [--glyphs|--no-glyphs]
xfetch dev project frameworks [path] [--primary] [--kind <list>] [--limit N] [--glyphs|--no-glyphs] [--json]
xfetch dev project size [--limit N] [--json]
xfetch dev project container [--json]
xfetch dev project workspace [--json]
xfetch dev project deps [--json]
xfetch dev project ci [--json]
```

Ejecutar `xfetch dev project` sin subcomando (o `project project`) ejecuta
`detect`; un argumento que empieza con `-` se reenvía a `detect`.

| Comando | Comportamiento / opciones | Claves JSON |
| --- | --- | --- |
| `detect` | Archivos marcadores, lenguajes detectados y gestores de paquetes. | `project`, `root`, `languages`, `managers`, `markers` |
| `doctor` | Agrega `readme`, `license`, `gitignore`, `editorconfig`, `ci`, `lockfile` y pins de toolchain. Siempre sale con `0`; `warnings` cuenta fallos/mismatches. | `project`, `root`, `languages`, `managers`, `warnings`, `checks[]` (`check`, `status`, `detail`), `toolchain[]` |
| `readme` | Chequea título, install, usage y license del README (obligatorios) y contributing/tests/badges (opcionales). Sale con `2` si es inválido. | `path`, `valid`, `checks{}` |
| `license` | Detecta el archivo de licencia y lo compara con el manifiesto; sale con `2` solo si ambos existen y difieren. | `license_file`, `detected`, `manifest`, `consistent`, `valid` |
| `editorconfig` | Valida estructura/valores de `.editorconfig`; si falta el archivo devuelve válido con nota. Sale con `2` si es inválido. | `path`, `valid`, `sections`, `errors[]`, `note` opcional |
| `structure` | Archivos esperados para el tipo de proyecto detectado. Sale con `2` si está incompleto. | `languages`, `checks[]` (`path`, `present`), `missing[]`, `complete` |
| `gitignore` | Sugiere patrones de `.gitignore` por ecosistema. Siempre sale con `0`. | `present`, `patterns`, `suggested[]` (`pattern`, `ecosystem`, `present`), `missing[]` |
| `env` | Compara claves entre `.env`, `.env.example` y `.env.sample`; nunca imprime valores. Orden de plantilla: `.env.example`, `.env.sample`, `.env`. Sale con `0` y una nota si no hay archivos env. | `template`, `files[]` (`path`, `keys`), `missing[]`, `extra[]`, `in_sync`, `note` opcional |
| `todo` | Escanea archivos de texto hasta 1 MiB buscando `TODO`, `FIXME`, `HACK`, `XXX`; máximo 500 coincidencias. | `scanned`, `matches`, `items[]` (`file`, `line`, `marker`, `text`) |
| `scripts` | Lista scripts por nombre/extensión/shebang. Opciones: `[path]`, `--type <list>` (alias: `shell`→`sh`, `powershell`/`pwsh`→`ps1`, `batch`/`cmd`→`bat`, etc.), `--limit N` (default 200, máx 500), `--glyphs` (on por defecto)/`--no-glyphs`. | `scanned`, `count`, `scripts[]` (`name`, `path`, `type`, `interpreter`, `glyph`) |
| `languages` | Cuenta archivos, bytes y líneas por lenguaje. Opciones: `[path]`, `--primary`, `--limit N` (default 20, máx 64), `--glyphs`/`--no-glyphs`. | `scanned`, `count`, `total_files`, `total_bytes`, `total_lines`, `languages[]` (`name`, `key`, `glyph`, `files`, `bytes`, `lines`, `percent`) |
| `frameworks` | Detecta frameworks desde manifiestos/archivos de config. Tipos: `frontend`, `backend`, `mobile`, `desktop`, `ml`, `ui`, `build`, `testing`. Opciones: `[path]`, `--primary`, `--kind <list>`, `--limit N` (default 20, máx 64), `--glyphs`/`--no-glyphs`. | `scanned`, `manifests`, `count`, `frameworks[]` (`name`, `key`, `kind`, `glyph`, `version`, `sources[]` con `path`, `kind`, `version`) |
| `size` | Archivos más grandes y directorios de primer nivel. `--limit N` (default 15) limita ambas listas. | `files`, `total_bytes`, `top_files[]` (`path`, `size_bytes`), `top_dirs[]` (`path`, `size_bytes`) |
| `container` | Detecta Dockerfiles (`stages`, `base_images`, `expose`, `user`, `has_cmd`), archivos Compose, devcontainer y `.dockerignore`. | `dockerfiles[]`, `compose[]`, `devcontainer`, `dockerignore` |
| `workspace` | Miembros del workspace Cargo, versiones y versiones duplicadas de dependencias. `Cargo.toml` malformado sale con `2`. | `is_workspace`, `members[]` (`path`, `name`, `version`), `duplicate_versions[]` (`name`, `versions`) |
| `deps` | Resume lockfiles: cargo, npm, pnpm, yarn, poetry, uv, pip, go, bundler, composer. | `managers[]` (`manager`, `file`, `entries`), `mixed` |
| `ci` | Detecta archivos de CI y extrae `name` y `triggers` de workflows de GitHub. | `files[]`, `workflows[]` (`path`, `name`, `triggers`) |

### `tools`

```text
xfetch dev tools [versions|list] [--json]
xfetch dev tools env [--json]
xfetch dev tools path [name...] [--json]
xfetch dev tools toolchain [--json]
```

`tools` sin subcomando ejecuta `versions`; `list` es alias de `versions`, y un
argumento que empieza con `-` se reenvía a `versions`. Cada subcomando acepta
`--json` y `-h`/`--help`.

| Comando | Comportamiento | Claves JSON |
| --- | --- | --- |
| `versions` / `list` | Ejecuta comandos de versión para `rustc`, `cargo`, `git`, `node`, `npm`, `pnpm`, `yarn`, `python3`, `pip3`, `go`, `java`, `docker`, `make`, `cmake`, `bun`, `deno`, `uv`, `rustup`, `terraform`, `kubectl`, `helm`, `podman`, `just`, `task` y `shellcheck`. Herramientas ausentes o que fallan son `not found` / `null`. | Objeto con clave por cada herramienta; valores string o `null`. |
| `env` | OS, arch, family, shell, terminal, locale, timezone, proveedor de CI, número de entradas de PATH y número de nombres de variables secretas (nombres/valores nunca se imprimen). Detección de CI: `github`, `gitlab`, `circleci`, `travis`, `jenkins`, `buildkite`, `azure`, `drone`, `unknown`, `local`. | `os`, `arch`, `family`, `shell`, `terminal`, `lang`, `lc_all`, `timezone`, `ci`, `path_entries`, `secret_env_vars` |
| `path [name...]` | Localiza ejecutables pedidos (default: todas las herramientas de versions) en `PATH` y reporta duplicados. Siempre sale con `0` salvo uso inválido. | `tools[]` (`name`, `paths`, `duplicate`), `duplicates` |
| `toolchain` | Compara pins de `rust-toolchain.toml`, `rust-toolchain`, `.nvmrc`, `.node-version`, `.python-version`, `.ruby-version`, `.tool-versions`, `go.mod` y `package.json` `engines.node` con las herramientas instaladas. Los mismatches igual salen con `0`. | `pins`, `mismatches`, `toolchain[]` (`tool`, `expected`, `source`, `installed`, `matches`) |

### `review`

```text
xfetch dev review doc <path> [--all] [--format auto|<format>] [--json] [--line]
xfetch dev review links <path> [--all] [--json]
xfetch dev review hygiene <path> [--max-line N] [--json]
xfetch dev review file-hygiene <path> [--max-line N] [--json]
xfetch dev review imports <path> [--all] [--json]
xfetch dev review lines <path> [--language <list>] [--total] [--json] [--limit N]
xfetch dev review lines --all [--language <list>] [--total] [--json] [--limit N]
xfetch dev review manifest [path] [--json]
xfetch dev review all <path> [--json] [--line]
xfetch dev review shell <path>... [--shell bash|sh|zsh] [--shellcheck] [--json]
xfetch dev review changelog [path] [--json]
xfetch dev review toc <path> [--check] [--json]
xfetch dev review schema check <doc> --schema <file> [--json]
```

Ejecutar `xfetch dev review` sin comando es un error de uso. Cada subcomando
acepta `--json` y `-h`/`--help`, y sale con `2` ante fallos de validación,
errores de argumentos y errores de acceso a archivos. Los archivos se limitan a
4 MiB salvo límites menores documentados y deben ser UTF-8 válido; los BOM se
ignoran. Nada se modifica y solo `review shell` arranca un programa externo.

| Comando | Opciones y comportamiento | Claves JSON |
| --- | --- | --- |
| `doc` | Valida un documento o, con directorio, requiere `--all` o formato explícito. `--format auto|<format>` soporta 38 formatos: `openapi`, `asyncapi`, `jsonschema`, `json`, `jsonc`, `json5`, `jsonl`, `toml`, `yaml`, `md`, `svg`, `xml`, `ini`, `properties`, `env`, `csv`, `tsv`, `hcl`, `kdl`, `graphql`, `sql`, `proto`, `html`, `rst`, `adoc`, `org`, `tex`, `typ`, `text`, `po`, `bib`, `diff`, `srt`, `vtt`, `ics`, `css`, `dockerfile`, `ron`. `auto` detecta por nombre/extensión (`Dockerfile`, `openapi.yaml`, `asyncapi.yaml`, `*.schema.json`, `.env`, `.editorconfig`, `Cargo.lock`). Los recorridos de directorio permiten 500 archivos y profundidad 12, saltando `.git`, `target`, `node_modules`, `vendor`. `--all` infiere el formato de cada archivo y prefija los resultados con la ruta. `--line` agrega contexto de fuente y un array `diagnostics` (`message`, `line`, `source`, `context[]` con `line`, `text`). | `path`, `format`, `valid`, `errors[]`; con `--line`: `diagnostics[]` |
| `links` | Chequea enlaces relativos y `#anclas` en Markdown, HTML, CSS, SVG/XML, reStructuredText, AsciiDoc, Org, TeX, Typst, BibTeX, Protobuf, documentos estructurados JSON/YAML e iCalendar. Las URLs externas se ignoran. `--all` imprime cada enlace como `file:line target (status)` con estado `ok`, `external`, `missing file` o `missing anchor`. Límites: 500 archivos, profundidad 12, 5.000 enlaces. | `files`, `links`, `broken[]` (`file`, `line`, `link`, `reason`); con `--all`: `valid`, `entries[]` (`file`, `line`, `link`, `status`) |
| `hygiene` / `file-hygiene` | Chequea BOM, CRLF, espacios finales, líneas largas y newline final ausente. `--max-line N` por defecto 120. Archivos binarios/no UTF-8 se saltan en directorios; un archivo explícito inválido es error. | Archivo: `path`, `max_line`, `valid`, `issues[]` (`line`, `kind`, `message`). Directorio: `path`, `max_line`, `valid`, `files`, `invalid`, `issues`, `results[]` (`path`, `valid`, `issues[]`). Tipos: `bom`, `crlf`, `trailing-whitespace`, `long-line`, `missing-final-newline`. |
| `imports` | Chequea imports relativos en `.js`, `.jsx`, `.mjs`, `.cjs`, `.ts`, `.tsx`, `.mts`, `.cts`. Paquetes bare, `node:*`, URLs y alias son externos. `--all` lista cada import con estado `ok`, `external` o `missing`. Límites: 500 archivos, profundidad 12, 5.000 imports. | `files`, `imports`, `broken[]` (`file`, `line`, `import`, `kind`, `reason`); con `--all`: `valid`, `entries[]` (`file`, `line`, `import`, `kind`, `status`). `kind`: `import`, `export`, `require`, `dynamic`. |
| `lines` | Cuenta líneas de código/comentario/blank. `<path>` es archivo o directorio, o `--all` escanea el directorio actual (no combinable con path). `--language <list>` acepta claves separadas por coma, repetición y `--language=`. `--total` agrega totales agregados al texto. `--limit N` default 200 y se limita a 500. Archivos hasta 1 MiB dentro de un presupuesto de 64 MiB; binarios/UTF-8 inválido se saltan. | `scanned`, `count`, `code`, `comments`, `blank`, `files[]` (`path`, `code`, `comments`, `blank`) |
| `manifest` | Valida estructura y semver de `Cargo.toml` y `package.json`. Sin path chequea ambos en la raíz del proyecto (al menos uno debe existir). Sale con `2` si es inválido. | `valid`, `manifests[]` (`path`, `kind`, `valid`, `version`, `errors`) |
| `all` | Ejecuta `review doc --all` y `review links --all` sobre el mismo path; se acepta `review --all <path>`. Sale con `2` si algún documento es inválido o algún enlace está roto. | `valid`, `documents`, `links` |
| `shell` | Chequea sintaxis de `.sh`, `.bash`, `.zsh` y archivos con shebang con `<shell> -n` (default `bash`; también `sh`, `zsh`) o `shellcheck` con `--shellcheck`. Máximo 200 archivos; 96 KiB de salida capturada. Nada se ejecuta. | `files`, `invalid`, `results[]` (`path`, `valid`, `error`) |
| `changelog` | Valida forma Keep a Changelog: título, secciones `Unreleased`/versión, fechas y grupos permitidos (`Added`, `Changed`, `Deprecated`, `Removed`, `Fixed`, `Security`). Path default `CHANGELOG.md`, límite 256 KiB. | `path`, `valid`, `versions[]` (`version`, `date`), `errors[]` |
| `toc` | Imprime un índice Markdown o, con `--check`, verifica enlaces `#ancla` del mismo archivo. Límite 4 MiB. | Sin check: `path`, `headings[]` (`level`, `text`, `slug`), `toc`; con `--check`: `path`, `headings`, `missing_anchors[]` |
| `schema check` | Valida JSON estricto contra un subconjunto de JSON Schema en JSON o YAML: `type`, `required`, `properties`, `additionalProperties` (incluido `false` sin `properties`), `items`, `enum`, `const`, `minLength`, `maxLength`, `minimum`, `maximum` y schemas booleanos. Ambos archivos hasta 4 MiB. | `document`, `schema`, `valid`, `errors[]` |

### `release`

```text
xfetch dev release [check] [--json]
xfetch dev release semver [version] [--json]
xfetch dev release notes [version] [--path <file>] [--json]
```

Ejecutar `xfetch dev release` sin subcomando o con un `-` inicial corre `check`.
Todos los comandos aceptan `--json`; argumentos desconocidos salen con `2`.

| Comando | Comportamiento | Claves JSON |
| --- | --- | --- |
| `check` | Compara versiones en `Cargo.toml` (`package.version`), `xfetch-layer.json` (`version`), `index.json` (`entries[0].version`) y `CHANGELOG.md`. Chequeos: `cargo version`, `layer manifest`, `index version`, `version consistency`, `semver`, `changelog` (estado `ok`/`warn`). Manifiestos ausentes o mismatches fallan con `2`; una entrada faltante en changelog es warning. Nunca commitea, tagea ni publica. | `version`, `valid`, `checks[]` (`check`, `status`, `detail`) |
| `semver [version]` | Valida una versión explícita (`source: "argument"`) o todas las versiones de los manifiestos. Acepta `v` inicial opcional, `major.minor.patch`, `-prerelease` y `+build` opcionales. Valores inválidos salen con `2`. | `valid`, `invalid`, `versions[]` (`source`, `version`, `valid`) |
| `notes [version]` | Extrae el cuerpo de una sección del changelog (versión default: versión del proyecto; path default: `CHANGELOG.md`). Sección ausente sale con `2`. | `path`, `version`, `found`, `notes` |

Los chequeos de limpieza Git y tag de release viven en la capa `git`:
`xfetch git release <version>`.

### `summary`

```text
xfetch dev summary [--lines] [--json]
```

Combina la detección de proyecto con las versiones de `rustc`, `cargo`, `node`,
`python3`, `go` y `docker`. `--lines` también recorre el proyecto y agrega
conteos de líneas. El estado Git no se incluye. Herramientas ausentes son
`not found` en texto y `null` en JSON. Argumentos desconocidos salen con `2`.

Claves JSON: `project` (`project`, `root`, `languages`, `managers`, `markers`),
`tools` (claves `rustc`, `cargo`, `node`, `python3`, `go`, `docker`) y, con
`--lines`, `lines` (`code`, `comments`, `blank`).

### `check`

```text
xfetch dev check [--list] [--run] [--json]
```

`--list` (default) reporta comandos detectados sin ejecutarlos; `--run` ejecuta
cada comando detectado cuyo programa esté disponible en `PATH`. Gana el último
de `--list`/`--run`. La salida se limita a 96 KiB; nada se instala.

| Marcador de proyecto | Comandos detectados |
| --- | --- |
| `Cargo.toml` | `cargo fmt --all -- --check`, `cargo clippy --all-targets -- -D warnings`, `cargo test` |
| `package.json` con `scripts` | `lint`, `typecheck`, `test`, `build` si existen, ejecutados como `<manager> run <script>` (`pnpm-lock.yaml`→`pnpm`, `yarn.lock`→`yarn`, `bun.lockb`/`bun.lock`→`bun`, si no `npm`) |
| `pyproject.toml` con `[tool.ruff]` / `[tool.pytest]` | `ruff check .` / `pytest` |
| `Makefile` con target `check:` | `make check` |
| `go.mod` | `gofmt -l .`, `go vet ./...`, `go test ./...` |
| `Justfile`/`justfile`/`.justfile` con `check` | `just check` |
| `Taskfile.yml`/`.yaml` o `taskfile.yml`/`.yaml` con `check` | `task check` |
| `build.gradle` / `build.gradle.kts` | `gradle check` |
| `pom.xml` | `mvn test` |
| `CMakeLists.txt` con `build/CMakeCache.txt` | `cmake --build build` |

Cada entrada tiene `label`, `program`, `args`, `available`; `--run` agrega `ran`,
`success` y, cuando no está vacío, `stderr`. Forma JSON: `{"commands": [...]}`.
Sale con `0` al reportar o si todos los comandos ejecutados tienen éxito; `2` si
`--run` tiene algún fallo.

### `tree`

```text
xfetch dev tree [path] [--limit N] [--hidden] [--dirs-only] [--size] [--metadata] [--stats] [--glyphs|--no-glyphs|--ascii] [--json]
```

| Opción | Default | Comportamiento |
| --- | --- | --- |
| `[path]` | raíz del proyecto | Directorio a escanear; path ausente o no-directorio sale con `2` |
| `--limit N` | `500` | Limita entradas (máx 1000); no hay flag de profundidad, profundidad de seguridad 64 |
| `--hidden`, `-a` | off | Incluye nombres con punto y flags ocultos de plataforma |
| `--dirs-only`, `-d` | off | Solo directorios |
| `--size` | off | Tamaños de archivo y de directorio recursivo |
| `--metadata` | off | Metadata portable para raíz y entradas (`len`, `readonly`, `modified`, `accessed`, `created`) |
| `--stats` | off | Totales de archivos/directorios/symlinks/bytes |
| `--glyphs` / `--no-glyphs` / `--ascii` | glyphs on | Conectores Unicode vs ASCII |
| `--json` | off | Salida JSON |

Las entradas se ordenan por nombre; los directorios pesados (`.git`, `target`,
`node_modules`, ...) siempre se saltan; los symlinks se muestran como
`name -> target` y no se siguen. Errores de recorrido no fatales se exponen en
JSON y en un bloque `errors:` de texto. Claves JSON: `path`, `entries`,
`truncated`, `tree[]` (`name`, `path`, `kind`, `children[]`, `size`, `target`,
`metadata` opcionales), `errors[]` (`path`, `kind`, `message`), `stats`
opcional (`files`, `directories`, `symlinks`, `bytes`) y `metadata`. El escaneo,
metadata, stats, modelo de árbol y render de texto se delegan a `dirrs`.

## Convenciones de salida JSON

Los comandos estructurados imprimen un objeto JSON con claves estables y sin
progreso en stdout. Los diagnósticos van a stderr para poder pipear directo a `jq`.
Ejemplo de reporte de validación:

```json
{
  "path": "README.md",
  "format": "md",
  "valid": false,
  "errors": ["line 2: unclosed fenced code block"]
}
```

El JSON de `tools` tiene clave por nombre de herramienta; las ausentes usan
`null`. `summary` devuelve un objeto con `project` y `tools` (y `lines`
opcional).

## Hooks

`dev` anuncia un hook, `post_render`. Cuando se habilita en la config `layers`,
el hook agrega dos líneas al contenido renderizado: `code: <N>` y
`comments: <N>`, agregadas con el mismo escaneo `review lines --all` en la
raíz del `cwd` de la petición. `pre_fetch` es un no-op. El hook nunca hace
fallar un fetch; un directorio ilegible o ausente aporta conteos en cero.

```json
"layers": [
    { "layer": "dev", "hooks": ["post_render"] }
]
```

## Manifiesto de capa

`xfetch-layer.json` en la raíz del repositorio:

```json
{
  "manifest_version": 1,
  "name": "dev",
  "version": "0.1.0",
  "description": "Developer workflow toolkit for xfetch",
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

El directorio, el manifiesto, el nombre de instalación y el nombre del binario
usan `dev`: `xfetch-layer-dev`.

## Entrada de catálogo

`index.json` contiene exactamente una entrada:

```json
{
  "schema_version": 1,
  "catalog_version": "0.1.0",
  "entries": [
    {
      "name": "dev",
      "description": "Developer workflow toolkit for xfetch",
      "version": "0.1.0",
      "kind": "layer",
      "runtime": "native",
      "path": ".",
      "install": "dev",
      "sdk_version": "0.3.3",
      "min_xfetch_version": "1.0.5"
    }
  ]
}
```

`path` es `.` porque la raíz del repositorio es el source de la capa. Generalo
con:

```bash
python3 scripts/generate_catalog.py
python3 scripts/generate_catalog.py --check
```

`xfetch-artifacts.json` lista la URL y el SHA-256 del binario nativo prebuilt por
target; lo actualiza el workflow `Native artifacts` en `main`, no se edita a
mano.

## Dependencias

Las builds de producción y release resuelven todas las dependencias desde
crates.io:

```toml
[dependencies]
xfetch-layer-api = "0.3.3"
reviewers = "0.1.3"
dirrs = "0.1.1"
```

- `reviewers` ([rscluster/reviewers](https://github.com/rscluster/reviewers))
  posee los chequeos puros de texto: validadores de formatos (38 formatos),
  extracción de enlaces y anclas, conteo de líneas, imports, validación de JSON
  Schema, validación/notas de changelog, validación de EditorConfig, higiene de
  archivos, extracción de claves dotenv y semver.
- `dirrs` ([rscluster/dirrs](https://github.com/rscluster/dirrs)) posee el
  escaneo de directorios, modelo de árbol, metadata, stats y render de texto.

Durante el desarrollo local multi-repo, un `.cargo/config.toml` gitignored
opcional puede parchear temporalmente estos crates a checkouts locales del
workspace; las rutas dependen de tu layout. No commitees overrides locales:
producción, CI y releases de catálogo deben usar las versiones de crates.io.

## Validación e instalación local

```bash
bash scripts/ci.sh
```

La CI ejecuta:

```bash
cargo fmt --all -- --check
cargo clippy --all-targets -- -D warnings
cargo test
python3 scripts/generate_catalog.py --check
python3 -m json.tool index.json
# chequeos de schema/kind/artifacts de xfetch-artifacts.json
cargo audit   # cuando cargo-audit está instalado
```

La instalación local usa el working tree:

```bash
cargo build
xfetch layer install .
xfetch dev summary
```

Una instalación de catálogo por nombre usa el contenido commiteado del
repositorio (y un binario prebuilt publicado si existe); `--source` compila
desde source. `XFETCH_LAYER_REPO` y `XFETCH_LAYER_INDEX` pueden apuntar a un fork
o catálogo local para pruebas.

## Añadir una feature

1. Creá `src/features/<name>/mod.rs` con su implementación de `Feature` y
   `static FEATURE`, más `help.rs` y un `tests.rs` hermano cuando haga falta.
   Cada subcomando tiene su propia carpeta con `mod.rs`, `help.rs` y `tests.rs`
   opcional.
2. Agregá `<name>` a `declare_features!` en `src/features/mod.rs`.
3. Agregá documentación de referencia en ambos idiomas en
   `docs/en/features/<name>.md` y `docs/es/features/<name>.md`, y enlazala desde
   `README.md`, `docs/README.md` y las guías de estructura.
4. Agregá tests y ejecutá `bash scripts/ci.sh`.

No edites `src/main.rs`, `src/features/layer.rs` ni `src/features/registry.rs`
para una feature de comando normal. No agregues una entrada de catálogo ni
separes la feature en otro repositorio salvo que deje de ser una feature de
desarrollo. Contratos de feature: aceptar `--help` en cada nivel, soportar
`--json`, mantener stdout para resultados y stderr para diagnósticos, devolver
exit `2` en fallos de validación, acotar lecturas y salida de subprocesos, evitar
la red y nunca imprimir secretos (incluidos valores de `.env`).

## Pruebas y release

- Los tests unitarios viven en archivos `tests.rs` hermanos y cubren orquestación
  de features, validadores, jerarquía de ayuda, alias, recorrido de directorios,
  `--all`, `--line`, conteo de líneas, imports, diff de claves env, salida de
  tree y paridad de catálogo.
- `.github/workflows/ci.yml` ejecuta la CI local en Linux, construye `--release`
  en pushes a `main` y crea el tag/release `vX.Y.Z` cuando la versión es nueva.
  `.github/workflows/security.yml` ejecuta `cargo audit`.
- `.github/workflows/native-artifacts.yml` compila binarios crudos para
  `aarch64-apple-darwin`, `aarch64-unknown-linux-gnu`, `x86_64-apple-darwin`,
  `x86_64-pc-windows-msvc` y `x86_64-unknown-linux-gnu`, los publica como assets
  `xfetch-layer-dev-<target>` del release y actualiza `xfetch-artifacts.json`
  con URLs y digests SHA-256.
- Checklist de release: bump de `Cargo.toml` y `xfetch-layer.json`; actualizar
  `CHANGELOG.md`; regenerar `index.json`; ejecutar `scripts/ci.sh` y
  `xfetch dev release check`/`semver`; commitear y pushear/mergear a `main`;
  verificar `xfetch git release <version>`; confirmar la ruta `dev` en
  `xfetch-layers/catalog`.
- Versionado: semver; nueva feature/comando sube minor, los fixes suben patch;
  mantené `sdk_version` `0.3.3` y `min_xfetch_version` `1.0.5` exactos;
  publicá la misma capa con nueva versión, nunca una entrada de catálogo nueva.

## Límites y candidatas

- `git`: la inspección de estado Git y chequeos específicos de Git (limpieza de
  release, tags, conflictos, historial, reglas de ignore) viven en la capa `git`
  separada; ni `dev` ni `reviewers` los realizan.
- `security`: recolección de inventario, firma/verificación OpenSSH, comparación
  de reportes, metadata de archivos, hashing, generación de manifiestos, escaneo
  de secretos y manejo de claves SSH viven en la capa `security`. `dev` puede
  apuntar a archivos pero no debe exponer secretos, hashear ni firmar artefactos
  ni reportar metadata de seguridad.
- `net`: la monitorización de red local vive en la capa `net` separada.
- Candidatas restantes read-only y offline (no implementadas): `xfetch dev
  project tasks` (inventario de tareas de package/Make/just/Task/Cargo), `xfetch
  dev tools doctor` (requisitos de CI vs herramientas instaladas), `xfetch dev
  project ports` (`EXPOSE`/puertos Compose) y `xfetch dev ci explain` (jobs,
  matrix y triggers de workflows). Candidatas listadas antes como env, scripts,
  languages, hygiene, release notes y tree ya están implementadas.
