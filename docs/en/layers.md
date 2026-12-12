# Layers

Layers are complete, installable features for xfetch. A layer can provide one
or more top-level commands and, when enabled, transform the fetch pipeline.
Layers are invoked directly as `xfetch <name> [args...]`, without the `run`
prefix used by command addons.

Built-in xfetch subcommands always win. Global flags must come before the layer
name: `xfetch --json demo ...`. Everything after the layer name is passed to the
layer as arguments.

## In this section

Authoring:

- [Overview](layers/authoring/overview.md)
- [Architecture and contract](layers/authoring/architecture.md)
- [Creating a native layer](layers/authoring/native.md)
- [Creating a WebAssembly layer](layers/authoring/wasm.md)
- [Install, catalogs and multi-repo](layers/authoring/catalogs.md)
- [Security, testing and release](layers/authoring/security-release.md)
- [Troubleshooting](layers/authoring/troubleshooting.md)
- [Organization and documentation](layers/authoring/organization.md)
- [Quick reference](layers/authoring/quick-reference.md)

Layer repositories:

- [Catalog](layers/repos/catalog.md)
- [dev](layers/repos/dev.md)
- [git](layers/repos/git.md)
- [security overview](layers/repos/security-overview.md)
- [security usage](layers/repos/security-usage.md)
- [security inventory and trust](layers/repos/security-inventory.md)
- [security development](layers/repos/security-development.md)
- [security testing](layers/repos/security-testing.md)
- [security release](layers/repos/security-release.md)
- [security troubleshooting](layers/repos/security-troubleshooting.md)
- [security metadata](layers/repos/security-metadata.md)

## Installation

```bash
xfetch layer install <name>
xfetch layer install ./layers/my-layer
xfetch layer install https://example.com/releases/layer.wasm --sha256 <64-hex-digest>
xfetch layer install my-layer --repo https://github.com/user/layers.git
```

The installer accepts:

- a catalog name, resolved through the ordered `xfetch-layers/catalog` routing
  catalog (`dev` first);
- a local layer directory with `Cargo.toml` or `xfetch-layer.json`;
- a direct native executable, wasm file or URL;
- a repository, with `--repo` bypassing routing.

Directory sources build native layers with Cargo, or install a wasm artifact when
the manifest declares one. A layer repository may keep the source at its root,
so one repository can be one installable bundle with several features. Installed
layers live in `~/.config/xfetch/layers/` as `xfetch-layer-<name>` (or
`.wasm` plus a sidecar manifest).

Remote installs prefer published prebuilt artifacts and verify their SHA-256.
Use `--source` to build from source, `--prebuilt` to require an artifact and
`--all` to install every routed layer entry.

### Catalog routing

A bare name is resolved in route order: the core reads each category
`index.json` and installs from the matching category repository. `dev` is
always first; `security` follows. A route whose index cannot be fetched is
reported and skipped.

| Variable | Effect |
| --- | --- |
| `XFETCH_LAYER_INDEX` | Override the central routing catalog (URL or local path). |
| `XFETCH_LAYER_REPO` | Fallback repository when no route matches. |
| `XFETCH_LAYER_DEV_DIR` | Extra development lookup directory. |

`--offline` blocks catalog and remote installs. `--repo` bypasses routing for
one install.

## Manage installed layers

```bash
xfetch layer list
xfetch layer list --verbose
xfetch layer info <name>
xfetch layer search <query>
xfetch layer available
xfetch layer update <name>
xfetch layer update --all
xfetch layer update --all --check
xfetch layer rollback <name>
xfetch layer remove <name>
```

The unified form is `xfetch addon layer <action>`; `xfetch layers` and
`xfetch capas` are aliases of `xfetch layer`. Each installed layer owns its own
help: `xfetch <layer> --help` is forwarded to the layer.

## Running a layer

```bash
xfetch demo
xfetch demo hello
xfetch demo --flag value
xfetch --json demo hello
```

The core sends a JSON request on stdin and prints the response `stdout`. Native
layers also receive the command arguments as process arguments. With `--json`,
the core wraps the result:

```json
{
  "schema_version": 1,
  "layer": "demo",
  "args": ["hello"],
  "exit_code": 0,
  "stdout": "hello\n",
  "stderr": "",
  "render": false
}
```

A non-zero `exit_code` is propagated as the xfetch exit code. The response can
ask the core to render the output through the configured layout and logo with
`"render": true`.

## Fetch hooks

Layers can modify xfetch behavior through two opt-in hooks. Install the layer
first, then list it under `layers` in the config:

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

- `pre_fetch` runs after the theme, config providers and CLI overrides, before
  probes and rendering. It receives the resolved `config` and can return a
  replacement config: modules, layout, colors, labels, formats, icons, plugins,
  effects, logo and so on.
- `post_render` runs after the content lines are rendered, before intro effects
  and printing. It receives `lines` and can return replacement lines.

Hooks run in config order. A hook that fails or returns an invalid payload is
reported on stderr and skipped; it never aborts the fetch. The core keeps the
user's `layers` list, `--no-color`, `--offline` and `--no-cache` settings
authoritative, so a pre-fetch layer cannot re-enable network access or disable
itself.

`pre_fetch` runs for the normal fetch and its output modes (`--json`, `--get`,
templates and daemon modes, including live-daemon reloads). `post_render`
applies only to the normal text draw. Neither hook runs for `--share`, the TUI
preview or `xfetch run --render`.

## Protocol

Layers use protocol version `1` and `kind: "layer"`. Every operation returns one
JSON object.

Request:

```json
{
  "version": 1,
  "kind": "layer",
  "layer": "demo",
  "operation": "command",
  "command": "demo",
  "argv": ["hello"],
  "cwd": "/home/user/project",
  "env": {},
  "args": null,
  "config": null,
  "lines": null,
  "admin": null
}
```

Response:

```json
{
  "exit_code": 0,
  "stdout": "hello\n",
  "stderr": "",
  "render": false,
  "config": null,
  "lines": null
}
```

Operations are `command`, `describe`, `pre_fetch` and `post_render`. The
`describe` operation returns `{name, version, kind, description, usage,
commands, hooks, options}`. Native layers can also read `XFETCH_LAYER`,
`XFETCH_LAYER_OPERATION`, `XFETCH_LAYER_COMMAND` and `XFETCH_VERSION`.

## WebAssembly layers

Wasm layers are detected by their header and run under the manifest policy.
Capabilities are deny-by-default. Use the `layer` world in
`xfetch:runtime@0.1.0` for component guests, or the JSON stdin/stdout contract
for `wasm32-wasip1` core modules. See [WebAssembly guests](wasm) and the
[Layer SDK](https://github.com/xfetch-cli/api/blob/main/docs/layer-sdk.md).

## Official layers

| Layer | Commands | Description |
| --- | --- | --- |
| `dev` | `xfetch dev ...` | Project detection, tools, docs review, release checks, summary and test runners. |
| `git` | `xfetch git ...` | Repository status, branches, tags, history, hygiene and workspaces. |
| `security` | `xfetch security ...` | Offline inventory, OpenSSH-signed snapshots, comparison and file metadata. |

The catalog lives in `xfetch-layers/catalog`; each layer repository publishes
its own `index.json`, manifest and documentation.

> `dev` and `security` are the current routing entries. `git` is published in `xfetch-layers/git`; until its route is added to the catalog, install it explicitly with `xfetch layer install git --repo https://github.com/xfetch-layers/git.git`.

## Security

- Native layers run unsandboxed with your user privileges; install layers you
  trust.
- Wasm layers are sandboxed by their manifest capabilities and limits.
- Commands are available after install; hooks only run when explicitly listed
  in `layers`.
- Hook output is validated before it replaces the config or the rendered lines.

## Related documents

- [Layer author documentation](https://github.com/xfetch-layers/docs)
- [Layer API and SDK](https://github.com/xfetch-cli/api/blob/main/docs/layer-sdk.md)
- [WebAssembly guests](wasm)
- [Daemon mode](daemon)
- [CLI reference](cli)
