# Overview

## What a layer is

A layer is a complete, installable feature for xfetch. It is an executable or
WebAssembly guest that the core runs as a separate process. Installing a layer
makes its commands available; enabling it in the config lets it participate in
the fetch lifecycle.

The defining property is the command surface:

```bash
xfetch <layer> [args...]
```

A layer named `inventory` is installed as `xfetch-layer-inventory` and invoked
as `xfetch inventory`. A layer named `git` is invoked as `xfetch git`. No
`run` prefix is required.

The second property is the optional fetch hook surface:

```jsonc
{
  "layers": [
    { "layer": "demo", "hooks": ["pre_fetch", "post_render"] }
  ]
}
```

Hooks are opt-in. Installing a layer does not by itself change the fetch.

## Vocabulary

| Term | Meaning |
| --- | --- |
| Layer | The logical feature and its executable/guest artifact |
| Layer name | The short top-level command name, for example `inventory` |
| Installed binary | `xfetch-layer-<name>` (`xfetch-layer-<name>.exe` on Windows) |
| Installed wasm | `xfetch-layer-<name>.wasm` plus `xfetch-layer-<name>.json` |
| Layer directory | `~/.config/xfetch/layers` |
| Request | JSON sent by the core to the layer on stdin |
| Response | JSON returned by the layer on stdout |
| Operation | `command`, `describe`, `pre_fetch` or `post_render` |
| Hook | A layer invocation during the fetch lifecycle |
| Catalog | Remote `index.json` that advertises installable layers |
| Layer repository | A repo such as `xfetch-layers/dev` that ships one layer bundle |
| Routing catalog | Ordered layer routes; `dev` first, then each layer repository index |

## The two execution surfaces

### 1. Commands

The core resolves an unknown top-level command as a layer:

```text
xfetch inventory
  -> clap external subcommand
  -> core resolves xfetch-layer-inventory
  -> operation = "command"
  -> argv = []
  -> layer returns LayerResponse { stdout: "<report JSON>", exit_code: 0 }
  -> core prints stdout
```

Examples:

```bash
xfetch inventory
xfetch inventory sign report.json --key key
xfetch inventory verify report.json --signature report.sig \
  --allowed-signers allowed_signers --identity inventory-demo
xfetch inventory compare before.json after.json \
  --before-signature before.sig --after-signature after.sig \
  --allowed-signers allowed_signers --identity inventory-demo
```

The layer is responsible for parsing `argv` after its own name. The core does
not know the layer's subcommand tree.

### 2. Fetch hooks

Hooks are explicit in the config. They are not commands and do not require the
user to type the layer name.

```jsonc
{
  "layers": [
    {
      "layer": "dev-context",
      "hooks": ["pre_fetch"],
      "args": { "profile": "work" },
      "timeout_secs": 10
    },
    {
      "layer": "dev-decorate",
      "hooks": ["post_render"],
      "args": { "style": "compact" }
    }
  ]
}
```

- `pre_fetch` receives the resolved config and can replace it. Use it to change
  modules, layout, colors, labels, formats, effects, plugins, logo settings or
  any other config field.
- `post_render` receives the rendered content lines and can replace them. Use
  it to decorate, filter or reorder the printed lines.

Hooks run in config order. A failing hook is reported on stderr and skipped; it
cannot abort the fetch.

## Native and WebAssembly layers

| Runtime | Artifact | Process model | Best for |
| --- | --- | --- | --- |
| Native | `xfetch-layer-<name>` | Ordinary OS process, unsandboxed | Files, `ssh-keygen`, git, package managers, local tools |
| Wasm core module | `xfetch-layer-<name>.wasm` | wasmtime, WASI, manifest policy | Portable logic with explicit capabilities |
| Wasm component | `xfetch-layer-<name>.wasm` | wasmtime component model, typed WIT host | Portable components with typed host calls |

Native layers are the simplest choice when the feature needs to run local
tools or read arbitrary files. Wasm layers are the choice when portability and
deny-by-default capability enforcement matter more than direct system access.

## Lifecycle

```text
Author writes a layer
  -> builds native binary or wasm artifact + xfetch-layer.json
  -> publishes a catalog entry (kind: "layer")
  -> optionally publishes prebuilt native artifacts (xfetch-artifacts.json)
  -> user runs xfetch layer install <name> (or xfetch install <name>)
     -> core resolves catalog/repo/source
     -> prefers a verified prebuilt artifact for the host target
     -> or builds from source with --source / when no artifact exists
     -> writes artifact + sidecar + install receipt atomically
  -> user runs xfetch <name> [args...]
  -> optional: user adds the layer to the "layers" config list
     -> pre_fetch and/or post_render run during xfetch fetch
```

Management commands:

```bash
xfetch layer install <name|path|url>
xfetch install <name>
xfetch layer install <path> --repo <repo>
xfetch layer install <wasm-url> --sha256 <64-hex>
xfetch layer install <name> --prebuilt
xfetch layer install <name> --source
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

Aliases:

```bash
xfetch layers ...     # same as xfetch layer ...
xfetch capas ...      # same as xfetch layer ...
xfetch addon layer ...  # unified addon family form
xfetch install <name> # same as xfetch layer install <name>
```

## When to build a layer

Build a layer when the feature:

- deserves its own top-level command;
- can live outside the core binary and release cycle;
- benefits from independent versioning and installation;
- may need to modify the fetch output in a way that is opt-in;
- should be grouped in a layer repository, such as `dev`, `git`, `security`,
  `net` or `wasm`.

Do not build a layer when the feature:

- must be available before any install step;
- must integrate with an existing built-in command in a way the current
  command surface cannot express (for example `xfetch schema inventory`);
- must appear in `xfetch --help`, completions and the man page automatically;
- needs to be part of the signed core binary for trust reasons.

## Relationship to other addon families

| Family | Invocation | Role | Config |
| --- | --- | --- | --- |
| Plugin | During fetch | Add info lines or logo frames | `info_plugins`, `logo_animation` |
| Effect | During fetch | Animate rendered lines | `effects` |
| Extension | Config load | Mutate the resolved config | `config_providers` |
| Command | `xfetch run <name>` | Run an on-demand command | none |
| Layer | `xfetch <name>` | Top-level command and optional fetch hooks | `layers` for hooks |

## Current implementation status

Implemented:

- protocol version 1 and `kind: "layer"`;
- `xfetch-layer-api` 0.3.3 crate and the `layer` world in
  `xfetch:runtime@0.1.0`;
- direct `xfetch <name>` dispatch and the `xfetch install <name>` alias;
- native and wasm execution; the wasm runtime ships as the optional official
  `wasm` layer (`xfetch install wasm`) and the core no longer links wasmtime;
- `describe`;
- `pre_fetch` and `post_render`;
- install, list, info, search, update, rollback, remove;
- prebuilt native artifacts via `xfetch-artifacts.json`, SHA-256 verification,
  `--prebuilt`/`--source` install and update policy, fail-closed errors;
- official routing entries for `dev`, `security`, `git`, `net` and `wasm`;
- receipts, backup, doctor, paths, schema kinds, TUI listing and describe;
- tests and help snapshots.

Known limitations:

- one routing catalog source;
- no automatic help/completion/man integration;
- `xfetch schema` is closed;
- native layers are unsandboxed;
- non-UTF-8 command arguments are rejected.

These limitations are explained where they matter and summarized in 08.
