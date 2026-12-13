# Dev layer structure

## One repository, one layer, many features

`xfetch-layers/dev` is a **single layer**. It is installed once:

```bash
xfetch layer install dev
```

and exposes a set of developer features:

```bash
xfetch dev project [detect]
xfetch dev project doctor
xfetch dev tools [versions]
xfetch dev review doc <path> [--format ...]
xfetch dev release check
xfetch dev summary
xfetch dev check
```

The features are modules in one crate. They are not independent layers and do
not have independent catalog entries. Adding a feature means updating the same
`dev` layer. Git state lives in the separate `git` layer published from
`xfetch-layers/git`; use `xfetch git ...` for repository commands.

## Why this model

- One install, one update, one version.
- Shared argument parsing, JSON output, help and tests.
- No catalog noise: one entry, `dev`.
- Feature boundaries stay inside `src/features/`.
- The layer can grow without multiplying repositories or install steps.

## Architecture and design pattern

The layer is a pragmatic **modular monolith** organized **feature-first**
(package-by-feature, not package-by-layer). Each top-level directory under
`src/features/` is a vertical slice that owns the commands, parsing, IO and
output for one developer domain. Adding a feature adds a slice; it does not add
a crate, a repository or a catalog entry.

Inside a slice the code follows four ideas:

1. **Module façade.** A feature folder exposes a small, stable surface from its
   `mod.rs`. `mod.rs` only declares submodules and re-exports the items other
   code may use with `pub(crate) use`. Command paths stay stable even when the
   implementation is split, so refactors remain local.
2. **One responsibility per module.** Each command lives in its own file
   (`doctor.rs`, `license.rs`, `container.rs`, `check.rs`, ...). Cross-command
   helpers live in named support modules (`args.rs`, `files.rs`, `paths.rs`,
   `walk.rs`, `markdown.rs`, `versions.rs`) instead of a catch-all `utils` file.
3. **Command pattern.** Every feature implements the `Feature` trait (`name`,
   `summary`, `run`, `describe`) and exposes a `static FEATURE`. The feature
   `execute` function parses the first argument and dispatches to the matching
   subcommand; `describe` returns the `LayerCommand` metadata used for `--help`
   and the layer registry.
4. **Collect → model → render.** Data collection (filesystem, bounded
   subprocesses) is separated from parsing and from presentation. Commands build
   a small model/DTO and then render it as text, `--short` or JSON. Parsers and
   validators are isolated from IO.

Conventions:

- Tests are co-located with the module they exercise in `#[cfg(test)] mod tests`.
- Limits and constants live in the module that owns them.
- `main.rs`, `layer.rs`, `registry.rs` and `feature.rs` stay thin; feature code
  does not edit them for a normal command.
- `util/` is itself split by concern (`process`, `fs`, `toolchain`, `semver`)
  and re-exported through a façade, so call sites still use
  `util::project_root` and similar paths.

This is not a ports-and-adapters or clean-architecture setup: there is no
domain/application/infrastructure layering. It is a **feature-first modular
monolith with module façades and explicit command dispatch**.

## Repository layout

```text
dev/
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
        ├── registry.rs
        ├── util/
        │   ├── mod.rs
        │   ├── process.rs
        │   ├── fs.rs
        │   ├── toolchain.rs
        │   └── semver.rs
        ├── project/
        │   ├── mod.rs
        │   ├── detect.rs
        │   ├── health/
        │   │   ├── mod.rs
        │   │   ├── args.rs
        │   │   ├── doctor.rs
        │   │   ├── readme.rs
        │   │   ├── license.rs
        │   │   ├── editorconfig.rs
        │   │   ├── structure.rs
        │   │   └── files.rs
        │   ├── hygiene/
        │   │   ├── mod.rs
        │   │   ├── args.rs
        │   │   ├── walk.rs
        │   │   ├── gitignore.rs
        │   │   ├── todo.rs
        │   │   └── size.rs
        │   └── ecosystem/
        │       ├── mod.rs
        │       ├── args.rs
        │       ├── paths.rs
        │       ├── container.rs
        │       ├── workspace.rs
        │       ├── deps.rs
        │       └── ci.rs
        ├── tools/
        │   ├── mod.rs
        │   ├── versions.rs
        │   └── env/mod.rs
        ├── review/
        │   ├── mod.rs
        │   ├── markdown.rs
        │   ├── doc.rs
        │   ├── links/
        │   │   ├── mod.rs
        │   │   ├── files.rs
        │   │   └── targets.rs
        │   ├── shell.rs
        │   ├── changelog.rs
        │   ├── toc.rs
        │   ├── schema.rs
        │   └── parser/
        │       ├── mod.rs
        │       ├── json.rs
        │       ├── jsonc.rs
        │       ├── toml.rs
        │       └── markdown.rs
        ├── release/
        │   ├── mod.rs
        │   ├── args.rs
        │   ├── check.rs
        │   ├── semver.rs
        │   └── versions.rs
        ├── summary/
        │   └── mod.rs
        └── check/
            └── mod.rs
```

### `src/main.rs`

The entry point only calls `features::run()`. It contains no protocol,
argument parsing or feature logic.

### `src/features/`

`src/features/mod.rs` is the single layer export. The `declare_features!` macro
declares the feature modules and builds the registry from one list.

- `feature.rs` defines the internal `Feature` trait: `name`, `summary`, `run`
  and `describe`.
- `layer.rs` reads `LayerRequest`, handles `command`, `describe`,
  `pre_fetch` and `post_render`, dispatches features, owns the top-level help
  and writes one `LayerResponse`.
- `registry.rs` resolves a feature by name.

Each feature is a folder with its own module tree and tests. Command modules
keep argument parsing, text output, optional JSON output and feature help
together; shared helpers follow the module-per-responsibility convention
described above.

Examples of the split:

- `project/health/`, `project/hygiene/` and `project/ecosystem/` group commands
  by concern and keep their helpers (`files`, `walk`, `paths`, `args`) local.
- `release/` splits the feature shell, `check`, `semver` and version readers.
- `review/` keeps the document command in `doc.rs`, shares Markdown slugs in
  `markdown.rs` and splits link checking under `review/links/`.

Current features:

| Module | Command | Purpose |
| --- | --- | --- |
| `project/` | `xfetch dev project` | Detection, health checks, hygiene and ecosystem facts |
| `tools/` | `xfetch dev tools` | Tool versions, environment and toolchain pins |
| `review/` | `xfetch dev review` | Documents, links, shell, changelogs, TOC and schemas |
| `release/` | `xfetch dev release` | Release preflight and version consistency |
| `summary/` | `xfetch dev summary` | Project and tool overview |
| `check/` | `xfetch dev check` | Detect and run formatters, linters and tests |

## Command reference

Every command accepts `-h`/`--help`; the `--json` flag is available wherever a
structured result is useful. All paths and detection are resolved against the
layer request working directory. The layer is read-only and offline unless a
command explicitly says otherwise.

### project

```text
xfetch dev project [detect] [--json]
xfetch dev project doctor [--json]
xfetch dev project readme [--json]
xfetch dev project license [--json]
xfetch dev project editorconfig [--json]
xfetch dev project structure [--json]
xfetch dev project gitignore [--json]
xfetch dev project todo [--json]
xfetch dev project size [--limit N] [--json]
xfetch dev project container [--json]
xfetch dev project workspace [--json]
xfetch dev project deps [--json]
xfetch dev project ci [--json]
```

| Command | Checks |
| --- | --- |
| `detect` | Marker files, languages and package managers. |
| `doctor` | Aggregates the health checks into one report. |
| `readme` | Title, install, usage, license, contributing, tests and badges. |
| `license` | Detects the license file and compares it with manifest metadata. |
| `editorconfig` | Validates `.editorconfig` structure and values. |
| `structure` | Expected files for the detected project type. |
| `gitignore` | Suggests `.gitignore` patterns for the project type. |
| `todo` | Scans TODO/FIXME/HACK/XXX markers. |
| `size` | Largest files and directories (`--limit`, default 15). |
| `container` | Dockerfile, Compose and devcontainer configuration. |
| `workspace` | Cargo workspace members and duplicate dependency versions. |
| `deps` | Lockfile and manifest summary. |
| `ci` | Detected CI configuration and workflow triggers. |

### tools

```text
xfetch dev tools [versions|list] [--json]
xfetch dev tools env [--json]
xfetch dev tools toolchain [--json]
```

`versions` reports Rust, Cargo, Git, Node.js, npm, pnpm, Yarn, Python, pip, Go,
Java, Docker, Make and CMake; missing tools use `null` in JSON. `env` reports
OS, shell, terminal, CI, locale and PATH without printing secret-looking
variables. `toolchain` compares pins in `rust-toolchain.toml`,
`rust-toolchain`, `.nvmrc`, `.python-version`, `go.mod` and similar files with
the installed tools.

### review

```text
xfetch dev review doc <path> [--format auto|json|jsonc|toml|markdown] [--json]
xfetch dev review links <path> [--json]
xfetch dev review shell <path>... [--shell bash|sh|zsh] [--json]
xfetch dev review changelog [path] [--json]
xfetch dev review toc <path> [--check] [--json]
xfetch dev review schema check <doc> --schema <file> [--json]
```

Validation commands exit `2` on errors and emit a structured report with
`--json`. `doc` checks JSON/JSONC/TOML syntax and Markdown fences, ATX heading
spacing and control characters. `links` resolves relative links and `#anchors`
inside the file and ignores external URLs. `shell` runs the selected
interpreter with `-n` only. `changelog` checks the Keep a Changelog shape.
`toc` prints a table of contents or verifies anchors with `--check`.
`schema check` validates JSON against the supported JSON Schema subset:
`type`, `required`, `properties`, `additionalProperties`, `items`, `enum`,
`const`, `minLength`, `maxLength`, `minimum` and `maximum`.

### release

```text
xfetch dev release [check] [--json]
xfetch dev release semver [version] [--json]
```

`check` compares versions in `Cargo.toml`, `xfetch-layer.json`, `index.json` and
`CHANGELOG.md`, then reports git cleanliness and whether the release tag
exists. Mismatches and missing manifests fail; a missing changelog entry, a
dirty tree or a missing tag are warnings. `semver` validates one version or
every manifest version and exits `2` on invalid values.

### summary and check

```text
xfetch dev summary [--json]
xfetch dev check [--list|--run] [--json]
```

`summary` combines project detection with the versions of `rustc`, `cargo`,
`node`, `python3`, `go` and `docker` in one object. `check` detects the
formatter, linter and test commands for the project (Cargo, Node scripts,
Ruff/pytest, Make) without running them by default; `--run` executes every
available command and exits `2` if any fails. Only local tools are used and
nothing is installed.

## JSON output

Structured commands print one JSON object with stable keys and no progress
output on stdout. Diagnostics go to stderr, so the output can be piped directly
to `jq`. For example:

```json
{
  "path": "README.md",
  "format": "markdown",
  "valid": false,
  "errors": ["line 2: unclosed fenced code block"]
}
```

## Candidate developer utilities

Read-only, offline additions that fit the `dev` layer and do **not** overlap
the `security` layer. They keep the feature contract (`--help`, `--json` where
structured, bounded IO, no network, no secrets) and exit with code `2` on
validation errors.

| Candidate | Command | Why it fits |
| --- | --- | --- |
| Environment key diff | `xfetch dev project env` | Compare keys across `.env`, `.env.example` and `.env.sample`; report missing/extra keys, never values. |
| Script inventory | `xfetch dev project scripts` | List `package.json` scripts, Makefile targets, justfile/Taskfile tasks and Cargo aliases. |
| File hygiene | `xfetch dev review file-hygiene` | Trailing whitespace, CRLF, missing final newline, BOM and long lines. |
| Merge markers | `xfetch dev review conflicts` | Detect leftover `<<<<<<<` / `>>>>>>>` markers in tracked files. |
| Tool doctor | `xfetch dev tools doctor` | Compare toolchain pins and CI requirements against installed tools. |
| Language stats | `xfetch dev project languages` | File/LOC counts per language, reusing the hygiene walker. |
| Release notes | `xfetch dev release notes` | Draft notes from conventional commits since the last tag. |
| Exposed ports | `xfetch dev project ports` | Read `EXPOSE` and Compose `ports` entries from container files. |
| CI explain | `xfetch dev ci explain` | Summarize workflow jobs, matrix and triggers from local files. |

### Boundary with the `security` layer

The `security` layer owns inventory collection, OpenSSH signing/verification,
report comparison and file metadata (permissions, owner, mode, inode, sizes,
timestamps). Hashing, manifest generation, secret scanning and SSH key handling
also belong there. `dev` may point at files but must not read secrets, hash or
sign artifacts, or report security metadata, so those candidates are
deliberately excluded from this list.

## Layer manifest

`xfetch-layer.json` at the repository root:

```json
{
  "manifest_version": 1,
  "name": "dev",
  "version": "0.2.0",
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

```text
xfetch-layer-dev
```

## Catalog entry

`index.json` contains exactly one entry:

```json
{
  "schema_version": 1,
  "catalog_version": "0.2.0",
  "entries": [
    {
      "name": "dev",
      "description": "Developer workflow toolkit for xfetch",
      "version": "0.2.0",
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

`path` is `.` because the repository root is the layer source.

Generate it with:

```bash
python3 scripts/generate_catalog.py
python3 scripts/generate_catalog.py --check
```

## Adding a feature

1. Create `src/features/<name>/mod.rs` with its `Feature` implementation and
   `static FEATURE`.
2. Add `<name>` to `declare_features!` in `src/features/mod.rs`.
3. Add its feature README and link it from `README.md` and this file.
4. Add tests.
5. Run `bash scripts/ci.sh`.

Do not edit `src/main.rs`, `src/features/layer.rs` or
`src/features/registry.rs` for a normal command feature. Do not add a new
catalog entry and do not split the feature into another repository unless it
stops being a developer feature.

## Feature contracts

Every feature should:

- accept `--help`;
- support `--json` when it produces structured data;
- print human-readable text by default;
- keep stdout for the result and stderr for diagnostics;
- return a non-zero exit code for invalid input when it is a validator;
- bound file reads and subprocess output;
- avoid network access unless explicitly required;
- not read secrets.

## The `review` feature

The review feature groups document checks:

```text
xfetch dev review doc <path> [--format auto|json|jsonc|toml|markdown]
xfetch dev review links <path>
xfetch dev review shell <path>... [--shell bash|sh|zsh]
xfetch dev review changelog [path]
xfetch dev review toc <path> [--check]
xfetch dev review schema check <doc> --schema <file>
```

Every command accepts `--json` and exits with code `2` on validation errors.

Formats:

- `auto`: infer from `.json`, `.jsonc`, `.toml`, `.md` or `.markdown`;
- `json`: strict JSON;
- `jsonc`: JSON with comments;
- `toml`: TOML;
- `markdown`: balanced fenced code blocks, ATX heading spacing and control
  characters.

Invalid documents exit with code `2`. The JSON report is:

```json
{
  "path": "README.md",
  "format": "markdown",
  "valid": false,
  "errors": ["line 2: unclosed fenced code block"]
}
```

The Markdown check is intentionally structural, not a full CommonMark lint.

## Validation

```bash
bash scripts/ci.sh
```

It runs:

```bash
cargo fmt --all -- --check
cargo clippy --all-targets -- -D warnings
cargo test
python3 scripts/generate_catalog.py --check
python3 -m json.tool index.json
```

## Local install

```bash
cargo build
xfetch layer install .
xfetch dev summary
xfetch dev project doctor
```

Git repository inspection lives in the separate `git` layer:
`xfetch layer install git --repo https://github.com/xfetch-layers/git.git` and then `xfetch git --short`.

The direct path uses the working tree. A catalog install by name uses
`XFETCH_LAYER_REPO` and only sees committed repository content.

## Dependency model

`Cargo.toml` declares the published version:

```toml
[dependencies]
xfetch-layer-api = "0.3.3"
```

Local development uses a gitignored `.cargo/config.toml`:

```toml
[patch.crates-io]
xfetch-layer-api = { path = "../../api/crates/layer-api" }
```

CI generates the same patch from a sibling API clone. When
`xfetch-layer-api` 0.3.3 is published, the patch is no longer required.

## Release

1. Bump `version` in `Cargo.toml` and `xfetch-layer.json`.
2. Update `CHANGELOG.md`.
3. Regenerate `index.json`.
4. Run `bash scripts/ci.sh`.
5. Tag and publish from the category repository.
6. Ensure the `dev` route in `xfetch-layers/catalog` points at this repository.
