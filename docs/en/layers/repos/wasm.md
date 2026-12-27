# Wasm layer

## One repository, one installable layer

`xfetch-layers/wasm` publishes **one installable native layer** (`wasm`) and
one publishable crate (`xfetch-layer-wasm`, library name
`xfetch_wasm_runtime`). The layer keeps the wasmtime engine, WASI and
component-model runners, capability policy, manifests, inspection, installers
and prebuilt resolution out of the xfetch core.

```bash
xfetch install wasm
# or
xfetch layer install wasm
```

The layer version is `0.1.0`, SDK `xfetch-layer-api` `0.3.3`, and minimum core
`1.0.7`. The crate targets Rust 1.98.0 with edition 2024 and has no `anyhow`
dependency. The layer is installed from a prebuilt native binary when one is
published for the host, or built from source with Cargo otherwise.

The core keeps only the generic `src/addons/runtime/` seam. Wasm plugins,
effects, extensions, command addons and layers require this runtime layer:
without it the core rejects guest artifacts with an actionable install hint
(`xfetch install wasm`). The `wasm` command itself is available only after the
layer is installed.

## Why the runtime lives in a layer

- Keeps the large wasmtime/WASI/component-model dependency tree out of the core
  binary and its release train.
- Lets the runtime, WIT tooling and guest contract evolve as a separately
  versioned layer with its own prebuilt binaries.
- Preserves the core's dependency surface for users who do not run Wasm guests.
- Keeps one shared runtime implementation for every guest kind through a
  private versioned provider protocol.

## Commands

| Command | Description |
| --- | --- |
| `xfetch wasm inspect <path> [--json]` | Print the resolved kind, manifest, capabilities and limits of an artifact without executing it |
| `xfetch wasm run <path> [--request <JSON> \| --request-file <PATH>] [--timeout <SECS>] [--kind plugin\|effect\|extension\|command\|layer]` | Execute a wasm guest with a raw JSON request and print its response. Useful for authors and scripted end-to-end checks |
| `xfetch wasm wit` | Print the WIT package for component guests (`componentize-py`, `componentize-js`, `wit-bindgen`, ...) |
| `xfetch wasm --help` | Print usage and the command list |

`run` defaults `--kind` to `plugin`; `--timeout` is in seconds and overrides the
manifest limit. Logs, guest stderr and child-process output go to stderr; stdout
only carries the JSON layer response (or provider response).

## Guest contracts

Two artifact shapes are recognized from the 8-byte wasm preamble, never from
the file name:

- **Core modules** (version `1`, typically `wasm32-wasip1`): the JSON request
  arrives on stdin, the JSON response goes to stdout, and host capabilities are
  exposed through the `xfetch.host_call` import (`http`, `exec`, `log`,
  `version`).
- **Components** (version `13`, layer `1`): one of the `plugin`, `effect`,
  `extension`, `command` or `layer` worlds in
  [`wit/xfetch-runtime.wit`](https://github.com/xfetch-layers/wasm/blob/main/wit/xfetch-runtime.wit),
  run through WASI preview 2 with typed `host` imports.

Both shapes use the layer JSON contract (`LayerRequest`/`LayerResponse`,
protocol `1`, `kind: "layer"`; command guests return plain text lines).
Components export `run(request: string) -> result<string, string>` from their
world and import `xfetch:runtime/host` (`fetch`, `exec`, `log`,
`protocol-version`) with deny-by-default capabilities.

Manifests are resolved in order: sidecar `<stem>.json` (for example
`xfetch-plugin-weather.json`), an embedded `xfetch:manifest` custom section,
then a restrictive default (no HTTP, exec, filesystem, environment or args).
Capabilities are deny-by-default. The same manifest schema is used for source
files named `xfetch-plugin.json`, `xfetch-effect.json`,
`xfetch-extension.json`, `xfetch-command.json` or `xfetch-layer.json`.

### Manifest capabilities and limits

- `capabilities.http.allow`: URL glob patterns (`*`, `?`); redirects are
  re-checked on every hop (at most 5).
- `capabilities.exec.allow`: program filename patterns; argv is passed verbatim
  without a shell; `exec.env` allowlists forwarded variables. Timeouts kill the
  process tree.
- `capabilities.fs`: read-only path strings or `{host, guest, mode}`
  (`ro`/`rw`) preopens.
- `capabilities.env`: exposed variable names (`["*"]` forwards everything,
  discouraged).
- `capabilities.args`: whether the guest receives `argv[0]`.
- `limits`: `timeout_ms` (default 30000), `memory_mb` (256), `output_kb`
  (4096) and `host_call_kb` (4096). Wasmtime epoch interruption enforces the
  wall-clock deadline; `log` and `version` host operations are always available.

`xfetch-artifacts.json` and `xfetch-layer.json` carry the layer's own packaging
metadata; guest manifests belong to each guest repository.

## Runtime provider protocol

The xfetch core drives the layer through a private versioned JSON protocol on
stdin/stdout. A request is recognized when its `protocol` field starts with
`xfetch-runtime/`:

```json
{ "protocol": "xfetch-runtime/1", "operation": "detect", "args": { "path": "/path/to/guest.wasm" } }
```

Responses always exit with status `0` (errors are encoded in JSON):

```json
{ "protocol": "xfetch-runtime/1", "ok": true, "result": { "handles": true, "kind": "core-module" } }
{ "protocol": "xfetch-runtime/1", "ok": false, "error": "unknown runtime operation 'nope'" }
```

| Operation | Arguments | Result |
| --- | --- | --- |
| `detect` | `path` | `{ handles, kind }` (`core-module`, `component` or `null`) |
| `describe` | `path` | `{ handles, runtime, manifest_source, info }` mirroring the core `AddonEntry` view |
| `execute` | `path`, `kind`, `request_base64`, `timeout_ms` | `{ stdout_base64 }` |
| `install_file` | `artifact`, `sha256`, `dest_dir`, `prefix`, `name`, `label` | `{ installed: true }` |
| `download_install` | `url`, `manifest`, `sha256`, `dest_dir`, `prefix`, `name`, `label` | `{ installed: true }` |
| `install_source` | `dir`, `label`, `name`, `sha256`, `dest_dir`, `prefix` | `{ handled }` |
| `name_from_path` | `path` | `{ name }` |
| `prebuilt_resolve` | `kind`, `repo`, `reference`, `path` | `{ found, artifact? }` |
| `prebuilt_install` | `artifact`, `name`, `label`, `sha256_override`, `dest_dir`, `prefix` | `{ installed: true }` |

`describe` reports `manifest_source` as `sidecar`, `embedded` or `default`. For
`default` the manifest fields are `null`, `timeout_ms` is `30000`,
`capability_lines` contains the deny-by-default notice and `limits_line` is
`null`. Otherwise `capability_lines` and `limits_line` match the historical
`AddonEntry` output verbatim. Prebuilt resolution reads `xfetch-<label>.json`
with `artifact_url` + 64-hex `sha256`, enforces HTTPS for artifact URLs
(loopback HTTP is allowed for development), and validates safe repository
paths.

## Library API

The crate exposes the runtime as library `xfetch_wasm_runtime`:

```rust
use std::path::Path;
use std::time::Duration;
use xfetch_wasm_runtime::{GuestKind, inspect, run_request};

fn main() -> Result<(), String> {
    let path = Path::new("guest.wasm");
    let report = inspect::inspect_text(path, true)?;
    println!("{}", report);

    let response = run_request(
        path,
        br#"{"kind":"info_provider"}"#,
        Some(Duration::from_secs(10)),
        GuestKind::Plugin,
    )?;
    println!("{}", String::from_utf8_lossy(&response));
    Ok(())
}
```

The facade re-exports the WIT contract, `GuestKind` and `run_request`; the
modules provide inspection (`inspect.rs`), detection (`detect.rs`), manifest
loading (`manifest/`), policy (`policy.rs`), the shared engine (`engine.rs`),
host calls (`host/`), runners (`runner/`), installers (`install/`), prebuilt
resolution (`prebuilt.rs`), hashing (`hash.rs`) and platform facades
(`platform/`).

## Manifest and catalog entry

`xfetch-layer.json` at the repository root:

```json
{
  "manifest_version": 1,
  "name": "wasm",
  "version": "0.1.0",
  "description": "WebAssembly guest runtime and tooling for xfetch",
  "kind": "layer",
  "runtime": "native",
  "entry": "run",
  "sdk_version": "0.3.3",
  "min_xfetch_version": "1.0.7",
  "limits": {
    "timeout_ms": 30000,
    "memory_mb": 64,
    "output_kb": 128,
    "host_call_kb": 64
  },
  "guest_runtime": {
    "id": "wasm",
    "protocol": 1,
    "extensions": ["wasm"],
    "magic_hex": "0061736d"
  }
}
```

`guest_runtime` registers the layer as the core's Wasm guest runtime provider
(protocol `1`, `.wasm` extension, wasm binary magic `\0asm`).

`index.json` contains exactly one entry:

```json
{
  "schema_version": 1,
  "catalog_version": "0.1.0",
  "entries": [
    {
      "name": "wasm",
      "description": "WebAssembly guest runtime and tooling for xfetch",
      "version": "0.1.0",
      "kind": "layer",
      "runtime": "native",
      "path": ".",
      "install": "wasm",
      "sdk_version": "0.3.3",
      "min_xfetch_version": "1.0.7"
    }
  ]
}
```

`path` is `.` because the repository root is the layer source.

### Prebuilt native artifacts

`xfetch-artifacts.json` publishes one raw release binary URL and SHA-256 per
target:

```json
{
  "schema_version": 1,
  "kind": "layer",
  "artifacts": {
    "aarch64-apple-darwin": { "url": "https://github.com/xfetch-layers/wasm/releases/download/v0.1.0/xfetch-layer-wasm-aarch64-apple-darwin", "sha256": "..." },
    "aarch64-unknown-linux-gnu": { "url": "https://github.com/xfetch-layers/wasm/releases/download/v0.1.0/xfetch-layer-wasm-aarch64-unknown-linux-gnu", "sha256": "..." },
    "x86_64-apple-darwin": { "url": "https://github.com/xfetch-layers/wasm/releases/download/v0.1.0/xfetch-layer-wasm-x86_64-apple-darwin", "sha256": "..." },
    "x86_64-pc-windows-msvc": { "url": "https://github.com/xfetch-layers/wasm/releases/download/v0.1.0/xfetch-layer-wasm-x86_64-pc-windows-msvc", "sha256": "..." },
    "x86_64-unknown-linux-gnu": { "url": "https://github.com/xfetch-layers/wasm/releases/download/v0.1.0/xfetch-layer-wasm-x86_64-unknown-linux-gnu", "sha256": "..." }
  }
}
```

The release workflow fills the sidecar after the first tagged release builds and
verifies every target. `xfetch layer install wasm` / `xfetch install wasm` and
`layer update` prefer the verified prebuilt binary; when no artifact is
published for the platform (or with `--source`), the installer builds the layer
from source. `--prebuilt` requires an artifact and fails closed; invalid
metadata or SHA-256 mismatches never silently fall back to source. Raw binary
assets are installed with a sidecar manifest copied from the repository, and a
native binary's adjacent manifest is preserved as its sidecar.

## Repository layout

```text
wasm/
├── Cargo.toml, Cargo.lock
├── xfetch-layer.json
├── index.json
├── xfetch-artifacts.json
├── README.md, CHANGELOG.md, LICENSE, SECURITY.md
├── .gitattributes
├── .github/workflows/{ci.yml,security.yml,native-artifacts.yml}
├── scripts/{generate_catalog.py,ci.sh,native-artifacts.sh}
├── tests/wasm_e2e.rs
├── wit/xfetch-runtime.wit          vendored component contract (canonical: xfetch-cli/api)
└── src/
    ├── lib.rs, main.rs
    ├── layer.rs                    layer protocol: describe, inspect, run, wit, help, hooks
    ├── provider/                   xfetch-runtime/1 JSON provider operations
    ├── detect.rs, inspect.rs, policy.rs, prebuilt.rs, hash.rs, atomic_fs.rs, console.rs, net.rs, subprocess.rs
    ├── manifest/                   manifest model, sidecar/embedded loading, defaults
    ├── platform/                   target-selected facades; shared/, unix/, windows/
    ├── engine.rs                   shared wasmtime engine, cache and epoch ticker
    ├── host/                       host-call dispatch: http, exec, log
    ├── runner/                     WASI preview 1 core runner + component-model runner
    └── install/                    install plans, downloads, build, atomic writes
```

## Building, testing and releases

```bash
cargo fmt --all -- --check
cargo clippy --all-targets -- -D warnings
cargo test
bash scripts/ci.sh   # includes catalog/artifact JSON checks and optional cargo audit
```

Tests include unit tests for every moved module, provider protocol tests and an
end-to-end suite (`tests/wasm_e2e.rs`) that compiles WAT fixtures at test time
and drives the built binary through both the layer protocol and the runtime
provider protocol. Loopback HTTP servers exercise download and prebuilt
installation without external network access.

`.github/workflows/native-artifacts.yml` runs the local CI, plans the five
supported targets (`aarch64-apple-darwin`, `aarch64-unknown-linux-gnu`,
`x86_64-apple-darwin`, `x86_64-pc-windows-msvc`,
`x86_64-unknown-linux-gnu`), creates the `v<version>` GitHub release, builds
and uploads raw `xfetch-layer-wasm-<target>` binaries, then verifies the
published assets and writes their URLs and SHA-256 digests into
`xfetch-artifacts.json` on `main`. The workflow also supports manual dispatch
with a force option. Until the workflow has published a version, an empty
`artifacts` map (or a missing platform entry) makes installers fall back to
building from source.

## Security and trust boundary

The layer is a native executable (`xfetch-layer-wasm`) running with the
invoking user's permissions; it embeds wasmtime and runs guests in-process.
Guests start with no ambient authority:

- HTTP, process execution, filesystem preopens, environment variables and argv
  are exposed only when the resolved manifest (or embedded `xfetch:manifest`
  section) allowlists them. Each host call re-checks policy and the invocation
  deadline.
- HTTP redirects are followed manually (at most five hops) and re-validated
  against `http.allow` per hop; response and host-call sizes are bounded.
- Exec never uses a shell; programs match `exec.allow` by filename, the child
  environment is rebuilt from `exec.env`, and timeouts kill the process tree.
- Wall-clock timeouts use wasmtime epoch interruption; linear memory, stdout
  output and host-call sizes are capped by `limits`.
- Installation downloads (`download_install`, `prebuilt_install`) refuse to
  install without a SHA-256 digest, verify bytes before writing, cap downloads
  at 64 MiB and validate the wasm header; prebuilt resolution requires HTTPS
  (loopback HTTP is allowed for development).

Two paths intentionally leave the sandbox and must be treated as trusted input:

- Manifest `build` commands run on the host with your privileges. They are
  printed and require confirmation on a terminal, or `XFETCH_ALLOW_BUILD=1`
  when non-interactive.
- The layer binary itself is native and unsandboxed; only install the layer and
  guests from trusted repositories and pin downloads with a digest from a
  separate trusted channel when provenance matters.

Logs and child-process output go to stderr so the protocol stdout stays
parseable. For the complete runtime reference, guest shape details, host call
ABI, Windows notes, compilation cache and troubleshooting, see
[WebAssembly guests](../../wasm.md) and the vendored WIT contract. For the API and SDK,
see [xfetch-cli/api](https://github.com/xfetch-cli/api/tree/main/docs).
