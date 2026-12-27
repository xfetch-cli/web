# Net layer

## One repository, one layer

`xfetch-layers/net` publishes **one installable native layer** named `net`. It
is installed once from the routing catalog:

```bash
xfetch layer install net
```

and exposes the top-level command surface:

```bash
xfetch net <summary|interfaces|routes|neighbors|ports|dns|traffic|firewall|wireless|review|probe|report>
```

The repository, layer and command share the name `net`:

- repository: `xfetch-layers/net`
- layer name: `net`
- installed binary: `xfetch-layer-net`
- command: `xfetch net ...`

The layer version is `0.1.0`, SDK `xfetch-layer-api` `0.3.3`, and minimum core
`1.0.5`. It is a local network monitoring toolkit: read-only, local-first by
default, with explicit bounded active probes. The reusable network logic lives
in external `rscluster` crates (principally
[`netsrs`](https://crates.io/crates/netsrs),
[source](https://github.com/rscluster/netsrs)); this crate owns the layer
protocol, CLI surface, progressive help and JSON/text rendering.

`net` currently publishes an empty `xfetch-artifacts.json` (`artifacts: {}`),
and `native-artifacts.yml` is commented out during beta. Catalog installs
therefore build the layer from committed source until the workflow is enabled.

## Why this model

- One install, one update, one version for the network toolkit.
- Shared argument parsing, JSON output, help and tests.
- No catalog noise: one entry, `net`.
- Feature boundaries stay inside `src/features/`; reusable network logic lives
  in `rscluster` crates with independent versioning.
- Network knowledge stays reusable outside xfetch.

## Architecture and design pattern

The layer is a pragmatic **modular monolith** organized **feature-first**
(package-by-feature, not package-by-layer). Each top-level directory under
`src/features/` is a vertical slice that owns the commands, parsing, IO
orchestration and output for one network domain. Adding a feature adds a slice;
it does not add a crate, a repository or a catalog entry.

Inside a slice:

1. **Module façade.** A feature folder exposes a small, stable surface from its
   `mod.rs`. The feature `mod.rs` owns the `Feature` implementation, command
   dispatch and feature-level help. Group façades only declare submodules and
   re-export items with `pub(crate) use`; feature modules re-export only their
   curated entry points.
2. **One responsibility per module.** Each subcommand lives in its own folder
   named after the command, with short support modules (`collect.rs`,
   `parse.rs`, `render.rs`, `options.rs`) when needed. Reusable parsing, models
   and rules are delegated to `rscluster` crates (`netsrs`). Helpers shared by
   sibling commands stay beside those folders; feature-wide helpers stay at the
   feature root. Cross-feature CLI flag parsing lives in `util/args.rs`.
3. **Command pattern.** Every feature implements the internal `Feature` trait
   (`name`, `summary`, `run`, `describe`) and exposes a `static FEATURE`. The
   feature `execute` function parses the first argument and dispatches to the
   matching subcommand; `describe` returns `LayerCommand` metadata used for
   `--help` and the layer registry. Help is progressive: `xfetch net --help`
   lists features, a feature help lists its commands and a command help lists
   only that command's usage and options.
4. **Collect → model → render.** Data collection (bounded reads of procfs,
   sysfs, `/etc`, netlink or bounded subprocesses) is separated from parsing
   and presentation. Commands collect into a snapshot, build a model/DTO through
   `netsrs`, and render text or JSON. Parsers and validators are isolated from
   IO.

Conventions: tests live in sibling `tests.rs` files declared with
`#[cfg(test)] mod tests;`; help text lives in per-level `help.rs` files; code
stays free of Markdown; limits and constants live in the owning module; and
`main.rs`, `layer.rs`, `registry.rs` and `feature.rs` stay thin. Network commands
are read-only and local by default; active probes are explicit, documented and
bounded. Secrets and sensitive identifiers are not printed by default.

## Repository layout

```text
net/
├── Cargo.toml, Cargo.lock
├── xfetch-layer.json
├── index.json
├── xfetch-artifacts.json
├── README.md, CHANGELOG.md, LICENSE
├── CONTRIBUTING.md, CODE_OF_CONDUCT.md, SECURITY.md
├── .github/workflows/{ci.yml,security.yml,native-artifacts.yml}
├── scripts/{generate_catalog.py,ci.sh,native-artifacts.sh}
├── docs/
│   ├── README.md
│   ├── en/ (guides, structure.md, features/<feature>.md, structure/*.md)
│   └── es/ (guías, estructura.md, features/<feature>.md, structure/*.md)
└── src/
    ├── main.rs
    └── features/
        ├── mod.rs, feature.rs, layer.rs, registry.rs, help.rs
        ├── util/{args,fs,process,format,...}.rs
        ├── summary/
        ├── interfaces/
        ├── routes/
        ├── neighbors/
        ├── ports/
        ├── dns/{resolvers,hosts,query}
        ├── traffic/
        ├── firewall/
        ├── wireless/
        ├── review/{listeners,config,hygiene,all}
        ├── probe/
        └── report/
```

The `dns` and `review` features have subcommand folders; every feature
directory has `mod.rs`, `help.rs` and tests where present.

## Command reference

All commands accept `--json` for structured output and `-h`/`--help`. The
snapshot, review and report commands are read-only and local by default.
`dns query` and `probe` are the only active network operations; they are
explicit, bounded by timeout, and never run from default collection or hooks.
Collector failures are reported in notes rather than failing the snapshot.

### `summary`

```bash
xfetch net summary [--json]
```

Consolidates interfaces, default routes, DNS resolvers, neighbors, sockets,
wireless links and firewall state into one local snapshot. Collector failures
are listed in `notes` and counted in text output instead of aborting.

JSON shape:

```json
{
  "interfaces": { "count": 3, "up": 2, "ipv4_addresses": 2, "ipv6_addresses": 2 },
  "default_routes": [],
  "dns": { "resolvers": ["192.168.1.1"], "search": [] },
  "neighbors": 2,
  "sockets": { "listening": 10, "established": 6, "total": 16 },
  "wireless": 1,
  "firewall": { "backend": "nftables", "readable": true, "rule_count": 2 },
  "notes": []
}
```

### `interfaces`

```bash
xfetch net interfaces [--all] [--json]
```

Lists interfaces with kind (`loopback`, `ethernet`, `wireless`, `bridge`, `tun`,
`veth`, `docker`), state, MAC, MTU, speed, addresses and flags. Loopback is
hidden by default; `--all` includes it.

JSON fields per interface: `name`, `index`, `kind`, `state`, `mac`, `mtu`,
`flags`, `speed_mbps`, `addresses` (CIDR strings).

### `routes`

```bash
xfetch net routes [--family ipv4|ipv6] [--json]
```

Shows IPv4 and IPv6 routing tables, default gateways, devices and metrics.
`--family <name>` (or `--family=<name>`) filters the address family.

JSON fields per route: `family`, `destination`, `gateway`, `interface`,
`metric`, `scope`, `default`.

### `neighbors`

```bash
xfetch net neighbors [--family ipv4|ipv6] [--json]
```

Lists ARP and NDP neighbor cache entries with address, interface, MAC and
state. `--family <name>` or `--family=<name>` filters the family.

JSON fields per neighbor: `family`, `address`, `mac`, `interface`, `state`.

### `ports`

```bash
xfetch net ports [--listening] [--tcp|--udp] [--process] [--json]
```

Lists local TCP/UDP sockets: listening sockets and established connections,
with listening sockets sorted first.

Options: `--listening`, `--tcp`, `--udp`, `--process` (best-effort pid/process
lookup: `/proc` fd scan on Linux, process table on Windows, `netstat -anv`
`process:pid` column on macOS), `--json`, `-h`/`--help`.

JSON fields per socket: `transport`, `family`, `local`, `remote`, `state`,
`listening`, `uid`, `inode`, `pid`, `process`.

Caveats: `--process` is best effort. On Linux `/proc/<pid>/fd` may be denied
without privileges; protected Windows processes may be skipped; macOS
`netstat -anv` may omit rows. Sockets still list with `pid=-`/`process=-` in
text or `null` in JSON and the command succeeds. On macOS, `netstat` truncates
long scoped IPv6 endpoints in fixed-width columns, so rows with unparseable
endpoints are skipped.

### `dns`

```bash
xfetch net dns [resolvers|hosts|query]
xfetch net dns resolvers [--json]
xfetch net dns hosts [--json]
xfetch net dns query <name> [--type A|AAAA|CNAME|MX|NS|PTR|TXT] [--timeout-ms N] [--json]
```

- `resolvers` (default): configured resolvers, search domains and options.
  Linux reads `/etc/resolv.conf`; Windows queries DnsClient settings; macOS
  parses `scutil --dns` and falls back to `/etc/resolv.conf`.
- `hosts`: parsed `/etc/hosts` entries on Linux/macOS and the Windows hosts
  file.
- `query`: one explicit DNS UDP query against the first configured resolver.
  `--type` selects `A`, `AAAA`, `CNAME`, `MX`, `NS`, `PTR` or `TXT`;
  `--timeout-ms` is 1–60000 ms (default 2000). This is an active network
  operation and never runs from snapshot collection or hooks.

JSON shapes: resolver config (`resolvers`, `search`, `options`), hosts entries
(`address`, `names`), query result (`name`, `resolver`, `record_type`, `rcode`,
`elapsed_ms`, `records`).

`dns query` exits `0` when the DNS exchange succeeds even if the rcode is
non-zero (for example `NXDOMAIN`) or there are no records. Resolver, timeout or
invalid argument errors exit `2`.

### `traffic`

```bash
xfetch net traffic [--sample-ms N] [--json]
```

Shows per-interface counters (`rx`/`tx` bytes, packets, errors, drops). With
`--sample-ms N` (100–10000) it takes two samples and computes per-second rates.

JSON fields without sampling: `interface`, `rx_bytes`, `rx_packets`,
`rx_errors`, `rx_dropped`, `tx_bytes`, `tx_packets`, `tx_errors`, `tx_dropped`.
With sampling: `interface`, `elapsed_ms`, `rx_bytes_per_sec`, `tx_bytes_per_sec`,
`rx_packets_per_sec`, `tx_packets_per_sec`.

Counters come from Linux procfs, Windows adapter statistics or macOS
`netstat -inb`. macOS does not report dropped packets separately, so drop
counters are `0` there.

### `firewall`

```bash
xfetch net firewall [--rules] [--json]
```

Read-only local firewall inspection. Linux detects nftables (`nft list
ruleset`), then iptables (`iptables-save`), then local ufw and firewalld
configuration files; Windows reports `windows-firewall`; macOS reports
`macos-firewall` from the Application Firewall (`socketfilterfw` global/stealth
policies and app rules, no privileges required) and adds PF policies/rules from
`pfctl` when readable.

Options: `--rules` (include parsed rule lines), `--json`, `-h`/`--help`.

JSON fields: `backend`, `readable`, `rule_count`, `note`, `policies` (`table`,
`chain`, `verdict`), `rules` (`table`, `chain`, `action`, `description`).
`rule_count` is reported even without `--rules`; the `rules` array is only
populated in JSON when `--rules` is used.

These sources commonly require root (`nft`, `iptables-save`, `pfctl`). When
unreadable or absent, output shows `readable: no` and a `note`; if no backend is
identified the backend is `unknown`. The layer never escalates privileges.

### `wireless`

```bash
xfetch net wireless [--show-ssid] [--json]
```

Shows local wireless link state: status, link quality, signal, noise, channel,
tx power, counters and SSID. SSIDs are shown as `<redacted>` unless
`--show-ssid` is passed.

JSON fields: `interface`, `status`, `link_quality`, `signal_level_dbm`,
`noise_level_dbm`, `discarded_packets`, `missed_beacons`, `ssid`, `channel`,
`tx_power_dbm`.

Missing `iw` or `/proc/net/wireless` yields an empty list rather than a failure.
On macOS, Wi-Fi devices and link state come from `networksetup` hardware ports
and `ipconfig getsummary` (with a `networksetup -getairportnetwork` SSID
fallback); macOS may redact the SSID for privacy, and channel, signal, noise and
link quality stay `null` without a slow or privileged source.

### `review`

```bash
xfetch net review [listeners|config|hygiene|all] [--json]
```

Runs rule-based review over a local snapshot. `all` is the default and includes
firewall/collector notes. Any diagnostic exits with code `2`, including `info`
severity findings; a clean run prints `no findings` and exits `0`.

Subcommands:

- `listeners`: public binds (`NET-LISTEN-001`), privileged ports
  (`NET-LISTEN-002`) and multi-address listeners (`NET-LISTEN-003`).
- `config`: default routes (`NET-CONFIG-001`, `NET-CONFIG-002`), resolvers
  (`NET-CONFIG-003`), addressless up interfaces (`NET-CONFIG-004`) and
  promiscuous interfaces (`NET-CONFIG-005`).
- `hygiene`: duplicate neighbor IP/MAC mappings (`NET-HYG-001`,
  `NET-HYG-002`) and incomplete/failed neighbors (`NET-HYG-003`).
- `all`: all checks plus `NET-REVIEW-001` (firewall not fully readable) and
  `NET-REVIEW-002` (one per collector note in `Snapshot.notes`).

JSON shape: `{ "scope": "all", "count": 2, "diagnostics": [{ "code",
"severity", "category", "message", "target" }] }`.

### `probe`

```bash
xfetch net probe <host> [--tcp PORT] [--timeout-ms N] [--json]
```

Explicit active network probe. Resolves the host and, with `--tcp`, attempts a
bounded TCP connection to each resolved address. Without `--tcp` it only
resolves. Options: `--tcp <port>` (1–65535), `--timeout-ms <N>` (1–60000,
default 2000), `--json`, `-h`/`--help`.

JSON fields: `host`, `port`, `timeout_ms`, `success`, `resolved`, `attempts`
(`address`, `connected`, `elapsed_ms`, `error`).

Exit codes: without `--tcp`, exits `0` when at least one address resolves. With
`--tcp`, exits `1` if every attempt fails (`success: false`); partial success
exits `0`. Resolution errors and invalid arguments exit `2`.

### `report`

```bash
xfetch net report [--show-ssid] [--json]
```

Builds a versioned local snapshot report (`schema_version: 1`). The text form
prints section counts; `--json` prints the full snapshot. SSIDs are redacted
unless `--show-ssid` is given.

JSON shape: `{ "schema_version": 1, "snapshot": { "interfaces", "routes",
"neighbors", "sockets", "dns": { "config", "hosts" }, "traffic", "firewall",
"wireless", "notes" } }`.

`snapshot.notes` records collector failures so partial reports are explicit;
firewall state can be unreadable without privileges and SSIDs stay redacted
unless `--show-ssid` is given.

## Hook

`net` advertises an optional `post_render` hook. When enabled in the `layers`
configuration, it appends a compact network summary line built from the basic
local snapshot (interface, default route, DNS, neighbor and socket counts) to
the rendered content. It is read-only and passive; `pre_fetch` is a no-op.

```json
"layers": [
    { "layer": "net", "hooks": ["post_render"] }
]
```

## Manifest and catalog entry

`xfetch-layer.json` at the repository root:

```json
{
  "manifest_version": 1,
  "name": "net",
  "version": "0.1.0",
  "description": "Local network monitoring toolkit for xfetch",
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
      "name": "net",
      "description": "Local network monitoring toolkit for xfetch",
      "version": "0.1.0",
      "kind": "layer",
      "runtime": "native",
      "path": ".",
      "install": "net",
      "sdk_version": "0.3.3",
      "min_xfetch_version": "1.0.5"
    }
  ]
}
```

`path` is `.` because the repository root is the layer source. `xfetch-artifacts.json`
(`schema_version: 1`, `kind: "layer"`, `artifacts: {}`) is the prebuilt sidecar;
publishing is disabled during beta.

## `rscluster` dependencies and local development

Production and released builds declare version-only dependencies from
crates.io:

```toml
[dependencies]
xfetch-layer-api = "0.3.3"
netsrs = "0.1.0"
serde_json = "1.0.157"
```

Reusable network logic lives in complete `rscluster/<crate>` repositories with
their own tests, README, license, changelog, CI and release cycle; the layer
never vendors or copies them, and those crates never depend on xfetch or the
layer. During local multi-repo development, an optional gitignored
`.cargo/config.toml` may temporarily patch `netsrs` or `xfetch-layer-api` to
workspace checkouts; paths depend on the workspace layout. Do not commit local
paths: production, CI and catalog releases must resolve `netsrs` from crates.io.

```bash
cargo test
xfetch layer install .
xfetch net summary
```

Local CI:

```bash
bash scripts/ci.sh
```

Runs `cargo fmt --all -- --check`, `cargo clippy --all-targets -- -D warnings`,
`cargo test`, catalog generator parity, JSON syntax and
`xfetch-artifacts.json` schema/kind/artifacts checks, and `cargo audit` when
installed. `.github/workflows/security.yml` runs `cargo audit`; CI validates the
crate, catalog index and artifact sidecar. `.github/workflows/native-artifacts.yml`
(commented out during beta) follows the same native-artifacts pattern as
`dev`/`wasm`: plan, create tag/release, build five targets, publish raw binaries
and update `xfetch-artifacts.json`.

Adding a feature: create `src/features/<name>/mod.rs` with its `Feature`
implementation and `static FEATURE` plus `help.rs` and optional `tests.rs`
subcommand folders, add `<name>` to `declare_features!` in
`src/features/mod.rs`, document it in both languages, add tests, and run
`bash scripts/ci.sh`. Do not add a catalog entry or a new repository for a
feature. Release checklist: bump `Cargo.toml`/`xfetch-layer.json`, update
`CHANGELOG.md`, regenerate `index.json`, run CI and
`xfetch git release <version>`, merge to `main`, then verify the `net` route
and install.

## Safety and boundaries

- Native layer: runs unsandboxed with the user's privileges; inspect source or
  release checksums before installing.
- Snapshot, review and report commands are read-only and local by default.
- `dns query` and `probe` are explicit active network operations with bounded
  timeouts; they never run from hooks or default collection.
- Wi-Fi SSIDs are redacted unless `--show-ssid` is given.
- Unreadable sources (for example firewall rules without privileges) are
  reported as notes instead of failing silently or escalating privileges.
- Platform collection is delegated to `netsrs`: Linux procfs/sysfs and bounded
  system utilities; Windows PowerShell/CIM queries; macOS bounded read-only
  `ifconfig`, `netstat`, `scutil`, `arp`/`ndp`, `networksetup`, `ipconfig`,
  `pfctl` and `socketfilterfw`.
- `dev` owns developer workflow/project/review; `net` does not review documents
  or project manifests.
- `git` owns Git state and repository checks; `net` does not read Git state.
- `security` owns inventory, OpenSSH signing/verification, hashing, manifest
  generation, secret scanning, security metadata and SSH keys; `net` must not
  hash or sign artifacts, expose secrets or collect security metadata.
- Deliberately excluded from `net` by default: external internet scanning or
  mass host discovery, packet capture/interception, credential or payload
  extraction, changing addresses/routes/firewall rules, MITM or ARP spoofing,
  and operations requiring root or raw sockets without a separate explicit
  design.
