# Uninstallation

If you hit a problem, please open an issue first — but here is how to remove
xfetch completely.

## Quick uninstall

```bash
curl -fsSL https://raw.githubusercontent.com/xfetch-cli/xfetch/main/uninstall.sh | bash
```

The uninstaller removes the binary and the PATH entries added by the installer,
and preserves your configuration. Add `--purge` to also remove config files,
addons, cache and data:

```bash
curl -fsSL https://raw.githubusercontent.com/xfetch-cli/xfetch/main/uninstall.sh | bash -s -- --purge
```

If you installed to a custom location, pass the same options used during
installation:

```bash
bash uninstall.sh --prefix /usr/local --config-dir /etc/xfetch --purge
```

The CLI can also remove itself:

```bash
xfetch self-uninstall
xfetch self-uninstall --purge --yes
```

## Manual uninstall

1. **Binary**

   ```bash
   rm ~/.local/bin/xfetch
   ```

   Remove the `xfetch.bak` next to it if an update created one. If you installed
   with cargo, use `cargo uninstall xfetch-cli`; with Homebrew,
   `brew uninstall xfetch`; with winget, `winget uninstall xfetch`.

2. **Configuration and data**

   ```bash
   rm -rf ~/.config/xfetch
   rm -rf ~/.cache/xfetch
   rm -rf ~/.local/share/xfetch
   ```

   On macOS the config is under `~/Library/Application Support/xfetch`; on
   Windows under `%APPDATA%\xfetch` (plus `%LOCALAPPDATA%\xfetch` for the
   installer receipt).

3. **Shell configuration**

   Open `~/.bashrc`, `~/.zshrc`, `~/.zprofile` or `~/.config/fish/config.fish`
   and remove the lines added by the installer:

   ```bash
   # xfetch path
   export PATH="$HOME/.local/bin:$PATH"
   ```

4. **AUR, xpm-aur and package managers**

   ```bash
   yay -Rns xfetch-core-bin   # or xfetch-git
   xpm-aur -Rns xfetch-core-bin
   ```

## Windows

If you installed with `install.ps1` or `install-prebuilt.ps1`:

```powershell
irm https://raw.githubusercontent.com/xfetch-cli/xfetch/main/uninstall.ps1 | iex
irm https://raw.githubusercontent.com/xfetch-cli/xfetch/main/uninstall.ps1 | iex -Args "-Purge"
```

If you installed with winget, uninstall through winget instead:

```powershell
winget uninstall xfetch
```

`-Purge` removes `%APPDATA%\xfetch` as well. The uninstaller removes the
binary, the PATH entry and, with `-Purge`, the config and receipt.

## What is preserved

Without `--purge`/`-Purge`, the uninstaller keeps your configuration, themes,
addons, logos, cache and backups so a later reinstall keeps working. With purge,
every xfetch-managed file is removed.
