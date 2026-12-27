# CLI-Referenz

Diese Seite ist die Referenz für die xfetch-Kommandozeile: globale Optionen, Ausgabemodi, Laufzeit-Overrides, alle Unterbefehle, Konfigurationsverwaltung, Diagnose, Exit-Codes und Umgebungsvariablen. Die vollständige Hilfe ist jederzeit mit `xfetch --help` und `xfetch <command> --help` verfügbar.

## Syntax

```bash
xfetch [OPTIONS] [COMMAND]
```

Ohne Kommando rendert xfetch den Fetch. Globale Optionen dürfen vor oder nach dem Unterbefehl stehen. Ungültige Kombinationen enden mit Code `2`.

## Globale Optionen

| Option | Beschreibung |
|--------|--------------|
| `-c, --config <PATH>` | Eigene Konfigurationsdatei verwenden |
| `--gen-config` | Startkonfiguration erzeugen |
| `--logo <NAME>` | Logo für die erzeugte Konfiguration (nur mit `--gen-config`) |
| `--layout <NAME>` | Layout zur Laufzeit überschreiben; mit `--gen-config` das erzeugte Layout wählen |
| `--theme <NAME>` | Theme zur Laufzeit überschreiben |
| `--list-layouts` | Alle akzeptierten Layout-Namen ausgeben |
| `--list-modules` | Alle akzeptierten Modulschlüssel ausgeben |
| `--json` | Maschinenlesbares JSON ausgeben |
| `--share` | Einen einfachen Teilen-Bericht ausgeben, sensible Module ausblenden |
| `--get <KEY>` | Nur die angeforderten Schlüssel ausgeben; Flag wiederholen oder Kommas verwenden |
| `--modules <LIST>` / `--only <LIST>` | Gerenderte Modulliste überschreiben |
| `--color <MODE>` | `auto`, `always` oder `never` |
| `--no-color` | Wie `--color never` |
| `--tui` | Interaktiven Konfigurationseditor öffnen (nur TTY) |
| `--offline` | Netzwerk deaktivieren (öffentliche IP, Kataloge, Updates, Remote-Addon-Installationen) |
| `--no-cache` | Paket- und Public-IP-Cache für diesen Lauf umgehen |
| `--quiet` | Informative Ausgabe unterdrücken |
| `--verbose` | Zusätzliche Diagnose auf stderr (wie `--log-level debug`) |
| `--log-level <LEVEL>` | `off`, `error`, `warn`, `info`, `debug` oder `trace` |
| `--log-json` | JSON-Logzeilen auf stderr |
| `--template <FILE>` | Fetch mit einer Template-Datei rendern |
| `--format <STRING>` | Fetch mit einem Inline-Template rendern |
| `--backup` / `--restore` | Aktive Konfiguration sichern oder wiederherstellen |
| `--benchmark` | Zeiten der Informationssammlung ausgeben |
| `--clean-cache` | Paket- und Public-IP-Cache leeren |
| `--daemon` / `--daemon-stop` | Animierten Logo-Daemon starten oder stoppen |
| `--no-daemon-live` / `--daemon-live-stop` / `--daemon-live-reload` | Live-Statistik-Daemon steuern |
| `-h, --help`, `-V, --version` | Hilfe und Version |

## Interaktive TUI

`xfetch --tui` öffnet einen Vollbild-Editor. Der obere Bereich zeigt eine Vorschau des konfigurierten Fetch; der untere bearbeitet ihn. Er akzeptiert nur ein optionales `--config <PATH>` und benötigt ein interaktives Terminal. Ungespeicherte Änderungen werden im Titel (`[modified]`) markiert; Beenden oder Verlassen eines geänderten Ressourcen-Kontexts fragt nach Bestätigung.

| Taste | Aktion |
|-------|--------|
| `↑`/`↓`, `k`/`j` | Auswahl bewegen |
| `PgUp`/`PgDn`, `Home`/`End` | Seitweise bewegen oder zur ersten/letzten Zeile springen |
| `←`/`→`, `space` | Wert ändern, Modul/Addon/Hook umschalten oder zwischen Optionen wechseln |
| `enter` | Untermenü öffnen, ausgewähltes Feld bearbeiten, Layer-Hooks öffnen oder `describe` für einen Befehl ausführen |
| `/` | Aktuelle Liste filtern; `enter` wendet an, `esc` leert, `backspace` bearbeitet |
| `:` oder `Ctrl-P` | Command-Palette öffnen (Speichern, Aktualisieren, preview_addons, zu jedem Menü springen, Hilfe, Beenden) |
| `?` | Overlay mit der vollständigen Tastenbelegung umschalten |
| `J`/`K` | Ausgewähltes Modul nach unten/oben verschieben |
| `g` | Modulgruppe erstellen; `enter` benennt um, `e` bearbeitet |
| `i`/`o` | Modul in eine Gruppe einrücken oder herausnehmen/Gruppe auflösen |
| `h` | Ausgewähltes Modul in `share_hide` umschalten |
| `e` | Optionen der ausgewählten Erweiterung bearbeiten |
| `d` | `describe` für den ausgewählten Befehl oder Layer ausführen, ohne ihn auszuführen |
| `s` | Aktuelle Konfiguration oder Route mit dem JSONC-erhaltenden Editor speichern |
| `r` | System neu erfassen und den Info-Disk-Cache umgehen |
| `esc` (und `←` in Listen) | Aktiven Filter leeren, eine Ebene zurückgehen oder zur Hauptkonfiguration/Beenden zurückkehren |
| `q` / `Ctrl-C` | Beenden; fragt vor dem Verwerfen ungespeicherter Änderungen (`y`/`q`/`enter` verwirft, `s` speichert, `n`/`esc` bricht ab) |

Der Editor unterstützt Cursorbewegung (`←/→`, `Home/End`, `Ctrl-A/E`), `Backspace`/`Delete`, `Ctrl-U`/`Ctrl-W`, Undo/Redo (`Ctrl-Z`/`Ctrl-Y`) und Bracketed Paste. Eingefügter mehrzeiliger Text wird zu Leerzeichen abgeflacht, damit JSON-Argumente ohne Absenden des Editors eingefügt werden können.

Bearbeitbare Optionen: `layout`, `theme` (inklusive zurück zu keiner Auswahl), `show_keys`, `show_colors`, `preview_addons`, Modulsichtbarkeit und -reihenfolge (inklusive `plugin:<name>`-Zeilen mit `[plugin]`, synchronisiert mit der Plugin-Aktivierung), Gruppen, `share_hide`, Logos (`logo_path`, `ascii`, Dimensionen, Gap, Padding, Typ, `logo_kitty`, `logo_kitty_transfer`, `logo_color`, `logo_colors`), `custom_x`, `palette_style`, `key_width`, `footer_text`, `os_wsl_style`, `header_icons`, Daemon-/Live-Daemon-Optionen (`daemon_min_rows`, `daemon_live_refresh`, `daemon_live_modules`, `daemon_live_reload`), Cache-/IP-Optionen, Plugin-/Effect-/Extension-Aktivierung und -Optionen (inklusive `logo_animation.frames_path`), Layer-Hooks/Args/Timeout sowie `labels`/`icons`/`colors`/`formats` pro Modul. Ungültige JSON- oder Zahlenwerte werden vor der Änderung des Entwurfs abgelehnt.

Die Vorschau rendert den Core-Fetch mit dem echten konfigurierten Logo: ASCII-Dateien, Rasterbilder (Half-Block-Vorschau unter Beachtung der Logo-Dimensionen), das erste Animationsframe aus `logo_animation.frames_path` oder die Standard-ASCII-Kunst, wenn kein Logo konfiguriert ist. Fehlende Logodateien zeigen einen klaren Platzhalter. `preview_addons` führt optional Info-Plugins aus; Config-Provider, Effekte, Logo-Animationen und Daemons bleiben in der Vorschau deaktiviert und werden nie implizit gestartet. Erweiterungen mit Resource-API zeigen ihre Sub-Konfigurationen unter **Extensions**; Öffnen bearbeitet das JSONC in einem isolierten Kontext und `esc` kehrt zur Hauptkonfiguration zurück. Das **Commands**-Untermenü listet installierte Command-Addons; `enter`/`d` führt nur deren `describe`-Operation aus. **Layers** öffnet einen Detail-Editor für `pre_fetch`/`post_render`-Hooks, `args` und `timeout_secs`; Layer-Hooks werden in der Vorschau nie ausgeführt.

## Ausgabemodi

### Normales Rendern

```bash
xfetch
xfetch --layout right
xfetch --modules os,kernel,cpu,memory
xfetch --config ~/.config/xfetch/config.jsonc
```

### JSON

```bash
xfetch --json
xfetch --json --benchmark
xfetch --json --modules os,kernel,cpu
```

`--json` gibt ein Objekt mit `schema_version: 1` aus und enthält nie ANSI-Escapes. `--benchmark` ergänzt ein `benchmark`-Array. Auch `--list-layouts`, `--list-modules`, `modules`, `theme list`, `addon list`, `doctor` und `update --check` akzeptieren `--json`.

Erweiterte Modulwerte werden als optionale Schlüssel nur ausgegeben, wenn das passende Modul konfiguriert ist: `cpu_temperature` (`cpu:temp`), `cpu_power` (`cpu:power`), `cpu_vendor` (`cpu:vendor`), `cpu_microcode` (`cpu:microcode`), `cpu_topology` (`cpu:topology`), `cpu_caches` (`cpu:caches`), `virtualization`, `cgroup`, `disk_health` (`disk:health`), `disk_io` (`disk:io`), `disk_inodes` (`disk:inodes`), `disk_partitions` (`disk:partitions`), `disk_devices` (`disk:devices`), `power_supplies`, `sensors`, `firmware`, `memory_hardware` (`memory:hardware`), `pci`, `displays`, `interface_links` (`interfaces:link`), `neighbors`, `dns_servers` (`dns`) und `wifi`.

### Einzelne Werte

```bash
xfetch --get os
xfetch --get os,cpu,memory
xfetch --get version,name
xfetch --json --get os,cpu
```

Ein Schlüssel gibt den Rohwert aus; mehrere Schlüssel geben `key=value`-Zeilen aus. Mit `--json` ist die Ausgabe `{ "schema_version": 1, "values": { ... } }`. Unterstützt werden die Modulschlüssel aus `--list-modules` sowie `version`, `name`, `packages:<manager>` und `plugin:<name>`. Unbekannte Schlüssel enden mit Code `7`.

### Templates

```bash
xfetch --format 'os={{os}} kernel={{kernel}}'
xfetch --template ~/.config/xfetch/my.tmpl
```

Templates unterstützen `{{key}}`, die Filter `upper`, `lower`, `trim`, `count`, `join:" / "` und `default:"..."` sowie `{{#if}}`, `{{#unless}}`- und `{{#each}}`-Blöcke. Platzhalter decken alle Modulschlüssel, `packages:<manager>`, `plugin:<name>`, `palette`, `header`, `sep`, `name` und `version` ab. `--get`, `--template` und `--format` gelten nur für den Standard-Fetch und lassen sich nicht mit einem Unterbefehl oder dem Daemon-Modus kombinieren.

### Laufzeit-Overrides

Priorität, von hoch nach niedrig:

1. CLI-Overrides (`--layout`, `--modules`, `--no-color`, `--offline`, `--no-cache`)
2. Config-Provider (Erweiterungen)
3. Theme
4. Konfigurationsdatei
5. Eingebaute Standardwerte

## Share-Modus

```bash
xfetch --share
xfetch --share --json
xfetch --share --config ~/.config/xfetch/config.jsonc
```

`--share` gibt einen einfachen Bericht ohne Logo, Icons oder Farben aus und
blendet identifizierende Module standardmäßig aus: `user`, `hostname`/`host`,
`header`, `local_ip`, `local_ip:v6`, `public_ip`, `interfaces` (einschließlich
`interfaces:link`), `neighbors`, `dns`, `wifi`, die `palette`-Zeile und
Plugin-Ausgaben. Weitere Schlüssel lassen sich über `share_hide` ausblenden.
Die Ausgabe ist sicher zum Einfügen in Issues oder Chats; `--share --json`
liefert den gefilterten maschinenlesbaren Bericht. Der Share-Modus führt keine
Info-Plugins, Config-Provider, Effekte, Logo-Animationen oder
`post_render`-Layer-Hooks aus und deaktiviert den Public-IP-Abruf. Neben
`--share` akzeptiert er nur `--json` und ein optionales `--config <PATH>`.

## Befehle

| Befehl | Zweck |
|--------|-------|
| `plugin` / `plugins` | Plugins verwalten |
| `layer` / `layers` / `capas` | Layer und Fetch-Hooks verwalten |
| `effects` / `effect` | Intro-Effekte verwalten |
| `extension` / `extensions` | Config-Provider verwalten |
| `addon <kind> <action>` | Einheitlicher Addon-Befehl (`plugin`, `effect`, `extension`, `command`, `layer`) |
| `command` / `commands` | CLI-Command-Addons verwalten |
| `run <name> [--] <args>` | Ein Command-Addon ausführen; `--render` nutzt das Core-Layout |
| `theme` | Themes suchen, installieren, aktualisieren, auflisten, setzen, entfernen oder exportieren |
| `logo` | Logos aus dem ASCII-Katalog auflisten und anzeigen |
| `install <name>` | Optionalen Runtime-Layer installieren (z. B. `wasm`); Alias für `layer install` |
| `wasm` (Layer) | WebAssembly-Gäste inspizieren, ausführen oder WIT exportieren; vom optionalen `wasm`-Layer bereitgestellt |
| `doctor` | Installation, Konfiguration, Terminal und Addons diagnostizieren (`--fix`, `--bench`, `--image`, `--network`) |
| `modules` | Modulschlüssel auflisten |
| `config` | Validieren, ausgeben, lesen, setzen, entfernen, zurücksetzen, bearbeiten, sichern oder wiederherstellen |
| `completions <shell>` | Shell-Completions für bash/zsh/fish/elvish/PowerShell erzeugen |
| `man` | Manpage rendern |
| `schema` | JSON-Schemas für maschinenlesbare Ausgaben ausgeben |
| `paths` / `env` / `build-info` | Diagnose für Pfade, Umgebung und Build |
| `update` | Releases prüfen, installieren oder zurückrollen |
| `self-uninstall` | Binary und optional Konfiguration, Cache und Daten entfernen |

## Addon-Verwaltung

`plugin`, `effects`, `extension` und `command` teilen dieselben Aktionen. Die einheitliche Form ist äquivalent:

```bash
xfetch plugin install banner
xfetch effects install decrypt
xfetch extension install config-roulette
xfetch command install github
xfetch addon plugin install banner
xfetch addon effect install decrypt
xfetch addon extension install config-roulette
xfetch addon command install github
```

| Aktion | Verwendung | Hinweise |
|--------|------------|----------|
| `install` | `install [PATH] [--repo <URL>] [--sha256 <HEX>] [--name <NAME>] [--manifest <FILE>] [--all] [--force] [--prebuilt] [--source]` | Katalogname, lokales Verzeichnis, Repository, Wasm-Datei oder URL; Remote-Namen bevorzugen Prebuilt-Artefakte, `--source` baut, `--prebuilt` verbietet den Source-Fallback |
| `update` | `update [NAME] [--all] [--check] [--force] [--prebuilt] [--source]` | Mit der im Receipt gespeicherten Methode aktualisieren oder sie überschreiben: `--prebuilt` (veröffentlichtes Artefakt laden) oder `--source` (aus der gespeicherten Quelle neu bauen); `.bak` für Rollback |
| `rollback` | `rollback <NAME>` | Vorheriges Artefakt und Receipt wiederherstellen |
| `list` | `list [--verbose]` | Installierte Addons; `--verbose` ergänzt Fähigkeiten und Limits |
| `info` | `info <NAME>` | Metadaten, Fähigkeiten, Limits und Config-Snippet |
| `search` | `search [QUERY]` (Alias `available`) | Katalog durchsuchen |
| `remove` | `remove <NAME>` | Artefakt und Receipt entfernen |

Jede Installation schreibt ein `.install.json`-Receipt neben das Addon mit installierter Version, Quelle, Repository, Pfad, Katalogreferenz, SDK-Version und SHA-256 des Artefakts. Kataloge können außerdem `repo`, `ref`, `sdk_version` und `min_xfetch_version` deklarieren. `install --all` installiert jeden Katalogeintrag, überspringt installierte Addons, sofern nicht `--force` gesetzt ist, macht nach einzelnen Fehlern weiter und gibt die Zusammenfassung installiert/nicht installiert aus. Mit `--json` gehen Fortschritt und Warnungen nach stderr, damit stdout ein einziges JSON-Dokument bleibt.

## Layer

Layer sind vollständige, installierbare Features, die direkt als
`xfetch <name>` aufgerufen werden (ohne `run`-Präfix). Die Layer-Familie
unterstützt dieselben Aktionen wie die anderen Addons plus einen eigenen
Routing-Katalog:

```bash
xfetch layer install <name>
xfetch layer install <name> --repo <url>
xfetch layer install <name> --prebuilt
xfetch layer install <name> --source
xfetch install wasm
xfetch layer list
xfetch layer info <name>
xfetch layer search <query>
xfetch layer available
xfetch layer update --all
xfetch layer update --all --source
xfetch layer rollback <name>
xfetch layer remove <name>
xfetch demo -- hello
xfetch --json demo hello
```

`xfetch install <name>` ist ein Alias für `xfetch layer install <name>` (zum
Beispiel installiert `xfetch install wasm` den optionalen
WebAssembly-Runtime-Layer).

Layer-Installationen und -Updates bevorzugen veröffentlichte vorgebaute
native Artefakte. Native Layer werben mit einer URL und SHA-256 pro Ziel in
`xfetch-artifacts.json` (der Pfad darf im Repository-Stamm liegen); rohe
Release-Binaries werden ebenfalls akzeptiert und per SHA-256 verifiziert. Mit
`--prebuilt` wird ein Prebuilt-Artefakt verlangt, statt auf einen Quell-Build
zurückzufallen; `--source` baut aus dem Quellcode, auch wenn ein Artefakt
verfügbar ist. `layer update` und `install --all` folgen derselben Politik.
Wasm-Layer werben mit `artifact_url` und `sha256` in `xfetch-layer.json`.

Ein einfacher Name wird über den geordneten `xfetch-layers/catalog` aufgelöst
(`dev` zuerst). Layer können außerdem Opt-in-Fetch-Hooks (`pre_fetch`,
`post_render`) ausführen, wenn sie im `layers`-Config-Array gelistet sind. Siehe
[Layer](layers.md) für Protokoll, Lebenszyklus und Hook-Regeln.

## Command-Addons

```bash
xfetch command install github
xfetch run github -- rust-lang/rust
xfetch --json run github -- rust-lang/rust
xfetch --layout right run github --render -- rust-lang/rust
```

Command-Addons liefern reinen Text, ein Feld pro Zeile. `--render` schickt die Zeilen durch Layout und Logo. `--json` verpackt die Ausgabe als `{schema_version, command, args, lines}`. Der Katalog liegt in `xfetch-cli/commands`; `XFETCH_COMMAND_INDEX`, `XFETCH_COMMAND_REPO` und `XFETCH_COMMAND_DEV_DIR` überschreiben die Standardwerte.

## Themes und Logos

```bash
xfetch theme search dark
xfetch theme info nord
xfetch theme install nord
xfetch theme install nord --force
xfetch theme update nord --check
xfetch theme update nord --force
xfetch theme update --all
xfetch theme list
xfetch theme set dracula
xfetch theme remove dracula
xfetch theme export my-theme
xfetch logo list
xfetch logo list arch
xfetch logo preview arch
```

Die Theme-Registry ist `xfetch-cli/themes` (`XFETCH_THEME_INDEX` überschreibt sie). Der Logo-Katalog ist `xfetch-cli/logos` (`XFETCH_LOGOS_URL` überschreibt ihn). Beide sind mit `--offline` blockiert.

## Konfigurationsverwaltung

```bash
xfetch config validate
xfetch config print
xfetch config print --raw
xfetch config get layout
xfetch config get colors.cpu
xfetch config set layout right
xfetch config set modules.1 kernel
xfetch config unset colors.cpu
xfetch config reset --yes
xfetch config edit
xfetch config backups
xfetch config prune --keep 5
xfetch config prune --keep 5 --dry-run
```

`set` und `unset` unterstützen Punkt-Pfade und Array-Indizes, bewahren umgebende Kommentare wo möglich und validieren das Ergebnis vor dem Schreiben. `edit` nutzt `$VISUAL` oder `$EDITOR` nach einem Safety-Backup.

## Backup und Wiederherstellung

```bash
xfetch --backup
xfetch --restore
xfetch config backup --output ~/backups
xfetch config backup --with-addons --compress
xfetch config backup --encrypt --passphrase-file ~/.config/xfetch/backup.pass
xfetch config restore --from ~/backups --dry-run
xfetch config restore --from ~/backups --passphrase-file ~/.config/xfetch/backup.pass
xfetch config restore --root ~/restored
```

Backups enthalten die Konfiguration, aktive Themes, config-roulette-Routen, referenzierte Logo-Assets und mit `--with-addons` auch Addon-Artefakte und Receipts. `--compress` schreibt gzip; `--encrypt` nutzt Argon2id und XChaCha20-Poly1305. Die Wiederherstellung schreibt ein `pre-restore-*`-Safety-Backup und validiert die wiederhergestellte Konfiguration. Unter Unix werden Backups mit Modus `0600` geschrieben.

## Doctor

```bash
xfetch doctor
xfetch doctor --json
xfetch doctor --network
xfetch doctor --fix
xfetch doctor --bench
xfetch doctor --image
```

`doctor` prüft Binary, Konfiguration, Theme, Layout, Terminalgröße, Bildprotokoll, Addon-Verzeichnisse, Install-Receipts und Cache. `--fix` erzeugt eine fehlende Konfiguration und entfernt einen ungültigen Cache. Es endet mit Code `1`, wenn eine Prüfung fehlschlägt.

## WebAssembly (optionaler Layer)

Der Befehl `wasm` ist nicht in das Core-Binary integriert, sondern wird vom
optionalen `wasm`-Runtime-Layer bereitgestellt, der mit `xfetch install wasm`
oder `xfetch layer install wasm` installiert wird. Ohne diesen Layer melden
Wasm-Addons einen Install-Hinweis; native Addons funktionieren weiter.

```bash
xfetch install wasm
xfetch wasm inspect ./plugin.wasm
xfetch wasm inspect ./plugin.wasm --json
xfetch wasm run ./plugin.wasm --request '{"version":1,"kind":"info_provider"}'
xfetch wasm run ./plugin.wasm --request-file request.json --timeout 5 --kind plugin
xfetch wasm wit
```

`wasm inspect` gibt Art, Manifest, Fähigkeiten und Limits aus, ohne den Gast auszuführen. `wasm run` führt einen Gast mit einer rohen JSON-Anfrage (oder `--request-file`) aus und gibt die Antwort aus; `--timeout` überschreibt das Manifest-Timeout und `--kind` wählt die Komponentenwelt (`plugin`, `effect`, `extension`, `command` oder `layer`). `wasm wit` gibt das WIT-Paket für Komponenten-Gäste aus.

## Diagnose und Dienstprogramme

```bash
xfetch modules
xfetch modules --json
xfetch paths
xfetch env
xfetch build-info
xfetch schema fetch
xfetch schema all
xfetch self-uninstall
xfetch self-uninstall --purge --yes
```

`modules` listet die akzeptierten Modulschlüssel; mit `--json` liefert es Objekte mit `key`, `description` und `platforms`. `paths` gibt die aufgelösten Konfigurations-, Addon-, Cache- und Datenpfade aus; `env` gibt Plattform, Terminal, Umgebung und Laufzeiteinstellungen aus; `build-info` gibt Build-Version und aktivierte Features aus. `schema [fetch|backup|addon|update|doctor|config|all]` gibt das JSON-Schema für die maschinenlesbaren Ausgaben aus. `self-uninstall` entfernt das Binary; `--purge` entfernt zusätzlich Konfiguration, Cache und Daten, und `--yes` überspringt die Bestätigung.

## Shell-Integration

```bash
xfetch completions bash > ~/.local/share/bash-completion/completions/xfetch
xfetch completions zsh > ~/.zfunc/_xfetch
xfetch completions fish > ~/.config/fish/completions/xfetch.fish
xfetch completions elvish > xfetch.elv
xfetch completions powershell > xfetch.ps1
xfetch man --output ~/.local/share/man/man1/xfetch.1
```

## Update

```bash
xfetch update --check
xfetch update --check --json
xfetch update
xfetch update --yes
xfetch update --prebuilt --bin-dir ~/.local/bin
xfetch update --rollback
```

Prebuilt-Installationen laden das Release-Asset, prüfen `SHA256SUMS` und behalten eine `xfetch.bak`. `cargo install` wird über Cargo aktualisiert; Homebrew, winget und AUR werden an ihren Paketmanager delegiert.

## Exit-Codes

| Code | Bedeutung |
|------|-----------|
| `0` | Erfolg |
| `1` | Allgemeiner Fehler, Doctor-Fehler oder `update --check` mit neuerer Version |
| `2` | Nutzungsfehler: ungültiges Flag, ungültige Kombination oder Parse-Fehler |
| `3` | Konfigurationsfehler |
| `4` | Netzwerkfehler oder durch `--offline` blockierte Anfrage |
| `5` | Addon-Fehler |
| `6` | Update-Fehler |
| `7` | Nicht gefunden: unbekanntes Modul, Config-Schlüssel oder Addon |

## Logging

```bash
xfetch --log-level debug
xfetch --log-level trace --verbose
xfetch --log-json --log-level debug
xfetch --log-level warn --quiet
```

`--quiet` entspricht `warn`, `--verbose` entspricht `debug`, und ein explizites `--log-level` gewinnt. `--log-json` schreibt `{"level","target","message"}`-Zeilen auf stderr, damit stdout für Ergebnisse und `--json` sauber bleibt.

## Umgebungsvariablen

| Variable | Wirkung |
|----------|---------|
| `XFETCH_PLUGIN_REPO`, `XFETCH_EFFECT_REPO`, `XFETCH_EXTENSION_REPO`, `XFETCH_COMMAND_REPO` | Standard-Installationsrepositories |
| `XFETCH_PLUGIN_INDEX`, `XFETCH_EFFECT_INDEX`, `XFETCH_EXTENSION_INDEX`, `XFETCH_COMMAND_INDEX` | Katalog-URLs oder lokale Pfade |
| `XFETCH_LAYER_INDEX`, `XFETCH_LAYER_REPO`, `XFETCH_LAYER_DEV_DIR` | Layer-Routing-Katalog, Fallback-Repository und Entwicklungsverzeichnis |
| `XFETCH_THEME_INDEX`, `XFETCH_LOGOS_URL` | Overrides für Theme-Registry und Logo-Katalog |
| `XFETCH_BACKUP_PASSPHRASE` | Passphrase für verschlüsselte Backups |
| `VISUAL`, `EDITOR` | Editor für `xfetch config edit` |
| `XDG_CONFIG_HOME`, `XDG_CACHE_HOME`, `XDG_STATE_HOME` | Wurzeln für Konfiguration, Cache und State |
| `XFETCH_WASM_LOG_LEVEL` | Log-Schwelle für Wasm-Gäste (`off`..`debug`) |
| `XFETCH_UPDATE_API` | GitHub-API-Endpunkt für `xfetch update` |
| `GH_TOKEN` / `GITHUB_TOKEN` | GitHub-Token für das Update-Rate-Limit |
| `XFETCH_PLUGIN_DEV_DIR`, `XFETCH_COMMAND_DEV_DIR` | Zusätzliche Entwicklungsverzeichnisse für die Addon-Suche |
| `XPM_AUR_STATE` | Überschreibt die xpm-aur-State-Datei für die Paketzählung |
| `KITTY_WINDOW_ID` | Aktiviert das Kitty-Grafikprotokoll, wenn gesetzt |
| `TERM_PROGRAM`, `LC_TERMINAL` | Wählen iTerm-kompatible Inline-Bilder, wenn unterstützt |

## Sicherheitshinweise

- Native Addons laufen ohne Sandbox mit den Rechten des Benutzers.
- Wasm-Addons nutzen eine Deny-by-default-Manifestrichtlinie mit Limits für Zeit, Speicher, Ausgabe, Host-Aufrufe und Fähigkeiten.
- `--sha256` bei der Installation ist der Provenance-Pin und überschreibt den Manifest-Digest.
- `--offline` blockiert xfetch-Netzwerkaufrufe, native Addons können jedoch eigene Anfragen stellen.
- Backups können Geheimnisse aus der Konfiguration enthalten; verschlüsselte Backups und Passphrase-Dateien sicher aufbewahren.

## Verwandte Dokumente

- [Erste Schritte](getting-started.md)
- [Konfiguration](configuration.md)
- [Layouts](layouts.md)
- [Plugins](plugins.md)
- [Erweiterungen](extensions.md)
- [Effekte](effects.md)
- [Themes](themes.md)
- [Layer](layers.md)
- [Command-Addons](commands.md)
- [Daemon-Modus](daemon.md)
- [WebAssembly-Gäste](wasm.md)
