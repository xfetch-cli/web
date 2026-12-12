# xfetch-Dokumentation

Ein plattformübergreifendes Werkzeug zum Abrufen von Systeminformationen, geschrieben in Rust.

- **Version:** 1.0.7
- **Lizenz:** GPL-3.0-only
- **Autor:** xscriptor
- **Repository:** github.com/xfetch-cli/xfetch

---

## Inhaltsverzeichnis

1. [Erste Schritte](getting-started.md)
   - Schnellinstallation, erster Lauf und CLI-Überblick
   - xfetch aktualisieren und Umgebungsvariablen
2. [Installation](installation.md)
   - Linux, macOS, Windows, WSL und Android
   - Manueller Build, Paketmanager, Signaturen und Shell-Integration
3. [Konfiguration erzeugen](gen-config.md)
   - `--gen-config`, Logo-Erkennung der Distribution und Offline-Fallbacks
4. [Konfiguration](configuration.md)
   - JSONC-Format und jedes Konfigurationsfeld
   - Modulgruppen, Icons, Farben, Labels und Formate
   - Plugins, Erweiterungen, Effekte, Layer und Daemon-Einstellungen
5. [CLI-Referenz](cli.md)
   - Globale Optionen, Ausgabemodi, Overrides und Templates
   - Alle Unterbefehle, Exit-Codes, Logging und Umgebungsvariablen
6. [Module](modules.md)
   - Kern-, Hardware-, Software-, Netzwerk- und Sitzungsmodule
   - Erweiterte CPU-, Disk-, DNS- und WLAN-Abfragen
   - Von Plugins bereitgestellte Module
7. [Layouts](layouts.md)
   - Classic, Section, Pac-Man, Tree, Box, Compact und mehr
   - Modulgruppierung und Icon-Verhalten
8. [Custom-X-Layout](custom-x.md)
   - Rahmen-Templates, Platzhalter und Section-Varianten
9. [Presets](presets.md)
   - Layout- und Showcase-Presets
   - Plugin- und WebAssembly-Guest-Presets
10. [Themes](themes.md)
    - Merge-Reihenfolge, Theme-Dateiformat und CLI-Befehle
    - Registry, eingebaute Themes und Migration
11. [Theme-Manager-Plugin](theme-manager.md)
    - Themes auflisten, suchen, prüfen und installieren
12. [Anpassung](customization.md)
    - ASCII- und Bild-Logos, Animation, Icons, Farben und Paletten
    - Labels, Wert-Templates und Logo-Farben pro Zeile
13. [Erweiterte Nutzung](advanced-usage.md)
    - Benchmark, Cache, Datenschutz, Share-Modus, TUI und Plattformverhalten
    - Automatisierung und Performance
14. [Daemon-Modus](daemon.md)
    - Animierter Logo-Daemon und Live-Statistik-Daemon
    - Konfiguration, Hot Reload und Fehlerbehebung
15. [Layer](layers.md)
    - Installierbare Features als `xfetch <name>`
    - Fetch-Hooks, Protokoll, Kataloge und WebAssembly-Layer
    - Autorendokumentation:
      - [Übersicht](layers/authoring/overview.md)
      - [Architektur und Vertrag](layers/authoring/architecture.md)
      - [Einen nativen Layer erstellen](layers/authoring/native.md)
      - [Einen WebAssembly-Layer erstellen](layers/authoring/wasm.md)
      - [Installation, Kataloge und Multi-Repo](layers/authoring/catalogs.md)
      - [Sicherheit, Tests und Release](layers/authoring/security-release.md)
      - [Fehlerbehebung](layers/authoring/troubleshooting.md)
      - [Organisation und Dokumentation](layers/authoring/organization.md)
      - [Schnellreferenz](layers/authoring/quick-reference.md)
    - Layer-Repositories:
      - [Discovery-Struktur und Katalog](layers/repos/catalog.md)
      - [Dev-Layer](layers/repos/dev.md)
      - [Git-Layer](layers/repos/git.md)
      - [Security: Übersicht](layers/repos/security-overview.md)
      - [Security: Nutzung](layers/repos/security-usage.md)
      - [Security: Inventar und Vertrauen](layers/repos/security-inventory.md)
      - [Security: Entwicklung](layers/repos/security-development.md)
      - [Security: Tests](layers/repos/security-testing.md)
      - [Security: Release](layers/repos/security-release.md)
      - [Security: Fehlerbehebung](layers/repos/security-troubleshooting.md)
      - [Security: Metadaten](layers/repos/security-metadata.md)
16. [Submodul-Konfiguration](submodules-configuration.md)
    - Labels, Formate und GPU-Felder pro Plattform
17. [Plugins](plugins.md)
    - Info-Provider, Logo-Animation und JSON-Protokoll
    - Offizielle Plugins:
      - animate-logo
      - banner
      - banner-text
      - chocolatey
      - display-resolution
      - docker
      - gauges
      - github-stats
      - langs
      - music-player
      - temperature
      - theme-detection
      - theme-manager
      - timezone
      - user-info
      - wasm-crypto
      - wasm-ip-geo
      - wasm-pacman
      - wasm-proc
      - weather
18. [WebAssembly-Gäste](wasm.md)
    - Core-Module und Komponenten, Manifeste, Fähigkeiten und Limits
    - Host-Aufrufe und Tooling
19. [Erweiterungen](extensions.md)
    - Config-Provider, Admin-Ressourcen und JSON-Protokoll
    - Offizielle Erweiterungen:
      - config-roulette
      - layout-override
      - theme-sync
      - wasm-lang-labels
      - wasm-night-mode
      - wasm-updates-footer
20. [Effekte](effects.md)
    - Intro-Animationen, Verkettung und JSON-Protokoll
    - Offizielle Effekte:
      - [decrypt](effects/decrypt.md)
      - [glitch](effects/glitch.md)
      - [wasm-matrix](effects/wasm-matrix.md)
      - [wasm-python-pulse](effects/wasm-python-pulse.md)
21. [Command-Addons](commands.md)
    - Offizielle Befehle `github` und `confighunter`
    - Ausführung mit `--render` und eigene Befehle schreiben
22. [Mitwirken](contributing.md)
    - Aus dem Quellcode bauen, Projektstruktur und Tests
    - Pull-Request-Prozess
23. [Roadmap](roadmap.md)
    - Vergangene und aktuelle Phasen
    - Zukünftige Pläne
24. [Sicherheit](security.md)
    - Schwachstellen melden und unterstützte Versionen
25. [Support](support.md)
    - Hilfe erhalten und Antwortzeiten
26. [Changelog](changelog.md)
    - Versionshistorie bis 1.0.7
27. [Verhaltenskodex](code-of-conduct.md)
    - Standards und Meldung
28. [Lizenz](license.md)
    - GPL-3.0-only und die Addon-Ausnahme
29. [Attributionen](attributions.md)
    - Versionen und Lizenzen der Abhängigkeiten
30. [Deinstallation](uninstallation.md)
    - Schnelle und manuelle Entfernung auf jeder Plattform
