# Command addons

Command addons add CLI commands that are installed and run through xfetch.
Unlike plugins, effects, extensions and layers, they never touch the fetch
pipeline: the core sends one JSON request and reads plain text lines back.

## Install and run

Both official command addons are WebAssembly guests. WebAssembly support is not linked into the core binary: install the optional `wasm` runtime layer from `xfetch-layers/wasm` first with `xfetch install wasm` (or `xfetch layer install wasm`); without it, wasm command addons report an install hint. Native commands do not need the layer.

```bash
xfetch install wasm
xfetch command install github
xfetch command install confighunter
xfetch command list
xfetch command search github
xfetch command info github
xfetch command update github
xfetch command rollback github
xfetch command remove github

xfetch run github -- rust-lang/rust
xfetch run github -- https://github.com/rust-lang/rust
xfetch run confighunter list
xfetch run confighunter install cyberpunk
```

Remote installs prefer published prebuilt artifacts and verify their SHA-256
against `artifact_url` + `sha256` in `xfetch-command.json`. Use `--source` to
build from source, `--prebuilt` to require an artifact, `--sha256 <64-hex-digest>`
to pin an artifact from an independent channel, and `--repo <url>` to install
from a fork or mirror. `--offline` blocks catalog and remote installs. The
default catalog is
`https://raw.githubusercontent.com/xfetch-cli/commands/main/index.json`; the
unified form `xfetch addon command <action>` accepts the same actions.

## Render through the layout

Command output is plain text, one field per line. Add `--render` to pass the
lines through the configured layout and logo:

```bash
xfetch run github --render -- rust-lang/rust
xfetch --layout right run github --render -- rust-lang/rust
xfetch --json run github -- rust-lang/rust
```

With `--json`, the core wraps the output as
`{schema_version, command, args, lines}`.

## Official commands

### github

Shows GitHub repository information from `owner/repo`, a GitHub URL or
`git@github.com:owner/repo.git`: full name, author, languages, stars, forks,
watchers, open issues, license, update time, URL and description. It runs as a
sandboxed WebAssembly core module with HTTP access limited to
`https://api.github.com/repos/*` and a 5-second request timeout inside a
15-second guest limit.

### confighunter

Lists, inspects and installs complete config presets from
`xfetch-cli/configs` (default branch `main`):

```bash
xfetch run confighunter list [--branch <branch>]
xfetch run confighunter info <preset> [--branch <branch>]
xfetch run confighunter install <preset> [--branch <branch>] [--no-backup] [--no-progress]
```

`info` prints the requirement checklist (plugins, extensions, fonts, tools) and
the preset README. `install` downloads and verifies every file by SHA-256,
decodes base64 image assets, stages it, backs up replaced files by default,
writes the config under `~/.config/xfetch` and prints the preset README with
the requirement checklist. It has read/write access only to that directory and
HTTP access only to the configs raw host.

## Authoring a command

A command addon is a standalone executable or WebAssembly guest with a
`xfetch-command.json` manifest:

```json
{
  "manifest_version": 1,
  "name": "github",
  "version": "0.1.2",
  "description": "Show GitHub repository information",
  "kind": "command",
  "runtime": "core",
  "build": "cargo build --release --target wasm32-wasip1 -p xfetch-command-github",
  "artifact": "dist/github.wasm",
  "capabilities": {
    "http": { "allow": ["https://api.github.com/repos/*"] }
  },
  "limits": {
    "timeout_ms": 15000,
    "memory_mb": 64,
    "output_kb": 64,
    "host_call_kb": 256
  },
  "artifact_url": "https://github.com/xfetch-cli/commands/releases/download/<tag>/github.wasm",
  "sha256": "<64-hex-digest>"
}
```

- `runtime: "core"` builds to `wasm32-wasip1` and needs the optional `wasm`
  runtime layer at runtime; native commands are supported and run unsandboxed
  without the layer.
- Capabilities are deny-by-default: declare only the HTTP hosts, programs,
  filesystem mounts and environment variables the command needs.
- `artifact_url` and `sha256` are required for prebuilt catalog installs.

Request (stdin):

```json
{
  "version": 1,
  "kind": "command",
  "command": "github",
  "args": ["rust-lang/rust"],
  "cwd": "/home/user/project",
  "env": {}
}
```

Response (stdout): plain text, one field per line. There is no JSON envelope;
the core prints the lines verbatim. Use stderr for diagnostics and exit
non-zero on failure. Admin `describe` requests add `operation: "describe"` and
an optional `admin` object, and print JSON metadata with name, version, kind,
description and usage instead. The shared `xfetch-command-api` crate answers
this automatically for Rust commands.

## Environment and catalogs

| Variable | Effect |
| --- | --- |
| `XFETCH_COMMAND_REPO` | Default install repository |
| `XFETCH_COMMAND_INDEX` | Catalog URL or local path |
| `XFETCH_COMMAND_DEV_DIR` | Extra development lookup directory |

See the [Command SDK](https://github.com/xfetch-cli/api/blob/main/docs/command-sdk.md)
and the [commands repository](https://github.com/xfetch-cli/commands).

## Related documents

- [Plugins](plugins)
- [Effects](effects)
- [Extensions](extensions)
- [Layers](layers)
- [WebAssembly guests](wasm)
