# Git layer structure

## One repository, one layer

`xfetch-layers/git` publishes **one layer** named `git`. It is installed once
from the routing catalog:

```bash
xfetch layer install git
```

and exposes the top-level command:

```bash
xfetch git [status|branch|tags|release|conflicts|since|stash|changelog|diffstat|contributors|commit|hooks|tracked-ignored|ignore|large|binary|worktrees|submodules|repo]
```

The repository, layer and command share the name `git`:

- repository: `xfetch-layers/git`
- layer name: `git`
- installed binary: `xfetch-layer-git`
- command: `xfetch git ...`

The core resolves the first top-level token as a layer name, so a layer can
only expose one top-level command. `xfetch git` exists because this repository
ships a layer named `git`, not because a `dev` layer was renamed. A repository
without a prepublished binary builds from committed source on catalog install;
use `--source` to force a source build or a verified release archive manually.

## Why this model

- One install, one update, one version for the git surface.
- No `dev` prefix in every invocation.
- Independent catalog entry and release train.
- Shared JSON, help and tests inside one crate.
- The layer can grow its git subcommands without changing the core.

## Architecture and design pattern

The crate is a small **feature-first modular monolith**. The git domain is one
vertical slice under `src/features/git/`, split by responsibility:

1. **Module façade.** `git/mod.rs` wires the `GitFeature`, the usage string and
   the command re-export. `dispatch.rs` routes subcommands, `metadata.rs` owns
   help and command metadata, and `classify.rs` holds the shared Conventional
   Commit classifier. Submodules stay private so refactors remain local.
2. **One responsibility per command.** `context/` owns the bounded git runner
   and repository model; the command groups (`state/`, `history/`, `workflow/`,
   `hygiene/`, `workspace/`, `remote/`) keep one file per command plus a thin
   `mod.rs` façade. Shared helpers live in `util/` (`format`, `fs`, `semver`).
3. **Command pattern.** `GitFeature` implements the internal `Feature` trait
   (`name`, `summary`, `run`, `describe`) and exposes a `static FEATURE`. The
   layer runner reads `LayerRequest`, handles `command`/`describe`/hooks and
   delegates to the feature.
4. **Collect → model → render.** Commands run bounded `git` subprocesses, build
   a small JSON model and render text or `--json` output. Parsers and validators
   are separate from IO.

Conventions:

- Tests live next to the module they exercise in `#[cfg(test)] mod tests`.
- Limits and constants live in the module that owns them.
- `main.rs`, `layer.rs` and `feature.rs` stay thin.
- `git/mod.rs` stays thin; `dispatch.rs` and `metadata.rs` own routing and help.
- `util/` is split by concern (`format`, `fs`, `semver`) and re-exported
  through a façade.
- Code stays free of Markdown: documentation lives under `docs/`.

This is a **feature-first modular monolith with module façades and explicit
command dispatch**, with the feature documentation kept in a separate docs tree.

## Repository layout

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
│   ├── en/ (guides, structure.md, features/git.md, structure/*.md)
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

## Command reference

Dispatch and common behavior:

- No subcommand runs `status`.
- When the first argument starts with `-`, it is forwarded to `status`, so
  `xfetch git --json` and `xfetch git --short` work.
- `xfetch git --help` (`-h`, `help`) prints feature help; each command owns its
  own `--help`.
- Every command accepts `--json` and `-h`/`--help`. Numeric options also accept
  their `--flag=value` form where documented (`--since=`, `--limit=`,
  `--threshold=`, `--gap=`, `--width=`).
- Unknown options, extra positionals and invalid numbers exit `2`.
- Commands run `git` locally from the layer request working directory (`cwd`).
- The layer is read-only: no commits, hook installation, fetches, checkouts,
  diff printing or repository writes. Every command is offline except `repo`,
  which performs read-only GitHub API requests.
- Results go to stdout; diagnostics go to stderr. Exit `0` is success (including
  empty result sets); `2` is invalid usage or validation failure. Missing
  upstream or unavailable data is `none` in text and `null` in JSON. Output is
  bounded and long lists are capped.

| Command | Options | JSON keys |
| --- | --- | --- |
| `status` | `--json`, `--short` | `repo`, `root`, `branch`, `commit`, `subject`, `dirty`, `staged`, `modified`, `untracked`, `conflicted`, `upstream`, `ahead`, `behind` |
| `branch` | `--json` | `current`, `default`, `count`, `branches[]` (`name`, `current`, `default`, `upstream`, `ahead`, `behind`, `merged`, `stale`, `last_commit_unix`) |
| `tags` | `--json` | `count`, `latest`, `commits_since_latest`, `tags[]` (`name`, `commit`, `created_unix`, `semver`) |
| `release <version>` | `--json` | `version`, `valid`, `clean`, `tag`, `checks[]` (`check`, `status`, `detail`) |
| `conflicts` | `--json` | `count`, `files[]` |
| `since [ref]` | `--json` | `from`, `range`, `commits`, `files_changed`, `authors[]` (`commits`, `author`) |
| `stash` | `--json` | `count`, `entries[]` (`ref`, `message`, `date`) |
| `changelog` | `--since <ref>` (or bare ref), `--json` | `from`, `range`, `commits`, `groups` (object keyed by type; entries have `hash`, `subject`, `author`) |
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

### Command behavior details

- **`status`**: resolves repo root (`git rev-parse --show-toplevel`), branch,
  last commit/subject, porcelain counts, upstream and ahead/behind. Fails with
  exit `2` outside a Git repository. `--short` prints
  `repo@branch commit* upstream +ahead -behind` (`*` marks dirty; upstream
  omitted when none).
- **`branch`**: lists up to 200 local branches; default branch comes from
  `refs/remotes/origin/HEAD`, then `main`, `master`, current branch. `merged` is
  computed against the default branch; `stale` is true for non-default,
  non-current branches whose last commit is older than 30 days. Ahead/behind are
  computed only when an upstream exists.
- **`tags`**: up to 500 tags sorted by newest creator date, plus latest tag and
  `commits_since_latest` (`<latest>..HEAD`, or `HEAD` when no tags; `null` when
  it cannot be computed). Non-semver tags still list with `semver: false`.
- **`release <version>`**: checks `git status --porcelain` is empty (`git clean`)
  and that tag `v<version>` or `<version>` exists (`git tag`). Both checks use
  status `ok`/`warn`; `valid` requires both. Exits `0` when clean and tagged,
  `2` otherwise. Never creates tags.
- **`conflicts`**: `git diff --name-only --diff-filter=U -z`, capped at 500
  paths. Empty result is successful.
- **`since`**: default reference is latest tag, then `HEAD~10` when that revision
  exists, otherwise the root commit; range `<ref>..HEAD`. Invalid references
  exit `2`; authors capped at 20.
- **`stash`**: lists `git stash list` entries without diffs; empty/unavailable
  stash list succeeds.
- **`changelog`**: up to 500 commits in the range; without `--since` uses the
  latest tag then full history (`range: HEAD`). Groups: `feat`, `fix`, `docs`,
  `style`, `refactor`, `perf`, `test`, `build`, `ci`, `chore`, `revert`, and
  `other`. Text starts with `# Changelog draft` and `Range:`.
- **`diffstat`**: with a reference compares `<ref>..HEAD`; without one compares
  the working tree against `HEAD` (or empty tree when `HEAD` does not exist).
  Uses `git diff --numstat --no-renames -z`, caps at 5,000 parsed records, sorts
  by total changed lines descending. Binary entries use `null` additions and
  deletions and `binary: true`.
- **`contributors`**: `git shortlog -sn` over `<ref>..HEAD` when `--since` is
  given, else `HEAD`.
- **`commit`**: joins positional words with single spaces; validates subject
  (non-empty, max 72 chars, no trailing period) and by default Conventional
  Commits (`feat`, `fix`, `docs`, `style`, `refactor`, `perf`, `test`, `build`,
  `ci`, `chore`, `revert`; optional lowercase scope; non-empty description).
  `--free` checks only structural rules. Never creates a commit; invalid messages
  exit `2`.
- **`hooks`**: checks the 24 standard hook names in the repository hooks dir or
  `core.hooksPath`; reports `installed`, `executable` and `sample`
  (`<name>.sample`). Never installs or modifies hooks.
- **`tracked-ignored`**: `git ls-files -ci --exclude-standard`, capped at 500
  files.
- **`ignore <path>...`**: 1..=100 paths via `git check-ignore -v --non-matching
  -- <paths>`; `git check-ignore` exit `1` becomes an empty match list with
  exit `0`. Use `--` for paths starting with `-`; options must precede `--`.
  Disables path quoting (`core.quotepath=false`) and normalizes Windows path
  separators.
- **`large`**: up to 20,000 tracked files from `git ls-files -z`; matches files
  with size >= `threshold * 1024`, sorted by size descending and truncated to
  `--limit`; `total_bytes` sums all tracked sizes. Always exits `0` unless usage
  is invalid.
- **`binary`**: scans up to 5,000 tracked files; binary when extension is one of
  `png`, `jpg`, `jpeg`, `gif`, `pdf`, `zip`, `gz`, `xz`, `zst`, `bz2`, `7z`,
  `exe`, `dll`, `so`, `dylib`, `wasm`, `class`, `jar`, `ico`, `woff`, `woff2`,
  `ttf`, `otf`, `mp3`, `mp4`, `mov`, `webm`, or the first 8,192 bytes contain a
  NUL byte. `scanned` is files considered (capped at 5,000).
- **`worktrees`**: `git worktree list --porcelain -z`, capped at 100; reports
  path, head, branch (stripped, `null` when detached), bare, detached, locked,
  lock reason, prunable. Offline; never creates, locks or removes worktrees.
- **`submodules`**: `git submodule status`, capped at 500; state mapping:
  space=`initialized`, `-`=`uninitialized`, `+`=`modified`, `U`=`conflict`,
  other=`unknown`; offline; never runs `submodule update`.
- **`repo`**: accepts `owner/repo`, `https://github.com/owner/repo`,
  `http://github.com/owner/repo` or `git@github.com:owner/repo.git` (optional
  `.git` stripped); owner/repo names are validated (ASCII letters, digits, `.`,
  `_`, `-`; no leading `-`, `.` or `..`). Sends read-only HTTPS requests to
  `api.github.com/repos/{owner}/{repo}` plus `/languages` with a 5-second
  timeout, up to 5 redirects, 256 KiB response cap and GitHub JSON headers.
  `GH_TOKEN`/`GITHUB_TOKEN` optionally raise the rate limit. Language is sorted
  by bytes descending then name; `/languages` failure degrades to an empty list.
  Text renders the predominant language's embedded half-block logo (24 languages
  under `remote/repo/logos/*.txt`; unknown languages use a fallback logo with no
  extra requests) beside info lines. Layout flags: `--logo`/`--no-logo`
  (`XFETCH_GIT_LOGO`), `--glyphs`/`--no-glyphs` (`XFETCH_GIT_GLYPHS`),
  `--gap N`/`--gap=N` default 12 max 40 (`XFETCH_GIT_GAP`), `--width N` default
  `COLUMNS` or 80 clamped 40..=400 (`XFETCH_GIT_WIDTH`). Git-style boolean env
  values accept `1`/`true`/`on`/`yes` and `0`/`false`/`off`/`no`. `--json`
  ignores layout options.

### Defaults and limits

| Command | Default or cap |
| --- | --- |
| `branch` | Up to 200 local branches; stale after 30 days |
| `tags` | Up to 500 tags |
| `release` | Exactly one non-empty `<version>`; accepts `v<version>` or `<version>` tag |
| `conflicts` | Up to 500 paths |
| `since` | Latest tag, then `HEAD~10` when it exists, otherwise root commit; authors capped at 20 |
| `stash` | Bounded output |
| `changelog` | Latest tag, then full history; up to 500 commits |
| `diffstat` | `--limit 20` (clamp 1..=500); up to 5,000 parsed records |
| `contributors` | `--limit 20` (clamp 1..=500) |
| `commit` | Subject max 72 characters; no trailing period |
| `hooks` | 24 standard hook names |
| `tracked-ignored` | Up to 500 files |
| `ignore` | 1..=100 paths |
| `large` | `--limit 20`, `--threshold 512` KiB; up to 20,000 tracked files |
| `binary` | `--limit 50`; up to 5,000 scanned files; first 8,192 bytes sniffed |
| `worktrees` | Up to 100 worktrees |
| `submodules` | Up to 500 submodules |
| `repo` | 5 s timeout, 5 redirects, 256 KiB body; gap max 40; width 40..=400 |

## JSON output

All commands emit one JSON object with stable keys. Example:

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

Diagnostics go to stderr, so JSON stdout can be piped to `jq`. Missing upstream
or unavailable values are `null` in JSON and `none` in text.

## Manifest and catalog entry

`xfetch-layer.json` at the repository root:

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

`index.json` contains exactly one entry:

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

`path` is `.` because the repository root is the layer source; `catalog_version`
is the catalog document version, independent from layer version `0.2.0`. The
layer version must agree in `Cargo.toml`, `xfetch-layer.json` and
`index.json` (`entries[0].version`). Generate the index with:

```bash
python3 scripts/generate_catalog.py
python3 scripts/generate_catalog.py --check
```

## Validation, development and release

Local CI:

```bash
bash scripts/ci.sh
```

Runs `cargo fmt --all -- --check`, `cargo clippy --all-targets -- -D warnings`,
`cargo test`, `python3 scripts/generate_catalog.py --check` and
`python3 -m json.tool index.json`.

Local install uses the working tree:

```bash
cargo build --release
xfetch layer install .
xfetch git --short
```

A catalog install by name only sees committed repository content:

```bash
xfetch layer install git
```

Production and released builds depend on `xfetch-layer-api = "0.3.3"` from
crates.io; local development may temporarily use a gitignored
`.cargo/config.toml` patch to an API checkout. CI performs the same patch from a
sibling API checkout and runs on pushes to `main` and PRs to `main`/`dev`;
Dependabot targets `dev` weekly.

Adding a command: pick a responsibility group under `src/features/git/`
(`state`, `history`, `workflow`, `hygiene`, `workspace`, `remote`), reuse the
`context` runner/model, register it in `dispatch.rs`, `metadata.rs` and the
usage string in `mod.rs`, add the command file and tests, update both language
docs, and run `bash scripts/ci.sh`. Do not edit `main.rs`, `layer.rs` or
`feature.rs` for a normal command, and do not add a crate or catalog entry.

Release checklist:

1. Bump `version` in `Cargo.toml` and `xfetch-layer.json`.
2. Regenerate `index.json`.
3. Update `CHANGELOG.md`.
4. Run `bash scripts/ci.sh`.
5. Commit the version, changelog and index changes.
6. Tag the reviewed commit on `main` (`vX.Y.Z`) and run the manual
   `Build release artifacts` workflow (`release.yml`, `workflow_dispatch`, only
   on `main`). It validates that the tag matches Cargo, manifest and index
   versions, tests/builds locked dependencies for `x86_64-unknown-linux-gnu`,
   `aarch64-apple-darwin` and `x86_64-pc-windows-msvc`, and uploads
   `xfetch-layer-git-vX.Y.Z-<target>.tar.gz` plus `.sha256` as workflow
   artifacts. There is no `xfetch-artifacts.json` sidecar; attach archives to a
   GitHub Release manually if desired, and catalog installs build from source.
7. Verify the route resolves with `xfetch layer install git` and optionally
   check Git readiness with `xfetch git release <version>`.

Versioning: semver; new command/behavior bumps minor, fixes bump patch; keep
`sdk_version` `0.3.3` and `min_xfetch_version` `1.0.5` accurate; never create a
new catalog entry for a command.

## Boundaries and candidates

- `dev` owns project/build/review/version checks; `git` owns Git inspection
  including release cleanliness and tags.
- `security` owns inventory, hashing, signing, secrets, file metadata and SSH
  keys; `git` must not read secrets or report security metadata.
- `net` owns local network monitoring.
- Except for the explicit `repo` GitHub lookup, the layer never uses the
  network, so remote-tracking data is only what the local repository already
  contains.
- Implemented commands include `conflicts`, `diffstat`, `contributors`,
  `ignore`, `worktrees`, `submodules`, `release` and `repo`. Remaining
  read-only candidates: `activity` (commit counts per period), `hotspots`
  (most frequently changed files), `lfs` (LFS files/pointers offline), `shallow`
  (shallow clone state) and `sparse` (sparse-checkout state).
