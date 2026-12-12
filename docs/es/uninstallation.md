# Desinstalación

Si encontraste un problema, abre primero un issue — pero aquí está cómo eliminar
xfetch por completo.

## Desinstalación rápida

```bash
curl -fsSL https://raw.githubusercontent.com/xfetch-cli/xfetch/main/uninstall.sh | bash
```

El desinstalador elimina el binario y las entradas de PATH añadidas por el
instalador, y conserva tu configuración. Añade `--purge` para eliminar también
config, addons, caché y datos:

```bash
curl -fsSL https://raw.githubusercontent.com/xfetch-cli/xfetch/main/uninstall.sh | bash -s -- --purge
```

Si instalaste en una ubicación personalizada, pasa las mismas opciones que usaste
al instalar:

```bash
bash uninstall.sh --prefix /usr/local --config-dir /etc/xfetch --purge
```

La CLI también puede eliminarse a sí misma:

```bash
xfetch self-uninstall
xfetch self-uninstall --purge --yes
```

## Desinstalación manual

1. **Binario**

   ```bash
   rm ~/.local/bin/xfetch
   ```

   Elimina también `xfetch.bak` si una actualización lo creó. Si instalaste con
   cargo, usa `cargo uninstall xfetch-cli`; con Homebrew,
   `brew uninstall xfetch`; con winget, `winget uninstall xfetch`.

2. **Configuración y datos**

   ```bash
   rm -rf ~/.config/xfetch
   rm -rf ~/.cache/xfetch
   rm -rf ~/.local/share/xfetch
   ```

   En macOS el config está en `~/Library/Application Support/xfetch`; en
   Windows en `%APPDATA%\xfetch` (más `%LOCALAPPDATA%\xfetch` para el receipt
   del instalador).

3. **Configuración del shell**

   Abre `~/.bashrc`, `~/.zshrc`, `~/.zprofile` o `~/.config/fish/config.fish` y
   elimina las líneas añadidas por el instalador:

   ```bash
   # xfetch path
   export PATH="$HOME/.local/bin:$PATH"
   ```

4. **AUR, xpm-aur y gestores de paquetes**

   ```bash
   yay -Rns xfetch-core-bin   # o xfetch-git
   xpm-aur -Rns xfetch-core-bin
   ```

## Windows

Si instalaste con `install.ps1` o `install-prebuilt.ps1`:

```powershell
irm https://raw.githubusercontent.com/xfetch-cli/xfetch/main/uninstall.ps1 | iex
irm https://raw.githubusercontent.com/xfetch-cli/xfetch/main/uninstall.ps1 | iex -Args "-Purge"
```

Si instalaste con winget, desinstala con winget:

```powershell
winget uninstall xfetch
```

`-Purge` elimina también `%APPDATA%\xfetch`. El desinstalador quita el binario,
la entrada de PATH y, con `-Purge`, el config y el receipt.

## Qué se conserva

Sin `--purge`/`-Purge`, el desinstalador conserva configuración, temas, addons,
logos, caché y backups para que una reinstalación posterior siga funcionando.
Con purge se eliminan todos los archivos gestionados por xfetch.
