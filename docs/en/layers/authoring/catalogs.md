# Install, catalogs and multi-repo

## Install sources

`xfetch layer install` accepts:

| Source | Example |
| --- | --- |
| Catalog name | `xfetch layer install dev` |
| Install alias | `xfetch install wasm` |
| Local directory | `xfetch layer install ./dev` |
| Direct native file | `xfetch layer install ./xfetch-layer-inventory` |
| Direct wasm file | `xfetch layer install ./inventory.wasm` |
| URL | `xfetch layer install https://example.com/inventory.wasm --sha256 <hex>` |
| Repository | `xfetch layer install git --repo https://github.com/xfetch-layers/git.git` |
| Catalog prebuilt required | `xfetch layer install dev --prebuilt` |
| Catalog source forced | `xfetch layer install dev --source` |

`xfetch install <name>` is a core alias for `xfetch layer install <name>`
(useful for optional runtime layers such as `wasm`). Local directories can be:

- a native Cargo crate: the installer runs Cargo and copies
  `target/release/xfetch-layer-<name>`;
- a wasm source with `xfetch-layer.json` and an `artifact`, `artifact_url` or
  `build` field.

Direct native files are copied with `--sha256` verification when supplied.
Native source builds reject `--sha256`; use a wasm artifact when provenance must
be pinned. `--prebuilt` and `--source` are mutually exclusive; `--prebuilt`
requires a catalog name and a published artifact for the host target.

## Installed layout

```text
~/.config/xfetch/layers/
├── xfetch-layer-inventory          # native binary (or .exe on Windows)
├── xfetch-layer-inventory.json     # manifest sidecar (wasm or native guest_runtime provider)
├── xfetch-layer-inventory.wasm     # wasm artifact (alternative runtime)
└── xfetch-layer-inventory.install.json
```

Native binaries use `.exe` on Windows. Wasm and sidecar names never include the
`.exe` suffix. Installing a native layer from a source directory or catalog
copies `xfetch-layer.json`/`layer.json` next to the binary as its sidecar when
present and removes a stale sidecar otherwise; direct native-file installs on
Windows and Linux also copy a sibling `<stem>.json`, `xfetch-layer.json` or
`layer.json` as sidecar. Installing over the other runtime removes the stale
artifact.

Lookup order for `xfetch <name>`:

1. explicit path with a separator;
2. layers directory;
3. `XFETCH_LAYER_DEV_DIR`;
4. `PATH`.

A bare file in the current directory never shadows an installed layer.

## Catalog schema

Each layer repository publishes `index.json` at its root. The current `dev`
index is:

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

`catalog_version` here belongs to that layer repository and currently matches
the layer version for official repos (`dev` `0.1.0`, `security` `0.1.0`, `git`
`0.1.0` with layer version `0.2.0`, `net` `0.1.0`, `wasm` `0.1.0`). It is not
the central routing catalog's `catalog_version` (`0.2.0`).

Required by layer policy (the core catalog parser tolerates some missing optional
fields, so layer repository CI must enforce these):

- `name`;
- `description`;
- `version`;
- `kind: "layer"`;
- `runtime`;
- `path`;
- `install`.

Optional fields:

- `repo`: source repository override; must match the route when present;
- `ref`: tag, branch or commit;
- `sdk_version`;
- `min_xfetch_version`;
- `category`: route override; must match the route when present;
- `guest_runtime` (in `xfetch-layer.json`; informational in catalog entries);
- `capabilities` (informational).

Official layer versions and minimum cores:

| Layer | `version` | `sdk_version` | `min_xfetch_version` | `path` |
| --- | --- | --- | --- | --- |
| `dev` | `0.1.0` | `0.3.3` | `1.0.5` | `.` |
| `security` | `0.1.0` | `0.3.3` | `1.0.5` | `.` |
| `git` | `0.2.0` | `0.3.3` | `1.0.5` | `.` |
| `net` | `0.1.0` | `0.3.3` | `1.0.5` | `.` |
| `wasm` | `0.1.0` | `0.3.3` | `1.0.7` | `.` |

The core validates `schema_version == 1`. Layer indexes are normally generated
from the root `xfetch-layer.json` and contain one entry.

### Prebuilt artifact sidecar

Native layers may publish `xfetch-artifacts.json` at the repository root (or
in the catalog entry `path`; root is the standard layout):

```json
{
  "schema_version": 1,
  "kind": "layer",
  "artifacts": {
    "aarch64-apple-darwin": {
      "url": "https://github.com/xfetch-layers/dev/releases/download/v0.1.0/xfetch-layer-dev-aarch64-apple-darwin",
      "sha256": "<64-hex-digest>"
    },
    "x86_64-unknown-linux-gnu": {
      "url": "https://github.com/xfetch-layers/dev/releases/download/v0.1.0/xfetch-layer-dev-x86_64-unknown-linux-gnu",
      "sha256": "<64-hex-digest>"
    }
  }
}
```

`dev` and `wasm` publish the five targets
`aarch64-apple-darwin`, `aarch64-unknown-linux-gnu`, `x86_64-apple-darwin`,
`x86_64-pc-windows-msvc` and `x86_64-unknown-linux-gnu`; `net` currently keeps
an empty `artifacts` map (beta), and `git`/`security` have no sidecar. Raw
release binaries are named `xfetch-layer-<name>-<target-triple>`.

## Current core behavior

The local implementation reads one central routing catalog:

- `XFETCH_LAYER_INDEX` if set (URL or local path);
- otherwise
  `https://raw.githubusercontent.com/xfetch-layers/catalog/main/index.json`.

The central catalog (`catalog_version` `0.2.0`) contains ordered `routes`:

| Category | Priority | Description | Repository |
| --- | --- | --- | --- |
| `dev` | 0 | Developer workflow layers | `https://github.com/xfetch-layers/dev.git` |
| `security` | 10 | Security, audit and verification layers | `https://github.com/xfetch-layers/security.git` |
| `git` | 20 | Git repository inspection layer | `https://github.com/xfetch-layers/git.git` |
| `net` | 30 | Local network monitoring toolkit | `https://github.com/xfetch-layers/net.git` |
| `wasm` | 40 | WebAssembly guest runtime and tooling | `https://github.com/xfetch-layers/wasm.git` |

`dev` is the first route. For each route the core fetches the layer repository
`index.json` and searches for the layer name; the first match wins.

```text
xfetch layer install <name>
  -> central routing catalog
  -> routes in order (dev first)
  -> layer repository index
  -> matching entry
  -> install from entry repo/path (prebuilt artifact when available)
```

- `--repo` bypasses routing for one install.
- Local paths, files and URLs bypass routing.
- `--all`, `search`, `available` and `update` aggregate entries from all routes
  in order.
- If no route matches, the core falls back to `XFETCH_LAYER_REPO`, currently
  `https://github.com/xfetch-layers/dev.git`.
- A route whose index cannot be fetched is reported and skipped so one
  unavailable layer repository does not hide the rest.
- `--all` cannot be combined with `--repo`; `install --all` installs every
  routed entry, continues after individual failures and prints installed/
  already-installed/not-installed summaries.

### Prebuilt install and update policy

- Catalog installs and `xfetch layer update` prefer a published prebuilt
  artifact for the host target. The sidecar is read from the repository at the
  catalog entry `ref` (default `main`); target keys are matched most specific
  first (full triple, `<os>-<arch>`, `<arch>-<os>`, and
  `universal-apple-darwin` on macOS).
- The artifact bytes are verified against SHA-256 before writing; the
  repository `xfetch-layer.json` is fetched and saved as the layer sidecar.
- `--prebuilt` requires a catalog name and a host artifact and fails instead of
  compiling from source. `--source` skips prebuilt resolution and builds from
  source. Without `--prebuilt`, an unsupported platform or missing artifact
  falls back to a source build.
- `layer update <name>` follows the install receipt method by default;
  `--prebuilt`/`--source` override it. `update --all` and `install --all` use
  the same policy (`install --all` defaults to prebuilt downloads, with
  `--source` forcing source).
- Prebuilt metadata and digest failures are fail-closed: invalid JSON/schema,
  insecure URLs, invalid SHA-256 metadata or digest mismatches are reported as
  errors and never trigger a silent source rebuild. Update keeps the installed
  version and exits non-zero.

The remaining limitation is that the core reads one routing catalog source.
Multiple routing catalogs or a catalog-of-catalogs format are future work.

## Recommended organization

```text
github.com/xfetch-layers/
├── .github/          org profile, issue templates, community files
├── docs/             user and author documentation (authoring copy)
├── catalog/          ordered routing catalog and validator
├── dev/              layer repository: the `dev` bundle + index.json
├── git/              layer repository: the `git` bundle + index.json
├── net/              layer repository: the `net` bundle + index.json
├── wasm/             layer repository: the wasm guest runtime + index.json
├── security/         layer repository: the security bundle + index.json
└── sysops/           future layer repository
```

`xfetch-layers/docs` holds the bilingual authoring guides (`en/`, `es/`); layer
repositories mirror their own `docs/en` and `docs/es` guides, structure and
per-feature references. The catalog repository documentation
(`catalog/docs/{en,es}/discovery-structure.md`) is the latest routing reference;
this website section mirrors both.

A layer repository is normally one installable layer with several features:

```text
dev/
├── Cargo.toml
├── Cargo.lock
├── xfetch-layer.json
├── index.json
├── xfetch-artifacts.json
├── README.md
├── CHANGELOG.md
├── LICENSE
├── docs/
│   ├── README.md
│   ├── en/ (guides, structure.md, features/, structure/)
│   └── es/ (guides, estructura.md, features/, structure/)
├── scripts/ (generate_catalog.py, ci.sh, native-artifacts.sh)
├── src/
│   ├── main.rs
│   └── features/
│       ├── mod.rs, feature.rs, layer.rs, registry.rs, help.rs
│       ├── util/
│       ├── project/
│       ├── tools/
│       ├── review/
│       ├── release/
│       ├── summary/
│       ├── check/
│       └── tree/
└── .github/workflows/ (ci.yml, security.yml, native-artifacts.yml)
```

Features are modules inside the layer crate. They are not independent layers
and do not get independent catalog entries. Adding a feature releases the same
layer with a new version.

## Naming

Layer command names are global. Two layer repositories must not install the
same layer name.

Recommended rules:

- use lowercase kebab-case: `dev`, `security`, `git`, `net`, `wasm`, `sysops`;
- the repository name, manifest name, install name and binary name should
  match;
- avoid built-in xfetch subcommands: `plugin`, `extension`, `command`, `layer`,
  `run`, `theme`, `logo`, `effects`, `addon`, `update`, `doctor`, `modules`,
  `config`, `completions`, `man`, `schema`, `paths`, `env`, `build-info`,
  `self-uninstall`. Note that `install` is now a core alias of `layer install`
  and should not be used as a layer name either, while `wasm` is an official
  layer name (not a reserved core subcommand);
- avoid names that are likely future core commands;
- feature names live under the layer (`xfetch dev review`), not in the global
  layer namespace; a feature that needs its own top-level command becomes a
  separate layer (for example `git` -> `xfetch git`, `net` -> `xfetch net`);
- a name must be unique across all routes.

Artifact and manifest names follow automatically:

```text
xfetch-layer-<name>
xfetch-layer-<name>.wasm
xfetch-layer-<name>.json
xfetch-layer-<name>-<target-triple>
```

## Versioning

Independent versions exist:

- the layer package version (`Cargo.toml`, manifest `version`, catalog
  `version`);
- the layer repository `index.json` `catalog_version` (release train of that
  repository);
- the central routing catalog's `catalog_version` (`0.2.0`), which tracks only
  structural changes to the routing repository (schema, layout or routing
  mechanics); adding a route does not bump it;
- the xfetch release train (`min_xfetch_version`, and `sdk_version` for
  `xfetch-layer-api`).

Rules:

- `min_xfetch_version` is the minimum core version that can run the layer
  (`1.0.5` for dev/security/git/net; `1.0.7` for wasm).
- `sdk_version` records the `xfetch-layer-api` version (`0.3.3`).
- A layer may release independently of the core, but the protocol and WIT
  versions are fixed until a deliberate contract release.
- Do not change `schema_version` without a deliberate core contract change.

## Catalog generation

Keep `index.json` generated, not hand-edited. Official layer repositories with a
generator (`dev`, `git`, `net`, `wasm`) ship `scripts/generate_catalog.py`, which
reads the root `xfetch-layer.json` and writes the single-entry index; `security`
keeps its single-entry index aligned with its manifest and version checks:

```bash
python3 scripts/generate_catalog.py
python3 scripts/generate_catalog.py --check
```

For repositories with `layers/<name>` sources, the generator reads each layer
manifest, writes stable sorted entries, includes `kind: "layer"`, preserves
`repo`, `ref`, `sdk_version` and `min_xfetch_version`, and fails on name
collisions with a built-in or another repository.

## Routing catalog validation

The central `xfetch-layers/catalog` repository contains the ordered routes, not
an aggregated copy of every layer entry.

```bash
cd xfetch-layers/catalog
python3 scripts/validate.py
bash scripts/ci.sh
```

The validator enforces:

- `schema_version: 1`;
- `dev` as the first route;
- unique route names and non-decreasing ordered priorities;
- `repo` and `index` (HTTPS) on every route;
- safe, unique layer names that do not collide with built-in commands;
- `kind: "layer"` and valid runtime on entries when present;
- entry category/repo consistency with routes.

Category repositories keep their own `index.json`. The central catalog only
points to them. Adding a feature to a layer repository is enough; no central
entry is required when routing is dynamic.

## Trust

A catalog is discovery metadata, not a capability grant. Installation still
verifies:

- manifest schema;
- prebuilt artifact metadata and SHA-256 digest (fail-closed);
- wasm artifact and optional `--sha256`;
- repository and path safety;
- installed name validation;
- source build with Cargo when the source path is used.

Do not let a catalog entry override user intent silently. The user should be
able to see the repository and artifact source before installing.
