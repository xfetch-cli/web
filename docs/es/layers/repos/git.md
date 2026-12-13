# Estructura de la capa git

## Un repositorio, una capa

`xfetch-layers/git` publica **una capa** llamada `git`. Se instala una vez:

```bash
xfetch layer install git --repo https://github.com/xfetch-layers/git.git
```

y expone el comando top-level:

```bash
xfetch git [status|branch|tags|conflicts|since|stash|changelog|diffstat|contributors|commit|hooks|tracked-ignored|ignore|large|binary|worktrees|submodules]
```

El repositorio, la capa y el comando comparten el nombre `git`:

- repositorio: `xfetch-layers/git`
- nombre de capa: `git`
- binario instalado: `xfetch-layer-git`
- comando: `xfetch git ...`

El core resuelve el primer token como nombre de capa, así que una capa solo
puede exponer un comando top-level. `xfetch git` existe porque este repositorio
publica una capa llamada `git`, no porque se haya renombrado `dev`.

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

1. **Fachada de módulo.** `git/mod.rs` expone una superficie chica: el
   `GitFeature`, el string de uso, la metadata de comandos y `execute`. Los
   submódulos quedan privados para que los refactors sean locales.
2. **Una responsabilidad por módulo.** `context/` posee el runner de git y el
   modelo del repositorio; `state/` posee status/branch/tags/conflicts;
   `history/` posee since/stash/changelog/diffstat/contributors; `workflow/`
   posee commit/hooks; `hygiene/` posee tracked-ignored/ignore/large/binary; y
   `workspace/` posee worktrees/submodules.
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
- `util/` se divide por incumbencia (`fs`, `semver`) y se re-exporta mediante
  una fachada.

## Layout del repositorio

```text
git/
├── Cargo.toml
├── Cargo.lock
├── xfetch-layer.json
├── index.json
├── README.md
├── CHANGELOG.md
├── .gitignore
├── .github/workflows/ci.yml
├── scripts/
│   ├── generate_catalog.py
│   └── ci.sh
├── docs/
│   ├── README.md
│   ├── en/structure.md
│   └── es/estructura.md
└── src/
    ├── main.rs
    └── features/
        ├── mod.rs
        ├── feature.rs
        ├── layer.rs
        ├── util/
        │   ├── mod.rs
        │   ├── fs.rs
        │   └── semver.rs
        └── git/
            ├── mod.rs
            ├── README.md
            ├── context/
            │   ├── mod.rs
            │   ├── git.rs
            │   ├── status.rs
            │   ├── info.rs
            │   └── refs.rs
            ├── state/mod.rs
            ├── history/mod.rs
            ├── workflow/mod.rs
            ├── hygiene/mod.rs
            └── workspace/mod.rs
```

### `src/main.rs`

El punto de entrada solo llama a `features::run()`.

### `src/features/`

- `feature.rs` define el trait interno `Feature`.
- `layer.rs` lee `LayerRequest`, maneja `command`, `describe`, `pre_fetch` y
  `post_render`, invoca la feature git y escribe un `LayerResponse`.
- `git/mod.rs` despacha subcomandos y posee la ayuda y metadata de la feature.
- `util/` contiene resolución de rutas, tiempo y helpers de semver.

## Superficie de comandos

| Comando | Propósito |
| --- | --- |
| `xfetch git` / `status` | Repositorio, rama, commit, estado y upstream |
| `branch` | Ramas locales con upstream, ahead/behind y marcadores |
| `tags` | Tags, último tag y commits desde entonces |
| `conflicts` | Archivos con conflictos de merge sin resolver |
| `since [ref]` | Commits, archivos y autores desde una referencia |
| `stash` | Entradas de stash |
| `changelog` | Borrador de changelog desde commits convencionales |
| `diffstat [ref]` | Archivos y líneas cambiadas desde un ref o el working tree |
| `contributors` | Autores principales por cantidad de commits |
| `commit <msg>` | Valida un mensaje de commit |
| `hooks` | Hooks de git y su estado |
| `tracked-ignored` | Archivos trackeados que matchean `.gitignore` |
| `ignore <path>` | Explica qué regla de `.gitignore` matchea un path |
| `large` | Archivos trackeados más grandes |
| `binary` | Archivos binarios trackeados |
| `worktrees` | Worktrees, ramas y estado |
| `submodules` | Submódulos y su estado |

Todos aceptan `--json`. Los errores de validación salen con código `2`.

## Referencia de comandos

Todos los comandos aceptan `-h`/`--help` y `--json`. Se ejecutan localmente
desde el directorio de trabajo del `LayerRequest`; ninguno escribe en el
repositorio, instala hooks, cambia configuración ni usa la red. Las listas
largas están acotadas. La ausencia de upstream es `none` en texto y `null` en
JSON.

| Comando | Opciones | Claves JSON |
| --- | --- | --- |
| `status` | `--json`, `--short` | `repo`, `root`, `branch`, `commit`, `subject`, `dirty`, `staged`, `modified`, `untracked`, `conflicted`, `upstream`, `ahead`, `behind` |
| `branch` | `--json` | `current`, `default`, `count`, `branches[]` (`name`, `current`, `default`, `upstream`, `ahead`, `behind`, `merged`, `stale`, `last_commit_unix`) |
| `tags` | `--json` | `count`, `latest`, `commits_since_latest`, `tags[]` (`name`, `commit`, `created_unix`, `semver`) |
| `conflicts` | `--json` | `count`, `files[]` |
| `since [ref]` | `--json` | `from`, `range`, `commits`, `files_changed`, `authors[]` |
| `stash` | `--json` | `count`, `entries[]` (`ref`, `message`, `date`) |
| `changelog` | `--since <ref>`, `--json` | `from`, `range`, `commits`, `groups` (feat, fix, docs, style, refactor, perf, test, build, ci, chore, revert, other) |
| `diffstat [ref]` | `--limit N`, `--json` | `range`, `files_changed`, `additions`, `deletions`, `binary`, `files[]` |
| `contributors` | `--since <ref>`, `--limit N`, `--json` | `range`, `count`, `authors[]` (`author`, `commits`) |
| `commit <message>` | `--free`, `--json` | `valid`, `message`, `errors[]` |
| `hooks` | `--json` | `hooks_dir`, `custom_hooks_path`, `installed`, `available`, `hooks[]` (`name`, `installed`, `executable`, `sample`) |
| `tracked-ignored` | `--json` | `count`, `files[]` |
| `ignore <path>...` | `--json`, `--` | `checked`, `ignored`, `entries[]` (`path`, `ignored`, `rule`) |
| `large` | `--limit N`, `--threshold KiB`, `--json` | `tracked_files`, `threshold_bytes`, `total_bytes`, `files[]` (`path`, `size_bytes`) |
| `binary` | `--limit N`, `--json` | `count`, `scanned`, `files[]` (`path`, `size_bytes`) |
| `worktrees` | `--json` | `count`, `worktrees[]` (`path`, `head`, `branch`, `bare`, `detached`, `locked`, `lock_reason`, `prunable`) |
| `submodules` | `--json` | `count`, `submodules[]` (`path`, `commit`, `state`, `describe`) |

Por defecto, `since` usa el último tag y luego `HEAD~10`; `changelog` usa el
último tag y luego todo el historial; `diffstat` compara contra `HEAD` o el
árbol de trabajo sin ref; `large` muestra 20 archivos por encima de 512 KiB;
`binary` escanea como máximo 50 coincidencias; `contributors` lista los 20
autores principales salvo que `--limit` lo cambie.

`commit` valida Conventional Commits por defecto (tipo, scope opcional,
descripción, longitud y punto final) y `--free` solo aplica las reglas
estructurales. `ignore` trata las rutas después de `--` de forma literal.
`worktrees` y `submodules` informan el estado sin red ni checkouts.

## Comportamiento

- Ejecuta `git` desde el working directory del request.
- `status` falla fuera de un repositorio git; los comandos que no pueden correr
  devuelven un resultado vacío.
- Solo lectura: no commitea, no instala hooks, no usa red ni imprime diffs.
- La salida está acotada; las listas largas se recortan.
- La falta de upstream se muestra como `none` en texto y `null` en JSON.

## Utilidades git candidatas

La primera tanda ya está implementada: `conflicts`, `diffstat`, `contributors`,
`ignore`, `worktrees` y `submodules`. Quedan estos agregados de solo lectura que
encajan en esta capa y no se solapan con `dev` ni `security`:

| Candidato | Comando | Notas |
| --- | --- | --- |
| Actividad | `xfetch git activity` | Conteo de commits por período del historial local. |
| Hotspots | `xfetch git hotspots` | Archivos modificados con más frecuencia. |
| LFS | `xfetch git lfs` | Archivos y punteros LFS, sin red. |
| Shallow | `xfetch git shallow` | Estado de clon shallow. |
| Sparse checkout | `xfetch git sparse` | Estado de sparse-checkout. |

La capa `security` posee inventario, hashing, firma, secretos, metadata de
archivos y claves SSH. Esta capa no debe leer secretos ni reportar metadata de
seguridad.

## Manifest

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

## Validación

```bash
bash scripts/ci.sh
```

El script corre `cargo fmt --check`, `cargo clippy --all-targets -D warnings`,
`cargo test`, la verificación del catálogo y un chequeo de sintaxis JSON.
