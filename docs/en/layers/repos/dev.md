# Dev layer structure

## One repository, one layer, many features

`xfetch-layers/dev` is a **single layer**. It is installed once:

```bash
xfetch layer install dev
```

and exposes seven developer features:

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

The features are modules in one crate. They are not independent layers and do
not have independent catalog entries. Adding a feature means updating the same
`dev` layer. Git state lives in the separate `git` layer published from
`xfetch-layers/git`; use `xfetch git ...` for repository commands.

## Why this model

- One install, one update, one version.
- Shared argument parsing, JSON output, help and tests.
- No catalog noise: one entry, `dev`.
- Feature boundaries stay inside `src/features/`; reusable pure text logic lives
  in the external `reviewers` crate and directory scanning/rendering in
  `dirrs`.
- The layer can grow without multiplying repositories or install steps.

## Architecture and design pattern

The layer is a pragmatic **modular monolith** organized **feature-first**
(package-by-feature, not package-by-layer). Each top-level directory under
`src/features/` is a vertical slice that owns the commands, parsing, IO and
output for one developer domain. Adding a feature adds a slice; it does not add
a crate, a repository or a catalog entry.

Inside a slice the code follows four ideas:

1. **Module façade.** A feature folder exposes a small, stable surface from its
   `mod.rs`. The feature `mod.rs` owns the `Feature` implementation, command
   dispatch and feature-level help. Group façades such as `health/mod.rs` only
   declare submodules and re-export items other code may use with
   `pub(crate) use`; feature modules re-export only their curated entry points.
2. **One responsibility per module.** Each subcommand lives in its own folder
   named after the command (`doctor/`, `container/`, `check/`, ...), with short
   support modules inside when needed (`detect.rs`, `render.rs`, `options.rs`).
   Pure text validation is delegated to `reviewers`. Helpers shared by sibling
   commands stay beside those folders (`files.rs`, `paths.rs`); helpers shared
   across the whole feature live at the feature root (`walk.rs`, `format.rs`,
   `versions.rs`) instead of a catch-all `utils` file.
3. **Command pattern.** Every feature implements the internal `Feature` trait
   (`name`, `summary`, `run`, `describe`) and exposes a `static FEATURE`. The
   feature `execute` function parses the first argument and dispatches to the
   matching subcommand; `describe` returns the `LayerCommand` metadata used for
   `--help` and the layer registry. Help is progressive: `xfetch dev --help`
   lists features, a feature help lists its commands and a command help lists
   only that command's usage and options.
4. **Collect → model → render.** Data collection (filesystem, bounded
   subprocesses) is separated from parsing and presentation. Commands build a
   small model/DTO and render it as text or JSON. Parsers and validators are
   isolated from IO.

Conventions:

- Tests are co-located in sibling `tests.rs` files declared with
  `#[cfg(test)] mod tests;`. Inline test modules are not used.
- Help text is separated per level in `help.rs` files: `features/help.rs` for
  the layer, `<feature>/help.rs` for a feature and `<command>/help.rs` for a
  command.
- **Code stays free of Markdown.** Feature documentation lives in
  `docs/en/features/<feature>.md` and `docs/es/features/<feature>.md`; no `.md`
  files live under `src/`.
- **One subcommand = one folder with its name.**
- Limits and constants live in the module that owns them.
- `main.rs`, `layer.rs`, `registry.rs` and `feature.rs` stay thin.
- `util/` is split by concern (`args`, `process`, `fs`, `toolchain`, `semver`)
  and re-exported through a façade.

This is not a ports-and-adapters or clean-architecture setup: it is a
**feature-first modular monolith with module façades and explicit command
dispatch**, with code and feature documentation kept in separate trees.

## Repository layout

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
│   └── es/ (mirror in Spanish: guías, estructura.md, features/)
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

Every subcommand folder has `mod.rs`, `help.rs` and, when tests exist, a
sibling `tests.rs`. The external crates `reviewers` and `dirrs` live in their
own repositories and release cycles.

## Command reference

Conventions shared by the layer:

- `xfetch dev --help` prints the feature list; `xfetch dev <feature> --help`
  prints feature help; `xfetch dev <feature> <command> --help` prints command
  help.
- Every feature accepts `--json` where a structured result is useful; commands
  support `-h`/`--help`.
- Paths resolve against the layer request working directory (`cwd`).
- Human-readable output goes to stdout; diagnostics go to stderr.
- Read-only and offline: no tool installation, file writes or secret output
  (including `.env` values).
- Exit code `0` is success; `2` is invalid input or a validation failure. A
  failing `xfetch dev check --run` also exits `2`.
- Tree walks stop at 50,000 files and depth 24, ignore symlinks and skip
  `.git`, `target`, `node_modules`, `.venv`, `venv`, `dist`, `build`, `.next`,
  `.cache`, `vendor`, `.tox`, `.mypy_cache`, `.pytest_cache` and
  `__pycache__`.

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

Running `xfetch dev project` with no subcommand (or `project project`) runs
`detect`; a leading `-` argument is forwarded to `detect`.

| Command | Behavior / options | JSON keys |
| --- | --- | --- |
| `detect` | Marker files, detected languages and package managers. | `project`, `root`, `languages`, `managers`, `markers` |
| `doctor` | Aggregates `readme`, `license`, `gitignore`, `editorconfig`, `ci`, `lockfile` and toolchain pins. Always exits `0`; `warnings` counts failures/mismatches. | `project`, `root`, `languages`, `managers`, `warnings`, `checks[]` (`check`, `status`, `detail`), `toolchain[]` |
| `readme` | Checks README title, install, usage, license (required) and contributing/tests/badges (optional). Exits `2` when invalid. | `path`, `valid`, `checks{}` |
| `license` | Detects license file and compares manifest license; exits `2` only when both exist and disagree. | `license_file`, `detected`, `manifest`, `consistent`, `valid` |
| `editorconfig` | Validates `.editorconfig` structure/values; missing file returns valid with a note. Exits `2` when invalid. | `path`, `valid`, `sections`, `errors[]`, optional `note` |
| `structure` | Expected files for the detected project type. Exits `2` when incomplete. | `languages`, `checks[]` (`path`, `present`), `missing[]`, `complete` |
| `gitignore` | Suggests `.gitignore` patterns per ecosystem. Always exits `0`. | `present`, `patterns`, `suggested[]` (`pattern`, `ecosystem`, `present`), `missing[]` |
| `env` | Compares keys across `.env`, `.env.example` and `.env.sample`; values are never printed. Template order: `.env.example`, `.env.sample`, `.env`. Exits `0` with a note when no env files exist. | `template`, `files[]` (`path`, `keys`), `missing[]`, `extra[]`, `in_sync`, optional `note` |
| `todo` | Scans text files up to 1 MiB for `TODO`, `FIXME`, `HACK`, `XXX`; at most 500 matches. | `scanned`, `matches`, `items[]` (`file`, `line`, `marker`, `text`) |
| `scripts` | Lists script files by filename/extension/shebang. Options: `[path]`, `--type <list>` (aliases: `shell`→`sh`, `powershell`/`pwsh`→`ps1`, `batch`/`cmd`→`bat`, etc.), `--limit N` (default 200, max 500), `--glyphs` (default on)/`--no-glyphs`. | `scanned`, `count`, `scripts[]` (`name`, `path`, `type`, `interpreter`, `glyph`) |
| `languages` | Counts files, bytes and lines per language. Options: `[path]`, `--primary`, `--limit N` (default 20, max 64), `--glyphs`/`--no-glyphs`. | `scanned`, `count`, `total_files`, `total_bytes`, `total_lines`, `languages[]` (`name`, `key`, `glyph`, `files`, `bytes`, `lines`, `percent`) |
| `frameworks` | Detects frameworks from manifests/config filenames. Kinds: `frontend`, `backend`, `mobile`, `desktop`, `ml`, `ui`, `build`, `testing`. Options: `[path]`, `--primary`, `--kind <list>`, `--limit N` (default 20, max 64), `--glyphs`/`--no-glyphs`. | `scanned`, `manifests`, `count`, `frameworks[]` (`name`, `key`, `kind`, `glyph`, `version`, `sources[]` with `path`, `kind`, `version`) |
| `size` | Largest files and top-level directories. `--limit N` (default 15) caps both lists. | `files`, `total_bytes`, `top_files[]` (`path`, `size_bytes`), `top_dirs[]` (`path`, `size_bytes`) |
| `container` | Detects Dockerfiles (`stages`, `base_images`, `expose`, `user`, `has_cmd`), Compose files, devcontainer and `.dockerignore`. | `dockerfiles[]`, `compose[]`, `devcontainer`, `dockerignore` |
| `workspace` | Cargo workspace members, versions and duplicate dependency versions. Malformed `Cargo.toml` exits `2`. | `is_workspace`, `members[]` (`path`, `name`, `version`), `duplicate_versions[]` (`name`, `versions`) |
| `deps` | Summarises lockfiles: cargo, npm, pnpm, yarn, poetry, uv, pip, go, bundler, composer. | `managers[]` (`manager`, `file`, `entries`), `mixed` |
| `ci` | Detects CI config files and extracts GitHub workflow `name` and `triggers`. | `files[]`, `workflows[]` (`path`, `name`, `triggers`) |

### `tools`

```text
xfetch dev tools [versions|list] [--json]
xfetch dev tools env [--json]
xfetch dev tools path [name...] [--json]
xfetch dev tools toolchain [--json]
```

`tools` with no subcommand runs `versions`; `list` is an alias of `versions`,
and a leading `-` argument is forwarded to `versions`. Every subcommand accepts
`--json` and `-h`/`--help`.

| Command | Behavior | JSON keys |
| --- | --- | --- |
| `versions` / `list` | Runs version commands for `rustc`, `cargo`, `git`, `node`, `npm`, `pnpm`, `yarn`, `python3`, `pip3`, `go`, `java`, `docker`, `make`, `cmake`, `bun`, `deno`, `uv`, `rustup`, `terraform`, `kubectl`, `helm`, `podman`, `just`, `task` and `shellcheck`. Missing or failing tools are `not found` / `null`. | Object keyed by every tool name; values are strings or `null`. |
| `env` | OS, arch, family, shell, terminal, locale, timezone, CI provider, PATH entry count and number of secret-like env var names (names/values never printed). CI detection: `github`, `gitlab`, `circleci`, `travis`, `jenkins`, `buildkite`, `azure`, `drone`, `unknown`, `local`. | `os`, `arch`, `family`, `shell`, `terminal`, `lang`, `lc_all`, `timezone`, `ci`, `path_entries`, `secret_env_vars` |
| `path [name...]` | Locates named executables (default: every versions-table tool) on `PATH` and reports duplicates. Always exits `0` unless usage is invalid. | `tools[]` (`name`, `paths`, `duplicate`), `duplicates` |
| `toolchain` | Compares pins from `rust-toolchain.toml`, `rust-toolchain`, `.nvmrc`, `.node-version`, `.python-version`, `.ruby-version`, `.tool-versions`, `go.mod` and `package.json` `engines.node` with installed tools. Mismatches still exit `0`. | `pins`, `mismatches`, `toolchain[]` (`tool`, `expected`, `source`, `installed`, `matches`) |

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

Running `xfetch dev review` with no command is a usage error. Every subcommand
accepts `--json` and `-h`/`--help` and exits `2` on validation failures,
argument errors and file-access errors. Files are limited to 4 MiB unless
smaller limits are documented and must be valid UTF-8; BOMs are ignored. Nothing
is modified and only `review shell` starts an external program.

| Command | Options and behavior | JSON keys |
| --- | --- | --- |
| `doc` | Validates one document or, with a directory, requires `--all` or an explicit format. `--format auto|<format>` supports 38 formats: `openapi`, `asyncapi`, `jsonschema`, `json`, `jsonc`, `json5`, `jsonl`, `toml`, `yaml`, `md`, `svg`, `xml`, `ini`, `properties`, `env`, `csv`, `tsv`, `hcl`, `kdl`, `graphql`, `sql`, `proto`, `html`, `rst`, `adoc`, `org`, `tex`, `typ`, `text`, `po`, `bib`, `diff`, `srt`, `vtt`, `ics`, `css`, `dockerfile`, `ron`. `auto` detects by filename/extension (`Dockerfile`, `openapi.yaml`, `asyncapi.yaml`, `*.schema.json`, `.env`, `.editorconfig`, `Cargo.lock`). Directory walks allow 500 files and depth 12, skipping `.git`, `target`, `node_modules`, `vendor`. `--all` infers each file's format and prefixes results with the path. `--line` adds source context and a `diagnostics` array (`message`, `line`, `source`, `context[]` with `line`, `text`). | `path`, `format`, `valid`, `errors[]`; with `--line`: `diagnostics[]` |
| `links` | Checks relative links and `#anchors` across Markdown, HTML, CSS, SVG/XML, reStructuredText, AsciiDoc, Org, TeX, Typst, BibTeX, Protobuf, structured JSON/YAML and iCalendar. External URLs are ignored. `--all` prints every link as `file:line target (status)` with status `ok`, `external`, `missing file` or `missing anchor`. Caps: 500 files, depth 12, 5,000 links. | `files`, `links`, `broken[]` (`file`, `line`, `link`, `reason`); with `--all`: `valid`, `entries[]` (`file`, `line`, `link`, `status`) |
| `hygiene` / `file-hygiene` | Checks BOM, CRLF, trailing whitespace, long lines and missing final newline. `--max-line N` defaults to 120. Binary/non-UTF-8 files are skipped in directories; explicit invalid file is an error. | Single file: `path`, `max_line`, `valid`, `issues[]` (`line`, `kind`, `message`). Directory: `path`, `max_line`, `valid`, `files`, `invalid`, `issues`, `results[]` (`path`, `valid`, `issues[]`). Kinds: `bom`, `crlf`, `trailing-whitespace`, `long-line`, `missing-final-newline`. |
| `imports` | Checks relative imports in `.js`, `.jsx`, `.mjs`, `.cjs`, `.ts`, `.tsx`, `.mts`, `.cts`. Bare packages, `node:*`, URLs and aliases are external. `--all` lists every import with status `ok`, `external` or `missing`. Limits: 500 files, depth 12, 5,000 imports. | `files`, `imports`, `broken[]` (`file`, `line`, `import`, `kind`, `reason`); with `--all`: `valid`, `entries[]` (`file`, `line`, `import`, `kind`, `status`). `kind`: `import`, `export`, `require`, `dynamic`. |
| `lines` | Counts code/comment/blank lines. `<path>` is a file or directory, or `--all` scans the current directory (cannot be combined with a path). `--language <list>` accepts comma-separated keys, repetition and `--language=`. `--total` appends aggregate totals to text. `--limit N` defaults to 200 and clamps to 500. Files up to 1 MiB within a 64 MiB budget; binary/invalid UTF-8 skipped. | `scanned`, `count`, `code`, `comments`, `blank`, `files[]` (`path`, `code`, `comments`, `blank`) |
| `manifest` | Validates `Cargo.toml` and `package.json` structure and semver. Without a path checks both in the project root (at least one must exist). Exits `2` when invalid. | `valid`, `manifests[]` (`path`, `kind`, `valid`, `version`, `errors`) |
| `all` | Runs `review doc --all` and `review links --all` over the same path; `review --all <path>` is accepted. Exits `2` if any document is invalid or link is broken. | `valid`, `documents`, `links` |
| `shell` | Syntax-checks `.sh`, `.bash`, `.zsh` and shebang files with `<shell> -n` (default `bash`; also `sh`, `zsh`) or `shellcheck` with `--shellcheck`. At most 200 files; 96 KiB captured output. Nothing is executed. | `files`, `invalid`, `results[]` (`path`, `valid`, `error`) |
| `changelog` | Validates Keep a Changelog shape: title, `Unreleased`/version sections, dates and allowed groups (`Added`, `Changed`, `Deprecated`, `Removed`, `Fixed`, `Security`). Default path `CHANGELOG.md`, 256 KiB limit. | `path`, `valid`, `versions[]` (`version`, `date`), `errors[]` |
| `toc` | Prints a Markdown table of contents, or with `--check` verifies same-file `#anchor` links. File limit 4 MiB. | Without check: `path`, `headings[]` (`level`, `text`, `slug`), `toc`; with `--check`: `path`, `headings`, `missing_anchors[]` |
| `schema check` | Validates strict JSON against a JSON or YAML schema subset: `type`, `required`, `properties`, `additionalProperties` (including `false` without `properties`), `items`, `enum`, `const`, `minLength`, `maxLength`, `minimum`, `maximum` and boolean schemas. Both files up to 4 MiB. | `document`, `schema`, `valid`, `errors[]` |

### `release`

```text
xfetch dev release [check] [--json]
xfetch dev release semver [version] [--json]
xfetch dev release notes [version] [--path <file>] [--json]
```

Running `xfetch dev release` with no subcommand or a leading `-` runs `check`.
All commands accept `--json`; unknown arguments exit `2`.

| Command | Behavior | JSON keys |
| --- | --- | --- |
| `check` | Compares versions in `Cargo.toml` (`package.version`), `xfetch-layer.json` (`version`), `index.json` (`entries[0].version`) and `CHANGELOG.md`. Checks: `cargo version`, `layer manifest`, `index version`, `version consistency`, `semver`, `changelog` (status `ok`/`warn`). Missing manifests or mismatches fail with exit `2`; a missing changelog entry is a warning. Never commits, tags or publishes. | `version`, `valid`, `checks[]` (`check`, `status`, `detail`) |
| `semver [version]` | Validates one explicit version (`source: "argument"`) or every version found in the manifests. Accepts optional leading `v`, `major.minor.patch`, optional `-prerelease` and `+build`. Invalid values exit `2`. | `valid`, `invalid`, `versions[]` (`source`, `version`, `valid`) |
| `notes [version]` | Extracts one changelog section body (default version: project version; default path: `CHANGELOG.md`). Missing section exits `2`. | `path`, `version`, `found`, `notes` |

Git cleanliness and release tag checks live in the `git` layer:
`xfetch git release <version>`.

### `summary`

```text
xfetch dev summary [--lines] [--json]
```

Combines project detection with the versions of `rustc`, `cargo`, `node`,
`python3`, `go` and `docker`. `--lines` also walks the project and adds
aggregate line counts. Git state is not included. Missing tools are `not found`
in text and `null` in JSON. Unknown arguments exit `2`.

JSON keys: `project` (`project`, `root`, `languages`, `managers`, `markers`),
`tools` (keys `rustc`, `cargo`, `node`, `python3`, `go`, `docker`) and, with
`--lines`, `lines` (`code`, `comments`, `blank`).

### `check`

```text
xfetch dev check [--list] [--run] [--json]
```

`--list` (default) reports detected commands without running them; `--run`
executes every detected command whose program is available on `PATH`. The last
of `--list`/`--run` wins. Output is bounded to 96 KiB; nothing is installed.

| Project marker | Detected commands |
| --- | --- |
| `Cargo.toml` | `cargo fmt --all -- --check`, `cargo clippy --all-targets -- -D warnings`, `cargo test` |
| `package.json` with `scripts` | `lint`, `typecheck`, `test`, `build` that exist, run as `<manager> run <script>` (`pnpm-lock.yaml`→`pnpm`, `yarn.lock`→`yarn`, `bun.lockb`/`bun.lock`→`bun`, else `npm`) |
| `pyproject.toml` with `[tool.ruff]` / `[tool.pytest]` | `ruff check .` / `pytest` |
| `Makefile` with a `check:` target | `make check` |
| `go.mod` | `gofmt -l .`, `go vet ./...`, `go test ./...` |
| `Justfile`/`justfile`/`.justfile` defining `check` | `just check` |
| `Taskfile.yml`/`.yaml` or `taskfile.yml`/`.yaml` defining `check` | `task check` |
| `build.gradle` / `build.gradle.kts` | `gradle check` |
| `pom.xml` | `mvn test` |
| `CMakeLists.txt` with `build/CMakeCache.txt` | `cmake --build build` |

Each command entry has `label`, `program`, `args`, `available`; `--run` adds
`ran`, `success` and, when non-empty, `stderr`. JSON shape: `{"commands": [...]}`.
Exit `0` when reporting or all commands succeed; `2` when `--run` has any
failure.

### `tree`

```text
xfetch dev tree [path] [--limit N] [--hidden] [--dirs-only] [--size] [--metadata] [--stats] [--glyphs|--no-glyphs|--ascii] [--json]
```

| Option | Default | Behavior |
| --- | --- | --- |
| `[path]` | project root | Directory to scan; missing path or non-directory exits `2` |
| `--limit N` | `500` | Caps entries (max 1000); no depth flag, recursive safety depth 64 |
| `--hidden`, `-a` | off | Include dot names and platform hidden flags |
| `--dirs-only`, `-d` | off | Only directories |
| `--size` | off | File and recursive directory sizes |
| `--metadata` | off | Portable metadata for root and entries (`len`, `readonly`, `modified`, `accessed`, `created`) |
| `--stats` | off | File/directory/symlink/byte totals |
| `--glyphs` / `--no-glyphs` / `--ascii` | glyphs on | Unicode box connectors vs ASCII |
| `--json` | off | JSON output |

Entries sort by name; heavy project directories (`.git`, `target`,
`node_modules`, ...) are always skipped; symlinks show `name -> target` and are
not followed. Non-fatal traversal errors are exposed in JSON and a text
`errors:` block. JSON keys: `path`, `entries`, `truncated`, `tree[]` (`name`,
`path`, `kind`, `children[]`, optional `size`, `target`, `metadata`), `errors[]`
(`path`, `kind`, `message`), optional `stats` (`files`, `directories`,
`symlinks`, `bytes`) and `metadata`. Scanning, metadata, stats, tree model and
text rendering are delegated to `dirrs`.

## JSON output conventions

Structured commands print one JSON object with stable keys and no progress
output on stdout. Diagnostics go to stderr so stdout can be piped directly to
`jq`. Example validation report:

```json
{
  "path": "README.md",
  "format": "md",
  "valid": false,
  "errors": ["line 2: unclosed fenced code block"]
}
```

`tools` JSON is keyed by tool name; missing tools use `null`. `summary` returns
an object with `project` and `tools` (and optional `lines`).

## Hooks

`dev` advertises one hook, `post_render`. When enabled in the `layers` config,
the hook appends two lines to the rendered content: `code: <N>` and
`comments: <N>`, aggregated with the same `review lines --all` scan rooted at
the request `cwd`. `pre_fetch` is a no-op. The hook never fails a fetch; an
unreadable or missing directory contributes zero counts.

```json
"layers": [
    { "layer": "dev", "hooks": ["post_render"] }
]
```

## Layer manifest

`xfetch-layer.json` at the repository root:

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

The directory name, manifest name, install name and binary name all use `dev`:
`xfetch-layer-dev`.

## Catalog entry

`index.json` contains exactly one entry:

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

`path` is `.` because the repository root is the layer source. Generate it with:

```bash
python3 scripts/generate_catalog.py
python3 scripts/generate_catalog.py --check
```

`xfetch-artifacts.json` lists the prebuilt native binary URL and SHA-256 per
target; it is updated by the `Native artifacts` workflow on `main`, not by hand.

## Dependencies

Production and released builds resolve all dependencies from crates.io:

```toml
[dependencies]
xfetch-layer-api = "0.3.3"
reviewers = "0.1.3"
dirrs = "0.1.1"
```

- `reviewers` ([rscluster/reviewers](https://github.com/rscluster/reviewers))
  owns pure text checks: format validators (38 formats), link extraction and
  anchors, line counting, imports, JSON Schema instance validation, changelog
  validation/notes, EditorConfig validation, file hygiene, dotenv key
  extraction and semver.
- `dirrs` ([rscluster/dirrs](https://github.com/rscluster/dirrs)) owns directory
  scanning, tree model, metadata, stats and text rendering.

During local multi-repo development, an optional gitignored `.cargo/config.toml`
may temporarily patch these crates to workspace checkouts; paths depend on your
layout. Do not commit local path overrides: production, CI and catalog releases
must use the crates.io versions.

## Validation and local install

```bash
bash scripts/ci.sh
```

CI runs:

```bash
cargo fmt --all -- --check
cargo clippy --all-targets -- -D warnings
cargo test
python3 scripts/generate_catalog.py --check
python3 -m json.tool index.json
# xfetch-artifacts.json schema/kind/artifacts checks
cargo audit   # when cargo-audit is installed
```

Local install uses the working tree:

```bash
cargo build
xfetch layer install .
xfetch dev summary
```

A catalog install by name uses committed repository content (and a published
prebuilt binary when available); `--source` builds from source. `XFETCH_LAYER_REPO`
and `XFETCH_LAYER_INDEX` can point at a fork or local catalog for testing.

## Adding a feature

1. Create `src/features/<name>/mod.rs` with its `Feature` implementation and
   `static FEATURE`, plus `help.rs` and a sibling `tests.rs` when needed. Each
   subcommand gets its own folder with `mod.rs`, `help.rs` and optional
   `tests.rs`.
2. Add `<name>` to `declare_features!` in `src/features/mod.rs`.
3. Add feature reference docs in both languages at
   `docs/en/features/<name>.md` and `docs/es/features/<name>.md` and link them
   from `README.md`, `docs/README.md` and the structure guides.
4. Add tests and run `bash scripts/ci.sh`.

Do not edit `src/main.rs`, `src/features/layer.rs` or
`src/features/registry.rs` for a normal command feature. Do not add a catalog
entry or split the feature into another repository unless it stops being a
developer feature. Feature contracts: accept `--help` at every level, support
`--json`, keep stdout for results and stderr for diagnostics, return exit `2`
for validation failures, bound reads and subprocess output, avoid network
access and never print secrets (including `.env` values).

## Testing and release

- Unit tests live in sibling `tests.rs` files and cover feature orchestration,
  validators, help hierarchy, aliases, directory traversal, `--all`, `--line`,
  line counting, imports, env key diffing, tree output and catalog parity.
- `.github/workflows/ci.yml` runs the local CI on Linux, builds `--release` on
  pushes to `main`, and creates the `vX.Y.Z` tag/release when the version is new.
  `.github/workflows/security.yml` runs `cargo audit`.
- `.github/workflows/native-artifacts.yml` builds raw binaries for
  `aarch64-apple-darwin`, `aarch64-unknown-linux-gnu`, `x86_64-apple-darwin`,
  `x86_64-pc-windows-msvc` and `x86_64-unknown-linux-gnu`, publishes them as
  `xfetch-layer-dev-<target>` release assets and updates `xfetch-artifacts.json`
  with URLs and SHA-256 digests.
- Release checklist: bump `Cargo.toml`, `xfetch-layer.json`; update
  `CHANGELOG.md`; regenerate `index.json`; run `scripts/ci.sh` and
  `xfetch dev release check`/`semver`; commit and push/merge to `main`; verify
  `xfetch git release <version>`; confirm the `dev` route in
  `xfetch-layers/catalog`.
- Versioning: semver; new feature/command bumps minor, fixes bump patch; keep
  `sdk_version` `0.3.3` and `min_xfetch_version` `1.0.5` accurate; release the
  same layer with a new version, never a new catalog entry.

## Boundaries and candidates

- `git`: Git state inspection and Git-specific checks (release cleanliness,
  tags, conflicts, history, ignore rules) live in the separate `git` layer;
  neither `dev` nor `reviewers` performs them.
- `security`: inventory collection, OpenSSH signing/verification, report
  comparison, file metadata, hashing, manifest generation, secret scanning and
  SSH key handling live in the `security` layer. `dev` may point at files but
  must not expose secrets, hash or sign artifacts, or report security metadata.
- `net`: local network monitoring lives in the separate `net` layer.
- Remaining read-only, offline candidates (not implemented): `xfetch dev
  project tasks` (package/Make/just/Task/Cargo task inventory), `xfetch dev
  tools doctor` (CI requirements vs installed tools), `xfetch dev project ports`
  (container `EXPOSE`/Compose ports) and `xfetch dev ci explain` (workflow jobs,
  matrix and triggers). Previously listed candidates such as env, scripts,
  languages, hygiene, release notes and tree are now implemented.
