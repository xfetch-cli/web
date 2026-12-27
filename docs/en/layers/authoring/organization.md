# Organization and documentation

## The question

The layer ecosystem lives in `github.com/xfetch-layers` as separate
repositories grouped by operation type: `dev`, `git`, `security`, `net` and
`wasm`. Where should the shared documentation live?

Options considered:

1. `github.com/xfetch-layers/docs` (dedicated repository).
2. `github.com/xfetch-layers/handbook`.
3. `github.com/xfetch-cli/layers` (core org).
4. Inside each layer repository only.
5. Inside `xfetch-cli/xfetch/docs`.
6. Inside `xfetch-cli/api/docs`.

## Decision

**`github.com/xfetch-layers/docs`** is the shared user and author
documentation repository.

Why:

- The documentation is about the layer ecosystem, not the core binary.
- Layer maintainers live in the `xfetch-layers` org and own the docs.
- Docs evolve with layer repositories without following the core release train.
- The org profile links to a stable URL: `https://github.com/xfetch-layers/docs`.
- GitHub Pages can publish it as `https://xfetch-layers.github.io/docs/` or a
  custom domain later.
- The wire contract stays in `xfetch-cli/api`; the docs summarize and link to it
  instead of duplicating canonical Rust types.

The local `xfetch-layers/docs` checkout is an authoring copy with English and
Spanish guides. Implementations, manifests, indexes and per-feature references
live in each layer repository. The central routing catalog
(`xfetch-layers/catalog/docs/{en,es}/discovery-structure.md`) is the latest
routing reference; the xfetch website mirrors the curated layer documentation
under `docs/{en,es,de}/layers/`.

## What lives where

| Content | Owner | Repository |
| --- | --- | --- |
| Wire protocol, WIT, SDK crate | core/API maintainers | `xfetch-cli/api` |
| Core dispatch, hooks, install/prebuilt policy | core maintainers | `xfetch-cli/xfetch` |
| User and author layer documentation | layer maintainers | `xfetch-layers/docs` |
| Layer code, manifests and feature docs | layer maintainers | `xfetch-layers/dev`, `security`, `git`, `net`, `wasm` |
| Routing catalog and validator | catalog maintainers | `xfetch-layers/catalog` |
| Org profile and community files | org maintainers | `xfetch-layers/.github` |
| Short entry point | core maintainers | `xfetch-cli/xfetch/docs/en/guides/LAYERS.md` |
| Website layer docs | web maintainers | `xfetch-cli/web/docs/{en,es,de}/layers/` |

This split avoids duplicating the protocol in several repos and forcing layer
authors to open PRs against the core repo for documentation.

## Repository map

```text
xfetch-layers/
├── .github/
│   ├── profile/README.md
│   ├── ISSUE_TEMPLATE/
│   └── ...
├── docs/
│   ├── README.md
│   ├── en/ (01-overview.md … 09-quick-reference.md)
│   └── es/ (01-vision-general.md … 09-referencia-rapida.md)
├── catalog/
│   ├── index.json
│   ├── README.md
│   ├── docs/{en,es}/discovery-structure.md
│   ├── scripts/{validate.py,ci.sh}
│   └── CHANGELOG.md
├── dev/          one native layer + index.json + xfetch-artifacts.json
├── git/          one native layer + index.json
├── security/     one native layer + index.json
├── net/          one native layer + index.json + xfetch-artifacts.json
├── wasm/         one native layer + index.json + xfetch-artifacts.json + crate
└── sysops/       future example layer repository
```

Current official layer repositories:

- `xfetch-layers/dev`: `dev` layer with `project`, `tools`, `review`, `release`,
  `summary`, `check`, `tree`; publishes prebuilt binaries for five targets;
- `xfetch-layers/git`: `git` layer (version 0.2.0) with state, history, workflow,
  hygiene, workspace and `repo` command groups;
- `xfetch-layers/security`: `security` layer with offline `inventory` and file
  `metadata` features;
- `xfetch-layers/net`: `net` layer with twelve local network monitoring
  features, using `rscluster/netsrs`; prebuilt publishing currently disabled
  during beta;
- `xfetch-layers/wasm`: `wasm` layer plus publishable `xfetch-layer-wasm` crate
  (library `xfetch_wasm_runtime`), providing the optional Wasm guest runtime and
  the `xfetch-runtime/1` provider protocol.

`sysops`, `cloud` and `ai` are examples of possible future layer repositories,
not current routes.

### `xfetch-layers/docs`

Purpose:

- author and user guides for the layer model;
- protocol summary and hook guide;
- native and wasm authoring tutorials;
- catalog and multi-repo guide;
- security, testing and release guide;
- troubleshooting and quick reference.

The documentation repo contains English and Spanish guides under `en/` and `es/`
numbered 01–09 (overview, architecture and contract, native layers, wasm layers,
install/catalogs/multi-repo, security/testing/release, troubleshooting,
organization/docs, quick reference). Each guide mirrors its counterpart in the
other language. Internal decision records are not part of the public docs.

### Layer repositories and their docs

Each layer repository is a complete, self-contained project with:

- `Cargo.toml`, `Cargo.lock`, `xfetch-layer.json`, `index.json`, `README.md`,
  `CHANGELOG.md`, license and security policy;
- optional `xfetch-artifacts.json` for prebuilt native binaries (root path);
- `scripts/` and `.github/workflows/` for catalog generation, CI, security
  audit and artifact/release automation, as used by that repository (for
  example `dev` ships `generate_catalog.py`, `ci.sh`, `native-artifacts.sh`,
  `ci.yml`, `security.yml` and `native-artifacts.yml`; `security` documents its
  own CI/release flow);
- `src/main.rs` and `src/features/` modules;
- `docs/README.md` plus mirrored `docs/en/` and `docs/es/` guides,
  `structure.md`/`estructura.md`, per-feature references where present
  (`features/<feature>.md` in dev/git/net; feature READMEs under
  `src/features/<feature>/README.md` in security), and `structure/` chapters
  (wasm keeps `docs/WASM.md` and a structure README).

Feature documentation is per feature per language where the feature tree is
sharded (`docs/en/features/<feature>.md` and
`docs/es/features/<feature>.md` in dev, git and net). Layer repositories do not
copy the central protocol docs; they link to the docs repo and `xfetch-cli/api`
and keep their own command morphology and contracts.

### `xfetch-layers/catalog`

Purpose:

- hold the ordered layer routes, with `dev` first, then `security` (10), `git`
  (20), `net` (30), `wasm` (40);
- point each route to a layer repository `index.json` raw URL;
- validate route order, names and schema;
- reject duplicates and built-in collisions;
- provide the discovery URL used by the core
  (`https://raw.githubusercontent.com/xfetch-layers/catalog/main/index.json`).

The catalog does not duplicate layer entries; each layer repository publishes
its own `index.json`. `catalog_version` `0.2.0` changes only for structural
changes to the routing repository, not for adding a route.

### `xfetch-layers/.github`

Purpose:

- org profile;
- issue and PR templates;
- community health files;
- links to `docs`, `catalog` and the layer repositories.

Do not put long-form docs here; `.github` is an entry point, not a
documentation site.

## Why not `xfetch-cli/layers`

A `xfetch-cli/layers` repo would mix two ownership models: core maintainers own
the core release train while layer maintainers own layer repos. It would also
create ambiguity with `xfetch-cli/api` and `xfetch-cli/xfetch`. Use it only as a
temporary pointer to `xfetch-layers/docs`, never as the canonical home.

## Why one layer per repository

A repository per layer:

- gives each layer clear ownership and release cadence;
- maps one route to one manifest and one catalog entry;
- keeps CI and release scoped to the layer;
- lets features share code and tests inside the layer;
- avoids a monorepo where one broken layer blocks unrelated layers.

Features belong inside the layer. If a group of features stops sharing purpose,
versioning or trust boundary, it can become a separate layer repository (`git`
was split out of `dev`; `net` and `wasm` are separate repositories).

## Why not only per-repo READMEs

Per-repo READMEs are required but insufficient:

- every repo would duplicate the protocol;
- the contract would drift;
- users would not have one place to learn the model;
- security and release policy would diverge.

## Documentation rules

- English, Spanish and the website's German mirror are kept in sync for layer
  docs; layer repositories mirror en/es feature and structure docs.
- The canonical wire contract is `xfetch-cli/api`; link to it.
- Canonical core behavior is `xfetch-cli/xfetch`; link to it.
- The routing catalog documentation is the latest source for catalog
  structure/routes; reconcile older authoring copies with it.
- Every code sample must compile or be clearly marked as pseudocode.
- Do not describe features that the implementation does not have.
- Mark future work explicitly.
- Do not publish internal decision records in the public docs repository.
- Use no emojis in source, docs or generated context.
- No credentials, tokens or private paths in examples.

## Documentation lifecycle

1. Core contract changes land in `xfetch-cli/api`.
2. Core behavior changes land in `xfetch-cli/xfetch`.
3. Layer repository docs and README update with the layer release.
4. Shared docs update in `xfetch-layers/docs` and the website mirror.
5. The routing catalog changes only when layer routes or routing mechanics
   change; layer index entries update on release.

Documentation is part of the contract. A layer release that changes user-facing
behavior without docs is incomplete.

## Current state and remaining work

Completed:

- `xfetch-layers/docs`, `.github`, `catalog` with validator and five active
  routes;
- layer repositories `dev`, `git`, `security`, `net` and `wasm`, each with
  manifest, generated `index.json`, README, bilingual docs and CI;
- wasm runtime extracted into the `wasm` layer with provider protocol, library
  and prebuilt artifacts; core keeps only the generic runtime seam;
- prebuilt native artifacts for `dev` and `wasm` (and disabled beta workflow for
  `net`) with SHA-256 sidecars and install/update policy;
- per-feature docs under `docs/{en,es}/features/` in each layer repo.

Optional remaining work:

- generic `xfetch schema <layer>` delegation;
- dynamic layer listing in `xfetch --help`, completions and man page;
- online route health checks in CI;
- multiple routing catalog sources / catalog-of-catalogs;
- enabling `net` prebuilt artifact publishing when out of beta.

## Decision summary

| Decision | Recommendation |
| --- | --- |
| Canonical shared docs repo | `xfetch-layers/docs` |
| Repo name | `docs` |
| Contract repo | `xfetch-cli/api` |
| Core behavior docs | `xfetch-cli/xfetch` |
| Layer code | layer repos in `xfetch-layers` |
| Catalog | `xfetch-layers/catalog` |
| Org profile | `xfetch-layers/.github` |
| Per-layer repo | Yes, one layer per repository with feature modules |
| `xfetch-cli/layers` | No, unless it is a pointer |
| Languages | English and Spanish (website also German) |
| Generated site | GitHub Pages from `docs` |
