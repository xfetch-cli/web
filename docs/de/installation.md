# Installation

Diese Anleitung beschreibt die vollständige Installation von xfetch unter
Linux, macOS und Windows, inklusive Paketmanager, manuellem Build und
Release-Signaturprüfung. Der Installer folgt dem Prinzip **kein sudo
standardmäßig**: Alles landet im Benutzerbereich (`~/.local/bin`,
`~/.config/xfetch`); `sudo` wird nur für fehlende Systemabhängigkeiten nach
Bestätigung verwendet.

## Voraussetzungen

- **bash** für den Unix-Installer.
- **curl** für den One-Liner und rustup.
- **git** für Quellinstallationen (nicht für den Prebuilt-Installer nötig).
- **Rust/Cargo 1.98+** für Quell-Builds. Fehlt es, ist es unvollständig oder
  älter, kann der Installer es über rustup im Benutzerbereich einrichten.
- **C-Compiler**: `build-essential` (Debian/Ubuntu), `base-devel` (Arch/X
  Linux), `devel_basis` (openSUSE), Xcode Command Line Tools (macOS) oder
  entsprechend.

Nicht-interaktive Umgebungen autorisieren Abhängigkeiten mit `--install-deps`,
`--yes` oder durch manuelles Ausführen des angezeigten Befehls.

## Schnellinstallation

### Linux und macOS

```bash
curl -fsSL https://raw.githubusercontent.com/xfetch-cli/xfetch/main/install.sh | bash
```

Kein Toolchain? Stattdessen das verifizierte Prebuilt-Binary laden:

```bash
curl -fsSL https://raw.githubusercontent.com/xfetch-cli/xfetch/main/install-prebuilt.sh | bash
```

Nicht-interaktive Quellinstallation mit Abhängigkeitsfreigabe:

```bash
curl -fsSL https://raw.githubusercontent.com/xfetch-cli/xfetch/main/install.sh | bash -s -- --install-deps
```

WSL wird wie ein normales Linux behandelt. Läuft die Distribution als root,
`--yes` übergeben.

### Windows

```powershell
# Prebuilt (kein Rust nötig)
irm https://raw.githubusercontent.com/xfetch-cli/xfetch/main/install-prebuilt.ps1 | iex

# Aus dem Quellcode (installiert Rust über rustup, falls nötig)
irm https://raw.githubusercontent.com/xfetch-cli/xfetch/main/install.ps1 | iex

# winget
winget install xfetch
```

### Android (Termux und proot-distro)

Der Installer erkennt Android automatisch:

- **Termux:** installiert `rust`, `git`, `curl`, Build-Tools und CA-Zertifikate
  mit `pkg`.
- **proot-distro:** erkennt die Gastdistribution, nutzt deren Paketmanager
  (`apt`, `pacman`, `dnf`, `zypper`, `apk`, `xbps-install`, `emerge`, `eopkg`,
  `urpmi`, `slapt-get` oder `xpm`) und fällt auf rustup zurück, wenn das
  Distro-Paket älter als Rust 1.98 ist. proot-distro wird vor Termux erkannt,
  weil es Termux' `pkg` bereitstellt.
- Android-Builds deaktivieren Wasm standardmäßig, weil wasmtime auf manchen
  arm64-Geräten instabil sein kann. `XFETCH_ANDROID_WASM=1` aktiviert es.
- Das Binary liegt unter Termux in `$PREFIX/bin` und in proot-distro unter
  `~/.local/bin`; `--prefix /usr/local` installiert systemweit im proot-Gast.

```bash
# Termux
pkg install -y curl git
curl -fsSL https://raw.githubusercontent.com/xfetch-cli/xfetch/main/install.sh | bash -s -- --yes

# proot-distro (Debian/Ubuntu-Beispiel; Paketmanager des Gasts verwenden)
apt-get update && apt-get install -y curl git
curl -fsSL https://raw.githubusercontent.com/xfetch-cli/xfetch/main/install.sh | bash -s -- --yes
```

## Lokale Installation und Quell-Builds

```bash
git clone https://github.com/xfetch-cli/xfetch.git
cd xfetch
bash install.sh --local
```

Manueller Build:

```bash
cargo build --release
cp target/release/xfetch ~/.local/bin/
xfetch --gen-config
```

Quell-Builds lösen `sinf` 0.1.3 und die vier `xfetch-*-api`-Crates 0.3.3 über
crates.io auf; ein Geschwister-Checkout von `api` oder lokale Pfadabhängigkeiten
sind nicht nötig. Die minimale Rust-Version ist 1.98.0.

## Paketmanager

```bash
# crates.io (installiert den Befehl xfetch)
cargo install xfetch-cli

# macOS Homebrew (Prebuilt, arm64 und x86_64)
brew tap xfetch-cli/tap
brew install xfetch

# Arch Linux / X Linux AUR mit yay
yay -S xfetch-core-bin   # vorkompiliert
yay -S xfetch-git        # aus dem Quellcode

# X Linux mit xpm-aur
xpm-aur -S xfetch-core-bin
xpm-aur -S xfetch-git
```

Unter X Linux (`ID=x`, `ID_LIKE=arch`) nutzt der Installer `xpm` für fehlende
Build-Abhängigkeiten und das `rust`-Paket; pacman wird nie als Fallback
verwendet. Paketnamen bleiben die Arch-Namen.

## Installer-Optionen

```bash
bash install.sh --install-deps      # fehlende Abhängigkeiten installieren (sudo-Prompt)
bash install.sh --prefix /usr/local # eigenes Präfix
bash install.sh --no-modify-path    # Shell-Startdateien nicht ändern
bash install.sh --local             # aus dem aktuellen Checkout bauen
bash install.sh --yes               # alle Prompts bestätigen
bash install.sh --help              # alle Flags
```

Der Installer prüft beschreibbares Home, Speicherplatz und Netzwerk, prüft Rust
1.98+, klont und baut mit `cargo build --release --locked`, installiert nach
`~/.local/bin/`, erstellt `~/.config/xfetch/` und ergänzt den PATH von bash,
zsh oder fish.

## PATH und erster Lauf

Terminal neu starten, Shell-Konfiguration neu laden oder den Pfad ergänzen:

```bash
export PATH="$HOME/.local/bin:$PATH"
xfetch
```

Starter-Konfiguration mit erkanntem Distro-Logo erzeugen:

```bash
xfetch --gen-config
xfetch --gen-config --layout tree
xfetch --gen-config --logo arch
```

Das Core-Binary linkt die WebAssembly-Runtime nicht. Installiere den optionalen
`wasm`-Layer, wenn du Wasm-Addons oder das `wasm`-Tooling brauchst:

```bash
xfetch install wasm          # Alias für: xfetch layer install wasm
```

Ohne den Layer melden Wasm-Addons einen Install-Hinweis; native Addons brauchen
ihn nicht.

## Release-Signaturen prüfen

Jedes Release veröffentlicht `SHA256SUMS`. Ab v1.0.1 gibt es zusätzlich ein
keyless sigstore/cosign-Signaturbundle (`SHA256SUMS.bundle`) und eine
GitHub-Build-Provenance-Attestierung pro Archiv.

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
# Fallback: openssl dgst -sha256 "${ASSET}"

gh attestation verify "${ASSET}" --repo xfetch-cli/xfetch
```

Der Prebuilt-Installer ist fail-closed: Der Release-Tag ist autoritativ,
`SHA256SUMS` ist Pflicht, Signaturen sind ab v1.0.1 Pflicht und eine ungültige
Signatur bricht immer ab. Fehlendes cosign oder Bundle erzeugt eine Warnung,
außer `--require-signature` ist gesetzt. `--allow-unsigned` und
`--no-checksum` sind explizite, laute Ausnahmen. Der PowerShell-Installer
erzwingt dieselbe Politik (`-RequireSignature`, `-AllowUnsigned`,
`-NoChecksum`).

Quellinstallationen, `cargo install`, Homebrew und AUR verlassen sich auf die
Integrität ihres Kanals statt auf das Release-Signaturbundle.

## Aktualisieren

```bash
xfetch update --check   # nur prüfen; Exit 1, wenn ein neues Release existiert
xfetch update           # neuestes Release installieren
xfetch update --yes     # Bestätigung überspringen
xfetch update --prebuilt --bin-dir ~/.local/bin
xfetch update --rollback
```

`update` erkennt die Installationsart: Prebuilt-Installationen prüfen und
ersetzen direkt (mit `xfetch.bak`), cargo-Installationen führen
`cargo install xfetch-cli --force --locked` aus, Quell-Builds bauen neu, wenn
der Checkout existiert, winget delegiert an
`winget upgrade --id Xfetch-cli.Xfetch --exact`, und manuelle Kopien werden nie
automatisch ersetzt. `GH_TOKEN`/`GITHUB_TOKEN` erhöhen das API-Rate-Limit und
`XFETCH_UPDATE_API` überschreibt den Release-Endpunkt.

## Nächste Schritte

- [Erste Schritte](getting-started)
- [Konfiguration](configuration)
- [CLI-Referenz](cli)
- [Deinstallation](uninstallation)
- [Sicherheit und Signaturen](security)
