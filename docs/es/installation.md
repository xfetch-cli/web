# Instalación

Esta guía cubre la instalación completa de xfetch en Linux, macOS y Windows,
incluidos gestores de paquetes, compilación manual y verificación de firmas. El
instalador sigue un diseño **sin sudo por defecto**: todo va al espacio del
usuario (`~/.local/bin`, `~/.config/xfetch`) y `sudo` solo se usa para instalar
dependencias del sistema, tras confirmación.

## Requisitos

- **bash** para el instalador Unix.
- **curl** para el one-liner y rustup.
- **git** para instalaciones desde fuente (no lo necesita el prebuilt).
- **Rust/Cargo 1.98+** para compilar. Si falta, está incompleto o es viejo, el
  instalador puede instalarlo con rustup en el espacio del usuario.
- **Compilador C**: `build-essential` (Debian/Ubuntu), `base-devel` (Arch/X
  Linux), `devel_basis` (openSUSE), Xcode Command Line Tools (macOS) o
  equivalente.

En entornos no interactivos autoriza las dependencias con `--install-deps`,
`--yes` o ejecutando el comando impreso.

## Instalación rápida

### Linux y macOS

```bash
curl -fsSL https://raw.githubusercontent.com/xfetch-cli/xfetch/main/install.sh | bash
```

¿Sin toolchain? Descarga el binario prebuilt verificado:

```bash
curl -fsSL https://raw.githubusercontent.com/xfetch-cli/xfetch/main/install-prebuilt.sh | bash
```

Instalación desde fuente no interactiva con autorización de dependencias:

```bash
curl -fsSL https://raw.githubusercontent.com/xfetch-cli/xfetch/main/install.sh | bash -s -- --install-deps
```

WSL se trata como Linux normal. Si la distro corre como root por defecto, pasa
`--yes`.

### Windows

```powershell
# Prebuilt (no necesita Rust)
irm https://raw.githubusercontent.com/xfetch-cli/xfetch/main/install-prebuilt.ps1 | iex

# Desde fuente (instala Rust con rustup si falta)
irm https://raw.githubusercontent.com/xfetch-cli/xfetch/main/install.ps1 | iex

# winget
winget install xfetch
```

### Android (Termux y proot-distro)

El instalador detecta Android automáticamente:

- **Termux:** instala `rust`, `git`, `curl`, build tools y certificados CA con
  `pkg`.
- **proot-distro:** detecta la distro invitada y usa su gestor (`apt`,
  `pacman`, `dnf`, `zypper`, `apk`, `xbps-install`, `emerge`, `eopkg`, `urpmi`,
  `slapt-get` o `xpm`); si el paquete de la distro es anterior a Rust 1.98, cae
  a rustup. proot-distro se detecta antes que Termux porque expone `pkg`.
- Android desactiva wasm por defecto porque wasmtime puede ser inestable en
  algunos arm64. Usa `XFETCH_ANDROID_WASM=1` para activarlo.
- El binario va a `$PREFIX/bin` en Termux y a `~/.local/bin` en proot-distro;
  usa `--prefix /usr/local` para una instalación proot del sistema.

```bash
# Termux
pkg install -y curl git
curl -fsSL https://raw.githubusercontent.com/xfetch-cli/xfetch/main/install.sh | bash -s -- --yes

# proot-distro (ejemplo Debian/Ubuntu; usa el gestor de la distro invitada)
apt-get update && apt-get install -y curl git
curl -fsSL https://raw.githubusercontent.com/xfetch-cli/xfetch/main/install.sh | bash -s -- --yes
```

## Instalación local y desde fuente

```bash
git clone https://github.com/xfetch-cli/xfetch.git
cd xfetch
bash install.sh --local
```

Compilación manual:

```bash
cargo build --release
cp target/release/xfetch ~/.local/bin/
xfetch --gen-config
```

Las builds desde fuente resuelven `sinf` 0.1.3 y los cuatro crates
`xfetch-*-api` 0.3.3 desde crates.io; no hace falta un checkout hermano de
`api` ni dependencias de ruta locales. La versión mínima de Rust es 1.98.0.

## Gestores de paquetes

```bash
# crates.io (instala el comando xfetch)
cargo install xfetch-cli

# Homebrew en macOS (prebuilt, arm64 y x86_64)
brew tap xfetch-cli/tap
brew install xfetch

# AUR de Arch Linux / X Linux con yay
yay -S xfetch-core-bin   # precompilado
yay -S xfetch-git        # desde fuente

# X Linux con xpm-aur
xpm-aur -S xfetch-core-bin
xpm-aur -S xfetch-git
```

En X Linux (`ID=x`, `ID_LIKE=arch`) el instalador usa `xpm` para las
dependencias y el paquete `rust`; nunca cae a pacman. Los nombres de paquete
siguen siendo los de Arch.

## Opciones del instalador

```bash
bash install.sh --install-deps      # instala dependencias faltantes (pide sudo)
bash install.sh --prefix /usr/local # prefijo personalizado
bash install.sh --no-modify-path    # no edita los archivos de inicio del shell
bash install.sh --local             # compila desde el checkout actual
bash install.sh --yes               # responde sí a los prompts
bash install.sh --help              # todos los flags
```

El instalador comprueba home escribible, espacio en disco y red, verifica Rust
1.98+, clona y compila con `cargo build --release --locked`, instala en
`~/.local/bin/`, crea `~/.config/xfetch/` y añade el directorio al PATH de bash,
zsh o fish.

## PATH y primera ejecución

Reinicia la terminal, recarga tu config de shell o añade el directorio:

```bash
export PATH="$HOME/.local/bin:$PATH"
xfetch
```

Genera un config inicial con el logo de la distro detectada:

```bash
xfetch --gen-config
xfetch --gen-config --layout tree
xfetch --gen-config --logo arch
```

El binario del core no enlaza el runtime WebAssembly. Instala la capa opcional
`wasm` si necesitas addons wasm o el tooling `wasm`:

```bash
xfetch install wasm          # alias de: xfetch layer install wasm
```

Sin la capa, los addons wasm muestran un aviso de instalación; los addons
nativos no la necesitan.

## Verificar firmas de release

Cada release publica `SHA256SUMS`. Desde v1.0.1 también incluye una firma
keyless de sigstore/cosign (`SHA256SUMS.bundle`) y una atestación de provenance
de GitHub por archivo.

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

El instalador prebuilt es fail-closed: el tag del release es autoritativo,
`SHA256SUMS` es obligatorio, las firmas son obligatorias desde v1.0.1 y una
firma inválida siempre aborta. Si falta cosign o el bundle, hay warning salvo
`--require-signature`. Las salidas `--allow-unsigned` y `--no-checksum` son
explícitas y ruidosas. El instalador de PowerShell aplica la misma política
(`-RequireSignature`, `-AllowUnsigned`, `-NoChecksum`).

Las instalaciones desde fuente, `cargo install`, Homebrew y AUR dependen de la
integridad de su canal, no del bundle de firmas del release.

## Actualizar

```bash
xfetch update --check   # solo informa; sale con 1 si hay release nuevo
xfetch update           # instala el release más nuevo
xfetch update --yes     # omite la confirmación
xfetch update --prebuilt --bin-dir ~/.local/bin
xfetch update --rollback
```

`update` detecta cómo se instaló el binario: las instalaciones prebuilt
verifican y reemplazan in-place (guardando `xfetch.bak`), las de cargo ejecutan
`cargo install xfetch-cli --force --locked`, las de fuente recompilan si el
checkout existe, winget delega en
`winget upgrade --id Xfetch-cli.Xfetch --exact`, y las copias manuales nunca se
reemplazan solas. `GH_TOKEN`/`GITHUB_TOKEN` elevan el rate limit de la API y
`XFETCH_UPDATE_API` reemplaza el endpoint del release.

## Siguientes pasos

- [Primeros pasos](getting-started)
- [Configuración](configuration)
- [Referencia de la CLI](cli)
- [Desinstalación](uninstallation)
- [Seguridad y firmas](security)
