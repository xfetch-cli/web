# WebAssembly Guests

WebAssembly support is no longer linked into the core xfetch binary. It lives in the optional `wasm` runtime layer from [`xfetch-layers/wasm`](https://github.com/xfetch-layers/wasm), installed on demand:

```bash
xfetch install wasm
# or: xfetch layer install wasm
```

Plugins, effects, extensions, commands and layers can still be WebAssembly artifacts instead of native executables. The core detects them by their binary header, dispatches them to the installed runtime layer (a sandboxed wasmtime runtime) and keeps the same JSON protocol, WIT contract, manifests and config, so listing, timeouts and install commands behave the same as with native guests.

Without the runtime layer installed, wasm addons report a clear error explaining how to install it. Native addons do not need it. The central routing catalog resolves `wasm`, and the layer itself supports published prebuilt native artifacts via `xfetch-artifacts.json` (root path supported), raw release binaries and SHA-256 verification; `xfetch layer install wasm --prebuilt` requires an artifact and `--source` builds from source.

## Guest Shapes

| Shape | Target | Contract | Languages |
|-------|--------|----------|-----------|
| Core module | `wasm32-wasip1` | JSON request on stdin, JSON or plain-text response on stdout, host calls through `xfetch.host_call` | Rust, C, C++, Zig, Go, AssemblyScript, ... |
| Component | Component model | Export `run` from the `plugin`, `effect`, `extension`, `command` or `layer` world in the `xfetch:runtime` WIT package with typed host imports | Python (`componentize-py`), JavaScript (`componentize-js`), Rust/C/Go (`wit-bindgen`), .NET, ... |

Detection is content-based: the first eight bytes distinguish core modules (version 1) from components (version 13, layer 1). The file extension does not matter.

## Installation

Install the runtime layer once, then install guests as usual:

```bash
# Runtime layer (optional; native addons work without it)
xfetch install wasm
# or: xfetch layer install wasm
# or: xfetch layer install wasm --prebuilt / --source

# From a local checkout (builds through the manifest when needed)
xfetch plugin install ./plugins/wasm-pacman
xfetch effects install ./effects/wasm-matrix
xfetch extension install ./extensions/wasm-night-mode
xfetch command install ./commands/github
xfetch layer install ./layers/demo

# Prebuilt artifact from a URL (SHA-256 pin recommended)
xfetch plugin install https://example.com/releases/plugin.wasm --sha256 <64-hex-digest>
```

The installer places the artifact as `xfetch-<kind>-<name>.wasm` plus a sidecar manifest in `~/.config/xfetch/`. The `wasm` layer is itself installed from a prebuilt native binary when one is published for the host target, or built from source with Cargo otherwise.

## Manifest

Capabilities and limits are declared in a JSON manifest: a sidecar (`<name>.json` next to the artifact), an embedded `xfetch:manifest` section, or conservative defaults when absent.

```json
{
  "manifest_version": 1,
  "name": "wasm-hello",
  "kind": "info_provider",
  "runtime": "core",
  "capabilities": {
    "http": { "allow": ["https://api.example.com/*"] },
    "exec": { "allow": ["pacman"], "env": ["PATH"] },
    "fs": [{ "host": "/proc", "guest": "/proc", "mode": "ro" }],
    "env": ["LANG"]
  },
  "limits": {
    "timeout_ms": 15000,
    "memory_mb": 64,
    "output_kb": 64,
    "host_call_kb": 256
  }
}
```

Source repositories use `xfetch-plugin.json`, `xfetch-effect.json`, `xfetch-extension.json`, `xfetch-command.json` or `xfetch-layer.json` with the same schema; the installer copies it next to the artifact.

## Capabilities

Capabilities are deny-by-default; empty or missing fields deny the operation.

| Capability | Field | Semantics |
|------------|-------|-----------|
| HTTP | `http.allow` | Glob patterns matched against the full URL. Redirects are re-checked on every hop. |
| Processes | `exec.allow` | Program file-name patterns. No shell is involved and the environment is cleared except for allowlisted names. |
| Filesystem | `fs` | WASI preopens. Strings mount read-only at the expanded path; objects choose `host`, `guest` and `mode` (`ro`/`rw`). |
| Environment | `env` | Variable names exposed to the guest. |
| Arguments | `args` | When true, the guest receives its name as `argv[0]`. |

`log` and `version` host operations are always available.

## Limits

| Field | Default | Meaning |
|-------|---------|---------|
| `timeout_ms` | 30000 | Wall-clock deadline; the config `timeout_secs` value overrides it. |
| `memory_mb` | 256 | Linear memory cap. Python and Go guests need headroom. |
| `output_kb` | 4096 | Cap for the JSON response. |
| `host_call_kb` | 4096 | Cap for a single host-call response. |

## Host Calls

Core modules call `xfetch.host_call` with a JSON operation; components use the typed `fetch`, `exec`, `log` and `protocol-version` imports. Rust core modules can use the `xfetch-guest-api` crate. See the full reference in the [wasm layer repository](https://github.com/xfetch-layers/wasm) (`docs/WASM.md` and its `README.md`).

## Tooling

The `wasm` command is provided by the optional runtime layer; without it the command is not available and wasm addons report an install hint.

```bash
xfetch install wasm
xfetch wasm inspect ./plugin.wasm                  # header, manifest, capabilities
xfetch wasm inspect ./plugin.wasm --json           # the same report as JSON
xfetch wasm run ./plugin.wasm --request '{"version":1,"kind":"info_provider"}'
xfetch wasm run ./plugin.wasm --request-file req.json --kind plugin --timeout 30
xfetch wasm wit                                    # component contract
```

`wasm run` accepts `--request` or `--request-file`, an optional `--kind` (`plugin`, `effect`, `extension`, `command` or `layer`, default `plugin`) and a `--timeout` in seconds that overrides the manifest limit. `wasm inspect` prints the resolved kind, manifest, capabilities and limits without executing the guest; with `--json` it prints the same report as JSON.

## Logging

Guest log lines go to stderr; by default only `warn` and `error` are shown. Set `XFETCH_WASM_LOG_LEVEL` to `off`, `error`, `warn`, `info` or `debug` to change the threshold.

## Security

Wasm guests start with no ambient authority: no filesystem, network, environment or process access unless the manifest grants it, and limits bound time, memory and output. Native plugins keep their full process privileges; choosing wasm is choosing the sandbox. The runtime layer uses wasmtime/wasmtime-wasi 52.0.1, which close RUSTSEC-2026-0691, RUSTSEC-2026-0692 and RUSTSEC-2026-0693. See the wasm layer's `SECURITY.md` for the full trust boundary.

## Examples

| Guest | Language | Shape | Repository |
|-------|----------|-------|------------|
| `wasm-crypto` | Rust | Core module, HTTP | xfetch-cli/plugins |
| `wasm-ip-geo` | Python | Component, HTTP | xfetch-cli/plugins |
| `wasm-pacman` | Go | Core module, exec | xfetch-cli/plugins |
| `wasm-proc` | C | Core module, filesystem | xfetch-cli/plugins |
| `wasm-matrix` | Rust | Core module effect | xfetch-cli/effects |
| `wasm-python-pulse` | Python | Component effect | xfetch-cli/effects |
| `wasm-night-mode` | Rust | Core module extension | xfetch-cli/extensions |
| `wasm-updates-footer` | Go | Core module extension | xfetch-cli/extensions |
| `wasm-lang-labels` | Python | Component extension | xfetch-cli/extensions |

See [xfetch-layers/wasm docs/WASM.md](https://github.com/xfetch-layers/wasm/blob/main/docs/WASM.md) and its [README](https://github.com/xfetch-layers/wasm/blob/main/README.md) for the complete runtime reference, and the [xfetch-cli/api docs](https://github.com/xfetch-cli/api/tree/main/docs) for authoring guides and SDK notes.
