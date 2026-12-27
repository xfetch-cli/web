# Erste Schritte mit xfetch

xfetch ist ein plattformunabhangiges Systeminformations-Tool geschrieben in Rust. Es zeigt Details zu Ihrem Betriebssystem, Ihrer Hardware, Software und Ihrem Netzwerk in einer anpassbaren Terminalausgabe mit ASCII-Kunst oder Bildern an.

## Schnellinstallation

> Vollständige Plattformabdeckung, Signaturprüfung und Paketmanager-Befehle stehen in [Installation](installation.md).

Quell-Builds benötigen **Rust/Cargo 1.98+** (Edition 2024); der Installer kann es über rustup im Benutzerbereich einrichten. Abhängigkeiten kommen von crates.io: `sinf` 0.1.3 und die vier `xfetch-*-api`-Crates 0.3.3, sodass kein Geschwister-Checkout der API nötig ist.

### Linux und macOS

```bash
curl -fsSL https://raw.githubusercontent.com/xfetch-cli/xfetch/main/install.sh | bash
```

Dies installiert xfetch nach `~/.local/bin/`, generiert eine erste Konfiguration unter `~/.config/xfetch/config.jsonc` mit `xfetch --gen-config` und fugt optional das Binarbildverzeichnis zu Ihrem PATH hinzu.

So passen Sie den Installationspfad an:

```bash
curl -fsSL https://raw.githubusercontent.com/xfetch-cli/xfetch/main/install.sh | bash -s -- --prefix ~/myapps
```

Flags:

| Flag | Beschreibung |
|------|-------------|
| `--local` | Das lokale Repository anstelle von Klonen verwenden |
| `--prefix <dir>` | Installationspraefix (Standard: `~/.local`) |
| `--bin-dir <dir>` | Binarbildverzeichnis (Standard: `~/.local/bin`) |
| `--config-dir <dir>` | Konfigurationsverzeichnis (Standard: `~/.config/xfetch`) |
| `--no-modify-path` | Das Binardir nicht zum PATH in der Shell-RC hinzufugen |
| `--yes` | Automatische Bestatigung aller Eingabeaufforderungen |
| `--skip-config` | Kopieren der Standardkonfiguration uberspringen |
| `--no-cargo-install` | Ein vorgebautes Binary anstelle von Cargo-Build verwenden |
| `--install-deps` | Fehlende Systemabhangigkeiten automatisch installieren |

Vorgebautes Binary (keine Rust-Toolchain nötig):

```bash
curl -fsSL https://raw.githubusercontent.com/xfetch-cli/xfetch/main/install-prebuilt.sh | bash
```

Der Prebuilt-Installer akzeptiert `--version <v>`, `--prefix <dir>`, `--bin-dir <dir>` und `--no-modify-path`.

### Windows (PowerShell)

Vorgebautes Binary (keine Rust-Toolchain nötig):

```powershell
irm https://raw.githubusercontent.com/xfetch-cli/xfetch/main/install-prebuilt.ps1 | iex
```

Aus dem Quellcode:

```powershell
irm https://raw.githubusercontent.com/xfetch-cli/xfetch/main/install.ps1 | iex
```

### Manueller Build aus dem Quellcode

```bash
git clone https://github.com/xfetch-cli/xfetch.git
cd xfetch
cargo build --release
cp target/release/xfetch ~/.local/bin/
```

Benötigt Rust 1.98+. `sinf` 0.1.3 und die `xfetch-*-api`-Crates 0.3.3 werden von crates.io geladen; ein Geschwister-Checkout von `api` ist nicht nötig.

### Arch Linux (AUR)

xfetch ist im AUR als `xfetch-core-bin` (vorgebautes Binary) und `xfetch-git` (Build aus dem Quellcode) verpackt. Mit einem AUR-Helfer wie `yay`:

```bash
yay -S xfetch-core-bin   # vorgebautes Binary
yay -S xfetch-git        # Build aus dem Quellcode
```

Ohne AUR-Helfer:

```bash
git clone https://aur.archlinux.org/xfetch-core-bin.git
cd xfetch-core-bin
makepkg -si
```

### X Linux (xpm-aur)

Unter X Linux (`ID=x`, `ID_LIKE=arch`) nutze `xpm-aur`; der Installer verwendet `xpm` für fehlende Build-Abhängigkeiten und das Rust-Paket, ohne auf pacman zurückzufallen:

```bash
xpm-aur -S xfetch-core-bin   # vorgebautes Binary
xpm-aur -S xfetch-git        # Build aus dem Quellcode
```

### Paketmanager

xfetch ist über Homebrew verfügbar:

```bash
brew tap xfetch-cli/tap
brew install xfetch
```

Von crates.io:

```bash
cargo install xfetch-cli
```

## Erster Start

Nach der Installation fuhren Sie einfach aus:

```bash
xfetch
```

Sie sollten Systeminformationen zusammen mit einem ASCII-Logo sehen, das dieser Struktur ahnelt:

```
__  __                               OS: Arch Linux x86_64
  \ \/ /                             Kernel: 6.6.87.2-arch1-1
   \  /                              Uptime: 2 hours, 15 mins
   /  \                              Packages: 657 (pacman)
  /_/\_\                             WM: Hyprland
 /____/linux                         Shell: zsh
---------BEGIN PUBLIC KEY----------   CPU: Intel(R) Core(TM) i5-7400 @ 3.00GHz (4)
...                                  GPU: NVIDIA GeForce RTX 3060
----------END PUBLIC KEY-----------   Memory: 3.10 GiB / 7.74 GiB (40%)
                                     Disk: 120.5 GiB / 256 GiB (47%) - ext4
                                     Battery: 85% [Charging]
```

## Befehlszeilen-Schnittstelle

Die vollständige Referenz steht in [CLI-Referenz](cli.md). Dieser Abschnitt listet die wichtigsten Flags und Befehle.

### Globale Flags

| Flag | Beschreibung |
|------|-------------|
| `-c, --config <PATH>` | Pfad zu einer benutzerdefinierten Konfigurationsdatei (JSONC-Format) |
| `--gen-config` | Standardkonfigurationsdatei am Standard-Konfigurationspfad generieren |
| `--layout <name>` | Layout fur `--gen-config` (Standard: `section`) |
| `--logo <id>` | Logo-Id (z. B. `arch`, `windows-11`) fur `--gen-config` (erfordert Netzwerkzugriff auf den Logo-Katalog) |
| `--list-layouts` / `--list-modules` | Akzeptierte Layout- und Modulnamen ausgeben |
| `--json` | Maschinenlesbare Ausgabe mit `schema_version: 1` |
| `--share` | Einfacher Teilen-Bericht, sensible Module standardmäßig ausgeblendet |
| `--tui` | Interaktiven Konfigurationseditor öffnen (nur TTY) |
| `--get <keys>` | Nur die angegebenen Modulschlüssel ausgeben |
| `--modules <list>` / `--only <list>` | Gerenderte Modulliste zur Laufzeit überschreiben |
| `--theme <name>` | Theme zur Laufzeit überschreiben |
| `--color <mode>` / `--no-color` | ANSI-Farben steuern (`auto`, `always`, `never`) |
| `--offline` | Netzwerk deaktivieren (öffentliche IP, Kataloge, Updates, Remote-Installationen) |
| `--no-cache` | Paket- und Public-IP-Cache für diesen Lauf umgehen |
| `--quiet` / `--verbose` | Informative Ausgabe reduzieren oder erweitern |
| `--log-level <level>` / `--log-json` | Strukturiertes Logging auf stderr |
| `--template <file>` / `--format <string>` | Fetch mit einer Vorlage rendern |
| `--backup` / `--restore` | Aktive Konfiguration sichern oder wiederherstellen |
| `--clean-cache` | Die Cache-Datenbank leeren |
| `--benchmark` | Zeitinformationen fur parallele Proben anzeigen |
| `--daemon` | Den animierten Daemon starten |
| `--daemon-stop` | Den Daemon stoppen |
| `--no-daemon-live` | Den Live-Statistik-Daemon deaktivieren, auch wenn er in der Konfiguration aktiviert ist |
| `--daemon-live-stop` | Den laufenden Live-Statistik-Daemon stoppen |
| `--daemon-live-reload` | Hot-Reload im Live-Statistik-Daemon erzwingen |

### Layer-Unterbefehle

```
xfetch layer install <name>       Layer installieren (Katalogname, Pfad oder URL)
xfetch layer install --prebuilt   Vorgebautes natives Artefakt verlangen
xfetch layer install --source     Aus dem Quellcode bauen, auch mit Artefakt
xfetch install <name>             Alias für xfetch layer install (z. B. wasm)
xfetch layer list                 Installierte Layer auflisten
xfetch layer search <query>       Gerouteten Layer-Katalog durchsuchen
xfetch layer info <name>          Metadaten und Hooks anzeigen
xfetch layer update --all         Installierte Layer aktualisieren (Prebuilt-Politik)
xfetch layer remove <name>        Installierten Layer entfernen
xfetch <name> [args...]           Installierten Layer direkt ausführen
```

Ein einfacher Name wird über `xfetch-layers/catalog` aufgelöst (`dev` zuerst).
Layer-Installationen und -Updates bevorzugen verifizierte vorgebaute native
Artefakte aus `xfetch-artifacts.json` (Wurzelpfad unterstützt), rohe
Release-Binaries und SHA-256; `--prebuilt` verlangt ein Artefakt und `--source`
baut aus dem Quellcode. Siehe [Layer](layers.md) für Fetch-Hooks und das
Protokoll.

Die WebAssembly-Runtime ist ein optionaler Layer, der bei Bedarf installiert
wird:

```bash
xfetch install wasm              # oder: xfetch layer install wasm
```

Ohne den Layer melden Wasm-Addons einen Install-Hinweis; native Addons brauchen
ihn nicht.

### Plugin-Unterbefehle

```
xfetch plugin install <name>      Ein Plugin installieren (lokaler Pfad oder aus Repository)
xfetch plugin list                Alle installierten Plugins auflisten
xfetch plugin remove <name>       Ein installiertes Plugin entfernen
```

### Erweiterungs-Unterbefehle

```
xfetch extension install <name>   Eine Erweiterung installieren (lokaler Pfad oder aus Repository)
xfetch extension list             Alle installierten Erweiterungen auflisten
xfetch extension remove <name>    Eine installierte Erweiterung entfernen
```

### Theme-Unterbefehle

```
xfetch theme list                 Installierte Themes auflisten
xfetch theme set <name>           Ein Theme aktivieren (setzt das Feld "theme" in config.jsonc)
xfetch theme remove <name>        Eine Theme-Datei entfernen
xfetch theme export <name>        Aktuelle visuelle Konfiguration als Theme-Datei exportieren
```

### Effekt-Unterbefehle

```
xfetch effects install <name>     Ein Intro-Effekt installieren
xfetch effects list               Installierte Effekte auflisten
xfetch effects remove <name>      Einen Effekt entfernen
```

### Update-Unterbefehl

```
xfetch update                     Nach neuerer Version suchen und installieren
xfetch update --check             Nur melden; Exit 1 bei neuerer Version
xfetch update --check --json      Maschinenlesbare Update-Prüfung
xfetch update --prebuilt          In-Place-Prebuilt-Update erzwingen
xfetch update --bin-dir <dir>     Verzeichnis des Binaries mit --prebuilt
xfetch update --rollback          Vorheriges Binary wiederherstellen
xfetch update --yes               Bestätigung überspringen
```

### Konfiguration, Diagnose und Command-Addons

```
xfetch doctor                     Installation, Config, Terminal und Addons diagnostizieren
xfetch doctor --fix --bench       Sichere Fixes anwenden und Benchmark ausführen
xfetch config validate            Konfiguration und aktives Theme validieren
xfetch config print               Aufgelöste Konfiguration ausgeben
xfetch config set layout right    Einen Wert setzen und Kommentare bewahren
xfetch config backup --compress   Config, Themes und Routen sichern
xfetch config restore --dry-run   Wiederherstellung testen
xfetch modules                    Modulschlüssel auflisten
xfetch paths / env / build-info   Pfade, Umgebung und Build-Details ausgeben
xfetch schema                     JSON-Schemas für Maschinenausgabe ausgeben
xfetch completions <shell>        Shell-Completions erzeugen
xfetch man                        Manpage rendern
xfetch command install <name>     Ein Command-Addon installieren
xfetch run <name> [--] <args>     Ein Command-Addon ausführen (--render nutzt das Layout)
xfetch addon <kind> <action>      Einheitliche Plugin/Effect/Extension/Command-Aktion
xfetch self-uninstall [--purge]   Binary und optional Daten entfernen
```

### Addon-Verwaltung

```
xfetch plugin install <name> --all   Jeden Katalogeintrag installieren
xfetch plugin update --all --check   Nach Addon-Updates suchen
xfetch plugin rollback <name>        Vorheriges Artefakt wiederherstellen
xfetch plugin info <name>            Fähigkeiten, Limits und Config anzeigen
xfetch plugin search <query>         Remote-Katalog durchsuchen
xfetch plugin list --verbose         Installierte Addons mit Details auflisten
```

### Nutzungsbeispiele

```bash
# Mit Standardkonfiguration ausfuhren
xfetch

# Mit einer benutzerdefinierten Konfiguration ausfuhren
xfetch --config ~/.config/xfetch/my-config.jsonc

# Eine Standardkonfiguration generieren
xfetch --gen-config

# Im Benchmark-Modus ausfuhren
xfetch --benchmark

# Zwischengespeicherte Daten loschen
xfetch --clean-cache

# Ein Plugin installieren
xfetch plugin install animate-logo

# Installierte Plugins auflisten
xfetch plugin list

# Ein Plugin entfernen
xfetch plugin remove docker

# Nach einer neueren Version suchen
xfetch update --check

# Auf die neueste Version aktualisieren
xfetch update
```

## Umgebungsvariablen

| Variable | Beschreibung |
|----------|-------------|
| `XFETCH_PLUGIN_REPO` | Die Standard-Plugin-Git-Repository-URL uberschreiben |
| `XFETCH_PLUGIN_DEV_DIR` | Den Suchpfad fur das Plugin-Entwicklungsverzeichnis uberschreiben |
| `XFETCH_LOGOS_URL` | Die URL des Logo-Katalogs uberschreiben (verwendet von `--logo` mit `--gen-config`) |
| `XFETCH_EFFECT_REPO` | Die URL des Effekt-Git-Repositorys uberschreiben |
| `XFETCH_WASM_LOG_LEVEL` | Log-Schwelle fuer WebAssembly-Gaeste: `off`, `error`, `warn` (Standard), `info`, `debug` |
| `XFETCH_UPDATE_API` | Ueberschreibt den GitHub-API-Endpunkt fuer `xfetch update` (Mirrors) |
| `GH_TOKEN` / `GITHUB_TOKEN` | GitHub-Token für `xfetch update`, um das API-Rate-Limit zu erhöhen |
| `CARGO_NET_GIT_FETCH_WITH_CLI` | Git CLI zum Abrufen verwenden (wird bei Plugin-Installation automatisch gesetzt) |

## Aktualisierung

xfetch kann selbst nach neueren Releases suchen und sie installieren:

```bash
xfetch update --check   # nur melden; Exit 1 bei neuerer Version
xfetch update           # neueste Version installieren
xfetch update --yes     # Bestätigung überspringen
```

Der Befehl erkennt zuerst, wie das Binary installiert wurde:

- Prebuilt-Installationen (`install-prebuilt.sh` unter Unix, `install-prebuilt.ps1` unter Windows): Das Release-Asset wird geladen, gegen `SHA256SUMS` (und cosign, wenn verfügbar; `XFETCH_REQUIRE_SIGNATURE=1` bricht bei fehlendem cosign oder Bundle ab) geprüft, entpackt und über die aktuelle Datei verschoben. Unix nutzt atomaren Rename; Windows nutzt einen Self-Replace-Helfer. Ein einzelnes `xfetch.bak` (`xfetch.exe.bak` unter Windows) behält das vorherige Binary.
- `cargo install`-Binaries: Aktualisierung über `cargo install xfetch-cli --force --locked`.
- Quell-Builds (`install.ps1` oder `cargo install --path`): werden aus dem Quell-Checkout neu gebaut, wenn er noch existiert; sonst wird der Rebuild-Befehl angezeigt. Sie werden nie durch das crates.io-Release ersetzt.
- `winget`-Installationen (Windows): werden an `winget upgrade --id Xfetch-cli.Xfetch --exact` delegiert.
- Paketmanager-Installationen und manuelle Kopien: werden nie ersetzt; der Befehl zeigt den passenden Befehl oder die Release-URL an.

`xfetch update --prebuilt --bin-dir <dir>` erzwingt das In-Place-Update von `<dir>/xfetch` (oder `xfetch.exe` unter Windows). Es lehnt cargo- oder winget-eigene Binaries ab und ist der Ausweg für ein manuell geladenes Binary.

## Deinstallation

### Schnelldeinstallation

```bash
curl -fsSL https://raw.githubusercontent.com/xfetch-cli/xfetch/main/uninstall.sh | bash
```

### Manuelle Deinstallation

```bash
rm ~/.local/bin/xfetch
rm -rf ~/.config/xfetch
```

Entfernen Sie anschlieend alle PATH-Anderungen aus Ihrer Shell-RC-Datei, falls der Installer sie hinzugefugt hat.
