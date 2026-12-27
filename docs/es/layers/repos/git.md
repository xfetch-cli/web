# Estructura de la capa git

## Un repositorio, una capa

`xfetch-layers/git` publica **una capa** llamada `git`. Se instala una vez
desde el catálogo de enrutamiento:

```bash
xfetch layer install git
```

y expone el comando top-level:

```bash
xfetch git [status|branch|tags|release|conflicts|since|stash|changelog|diffstat|contributors|commit|hooks|tracked-ignored|ignore|large|binary|worktrees|submodules|repo]
```

El repositorio, la capa y el comando comparten el nombre `git`:

- repositorio: `xfetch-layers/git`
- nombre de capa: `git`
- binario instalado: `xfetch-layer-git`
- comando: `xfetch git ...`

El core resuelve el primer token como nombre de capa, así que una capa solo
puede exponer un comando top-level. `xfetch git` existe porque este repositorio
publica una capa llamada `git`, no porque se haya renombrado `dev`. Un
repositorio sin binario prepublished compila desde el source commiteado en la
instalación de catálogo; usa `--source` para forzar build desde source o un
archivo de release verificado manualmente.

## Por qué este modelo

- Una instalación, una actualización y una versión para toda la superficie git.
- Sin el prefijo `dev` en cada invocación.
- Entry de catálogo y tren de release independientes.
- JSON, ayuda y tests compartidos dentro de un crate.
- La capa puede crecer en subcomandos git sin tocar el core.

## Arquitectura y patrón de diseño

El crate es un **monolito modular feature-first** pequeño. El dominio git es
una sola rebanada vertical bajo `src/features/git/`, dividida por
responsabilidad:

1. **Fachada de módulo.** `git/mod.rs` cablea el `GitFeature`, el string de uso
   y la re-exportación de comandos. `dispatch.rs` enruta subcomandos,
   `metadata.rs` posee la ayuda y metadata de comandos, y `classify.rs` mantiene
   el clasificador compartido de Conventional Commits. Los submódulos quedan
   privados para que los refactors sean locales.
2. **Una responsabilidad por comando.** `context/` posee el runner git acotado y
   el modelo del repositorio; los grupos de comandos (`state/`, `history/`,
   `workflow/`, `hygiene/`, `workspace/`, `remote/`) mantienen un archivo por
   comando más una fachada `mod.rs` fina. Los helpers compartidos viven en
   `util/` (`format`, `fs`, `semver`).
3. **Patrón comando.** `GitFeature` implementa el trait interno `Feature`
   (`name`, `summary`, `run`, `describe`) y expone un `static FEATURE`. El
   runner de capa lee `LayerRequest`, maneja `command`/`describe`/hooks y
   delega en la feature.
4. **Colectar → modelar → renderizar.** Los comandos ejecutan subprocesos git
   acotados, arman un modelo JSON chico y renderizan texto o `--json`. Los
   parsers y validadores están separados del IO.

Convenciones:

- Los tests viven junto al módulo que prueban en `#[cfg(test)] mod tests`.
- Los límites y constantes viven en el módulo que los posee.
- `main.rs`, `layer.rs` y `feature.rs` se mantienen finos.
- `git/mod.rs` se mantiene fino; `dispatch.rs` y `metadata.rs` poseen routing y
  ayuda.
- `util/` se divide por incumbencia (`format`, `fs`, `semver`) y se re-exporta
  mediante una fachada.
- El código queda libre de Markdown: la documentación vive bajo `docs/`.

Es un **monolito modular feature-first con fachadas de módulo y dispatch
explícito de comandos**, con la documentación de la feature en un árbol de docs
separado.

## Layout del repositorio

```text
git/
├── Cargo.toml, Cargo.lock
├── xfetch-layer.json
├── index.json
├── README.md, CHANGELOG.md, LICENSE, SECURITY.md
├── .github/
│   ├── dependabot.yml
│   └── workflows/{ci.yml,release.yml}
├── scripts/{generate_catalog.py,ci.sh}
├── docs/
│   ├── README.md
│   ├── en/ (guías, structure.md, features/git.md, structure/*.md)
│   └── es/ (guías, estructura.md, features/git.md, structure/*.md)
└── src/
    ├── main.rs
    └── features/
        ├── mod.rs, feature.rs, layer.rs
        ├── util/{format,fs,semver}.rs
        └── git/
            ├── mod.rs, dispatch.rs, metadata.rs, classify.rs
            ├── context/{git,status,info,refs}.rs
            ├── state/{status,branch,tags,release,conflicts}.rs
            ├── history/{since,stash,changelog,diffstat,contributors,shortlog}.rs
            ├── workflow/{commit,validate,hooks}.rs
            ├── hygiene/{tracked_ignored,ignore,large,binary,sniff}.rs
            ├── workspace/{worktrees,submodules}.rs
            └── remote/repo/{mod,args,config,fetch,logo,model,parse,render}.rs + logos/*.txt
```

## Referencia de comandos

Dispatch y comportamiento común:

- Sin subcomando ejecuta `status`.
- Cuando el primer argumento empieza con `-`, se reenvía a `status`, así
  funcionan `xfetch git --json` y `xfetch git --short`.
- `xfetch git --help` (`-h`, `help`) imprime la ayuda de la feature; cada
  comando tiene su propio `--help`.
- Cada comando acepta `--json` y `-h`/`--help`. Las opciones numéricas aceptan
  también su forma `--flag=value` donde se documenta (`--since=`, `--limit=`,
  `--threshold=`, `--gap=`, `--width=`).
- Opciones desconocidas, posicionales de más y números inválidos salen con `2`.
- Los comandos ejecutan `git` localmente desde el working directory de la
  petición de capa (`cwd`).
- La capa es read-only: sin commits, instalación de hooks, fetches, checkouts,
  impresión de diffs ni escrituras al repositorio. Todos los comandos son
  offline salvo `repo`, que hace peticiones read-only a la API de GitHub.
- Los resultados van a stdout; los diagnósticos a stderr. Exit `0` es éxito
  (incluidos conjuntos vacíos); `2` es uso inválido o fallo de validación. Dato
  ausente o upstream inexistente es `none` en texto y `null` en JSON. La salida
  es acotada y las listas largas tienen tope.

| Comando | Opciones | Claves JSON |
| --- | --- | --- |
| `status` | `--json`, `--short` | `repo`, `root`, `branch`, `commit`, `subject`, `dirty`, `staged`, `modified`, `untracked`, `conflicted`, `upstream`, `ahead`, `behind` |
| `branch` | `--json` | `current`, `default`, `count`, `branches[]` (`name`, `current`, `default`, `upstream`, `ahead`, `behind`, `merged`, `stale`, `last_commit_unix`) |
| `tags` | `--json` | `count`, `latest`, `commits_since_latest`, `tags[]` (`name`, `commit`, `created_unix`, `semver`) |
| `release <version>` | `--json` | `version`, `valid`, `clean`, `tag`, `checks[]` (`check`, `status`, `detail`) |
| `conflicts` | `--json` | `count`, `files[]` |
| `since [ref]` | `--json` | `from`, `range`, `commits`, `files_changed`, `authors[]` (`commits`, `author`) |
| `stash` | `--json` | `count`, `entries[]` (`ref`, `message`, `date`) |
| `changelog` | `--since <ref>` (o ref posicional), `--json` | `from`, `range`, `commits`, `groups` (objeto con clave por tipo; entradas con `hash`, `subject`, `author`) |
| `diffstat [ref]` | `--limit N` (default 20, clamp 1..=500), `--json` | `range`, `files_changed`, `additions`, `deletions`, `binary`, `files[]` (`path`, `additions`, `deletions`, `binary`) |
| `contributors` | `--since <ref>`, `--limit N` (default 20, clamp 1..=500), `--json` | `range`, `count`, `authors[]` (`commits`, `author`) |
| `commit <message>...` | `--free`, `--json` | `valid`, `message`, `errors[]` |
| `hooks` | `--json` | `hooks_dir`, `custom_hooks_path`, `installed`, `available`, `hooks[]` (`name`, `installed`, `executable`, `sample`) |
| `tracked-ignored` | `--json` | `count`, `files[]` |
| `ignore <path>...` | `--json`, `--` | `checked`, `ignored`, `entries[]` (`path`, `ignored`, `rule`) |
| `large` | `--limit N` (default 20), `--threshold <KiB>` (default 512), `--json` | `tracked_files`, `threshold_bytes`, `total_bytes`, `files[]` (`path`, `size_bytes`) |
| `binary` | `--limit N` (default 50), `--json` | `count`, `scanned`, `files[]` (`path`, `size_bytes`) |
| `worktrees` | `--json` | `count`, `worktrees[]` (`path`, `head`, `branch`, `bare`, `detached`, `locked`, `lock_reason`, `prunable`) |
| `submodules` | `--json` | `count`, `submodules[]` (`path`, `commit`, `state`, `describe`) |
| `repo <owner/repo|url>` | `--json`, `--logo`/`--no-logo`, `--glyphs`/`--no-glyphs`, `--gap N`, `--width N` | `repo`, `author`, `languages[]`, `stars`, `forks`, `watchers`, `open_issues`, `license`, `updated`, `url`, `description` |

### Detalles de comportamiento

- **`status`**: resuelve la raíz del repo (`git rev-parse --show-toplevel`),
  rama, último commit/asunto, conteos porcelain, upstream y ahead/behind. Falla
  con exit `2` fuera de un repo Git. `--short` imprime
  `repo@branch commit* upstream +ahead -behind` (`*` marca árbol sucio; upstream
  se omite si no hay).
- **`branch`**: lista hasta 200 ramas locales; la rama por defecto sale de
  `refs/remotes/origin/HEAD`, luego `main`, `master`, rama actual. `merged` se
  calcula contra la rama por defecto; `stale` es true para ramas no-default y no
  actuales cuyo último commit es de hace más de 30 días. Ahead/behind solo se
  calcula si hay upstream.
- **`tags`**: hasta 500 tags ordenados por fecha de creador más reciente, más el
  último tag y `commits_since_latest` (`<latest>..HEAD`, o `HEAD` sin tags;
  `null` si no se puede calcular). Tags no semver igual figuran con
  `semver: false`.
- **`release <version>`**: chequea que `git status --porcelain` esté vacío (`git
  clean`) y que exista el tag `v<version>` o `<version>` (`git tag`). Ambos usan
  estado `ok`/`warn`; `valid` requiere ambos. Sale con `0` si está limpio y
  tageado, `2` si no. Nunca crea tags.
- **`conflicts`**: `git diff --name-only --diff-filter=U -z`, tope 500 paths. Un
  resultado vacío es exitoso.
- **`since`**: la referencia por defecto es el último tag, luego `HEAD~10`
  cuando esa revisión existe, si no el commit raíz; rango `<ref>..HEAD`.
  Referencias inválidas salen con `2`; autores con tope 20.
- **`stash`**: lista entradas de `git stash list` sin diffs; una lista vacía o
  no disponible es exitosa.
- **`changelog`**: hasta 500 commits en el rango; sin `--since` usa el último
  tag y luego el historial completo (`range: HEAD`). Grupos: `feat`, `fix`,
  `docs`, `style`, `refactor`, `perf`, `test`, `build`, `ci`, `chore`,
  `revert` y `other`. El texto empieza con `# Changelog draft` y `Range:`.
- **`diffstat`**: con referencia compara `<ref>..HEAD`; sin ella compara el
  working tree contra `HEAD` (o el árbol vacío si `HEAD` no existe). Usa `git
  diff --numstat --no-renames -z`, tope 5.000 registros parseados, ordena por
  líneas cambiadas totales descendente. Entradas binarias usan `null` en
  additions/deletions y `binary: true`.
- **`contributors`**: `git shortlog -sn` sobre `<ref>..HEAD` con `--since`, si no
  `HEAD`.
- **`commit`**: une palabras posicionales con espacios simples; valida el asunto
  (no vacío, máximo 72 caracteres, sin punto final) y por defecto Conventional
  Commits (`feat`, `fix`, `docs`, `style`, `refactor`, `perf`, `test`, `build`,
  `ci`, `chore`, `revert`; scope opcional en minúsculas; descripción no vacía).
  `--free` chequea solo reglas estructurales. Nunca crea un commit; mensajes
  inválidos salen con `2`.
- **`hooks`**: chequea los 24 nombres estándar de hook en el hooks dir del repo
  o `core.hooksPath`; reporta `installed`, `executable` y `sample`
  (`<name>.sample`). Nunca instala ni modifica hooks.
- **`tracked-ignored`**: `git ls-files -ci --exclude-standard`, tope 500
  archivos.
- **`ignore <path>...`**: 1..=100 paths vía `git check-ignore -v --non-matching
  -- <paths>`; el exit `1` de `git check-ignore` se convierte en lista vacía con
  exit `0`. Usá `--` para paths que empiezan con `-`; las opciones van antes de
  `--`. Desactiva el quoting (`core.quotepath=false`) y normaliza separadores
  Windows.
- **`large`**: hasta 20.000 archivos trackeados desde `git ls-files -z`; coincide
  con archivos de tamaño >= `threshold * 1024`, ordenados por tamaño descendente
  y truncados a `--limit`; `total_bytes` suma todos los tamaños trackeados.
  Siempre sale con `0` salvo uso inválido.
- **`binary`**: escanea hasta 5.000 archivos trackeados; es binario si la
  extensión es `png`, `jpg`, `jpeg`, `gif`, `pdf`, `zip`, `gz`, `xz`, `zst`,
  `bz2`, `7z`, `exe`, `dll`, `so`, `dylib`, `wasm`, `class`, `jar`, `ico`,
  `woff`, `woff2`, `ttf`, `otf`, `mp3`, `mp4`, `mov`, `webm`, o si los primeros
  8.192 bytes contienen un NUL. `scanned` es la cantidad de archivos
  considerados (tope 5.000).
- **`worktrees`**: `git worktree list --porcelain -z`, tope 100; reporta path,
  head, branch (sin `refs/heads/`, `null` si detached), bare, detached, locked,
  lock reason, prunable. Offline; nunca crea, bloquea ni elimina worktrees.
- **`submodules`**: `git submodule status`, tope 500; mapa de estado:
  espacio=`initialized`, `-`=`uninitialized`, `+`=`modified`, `U`=`conflict`,
  otro=`unknown`; offline; nunca ejecuta `submodule update`.
- **`repo`**: acepta `owner/repo`, `https://github.com/owner/repo`,
  `http://github.com/owner/repo` o `git@github.com:owner/repo.git` (`.git`
  opcional se quita); los nombres owner/repo se validan (letras ASCII, dígitos,
  `.`, `_`, `-`; sin `-` inicial, `.` ni `..`). Envía peticiones HTTPS read-only
  a `api.github.com/repos/{owner}/{repo}` más `/languages` con timeout de 5 s,
  hasta 5 redirects, tope de respuesta 256 KiB y cabeceras JSON de GitHub.
  `GH_TOKEN`/`GITHUB_TOKEN` opcionalmente elevan el rate limit. Los lenguajes se
  ordenan por bytes descendente y luego nombre; un fallo de `/languages` degrada
  a lista vacía. El texto renderiza el logo half-block embebido del lenguaje
  predominante (24 lenguajes bajo `remote/repo/logos/*.txt`; lenguajes
  desconocidos usan logo fallback sin peticiones extra) junto a líneas de info.
  Opciones de layout: `--logo`/`--no-logo` (`XFETCH_GIT_LOGO`),
  `--glyphs`/`--no-glyphs` (`XFETCH_GIT_GLYPHS`), `--gap N`/`--gap=N` default 12
  máx 40 (`XFETCH_GIT_GAP`), `--width N` default `COLUMNS` u 80 con clamp
  40..=400 (`XFETCH_GIT_WIDTH`). Los booleanos de entorno aceptan
  `1`/`true`/`on`/`yes` y `0`/`false`/`off`/`no`. `--json` ignora las opciones
  de layout.

### Defaults y límites

| Comando | Default o tope |
| --- | --- |
| `branch` | Hasta 200 ramas locales; stale tras 30 días |
| `tags` | Hasta 500 tags |
| `release` | Exactamente una `<version>` no vacía; acepta tag `v<version>` o `<version>` |
| `conflicts` | Hasta 500 paths |
| `since` | Último tag, luego `HEAD~10` cuando existe, si no commit raíz; autores tope 20 |
| `stash` | Salida acotada |
| `changelog` | Último tag, luego historial completo; hasta 500 commits |
| `diffstat` | `--limit 20` (clamp 1..=500); hasta 5.000 registros parseados |
| `contributors` | `--limit 20` (clamp 1..=500) |
| `commit` | Asunto máximo 72 caracteres; sin punto final |
| `hooks` | 24 nombres estándar de hook |
| `tracked-ignored` | Hasta 500 archivos |
| `ignore` | 1..=100 paths |
| `large` | `--limit 20`, `--threshold 512` KiB; hasta 20.000 archivos trackeados |
| `binary` | `--limit 50`; hasta 5.000 archivos escaneados; primeros 8.192 bytes sniffed |
| `worktrees` | Hasta 100 worktrees |
| `submodules` | Hasta 500 submodules |
| `repo` | Timeout 5 s, 5 redirects, cuerpo 256 KiB; gap máx 40; width 40..=400 |

## Salida JSON

Todos los comandos emiten un objeto JSON con claves estables. Ejemplo:

```json
{
  "repo": "xfetch-layers/git",
  "branch": "main",
  "commit": "abc1234",
  "dirty": false,
  "upstream": "origin/main",
  "ahead": 0,
  "behind": 0
}
```

Los diagnósticos van a stderr, así el stdout JSON se puede pipear a `jq`. Un
upstream ausente o valor no disponible es `null` en JSON y `none` en texto.

## Manifiesto y entrada de catálogo

`xfetch-layer.json` en la raíz del repositorio:

```json
{
  "manifest_version": 1,
  "name": "git",
  "version": "0.2.0",
  "description": "Git repository state, history and hygiene for xfetch",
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

`index.json` contiene exactamente una entrada:

```json
{
  "schema_version": 1,
  "catalog_version": "0.1.0",
  "entries": [
    {
      "name": "git",
      "description": "Git repository state, history and hygiene for xfetch",
      "version": "0.2.0",
      "kind": "layer",
      "runtime": "native",
      "path": ".",
      "install": "git",
      "sdk_version": "0.3.3",
      "min_xfetch_version": "1.0.5"
    }
  ]
}
```

`path` es `.` porque la raíz del repositorio es el source de la capa;
`catalog_version` es la versión del documento de catálogo, independiente de la
versión de capa `0.2.0`. La versión de capa debe coincidir en `Cargo.toml`,
`xfetch-layer.json` e `index.json` (`entries[0].version`). Generá el índice con:

```bash
python3 scripts/generate_catalog.py
python3 scripts/generate_catalog.py --check
```

## Validación, desarrollo y release

CI local:

```bash
bash scripts/ci.sh
```

Ejecuta `cargo fmt --all -- --check`, `cargo clippy --all-targets -- -D warnings`,
`cargo test`, `python3 scripts/generate_catalog.py --check` y
`python3 -m json.tool index.json`.

La instalación local usa el working tree:

```bash
cargo build --release
xfetch layer install .
xfetch git --short
```

Una instalación de catálogo por nombre solo ve el contenido commiteado:

```bash
xfetch layer install git
```

Las builds de producción y release dependen de `xfetch-layer-api = "0.3.3"` de
crates.io; el desarrollo local puede usar temporalmente un `.cargo/config.toml`
gitignored con patch a un checkout de API. La CI hace el mismo patch desde un
checkout hermano de API y corre en pushes a `main` y PRs a `main`/`dev`;
Dependabot apunta a `dev` semanalmente.

Para añadir un comando: elegí un grupo de responsabilidad bajo `src/features/git/`
(`state`, `history`, `workflow`, `hygiene`, `workspace`, `remote`), reutilizá el
runner/modelo de `context`, registralo en `dispatch.rs`, `metadata.rs` y el
string de uso de `mod.rs`, agregá el archivo de comando y tests, actualizá la
documentación en ambos idiomas y ejecutá `bash scripts/ci.sh`. No edites
`main.rs`, `layer.rs` ni `feature.rs` para un comando normal, y no agregues un
crate ni una entrada de catálogo.

Checklist de release:

1. Bump de `version` en `Cargo.toml` y `xfetch-layer.json`.
2. Regenerar `index.json`.
3. Actualizar `CHANGELOG.md`.
4. Ejecutar `bash scripts/ci.sh`.
5. Commitear los cambios de versión, changelog e índice.
6. Tagear el commit revisado en `main` (`vX.Y.Z`) y ejecutar el workflow manual
   `Build release artifacts` (`release.yml`, `workflow_dispatch`, solo en
   `main`). Valida que el tag coincida con las versiones de Cargo, manifiesto e
   índice, testea/compila con dependencias bloqueadas para
   `x86_64-unknown-linux-gnu`, `aarch64-apple-darwin` y
   `x86_64-pc-windows-msvc`, y sube
   `xfetch-layer-git-vX.Y.Z-<target>.tar.gz` más `.sha256` como artifacts de
   workflow. No hay sidecar `xfetch-artifacts.json`; adjuntá los archivos a un
   GitHub Release manualmente si querés, y las instalaciones de catálogo
   compilan desde source.
7. Verificar que la ruta resuelva con `xfetch layer install git` y
   opcionalmente chequear `xfetch git release <version>`.

Versionado: semver; un comando/cambio de comportamiento nuevo sube minor, los
fixes suben patch; mantené `sdk_version` `0.3.3` y `min_xfetch_version` `1.0.5`
exactos; nunca crees una entrada de catálogo nueva por un comando.

## Límites y candidatas

- `dev` posee proyecto/build/review/versiones; `git` posee la inspección Git
  incluida la limpieza de release y los tags.
- `security` posee inventario, hashing, firma, secretos, metadata de archivos y
  claves SSH; `git` no debe leer secretos ni reportar metadata de seguridad.
- `net` posee la monitorización de red local.
- Salvo la búsqueda explícita `repo` en GitHub, la capa nunca usa la red, así
  que los datos de tracking remoto son solo los que ya contiene el repo local.
- Comandos implementados: `conflicts`, `diffstat`, `contributors`, `ignore`,
  `worktrees`, `submodules`, `release` y `repo`. Candidatas read-only
  restantes: `activity` (commits por período), `hotspots` (archivos más
  cambiados), `lfs` (archivos/pointers LFS offline), `shallow` (estado de clon
  shallow) y `sparse` (estado sparse-checkout).
