# Plugin-Index

xfetch bietet eine Reihe offizieller Plugins für zusätzliche Funktionalität.

## Info-Provider-Plugins

- [banner-text](banner-text) — Textzeilen aus einer Datei oder einem Literal-Argument
- [docker](docker) — Docker-Container-Statistiken
- [gauges](gauges) — Speicher, Swap, Disk und Akku als Fortschrittsbalken
- [github-stats](github-stats) — GitHub-Benutzerstatistiken
- [langs](langs) — Sprachen eines GitHub-Repositories oder Owners/Orgs mit Markenfarben
- [music-player](music-player) — Aktuelle Musikwiedergabe (MPD / Spotify)
- [weather](weather) — Aktuelle Wetterbedingungen via wttr.in
- [timezone](timezone) — Zeitzone, Datum und UTC-Offset
- [user-info](user-info) — Benutzerkontoinformationen
- [display-resolution](display-resolution) — Monitorauflösung und Bildwiederholrate
- [theme-detection](theme-detection) — Desktop-Theme-Erkennung (GTK / KDE)
- [theme-manager](theme-manager) — Theme-Registry-Browser und -Installierer
- [chocolatey](chocolatey) — Chocolatey-Paketzahl (Windows)
- [temperature](temperature) — CPU/SoC-Temperatur aus den thermischen Zonen des Kernels

## Logo-Animation-Plugins

- [animate-logo](animate-logo) — Animierte ASCII-Logos mit Farbeffekten
- [banner](banner) — Chinesisch/japanisches Sprichwort-Banner unter oder über dem ASCII-Logo

## WebAssembly-Plugins

Sandboxed Gaeste, nach WebAssembly kompiliert, jeweils mit Manifest fuer Faehigkeiten und Limits; siehe [WebAssembly-Gaeste](../wasm.md). WebAssembly-Unterstuetzung ist eine optionale Schicht: Installiere sie einmal mit `xfetch install wasm` (oder `xfetch layer install wasm`), bevor du diese Gaeste installierst oder ausfuehrst; ohne sie melden sie einen Installationshinweis. Native Plugins brauchen sie nicht.

- [wasm-crypto](wasm-crypto) — Krypto-Spotpreise ueber die erlaubte Coinbase-API (Rust)
- [wasm-ip-geo](wasm-ip-geo) — Oeffentliche IP, Standort, Netzwerk und Zeitzone (Python-Komponente)
- [wasm-pacman](wasm-pacman) — Repository- und AUR-Paketzahlen (Go)
- [wasm-proc](wasm-proc) — Load Average, Speicher und Uptime aus /proc (C)

## Ein Plugin installieren

Aus dem Standard-Repository:

```bash
xfetch plugin install animate-logo
```

Standardmäßig bezieht `xfetch plugin install <name>` Plugins von `https://github.com/xfetch-cli/plugins.git`.

Remote-Installationen verwenden standardmäßig veröffentlichte Prebuilt-Artefakte: Native Plugins veröffentlichen URLs und SHA-256-Digests pro Target in `xfetch-artifacts.json`, Wasm-Plugins pinnen `artifact_url` + `sha256` in ihrem Manifest. `--prebuilt` verlangt ein veröffentlichtes Artefakt, `--source` klont und baut aus dem Quellcode, und `--sha256 <64-hex-digest>` pinnt ein direktes oder entferntes Wasm-Artefakt aus einer unabhängigen Quelle. Der Katalog (`index.json`) lässt sich mit `XFETCH_PLUGIN_INDEX` überschreiben; `--offline` blockiert Katalog- und Remote-Installationen.

Installierte Binärdateien liegen in `~/.config/xfetch/plugins/` (Linux/macOS) bzw. `%APPDATA%/xfetch/plugins/` (Windows).

Siehe [Plattform-Kompatibilität](https://github.com/xfetch-cli/plugins/blob/main/docs/compatibility.md), welche Plugins unter Linux, macOS und Windows funktionieren.

