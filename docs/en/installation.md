# Installation

This guide covers the complete installation process for xfetch on Linux, macOS
and Windows, including package managers, manual builds and release signature
verification. The installer follows a **no-sudo-by-default** design: everything
is installed in user space (`~/.local/bin`, `~/.config/xfetch`), and `sudo` is
only used to install missing system dependencies, after confirmation.

## Prerequisites

- **bash** for the Unix installer.
- **curl** for the one-liner and rustup.
- **git** for source installs (not needed by the prebuilt installer).
- **Rust/Cargo 1.98+** for source builds. If missing, incomplete or older, the
  installer can set it up through rustup in user space.
- **C compiler**: `build-essential` (Debian/Ubuntu), `base-devel` (Arch/X
  Linux), `devel_basis` (openSUSE), Xcode Command Line Tools (macOS), or the
  equivalent.

Non-interactive environments must authorize dependency installation with
`--install-deps`, `--yes`, or by running the printed command manually.

## Quick install

### Linux and macOS

```bash
curl -fsSL https://raw.githubusercontent.com/xfetch-cli/xfetch/main/install.sh | bash
```

No toolchain? Download the verified prebuilt binary instead:

```bash
curl -fsSL https://raw.githubusercontent.com/xfetch-cli/xfetch/main/install-prebuilt.sh | bash
```

Non-interactive source install with dependency authorization:

```bash
curl -fsSL https://raw.githubusercontent.com/xfetch-cli/xfetch/main/install.sh | bash -s -- --install-deps
```

WSL is treated as a normal Linux system. If the distribution runs as root by
default, pass `--yes`.

### Windows

```powershell
# Prebuilt (no Rust needed)
irm https://raw.githubusercontent.com/xfetch-cli/xfetch/main/install-prebuilt.ps1 | iex

# From source (installs Rust via rustup when missing)
irm https://raw.githubusercontent.com/xfetch-cli/xfetch/main/install.ps1 | iex

# winget
winget install xfetch
```

### Android (Termux and proot-distro)

The installer detects Android automatically:

- **Termux:** installs `rust`, `git`, `curl`, build tools and CA certificates
  with `pkg`.
- **proot-distro:** detects the guest distribution, uses its package manager
  (`apt`, `pacman`, `dnf`, `zypper`, `apk`, `xbps-install`, `emerge`, `eopkg`,
  `urpmi`, `slapt-get` or `xpm`) and falls back to rustup when the distro
  package is older than Rust 1.98. proot-distro is detected before Termux
  because it exposes Termux's `pkg`.
- Android builds disable wasm by default because wasmtime can be unstable on
  some arm64 devices. Set `XFETCH_ANDROID_WASM=1` to opt in.
- The binary installs to `$PREFIX/bin` on Termux and `~/.local/bin` inside
  proot-distro; use `--prefix /usr/local` for a system-wide proot install.

```bash
# Termux
pkg install -y curl git
curl -fsSL https://raw.githubusercontent.com/xfetch-cli/xfetch/main/install.sh | bash -s -- --yes

# proot-distro (Debian/Ubuntu example; use the guest's own manager)
apt-get update && apt-get install -y curl git
curl -fsSL https://raw.githubusercontent.com/xfetch-cli/xfetch/main/install.sh | bash -s -- --yes
```

## Local install and source builds

```bash
git clone https://github.com/xfetch-cli/xfetch.git
cd xfetch
bash install.sh --local
```

Manual build:

```bash
cargo build --release
cp target/release/xfetch ~/.local/bin/
xfetch --gen-config
```

Source builds resolve `sinf` 0.1.3 and the four `xfetch-*-api` 0.3.3 crates
from crates.io; no sibling `api` checkout or local path dependency is needed.
The minimum supported Rust version is 1.98.0.

## Package managers

```bash
# crates.io (installs the xfetch command)
cargo install xfetch-cli

# macOS Homebrew (prebuilt, arm64 and x86_64)
brew tap xfetch-cli/tap
brew install xfetch

# Arch Linux / X Linux AUR with yay
yay -S xfetch-core-bin   # precompiled
yay -S xfetch-git        # from source

# X Linux with xpm-aur
xpm-aur -S xfetch-core-bin
xpm-aur -S xfetch-git
```

On X Linux (`ID=x`, `ID_LIKE=arch`) the installer uses `xpm` for missing build
dependencies and the `rust` package; it never falls back to pacman. Package
names remain the Arch names.

## Installer options

```bash
bash install.sh --install-deps      # install missing dependencies (prompts for sudo)
bash install.sh --prefix /usr/local # custom prefix
bash install.sh --no-modify-path    # do not edit shell startup files
bash install.sh --local             # build from the current checkout
bash install.sh --yes               # assume yes for prompts
bash install.sh --help              # all flags
```

The installer preflights writable home, disk space and network reachability,
checks Rust 1.98+, clones and builds with `cargo build --release --locked`,
installs to `~/.local/bin/`, creates `~/.config/xfetch/`, and adds the binary
directory to the PATH of bash, zsh or fish.

## PATH and first run

Restart the terminal, source your shell config, or add the directory manually:

```bash
export PATH="$HOME/.local/bin:$PATH"
xfetch
```

Generate a starter config with the detected distro logo:

```bash
xfetch --gen-config
xfetch --gen-config --layout tree
xfetch --gen-config --logo arch
```

The core binary does not link the WebAssembly runtime. Install the optional
`wasm` layer when you need wasm addons or the `wasm` tooling:

```bash
xfetch install wasm          # alias of: xfetch layer install wasm
```

Without the layer, wasm addons report an install hint; native addons do not
need it.

## Verifying release signatures

Every release publishes `SHA256SUMS`. From v1.0.1 onward releases also ship a
sigstore/cosign keyless signature bundle (`SHA256SUMS.bundle`) and a GitHub
build provenance attestation per archive.

```bash
VERSION=1.0.8
ASSET="xfetch-${VERSION}-x86_64-unknown-linux-gnu.tar.gz"
BASE="https://github.com/xfetch-cli/xfetch/releases/download/v${VERSION}"

curl -fsSLO "${BASE}/SHA256SUMS"
curl -fsSLO "${BASE}/SHA256SUMS.bundle"
curl -fsSLO "${BASE}/${ASSET}"

cosign verify-blob \
  --bundle SHA256SUMS.bundle \
  --certificate-identity "https://github.com/xfetch-cli/xfetch/.github/workflows/release.yml@refs/tags/v${VERSION}" \
  --certificate-oidc-issuer "https://token.actions.githubusercontent.com" \
  SHA256SUMS

sha256sum -c SHA256SUMS --ignore-missing
# macOS: shasum -a 256 -c SHA256SUMS --ignore-missing
# fallback: openssl dgst -sha256 "${ASSET}"

gh attestation verify "${ASSET}" --repo xfetch-cli/xfetch
```

The prebuilt installer is fail-closed: the release tag is authoritative,
`SHA256SUMS` is mandatory, signatures are mandatory from v1.0.1, and an invalid
signature always aborts. Missing cosign or a missing bundle produces a warning
unless `--require-signature` is set. Escape hatches `--allow-unsigned` and
`--no-checksum` are explicit and noisy. The PowerShell installer enforces the
same policy (`-RequireSignature`, `-AllowUnsigned`, `-NoChecksum`).

Source installs, `cargo install`, Homebrew and AUR rely on the integrity
guarantees of their channel rather than the release signature bundle.

## Updating

```bash
xfetch update --check   # report only; exits 1 when a newer release exists
xfetch update           # install the newest release
xfetch update --yes     # skip the confirmation prompt
xfetch update --prebuilt --bin-dir ~/.local/bin
xfetch update --rollback
```

`update` detects how the binary was installed: prebuilt installs verify and
replace in place (keeping `xfetch.bak`), cargo installs run
`cargo install xfetch-cli --force --locked`, source builds rebuild when the
checkout still exists, winget installs delegate to
`winget upgrade --id Xfetch-cli.Xfetch --exact`, and manual copies are never
replaced automatically. `GH_TOKEN`/`GITHUB_TOKEN` raise API rate limits and
`XFETCH_UPDATE_API` overrides the release endpoint.

## Next steps

- [Getting started](getting-started)
- [Configuration](configuration)
- [CLI reference](cli)
- [Uninstallation](uninstallation)
- [Release signatures and security](security)
