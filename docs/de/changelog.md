# Anderungsprotokoll



## v1.0.8 · Erweiterte Module, Prebuilt-Layer und schnellere Probes · 2026-12-26

- Erweiterte Core-Module aus sinf 0.1.3: `cpu:vendor`, `cpu:microcode`,
  `cpu:topology`, `cpu:caches`, `virtualization`, `cgroup`, `disk:partitions`,
  `disk:devices`, `interfaces:link`, `neighbors`, `power_supplies`, `sensors`,
  `firmware`, `memory:hardware`, `pci` und `displays`. Die Probes sind Opt-in,
  Mehreintrags-Werte sind begrenzt, Anzeigetexte werden bereinigt und
  Seriennummern weggelassen; sie funktionieren in Rendering, `--get`,
  Templates, `--json` (optionale Schlüssel), Daemon-Policies und der TUI.
  `--share` blendet `neighbors` und `interfaces:link` standardmäßig aus.
- Layer-Installationen und -Updates bevorzugen jetzt vorgebaute native
  Artefakte: `xfetch-artifacts.json` (Wurzelpfad unterstützt), rohe
  Release-Binaries, SHA-256-Prüfung, `--prebuilt` erzwingt ein Artefakt und
  `--source` baut aus dem Quellcode. `layer update` und `install --all` folgen
  derselben Politik.
- TUI-Ergänzungen: Listenfilter (`/`), Command-Palette (`:`/`Ctrl-P`),
  vollständige Hilfe (`?`), Bestätigung ungespeicherter Änderungen, Bearbeitung
  von Layer-Hooks/Args/Timeout, `plugin:<name>`-Modulzeilen, neue
  Konfigurationsfelder (`header_icons`, `logo_kitty`, `logo_color(s)`,
  Daemon-/Live-Optionen, Animation `frames_path`), cursor-bewusster Editor mit
  Undo/Redo und Bracketed Paste, echte Logo-Vorschau und bessere
  Preview-/Logo-Caches.
- Benchmark-Leitfäden für macOS, Windows und Linux mit Workloads gegen
  fastfetch, Probe-Latenz, allen Fetch-Tools, RSS- und Footprint-Tabellen;
  reproduzierbare Abläufe `scripts/bench-windows.ps1` und
  `scripts/bench-linux.sh`.
- Performance: parallele erweiterte Linux-Probes und Paket-Scans, selektive
  `sinf`-Snapshots, Linux-GPU-/Netzwerk-/Hardware-Pfade, optimierte macOS-Probes
  (IOKit, schnelles Disk-Listing, Datetime in-process) und ein nativer
  Windows-Fetch-Pfad (Shell-Ahnenkette, `%APPDATA%`/`%LOCALAPPDATA%`-Wurzeln,
  paralleler Snapshot/Probes, direktes Scoop-Zählen).
- Abhängigkeiten kommen aus Online-Releases: `sinf` 0.1.3 (mit
  `hardware`-Feature) und die vier `xfetch-*-api`-Crates 0.3.3 von crates.io.
  Die lokalen `../api`-Pfadabhängigkeiten, der `sinf`-Patch in
  `.cargo/config.toml` und die API-Checkouts in CI/Installern wurden entfernt;
  MSRV ist Rust 1.98.0.
- Die Wasm-Runtime zog aus dem Core in den optionalen `wasm`-Layer um
  (`xfetch install wasm` / `xfetch layer install wasm`); der zentrale Katalog
  routet `wasm` und vorgebaute native Artefakte werden unterstützt. Ohne den
  Layer melden Wasm-Addons einen Install-Hinweis; native Addons brauchen ihn
  nicht.
- Sicherheit: `wasmtime` und `wasmtime-wasi` auf 52.0.1 aktualisiert
  (RUSTSEC-2026-0691, RUSTSEC-2026-0692, RUSTSEC-2026-0693), `viuer` 0.15.0,
  `windows-sys` 0.101.0 und Abhängigkeitsupdates.
- Fixes: direkte native Layer-Installationen kopieren den
  Layer-Manifest-Sidecar (Wasm-Addons laufen auf Linux), Linux-Layer-Assetnamen
  leiten `<name>` für lokale Pfade und URLs ab, `--share` blendet `neighbors`
  aus, TUI-Dirty-Tracking/Theme/Filter/Terminal-Wiederherstellung, Logo- und
  Probe-Caching sowie warnungsfreie Windows-Builds.

## v1.0.7 · Prebuilt-Addon-Installationen und fail-closed Updates · 2026-12-10

- Remote-Installationen und Updates von Addons bevorzugen veröffentlichte
  Prebuilt-Artefakte: Wasm-Addons nutzen `artifact_url` + `sha256`, native
  Addons Ziel-URLs und Digests aus `xfetch-artifacts.json`.
- `install --all` lädt standardmäßig Prebuilt-Artefakte, macht nach einzelnen
  Fehlern weiter und zeigt Zusammenfassungen installiert/bereits
  installiert/nicht installiert; `--source` baut, `--prebuilt` verlangt ein
  Artefakt.
- Updates sind fail-closed: Prebuilt-Metadaten- oder SHA-256-Fehler behalten
  die installierte Version und beenden mit Exit-Code ungleich null, statt
  still aus einer ungepinnten Quelle neu zu bauen. Source-Fallbacks pinnen den
  Katalog-`ref`.
- Ein Runtime-Wechsel entfernt das alte Artefakt, Update-Backups sichern beide
  Runtimes, Katalog-Installationsnamen werden validiert und `install --all`
  lehnt `--repo` ab.
- Mit `--json` gehen Fortschritt und Warnungen nach stderr, damit stdout ein
  einziges JSON-Dokument bleibt. Windows-Artefakte nutzen portable Namen.

## v1.0.6 · Layer, erweiterte Module und Android · 2026-12-07

- Neue **Layer**: vollständige installierbare Features als
  `xfetch <name> [args...]`, verwaltet mit `xfetch layer ...` und geroutet über
  den geordneten `xfetch-layers/catalog` (`dev` zuerst). Sie unterstützen
  native und Wasm-Runtimes, `describe` und Opt-in-`pre_fetch`/`post_render`-
  Hooks.
- Erweiterte Core-Module aus sinf 0.1.1: `cpu:temp`, `cpu:power`,
  `disk:health`, `disk:io`, `disk:inodes`, `dns` und `wifi`. Extra-Probes
  laufen nur, wenn das Modul konfiguriert ist; `--share` blendet `dns` und
  `wifi` aus.
- Die TUI listet installierte Layer und ihre Hooks; `layer info` führt
  `describe` aus.
- Android-Support in `install.sh`: Termux- und proot-distro-Erkennung,
  Paketmanager des Gasts, rustup-Fallback und Wasm standardmäßig deaktiviert.
- X Linux wird separat erkannt und nutzt `xpm` für Build-Abhängigkeiten und das
  Rust-Paket; pacman wird nie als Fallback verwendet.

## v1.0.5 · TUI, Admin-API und Share-Modus · 2026-12-03

- **Share-Modus:** `--share` gibt einen einfachen `key: value`-Bericht ohne
  Logo, Icons, Farben oder Box-Layouts aus und blendet identifizierende Module
  standardmäßig aus; `share_hide` ergänzt Ausschlüsse und `--share --json`
  filtert die JSON-Ausgabe.
- **TUI:** `--tui` öffnet einen JSONC-fähigen Vollbild-Editor mit Live-Vorschau,
  Theme-/Layout-/Modul-/Share-Bearbeitung, Addon-Aktivierung,
  Labels/Icons/Colors/Formats pro Modul, Custom-X-/Advanced-Einstellungen und
  Extension-Resource-Bearbeitung.
- **Admin-API:** Plugins, Effects und Commands beantworten `describe`;
  Config-Provider stellen editierbare Ressourcen bereit.
- **Sicherheit und Robustheit:** eingeschränkte Restores, validierte Themes,
  SHA-256-Pflicht für Wasm-Downloads, HTTPS-Kataloge, cosign-Prüfung wenn
  verfügbar, atomarer/lokaler Cache und validierte Daemon-PIDs.


## v1.0.4 · Layout-Fix für breite Zeichen · 2026-11-07

- Die Layouts klassische Box, Section-Box und Side-Block messen die sichtbare Terminalbreite jetzt mit `console::measure_text_width` statt Unicode-Skalarwerte zu zählen. CJK- und Emoji-Werte (zum Beispiel aus `banner-text`) halten die rechten Ränder ohne unsichtbares Padding bündig.

## v1.0.3 · CLI, JSON-Ausgabe, Backups und Command-Addons · 2026-11-06

- **Maschinenlesbare Ausgabe:** `--json` (`schema_version: 1`), `--get`, `--list-modules`, der Befehl `modules` und JSON für Addon-, Theme- und Update-Abfragen.
- **Laufzeit-Overrides:** `--layout`, `--theme`, `--modules`/`--only`, `--color`/`--no-color`, `--offline`, `--no-cache`, `--quiet`, `--verbose`, `--template` und `--format`.
- **Diagnose und Konfiguration:** `doctor` (mit `--fix`, `--bench`, `--image`, `--network`), `config validate|print|get|set|unset|reset|edit|backups|prune`, `paths`, `env`, `build-info`, `schema`, `completions` und `man`.
- **Backup und Wiederherstellung:** `--backup`/`--restore` und `config backup|restore` mit aktivem Theme, config-roulette-Routen, Logo-Assets, Addon-Artefakten, gzip-Kompression, Passphrase-Verschlüsselung (Argon2id + XChaCha20-Poly1305) und Root-Remapping.
- **Addon-Lebenszyklus:** Install-Receipts (`.install.json`), `update`, `rollback` und `install --all` für Plugins, Effekte und Erweiterungen; Kataloge akzeptieren `repo`, `ref`, `sdk_version` und `min_xfetch_version`.
- **Command-Addons:** die neue `command`-Familie und `xfetch run`, mit `--render` für die Ausgabe durch das Core-Layout, plus separater Command-Katalog.
- **Layouts:** `layout: "right"` hinzugefügt (Info links, Logo rechts).
- **SDK:** xfetch SDK 0.3.1 übernommen; JSON-Protokoll bleibt `1`, WIT bleibt `0.1.0`.
- **Windows-Updater:** `xfetch update` ersetzt Prebuilt-Installationen mit `self-replace`, delegiert winget-Installationen und baut Source-Checkouts neu. `winget install xfetch` ist dokumentiert.
- Stabile Exit-Codes, strukturiertes Logging (`--log-level`, `--log-json`), Help-/Output-Snapshots und ein CLI-Sandbox-Test wurden ergänzt.

## v1.0.2 · Sicherheitsupdate, Paketzählung und Katalog-Tooling · 2026-11-03

- `wasmtime`/`wasmtime-wasi` auf 50.0.1 und `zstd` auf 0.13.4 aktualisiert; die RustSec-Hinweise von 2026 sind geschlossen. Binaries aus v1.0.1 bleiben betroffen.
- `sysinfo` 0.40 und `ureq` 3.5.1 aktualisiert, ohne sichtbare Ausgabeänderungen.
- Die Linux-Paketzählung erhielt `xpm`, `xp` und `xpm-aur`-Labels, die lokale Datenbanken lesen und keine Remote-Kataloge abfragen.
- `xfetch --list-layouts` hinzugefügt und die `--layout`-Hilfe korrigiert (Standard `section`).
- Addon-Installationen zeigen das nötige Config-Snippet, Fähigkeiten und Limits; `list --verbose`, `info`, `search`/`available`, `--name`/`--manifest` für Wasm-Quellen und Befehlsaliase wurden ergänzt.

## v1.0.1 · Sicherheitsrelease: gepatchte Abhängigkeiten, signierte Releases und sicherere Installer · 2026-10-24

- **Alle RustSec-Hinweise im Abhängigkeitsgraph von v1.0.0 sind geschlossen:** `wasmtime` und `wasmtime-wasi` 48.0.7, `rustls` 0.23.46, `rustls-webpki` 0.103.16, `webpki-roots` 1.0.11, `tokio` 1.54.1 und `yoke-derive` 0.8.4. `cargo audit --deny warnings` meldet 0 Schwachstellen und 0 Warnungen.
- **Die Binaries von v1.0.0 sind weiterhin betroffen; auf v1.0.1 aktualisieren.**
- **Wasm-Artefakte pinnen:** Manifeste akzeptieren ein optionales `sha256`, und Plugins, Effekte und Erweiterungen akzeptieren `--sha256`. Der Digest wird bei heruntergeladenen, eingecheckten, gebauten und lokalen Artefakten geprüft; eine Abweichung bricht ab, bevor etwas geschrieben wird. Remote-Installationen ohne Digest funktionieren weiter, warnen aber deutlich.
- **Härtung von Remote-Installationen:** validierte Guest-Namen, private temporäre Verzeichnisse, `git clone --depth 1 -- <repo>` und explizite Warnungen, wenn Manifest-`build`-Befehle oder native Gäste ohne Sandbox laufen.
- **Prebuilt-Installer:** portables SHA-256 über `sha256sum`, `shasum` oder `openssl`; `SHA256SUMS` ist Pflicht; ab v1.0.1 wird zusätzlich ein signiertes `SHA256SUMS.bundle` verlangt. `--require-signature` macht cosign Pflicht, `--allow-unsigned` ist ein explizites Opt-out, und Version sowie Asset stammen aus dem Tag und dem exakten erwarteten Dateinamen.
- **Signierte Releases:** Keyless-cosign-Signatur für `SHA256SUMS`, GitHub-Build-Provenance-Attestations und ein Gate, das prüft, dass der Tag auf `main` liegt, zu `Cargo.toml` passt, Tests und `cargo audit` ausführt und Signatur sowie Checksums vor dem Veröffentlichen erneut verifiziert.
- **Supply Chain:** CI mit `cargo audit`/`npm audit`, Dependabot, per SHA gepinnte GitHub Actions und Release-Builds mit Rust 1.98.1 und `--locked`.

## v1.0.0 · Native Windows-Probes, Daemons unter Windows und Abhängigkeits-Refresh · 2026-09-18

- **Native Windows-Probes:** CPU, Datum, Akku und GPU werden über die Win32-API (`platform/windows/`) gelesen statt über sysinfos PDH-Zähler und PowerShell/`wmic`-Subprozesse — der Standard-Fetch ging auf einem 16-Thread-Rechner von ~575 ms auf ~33 ms (warm), mit identischen Werten
- **Daemons unter Windows:** Logo-Animations- und Live-Statistik-Daemon sind jetzt implementiert (`ui/win_daemon.rs`); der Worker teilt die Konsole, `--daemon-stop`/`--daemon-live-stop` signalisieren sein Stop-Event und er beendet sich selbst, wenn die Shell die Konsole verlässt
- **Daemons beenden sich beim Schließen des Terminals** auf allen Plattformen: sie pollen stdout auf den Pty-Hangup statt als Waisen in ein totes Pty zu rendern, stellen das Terminal wieder her und entfernen ihre PID-/Zeilen-Dateien
- **Disk-Modul im Live-Daemon korrigiert** auf allen Plattformen: die Standardlisten sagten `"disks"`, während Probe und Renderer nur `"disk"` kennen
- **`xfetch | head` stürzt nicht mehr ab:** Schreibfehler auf stdout werden im statischen Renderpfad ignoriert, wie bei Daemons und Animation
- **Sicherheitsnetz für Gäste:** native und wasm-Plugins, -Effekte und -Erweiterungen nutzen 30 s Timeout, wenn `timeout_secs` fehlt (`0` deaktiviert das Limit)
- **Modulfarben:** akzeptieren jetzt Namen, 256-Farben-Indizes (`"196"`) und Hex-RGB (`"#FF8800"`), dieselben Formate wie die Logofarbe
- **Konfigurationen mit UTF-8-BOM werden jetzt geparst** (PowerShell 5.1 `Set-Content -Encoding UTF8` und Notepad schreiben eins), statt still auf die Standardwerte zurückzufallen
- **Atomare Installer-Schreibvorgänge:** Binaries und Manifeste werden gestaged und über das Ziel umbenannt; `install-prebuilt.sh` wählt den musl-Build auf musl-Distributionen (Alpine)
- **Abhängigkeits-Refresh:** `rustls` 0.23.43 → 0.23.45 behebt RUSTSEC-2026-0285; Major-Updates ohne Codeänderungen für `base64` 0.23, `sha2` 0.11, `dirs` 7 und `sysinfo` 0.39; `ureq` bleibt auf 2.x (v3 braucht eine Migration)
- 218 Tests plus 6 wasm-End-to-End-Tests, Clippy sauber, null Hinweise in der Lockfile

## v0.9.0 · WebAssembly-Gaeste, Host-Aufrufe und nützliche Beispiele · 2026-09-12

- **Sandboxed WebAssembly Runtime:** Plugins, Effekte und Erweiterungen können `.wasm`-Artefakte (Core-Module und Komponenten) sein, ausgeführt von wasmtime mit im Manifest deklarierten, standardmäßig verweigerten Fähigkeiten (HTTP, Exec, Dateisystem, Umgebung) und Limits für Zeit, Speicher und Ausgabe
- **Dasselbe Protokoll:** Core-Module behalten den JSON-Vertrag über stdin/stdout; Komponenten exportieren `run` aus der WIT-Welt `xfetch:runtime` mit typisierten Host-Imports
- **Werkzeuge:** `xfetch wasm inspect`, `xfetch wasm run` und `xfetch wasm wit`; die Installer akzeptieren vorgebaute Artefakte, `build`-Befehle, `artifact_url` oder direkte URLs
- **Neues Crate `xfetch-guest-api`** für Rust-Core-Gäste und wasm-kompatibles `with_timeout` in allen API-Crates
- **Nuetzliche Beispiele in vier Sprachen:** Krypto-Preise, IP-Geolokation, Pacman-Paketzahlen und `/proc`-Werte, dazu die Erweiterungen Nachtmodus, Update-Fusszeile und lokalisierte Labels
- Der `swap`-Glyph generierter Konfigurationen wurde korrigiert und restliche Emojis aus Presets und Wetter-Dokumentation entfernt
- Gast-Logs werden standardmäßig gefiltert (nur `warn`/`error` werden gezeigt); `XFETCH_WASM_LOG_LEVEL` (`off`..`debug`) steuert die Schwelle
- Neuer Befehl `xfetch update`: prueft GitHub-Releases, verifiziert Prebuilt-Downloads per SHA256 und ersetzt nur erkannte Prebuilt-Installationen (`cargo install` und Paketmanager bleiben unberuehrt)
- Windows-Prebuilt-Installer (`install-prebuilt.ps1`): laedt das Release-ZIP, prueft SHA256 und installiert es pro Benutzer
- Wiki-Seiten fuer die WebAssembly-Runtime und die neuen Gaeste auf Englisch, Spanisch und Deutsch
- 195 Tests plus CLI-End-to-End-Wasm-Tests, clippy sauber

## v0.8.0 · Crates.io-Installation, schlankere Abhängigkeiten und HTTPS-Public-IP · 2026-08-21

- **crates.io:** `cargo install xfetch-cli` wird jetzt unterstützt
- **Verschlankter Abhängigkeitsbaum:** die AVIF-Encoder-Kette (`ravif`/`rav1e`/`rayon`) wurde entfernt — von 196 auf 133 Crates, null Schwachstellen; `image`-Codecs auf die vom Logo-Renderer genutzten beschränkt; API-Crates auf einen festen Commit gepinnt
- **Public IP über HTTPS:** die Public-IP-Sonden verwenden jetzt TLS (Mozilla-Roots) mit strenger `IpAddr`-Validierung, 64-Byte-Limit und ohne Redirects
- **Härtung des Logo-Katalogs:** heruntergeladene Logo-Grafiken lehnen ANSI-Escape-Sequenzen und Steuerzeichen ab und fallen auf das Standardlogo zurück
- 147 Tests, Clippy sauber

## v0.7.0 · Konfigurierbare Labels und Wertformate · 2026-08-20

- **`labels`-Konfigurationsmap:** benennt den pro Modul angezeigten Schlüssel in jedem Layout um; eine leere Zeichenkette verbirgt den Schlüssel (nur-Icon-Zeile); Farben verwenden weiterhin den rohen Modulschlüssel
- **`formats`-Konfigurationsmap:** Wertvorlagen mit `{feld}`-Platzhaltern pro Modul — CPU `{brand}`/`{model}`/`{cores}`/`{freq}`, GPU `{name}`/`{vendor}`/`{model}`/`{vram}`, Speicher/Swap `{used}`/`{total}`/`{percent}`, Disk `{fs}`, os `{distro}`/`{version}`/`{arch}`/`{wsl}`, packages ein Feld pro Manager plus `{count}`/`{manager}`/`{managers}`, Akku `{percent}`/`{state}`, Uptime `{days}`/`{hours}`/`{mins}`, datetime `{date}`/`{time}`; unbekannte Felder werden leer gerendert, `{{`/`}}` escapen geschweifte Klammern
- **Akku-Fix (Linux):** Peripherie-Akkus (z. B. Logitech HID++) werden nicht mehr als Systemakkus gezählt
- 141 Tests, Clippy sauber

## v0.6.0 · Themes, Live-Statistik-Daemon und Plattform-Modularisierung · 2026-08-19

- **Theme-Format vereinfacht:** `theme set` andert nur den `theme`-Schlussel und erhalt Kommentare und Formatierung; Themes tragen keine `icons` mehr (Schriftwahl des Benutzers, wird aus den Standardwerten befullt); neue Felder `logo_color` und `logo_colors` (pro Zeile)
- **Live-Statistik-Daemon (`daemon_live`):** fixiert die Ausgabe oben im Terminal und fragt alle `daemon_live_refresh` Sekunden eine leichte Teilmenge der Module neu ab; Hot Reload uber `daemon_live_reload` (uberwacht Config und Theme); Flags `--no-daemon-live`, `--daemon-live-stop`, `--daemon-live-reload`
- **Windows:** `winget` zahlt nur uber winget installierte Pakete; Chocolatey verließ die Kern-Probes (kommt als Plugin zuruck); Shell-Erkennung lauft uber die Eltern-Prozesskette (cmd.exe wird nicht mehr als PowerShell gemeldet); Versions-zu-Logo-Zuordnung nutzt Build-Nummern
- **Plugin- und Erweiterungs-Timeouts:** neue `subprocess.rs` mit begrenztem Pipe-Drain — Kindprozesse, die die Pipe halten, konnen xfetch nicht mehr aufhangen; optionales `timeout_secs` pro Plugin/Erweiterung in der Config; `with_timeout`-Helfer in den API-Crates
- **Plattform-Modularisierung:** macOS und Linux spiegeln die Windows-Struktur (`platform/<os>/version.rs`, `software.rs`, `network.rs`, ...); Arch trennt `pacman` (offiziell) vom neuen `aur`-Eintrag (`pacman -Qm`); Gentoo-portage-Zahl wird angezeigt; WSL-bewusste Darstellung
- **Effekte:** Intro-Animationen uber den neuen `effects`-Schlussel und die Befehle `xfetch effects install/list/remove`

## v0.5.0 · Performance, Paketmanager und Distro-Logos · 2026-08-18

- **Performance-Runden:** Paketzahlen direkt aus den Distro-Datenbanken (dpkg/pacman/apk/flatpak, Mikrosekunden statt Subprozessen); PATH-Prufung vor dem Spawnen von Probes; battery/datetime in den parallelen Abschnitt verschoben; Public-IP-Hosts parallel abgefragt; Probes erst alle spawnen, dann joinen (kalter Fetch 8.7 s → 0.05 s auf WSL)
- **Distro-Logos in `--gen-config`:** holt das ASCII-Logo des erkannten OS/Distro aus dem neuen Katalog `xfetch-cli/logos`, mit `--logo <id>`-Override und `XFETCH_LOGOS_URL` fur Forks
- **Neues Flag `--layout <name>`** fur `--gen-config`; der Ordner `configs/` wurde entfernt — die Vorlage ist jetzt im Binary eingebettet und die Installer erzeugen die erste Config mit `xfetch --gen-config`
- **WSL-Darstellung:** neuer Schlussel `os_wsl_style` (`off` / `minimal` / `full`)
- **Weitere Paketmanager:** Void (xbps-Datenbank) und Gentoo (portage) unterstutzt; unbekannte Config-Schlussel werden ignoriert
- **Windows:** `winget`-Unterstutzung hinzugefugt; `choco list --local-only` zahlt nicht mehr falsch; `scoop list` zahlt Zeilen korrekt
- **Parallele Plugins:** Plugins laufen in parallelen Threads — API unverandert, kein Plugin muss angepasst werden

## v0.4.0 · Daemon-Modus, neue Layouts und Hang-Fixes · 2026-08-17

- **Daemon-Modus (`--daemon`):** fixiert das animierte Logo in einem festen Scrollbereich und beendet sich sofort; stoppen mit `--daemon-stop`
- **Externe Befehls-Timeouts:** `run_cmd_with_timeout()` beendet hangende Befehle — snap ohne snapd-Daemon blockiert den Fetch nicht mehr; Timeouts pro Befehl fur Paketmanager und Hardware-Probes
- **Plattformtrennung:** neue Struktur `src/info/platform/{linux,macos,windows}/` mit gemeinsamem Vertrag und Mechanik in `shared/`
- **Neue Layouts:** `section-box` (umrandete Boxen pro Modulgruppe) und `custom-x` (vollstandig anpassbare Rahmenvorlagen mit `{fill}`/`{title}`, Breite auto/full/fest)
- **Neue Optionen:** `show_keys`, `key_width`, `logo_color` (Namen, 256-Farb-Indizes und Hex-RGB), `logo_padding`, `logo_type` (auto/ascii/image)
- **XDG_CONFIG_HOME-Unterstutzung** (macOS-Fix) und lokale CI-Skripte (`scripts/ci.sh`, `scripts/ci.ps1`)

## v0.3.0 · Bild-Rendering und Erweiterungen · 2026-07-25

- **Kitty Bild-Rendering uberarbeitet:** `logo_kitty` Toggle (natives Protokoll vs Half-Block), `logo_gap` fur konfigurierbaren Bild-Text-Abstand, `logo_width`/`logo_height` fur explizite Grose, und auto-responsive Breite (28% des Terminals, clamp 12–42 Spalten)
- **Cursor-Positionierung korrigiert:** `MoveUp`/`MoveToColumn` durch `SavePosition`/`RestorePosition` ersetzt fur korrektes Verhalten bei allen Bildprotokollen
- **Stacked-Layout korrigiert:** `print_stacked_output()` fur reine Bildlogos (ohne ASCII-Text) repariert
- **Erweiterungs-API:** `api/crates/extension-api/` erstellt — `ConfigProviderRequest`/`ConfigProviderResponse` Protokoll, `config_providers[]` Feld, stdin/stdout JSON-Kommunikation
- **config-roulette Erweiterung:** Wahlt zufallige oder tagliche Konfiguration aus einer JSON-Routenliste, unterstutzt 100+ Routen
- **layout-override Erweiterung:** Erzwingt Layout und/oder Module beim Konfigurationsladen
- **Erweiterungs-CLI:** Befehle `xfetch extension install/list/remove` hinzugefugt
- **100 bildbasierte Konfigurationen** fur config-roulette mit `logo_gap: 3` und `logo_kitty: true`

## Phase 0 · Grundlage und Kern

- Rust-Projekt mit Abhangigkeiten initialisieren
- Plattformubergreifende OS-Erkennung (Linux, Windows, macOS)
- Modul zur Systeminformationserfassung
- Konfigurationssystem mit JSONC-Unterstutzung
- UI-Rendering-Engine mit crossterm

## Phase 1 · Systeminformationsmodule

- OS-Name & Architektur anzeigen
- Kernel-Version erkennen
- Hostname auflosen
- Shell erkennen und anzeigen
- Terminalemulator erkennen
- CPU-Modell & Frequenzinformationen
- GPU-Erkennung (diskret & integriert)
- Arbeitsspeicher- und RAM-Auslastung
- Festplattennutzungsstatistiken
- Akkustand und -prozentsatz
- Systemlaufzeit berechnen
- Paketanzahl fur mehrere Verwaltungsprogramme (pacman, dpkg, scoop)
- Desktop-Umgebung / Fenstermanager erkennen

## Phase 2 · Visuelle Anpassung und Layouts

- Benutzerdefinierte ASCII-Kunst aus Textdateien
- Bild-/SVG-Logo-Unterstutzung uber viuer
- ANSI-Farbcodes in ASCII-Logos
- Symbolanpassung pro Modul (Nerd Fonts)
- Farbanpassung pro Modul
- Standardlayout (nebeneinander)
- Pac-Man-Layout mit benutzerdefiniertem Kopf-/Fußbereich
- Seitenblock-Layout
- Baum-Layout
- Abschnittslayout
- Farbpalette mit Stiloptionen

## Phase 3 · Dokumentation und Beispiele

- Installationsanleitung
- Konfigurationsanleitung
- Schnellinstallationsskript fur Linux/macOS
- PowerShell-Installationsskript fur Windows
- 20+ Beispielkonfigurationen
- Beispiel-Logos (Text und SVG)
- Deinstallationsskripte
- Layout-Dokumentation

## Phase 4 · Paketverwalter-Erweiterung

- RPM-Paketverwalter-Unterstutzung (Fedora, RHEL)
- APK-Paketverwalter-Unterstutzung (Alpine)
- Nix-Paketverwalter-Unterstutzung
- Homebrew-Paketverwalter-Unterstutzung (macOS/Linux)
- Chocolatey-Paketverwalter-Unterstutzung (Windows)
- Mehrere installierte Paketverwalter erkennen
- Leistungsoptimierung der Paketanzahlerkennung

## Phase 5 · Netzwerk und Konnektivitat

- Lokale IP-Adresserkennung
- Offentliche IP-Adresse abrufen (mit Datenschutzoption)
- IPv6-Unterstutzung
- Netzwerkschnittstelleninformationen anzeigen
- Option zum Deaktivieren des IP-Abrufs

## Phase 6 · Erweiterte Module

- Musikplayer-Integration (MPD-Unterstutzung)
- Spotify-Titelanzeige
- Wettermodul mit Standort-API
- Zeitzonen- und Weltuhranzeige
- Benutzerinfo und Anmeldestatus
- Bildschirmauflosung und Bildwiederholfrequenz
- Themen- und Farbschemaerkennung

## Phase 7 · Zusatzliche Layouts

- Kompaktes Layout
- Horizontales Layout
- Unteres Layout
- Minimales Layout (nur Text)
- Layout-Vorschau-Dokumentation

## Phase 8 · Leistungsoptimierung

- Parallelisierung langsamer Hardwareabfragen
- Zwischenspeicherung von Moduldaten
- GPU-Erkennung fur Multi-GPU-Systeme optimiert
- Nachladen fur optionale Module
- Leistungsmessung und -profilierung
- Modularisierte Dateistruktur

## Phase 9 · CI/CD und Vertrieb

- GitHub Actions fur automatisierte Builds
- Binar-Releases fur Linux x86_64, macOS (Intel & ARM) und Windows
- AUR-Paket fur Arch Linux
- Homebrew-Tap fur macOS
- Installationsskripte fur alle Plattformen
- Automatisierte Rust-Installation in install.ps1 fur Windows

## Phase 10 · Gemeinschaft und Okosystem

- Themen-Repository und Registry
- Theme-Download-Manager (Plugin)
- Online-Theme-Vorschau-Tool
- Gemeinschaftsprozess fur Theme-Beitrage
- Plugin-System fur benutzerdefinierte Module
- Issue-Templates fur xfetch, Plugins, Konfigurationen und API
- Beitragsrichtlinien

## Phase 11 · Tests und Qualitätssicherung

- Unit-Tests fur das Info-Modul
- Unit-Tests fur das Konfigurationsmodul
- Integrationstests fur Layouts
- 41 Tests insgesamt, alle bestanden

## Phase 12 · Erweiterte Funktionen

> Aus Respekt vor der Privatsphare unserer Benutzer: Wir haben uns entschlossen, selbst die Moglichkeit auszuschließen. Wir behalten dies als Aufzeichnung dessen, was unter keinen Umstanden in der Zukunft getan werden sollte.

## Phase 13 · Dokumentation und Marketing

- Umfassendes Benutzerhandbuch
- Projektwebsite mit Showcase
- Entwicklerdokumentation
