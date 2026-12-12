# Deinstallation

Wenn du auf ein Problem stößt, öffne bitte zuerst ein Issue — hier ist trotzdem,
wie du xfetch vollständig entfernst.

## Schnelle Deinstallation

```bash
curl -fsSL https://raw.githubusercontent.com/xfetch-cli/xfetch/main/uninstall.sh | bash
```

Der Deinstaller entfernt das Binary und die vom Installer hinzugefügten
PATH-Einträge und behält deine Konfiguration. `--purge` entfernt zusätzlich
Konfiguration, Addons, Cache und Daten:

```bash
curl -fsSL https://raw.githubusercontent.com/xfetch-cli/xfetch/main/uninstall.sh | bash -s -- --purge
```

Bei einer benutzerdefinierten Installation dieselben Optionen wie bei der
Installation übergeben:

```bash
bash uninstall.sh --prefix /usr/local --config-dir /etc/xfetch --purge
```

Die CLI kann sich auch selbst entfernen:

```bash
xfetch self-uninstall
xfetch self-uninstall --purge --yes
```

## Manuelle Deinstallation

1. **Binary**

   ```bash
   rm ~/.local/bin/xfetch
   ```

   Entferne auch `xfetch.bak`, falls ein Update es angelegt hat. Bei cargo
   `cargo uninstall xfetch-cli` verwenden, bei Homebrew
   `brew uninstall xfetch`, bei winget `winget uninstall xfetch`.

2. **Konfiguration und Daten**

   ```bash
   rm -rf ~/.config/xfetch
   rm -rf ~/.cache/xfetch
   rm -rf ~/.local/share/xfetch
   ```

   Unter macOS liegt die Konfiguration in `~/Library/Application Support/xfetch`,
   unter Windows in `%APPDATA%\xfetch` (plus `%LOCALAPPDATA%\xfetch` für das
   Installer-Receipt).

3. **Shell-Konfiguration**

   Öffne `~/.bashrc`, `~/.zshrc`, `~/.zprofile` oder
   `~/.config/fish/config.fish` und entferne die Installer-Zeilen:

   ```bash
   # xfetch path
   export PATH="$HOME/.local/bin:$PATH"
   ```

4. **AUR, xpm-aur und Paketmanager**

   ```bash
   yay -Rns xfetch-core-bin   # oder xfetch-git
   xpm-aur -Rns xfetch-core-bin
   ```

## Windows

Bei Installation mit `install.ps1` oder `install-prebuilt.ps1`:

```powershell
irm https://raw.githubusercontent.com/xfetch-cli/xfetch/main/uninstall.ps1 | iex
irm https://raw.githubusercontent.com/xfetch-cli/xfetch/main/uninstall.ps1 | iex -Args "-Purge"
```

Bei winget über winget deinstallieren:

```powershell
winget uninstall xfetch
```

`-Purge` entfernt zusätzlich `%APPDATA%\xfetch`. Der Deinstaller entfernt das
Binary, den PATH-Eintrag und mit `-Purge` Konfiguration und Receipt.

## Was erhalten bleibt

Ohne `--purge`/`-Purge` bleiben Konfiguration, Themes, Addons, Logos, Cache und
Backups erhalten, damit eine spätere Neuinstallation weiter funktioniert. Mit
Purge werden alle von xfetch verwalteten Dateien entfernt.
