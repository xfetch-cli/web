# Quick reference

## Commands

```bash
xfetch <layer> [args...]                       # run an installed layer
xfetch layer install <source>                  # catalog, path, file, URL, repo
xfetch install <name>                          # alias of layer install <name>
xfetch layer install <source> --repo <url>
xfetch layer install <wasm-url> --sha256 <hex>
xfetch layer install <name> --prebuilt         # require published artifact
xfetch layer install <name> --source           # build from source
xfetch layer install --all [--force] [--sequential] [--prebuilt|--source]
xfetch layer list [--verbose]
xfetch layer info <name>
xfetch layer search [query]
xfetch layer available
xfetch layer update <name> [--check] [--force] [--prebuilt|--source]
xfetch layer update --all [--check] [--source]
xfetch layer rollback <name>
xfetch layer remove <name>
```

Aliases:

```bash
xfetch layers ...
xfetch capas ...
xfetch addon layer ...
xfetch install <name>    # same as xfetch layer install <name>
```

## Paths and names

```text
~/.config/xfetch/layers/xfetch-layer-<name>              native
~/.config/xfetch/layers/xfetch-layer-<name>.exe          native on Windows
~/.config/xfetch/layers/xfetch-layer-<name>.wasm         wasm
~/.config/xfetch/layers/xfetch-layer-<name>.json         sidecar manifest (wasm or native guest_runtime)
~/.config/xfetch/layers/xfetch-layer-<name>.install.json receipt
```

Source layout: root with matching `xfetch-layer.json`, or `layers/<name>`.

## Prebuilt install and update policy

- Native repositories publish `xfetch-artifacts.json` at the repository root
  (or catalog `path`): `schema_version: 1`, `kind: "layer"`, `artifacts` map of
  target key → `{url, sha256}`. Raw release binaries are named
  `xfetch-layer-<name>-<target-triple>`.
- Wasm guest/layer manifests use `artifact_url` + `sha256`; wasm runtime layer
  prebuilt binaries also use `xfetch-artifacts.json`.
- Catalog installs and `layer update` prefer a verified prebuilt artifact for the
  host target; SHA-256 is verified before writing. The repository
  `xfetch-layer.json` is copied as sidecar when present.
- `--prebuilt` requires a catalog name + published artifact and fails instead of
  falling back to source (invalid with local path/URL/`--repo`).
- `--source` forces a source build (conflicts with `--prebuilt`). `install --all`
  and `update --all` follow the same policy.
- Errors are fail-closed: missing/invalid artifact metadata, insecure URLs,
  unsupported schema and SHA-256 mismatches are errors, never silent source
  rebuilds. `update` keeps the installed version and exits non-zero.

## Catalog routes

Default routing catalog:
`https://raw.githubusercontent.com/xfetch-layers/catalog/main/index.json`
(`schema_version` 1, `catalog_version` `0.2.0`). Routes are searched in order:

| Category | Priority | Description | Layer version | `min_xfetch_version` |
| --- | --- | --- | --- | --- |
| `dev` | 0 | Developer workflow layers | `0.1.0` | `1.0.5` |
| `security` | 10 | Security, audit and verification layers | `0.1.0` | `1.0.5` |
| `git` | 20 | Git repository inspection layer | `0.2.0` | `1.0.5` |
| `net` | 30 | Local network monitoring toolkit | `0.1.0` | `1.0.5` |
| `wasm` | 40 | WebAssembly guest runtime and tooling | `0.1.0` | `1.0.7` |

`dev` is also the fallback repository when no route matches. SDK is
`xfetch-layer-api` `0.3.3`. Layer `index.json` `catalog_version` belongs to each
layer repo; central `catalog_version` changes only with routing structure.

## Official layers

| Layer | Command | Notes |
| --- | --- | --- |
| `dev` | `xfetch dev ...` | `project`, `tools`, `review`, `release`, `summary`, `check`, `tree`; prebuilt artifacts |
| `git` | `xfetch git ...` | state, history, workflow, hygiene, workspace, `repo` (one read-only GitHub lookup) |
| `security` | `xfetch security ...` | offline `inventory` (collect/schema/sign/verify/compare) + file `metadata` |
| `net` | `xfetch net ...` | `summary`, `interfaces`, `routes`, `neighbors`, `ports`, `dns`, `traffic`, `firewall`, `wireless`, `review`, `probe`, `report`; artifacts empty in beta |
| `wasm` | `xfetch wasm ...` | `inspect`, `run`, `wit`; optional runtime layer for all wasm guests; prebuilt artifacts |

Install the wasm runtime layer with `xfetch install wasm` (or
`xfetch layer install wasm`) before installing/running wasm plugins, effects,
extensions, commands or layers. Without it the core rejects guest artifacts with
an install hint. The core no longer links wasmtime.

## Environment

| Variable | Meaning |
| --- | --- |
| `XFETCH_LAYER_REPO` | Default/fallback layer repository (`xfetch-layers/dev`) |
| `XFETCH_LAYER_INDEX` | Routing catalog URL or local path |
| `XFETCH_LAYER_DEV_DIR` | Development lookup directory |
| `XFETCH_LAYER` | Layer name, inside the layer |
| `XFETCH_LAYER_OPERATION` | Operation, inside the layer |
| `XFETCH_LAYER_COMMAND` | Command, inside the layer |
| `XFETCH_VERSION` | Core version, inside the layer |
| `XFETCH_ALLOW_BUILD` | Confirm manifest build commands non-interactively |

## Protocol request

```json
{
  "version": 1,
  "kind": "layer",
  "layer": "demo",
  "operation": "command",
  "command": "demo",
  "argv": [],
  "cwd": "/home/user/project",
  "env": {},
  "args": null,
  "config": null,
  "lines": null,
  "admin": null
}
```

## Protocol response

```json
{
  "exit_code": 0,
  "stdout": "",
  "stderr": "",
  "render": false,
  "config": null,
  "lines": null
}
```

## Operations

| Operation | Request payload | Response payload |
| --- | --- | --- |
| `command` | `argv` | `stdout`, `stderr`, `exit_code`, `render` |
| `describe` | `admin` | `LayerDescription` JSON |
| `pre_fetch` | `config`, `args` | `config` |
| `post_render` | `lines`, `args` | `lines` |

Wasm provider protocol adds private core-to-layer `xfetch-runtime/1` operations
(`detect`, `describe`, `execute`, `install_file`, `download_install`,
`install_source`, `name_from_path`, `prebuilt_resolve`, `prebuilt_install`) on
stdin/stdout. Prebuilt native artifacts are install policy, not layer protocol.

## Hook config

```jsonc
{
  "layers": [
    {
      "layer": "demo",
      "hooks": ["pre_fetch", "post_render"],
      "args": { "mode": "compact" },
      "timeout_secs": 10
    }
  ]
}
```

## Hook matrix

| Mode | pre_fetch | post_render |
| --- | --- | --- |
| Normal text | Yes | Yes |
| `--json` / `--get` / template | Yes | No |
| Daemon / live reload | Yes | No |
| `--share` / TUI preview / `run --render` | No | No |

## Exit codes

| Code | Meaning |
| --- | --- |
| `0` | Success |
| `1` | Generic failure |
| `2` | Usage error |
| `3` | Config error |
| `4` | Network/offline error |
| `5` | Addon error |
| `6` | Update error |
| `7` | Not found |

## Built-in names to avoid

```text
plugin extension command layer run theme logo effects addon install update
doctor modules config completions man schema paths env build-info self-uninstall
```

`install <name>` is a built-in alias of `layer install`. `wasm` is no longer
reserved: it is the official optional runtime layer invoked as `xfetch wasm ...`
after installation.

## Manifest template

Native layer `xfetch-layer.json`:

```json
{
  "manifest_version": 1,
  "name": "demo",
  "version": "0.1.0",
  "description": "Demo layer",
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

For wasm, set `kind: "layer"`, `runtime` to `core` or `component`, `artifact` to
the `.wasm` path, `artifact_url`/`sha256` for prebuilt downloads, and declare
capabilities and limits. A wasm runtime provider layer also declares
`guest_runtime` (`id`, `protocol`, `extensions`, `magic_hex`) as in the official
`wasm` layer (`min_xfetch_version` `1.0.7`).

## Catalog entry template

`index.json`:

```json
{
  "schema_version": 1,
  "catalog_version": "0.1.0",
  "entries": [
    {
      "name": "demo",
      "description": "Demo layer",
      "version": "0.1.0",
      "kind": "layer",
      "runtime": "native",
      "path": ".",
      "install": "demo",
      "sdk_version": "0.3.3",
      "min_xfetch_version": "1.0.5"
    }
  ]
}
```

Route `repo`/`ref`/`category` are filled from the central routing route when
omitted; `path: "."` means the repository root. `dev` uses `version` `0.1.0`,
`catalog_version` `0.1.0`, SDK `0.3.3`, min core `1.0.5`; `git` uses layer
version `0.2.0` with `index.json` `catalog_version` `0.1.0`.

## Prebuilt artifacts template

`xfetch-artifacts.json` at repository root:

```json
{
  "schema_version": 1,
  "kind": "layer",
  "artifacts": {
    "x86_64-unknown-linux-gnu": {
      "url": "https://github.com/xfetch-layers/demo/releases/download/v0.1.0/xfetch-layer-demo-x86_64-unknown-linux-gnu",
      "sha256": "<64-hex-digest>"
    }
  }
}
```

Target keys match most specific first: full host triple, `<os>-<arch>`,
`<arch>-<os>`, and `universal-apple-darwin` on macOS. Use raw release binaries
named `xfetch-layer-<name>-<target-triple>`; verify assets and digests before
committing the sidecar.

## Mini native layer

```rust
use xfetch_layer_api::{LayerResponse, read_layer_request, write_layer_response};

fn main() -> Result<(), String> {
    let request = read_layer_request()?;
    let response = match request.operation {
        xfetch_layer_api::LayerOperation::Command => {
            LayerResponse::text(format!("hello {}\n", request.argv.join(" ")))
        }
        xfetch_layer_api::LayerOperation::PreFetch => {
            LayerResponse::config(request.config.unwrap_or_default())
        }
        xfetch_layer_api::LayerOperation::PostRender => {
            LayerResponse::lines(request.lines.unwrap_or_default())
        }
        xfetch_layer_api::LayerOperation::Describe => LayerResponse::default(),
    };
    write_layer_response(&response)
}
```

## Docs decision

- Canonical shared docs: `xfetch-layers/docs`
- Contract: `xfetch-cli/api` (`layer` world in `xfetch:runtime@0.1.0`)
- Core behavior: `xfetch-cli/xfetch` (`docs/en/guides/LAYERS.md`)
- Routing catalog: `xfetch-layers/catalog`
  (`docs/{en,es}/discovery-structure.md` is the latest routing reference)
- Org profile: `xfetch-layers/.github`
- Layer repos: `dev`, `git`, `security`, `net`, `wasm`
