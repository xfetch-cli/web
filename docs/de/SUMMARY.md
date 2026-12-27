# xfetch-Dokumentation

Ein plattformübergreifendes Werkzeug zum Abrufen von Systeminformationen, geschrieben in Rust.

- **Version:** 1.0.8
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
3. [Benchmarks](benchmarks.md)
   - Latenz, RSS und Footprint unter macOS, Windows und Linux
   - xfetch im Vergleich mit fastfetch und anderen Fetch-Tools
4. [Konfiguration erzeugen](gen-config.md)
   - `--gen-config`, Logo-Erkennung der Distribution und Offline-Fallbacks
5. [Konfiguration](configuration.md)
   - JSONC-Format und jedes Konfigurationsfeld
   - Modulgruppen, Icons, Farben, Labels und Formate
   - Plugins, Erweiterungen, Effekte, Layer und Daemon-Einstellungen
6. [CLI-Referenz](cli.md)
   - Globale Optionen, Ausgabemodi, Overrides und Templates
   - Alle Unterbefehle, Exit-Codes, Logging und Umgebungsvariablen
7. [Module](modules.md)
   - Kern-, Hardware-, Software-, Netzwerk- und Sitzungsmodule
   - Erweiterte CPU-, Disk-, Netzwerk- und Hardware-Inventar-Abfragen
   - Von Plugins bereitgestellte Module
8. [Layouts](layouts.md)
   - Classic, Section, Pac-Man, Tree, Box, Compact und mehr
   - Modulgruppierung und Icon-Verhalten
9. [Custom-X-Layout](custom-x.md)
   - Rahmen-Templates, Platzhalter und Section-Varianten
10. [Presets](presets.md)
    - Layout- und Showcase-Presets
    - Plugin- und WebAssembly-Guest-Presets
11. [Themes](themes.md)
    - Merge-Reihenfolge, Theme-Dateiformat und CLI-Befehle
    - Registry, eingebaute Themes und Migration
12. [Theme-Manager-Plugin](theme-manager.md)
    - Themes auflisten, suchen, prüfen und installieren
13. [Anpassung](customization.md)
    - ASCII- und Bild-Logos, Animation, Icons, Farben und Paletten
    - Labels, Wert-Templates und Logo-Farben pro Zeile
14. [Erweiterte Nutzung](advanced-usage.md)
    - Benchmark, Cache, Datenschutz, Share-Modus, TUI und Plattformverhalten
    - Automatisierung und Performance
15. [Daemon-Modus](daemon.md)
    - Animierter Logo-Daemon und Live-Statistik-Daemon
    - Konfiguration, Hot Reload und Fehlerbehebung
16. [Layer](layers.md)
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
      - [Net-Layer](layers/repos/net.md)
      - [Wasm-Layer](layers/repos/wasm.md)
      - [Security: Übersicht](layers/repos/security-overview.md)
      - [Security: Nutzung](layers/repos/security-usage.md)
      - [Security: Inventar und Vertrauen](layers/repos/security-inventory.md)
      - [Security: Entwicklung](layers/repos/security-development.md)
      - [Security: Tests](layers/repos/security-testing.md)
      - [Security: Release](layers/repos/security-release.md)
      - [Security: Fehlerbehebung](layers/repos/security-troubleshooting.md)
      - [Security: Metadaten](layers/repos/security-metadata.md)
17. [Submodul-Konfiguration](submodules-configuration.md)
    - Labels, Formate und GPU-Felder pro Plattform
18. [Plugins](plugins.md)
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
19. [WebAssembly-Gäste](wasm.md)
    - Core-Module und Komponenten, Manifeste, Fähigkeiten und Limits
    - Host-Aufrufe und Tooling
20. [Erweiterungen](extensions.md)
    - Config-Provider, Admin-Ressourcen und JSON-Protokoll
    - Offizielle Erweiterungen:
      - config-roulette
      - layout-override
      - theme-sync
      - wasm-lang-labels
      - wasm-night-mode
      - wasm-updates-footer
21. [Effekte](effects.md)
    - Intro-Animationen, Verkettung und JSON-Protokoll
    - Offizielle Effekte:
      - [decrypt](effects/decrypt.md)
      - [glitch](effects/glitch.md)
      - [wasm-matrix](effects/wasm-matrix.md)
      - [wasm-python-pulse](effects/wasm-python-pulse.md)
22. [Command-Addons](commands.md)
    - Offizielle Befehle `github` und `confighunter`
    - Ausführung mit `--render` und eigene Befehle schreiben
23. [Mitwirken](contributing.md)
    - Aus dem Quellcode bauen, Projektstruktur und Tests
    - Pull-Request-Prozess
24. [Roadmap](roadmap.md)
    - Vergangene und aktuelle Phasen
    - Zukünftige Pläne
25. [Sicherheit](security.md)
    - Schwachstellen melden und unterstützte Versionen
26. [Support](support.md)
    - Hilfe erhalten und Antwortzeiten
27. [Changelog](changelog.md)
    - Versionshistorie bis 1.0.8
28. [Verhaltenskodex](code-of-conduct.md)
    - Standards und Meldung
29. [Lizenz](license.md)
    - GPL-3.0-only und die Addon-Ausnahme
30. [Attributionen](attributions.md)
    - Versionen und Lizenzen der Abhängigkeiten
31. [Deinstallation](uninstallation.md)
    - Schnelle und manuelle Entfernung auf jeder Plattform
