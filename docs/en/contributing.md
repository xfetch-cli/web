# Contributing

## Building from Source

xfetch is written in Rust (edition 2024) with a minimum supported Rust version of 1.98.0. Dependencies resolve from crates.io: `sinf` 0.1.3 and the four `xfetch-*-api` 0.3.3 crates. No sibling `api` checkout or local `sinf` patch is required.

### Prerequisites

- Rust toolchain 1.98+ (edition 2024; install via `rustup` at rust-lang.org)
- Cargo (included with Rust)
- C compiler / linker

### Clone and Build

```bash
git clone https://github.com/xfetch-cli/xfetch.git
cd xfetch
cargo build --release
```

The binary will be placed at `target/release/xfetch`.

### Install from Source

```bash
cargo install --path .
```

This installs the binary to `~/.cargo/bin/xfetch`.

## Project Structure

The xfetch ecosystem is organized as a multi-repository architecture under the `xfetch-cli` and `xfetch-layers` GitHub organizations:

```
xfetch-cli/
  xfetch/       # Main CLI application (Rust)
  api/          # Shared API/SDK crates (published on crates.io)
  configs/      # Public preset configurations
  plugins/      # Official plugin implementations
  effects/      # Official intro effects
  extensions/   # Official config-provider extensions
  commands/     # Official command addons
  themes/       # Theme registry
  logos/        # ASCII logo catalog
  web/          # Landing page and documentation (Next.js)

xfetch-layers/
  catalog/      # Layer routing catalog
  dev/          # Development layers
  git/          # Git layer
  net/          # Network monitoring layer
  wasm/         # Optional WebAssembly runtime layer
  security/     # Security layer
```

### Main CLI (`xfetch/`)

The core binary lives under `src/` and is split into focused capability folders (`cli/`, `config/`, `info/`, `ui/`, `addons/`, `plugins/`, `effects/`, `extensions/`, `commands/`, `layers/`, `update/`, `runtime/`, plus support modules for cache, atomic writes, hashing, networking and subprocesses). Guest runtimes are not linked into the core: the WebAssembly runtime lives in the optional `wasm` layer and the core keeps only the generic `src/addons/runtime/` seam.

The authoritative architecture, code map, build/release pipeline and development checklist live in the upstream structure chapters:

- [Structure index](https://github.com/xfetch-cli/xfetch/tree/main/docs/en/structure)
- [01 Architecture](https://github.com/xfetch-cli/xfetch/blob/main/docs/en/structure/01-architecture.md)
- [02 Code layout](https://github.com/xfetch-cli/xfetch/blob/main/docs/en/structure/02-code-layout.md)
- [03 Build and release](https://github.com/xfetch-cli/xfetch/blob/main/docs/en/structure/03-build-and-release.md)
- [04 Development](https://github.com/xfetch-cli/xfetch/blob/main/docs/en/structure/04-development.md)
- [05 Candidates and boundaries](https://github.com/xfetch-cli/xfetch/blob/main/docs/en/structure/05-candidates-and-boundaries.md)

The Spanish mirror lives under [`docs/es/structure/`](https://github.com/xfetch-cli/xfetch/tree/main/docs/es/structure) (map: `docs/es/estructura.md`).

### Documentation layout

Upstream documentation is split into task guides and maintainer structure chapters:

```
docs/
  README.md           # Bilingual documentation index
  en/
    guides/           # User and addon-author guides
    structure/        # Architecture and development chapters
    structure.md      # Structure map
  es/
    guides/           # Spanish guides
    structure/        # Spanish structure chapters
    estructura.md     # Spanish structure map
```

English is the authoring source; update the Spanish mirror in the same change. Help output and docs contain no emojis.

## Development Workflow

### Running Tests

```bash
# Run all tests
cd xfetch
cargo test

# Run tests with output
cargo test -- --nocapture

# Run a specific test
cargo test test_name
```

Unit tests live beside their module in `tests.rs` or `tests/` folders. CLI integration tests live in `tests/` (`cli.rs`, `share_mode.rs`, `help_snapshots.rs` plus `snapshots/`), driving the built binary with isolated `HOME`/`XDG` directories. `scripts/test-cli-sandbox.sh` is a manual release-binary check.

### Code Quality

```bash
# Lint
cargo clippy --all-targets -- -D warnings

# Format
cargo fmt

# Check (fast compilation, no binary)
cargo check
```

### Testing Plugins

```bash
# Test an info plugin via the JSON protocol
echo '{"version":1,"kind":"info_provider","args":null}' \
  | ./target/release/xfetch-plugin-my-plugin

# Test a logo animation plugin
echo '{"version":1,"kind":"logo_animation","lines":["hello"],"args":{"fps":12}}' \
  | ./target/release/xfetch-plugin-my-plugin
```

Wasm guest artifacts require the optional `wasm` runtime layer (`xfetch install wasm`). Authoring guides and SDK notes live in the [xfetch-cli/api docs](https://github.com/xfetch-cli/api/tree/main/docs).

## Writing Plugins

### Naming Convention

Plugin binaries must follow the naming convention `xfetch-plugin-<name>` so the core can discover them.

### Plugin Protocol

Plugins communicate with the xfetch core via a JSON protocol over stdin/stdout:

1. The core writes a JSON request to the plugin's stdin
2. The plugin processes the request
3. The plugin writes a JSON response to stdout
4. On error, the plugin writes to stderr and exits with non-zero status

### Minimal Info Plugin Skeleton

```rust
use xfetch_plugin_api::{
    read_info_plugin_args_or_default,
    write_info_lines,
};

#[derive(Debug, Default, serde::Deserialize)]
struct PluginArgs {}

fn main() {
    let _args = match read_info_plugin_args_or_default::<PluginArgs>() {
        Ok(value) => value,
        Err(err) => {
            eprintln!("{}", err);
            std::process::exit(1);
        }
    };

    let lines = vec!["Hello from plugin".to_string()];

    if let Err(err) = write_info_lines(lines) {
        eprintln!("{}", err);
        std::process::exit(1);
    }
}
```

### Cargo.toml for Plugins

```toml
[package]
name = "xfetch-plugin-my-plugin"
version = "0.1.0"
edition = "2024"

[dependencies]
serde = { version = "1", features = ["derive"] }
serde_json = "1"
xfetch-plugin-api = "0.3.3"
```

### Plugin Standards

- Write all code and documentation in English
- Use the shared `xfetch-plugin-api` crate (crates.io) for protocol types
- Handle errors explicitly -- write to stderr and exit with non-zero
- Do not use display or terminal libraries (the core handles rendering)
- Keep plugins focused on a single responsibility
- Minimize dependencies
- Handle network or I/O failures gracefully with informative messages

## Pull Request Process

1. Fork the repository and create a feature branch from the latest `dev`
2. Implement your changes following the coding standards
3. Ensure `cargo build --release` succeeds
4. Add tests for new functionality
5. Run `cargo test` and `cargo clippy --all-targets -- -D warnings`
6. Submit a pull request against `dev` with a clear description of your changes

## Testing

### Test Categories

| Category | Location | Description |
|----------|----------|-------------|
| Unit tests | Beside modules (`tests.rs` / `tests/`) | Tests for individual functions |
| CLI integration tests | `tests/` (`cli.rs`, `share_mode.rs`) | End-to-end checks with isolated HOME/XDG |
| Help snapshots | `tests/help_snapshots.rs`, `tests/snapshots/` | Help and deterministic output contracts |
| Plugin protocol tests | `xfetch-cli/api` repository | Serialization and validation tests |

### Existing Test Coverage

- Cache system: set/get, expiry, missing keys, clean
- Config parsing: module tree, injection prevention
- Layout rendering: classic, side-block, tree, empty cases
- Logo loading: default logo, path expansion
- Info modules: hostname, battery, GPU, packages, OS, kernel, uptime, datetime, user, desktop, extended probes
- Plugin system: naming, binary discovery, candidate directories

## Security

- Report security vulnerabilities to `x@xscriptor.com`
- Response target: within 7 days
- Do not expose secrets or tokens in plugin arguments in version control
- Use environment variables or secure configuration for sensitive data

## License

The xfetch core is licensed under GPL-3.0-only. By contributing, you agree that your contributions to the core will be licensed under GPL-3.0-only. Third-party addons may use their own licenses under the addon exception.
