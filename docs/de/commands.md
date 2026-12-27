# Command-Addons

Command-Addons fügen CLI-Befehle hinzu, die über xfetch installiert und
ausgeführt werden. Anders als Plugins, Effekte, Erweiterungen und Layer
berühren sie nie die Fetch-Pipeline: Der Core sendet eine JSON-Anfrage und liest
reine Textzeilen zurück.

## Installieren und ausführen

Beide offiziellen Command-Addons sind WebAssembly-Gäste. WebAssembly-Unterstützung ist nicht in das Kern-Binary gelinkt: Installiere zuerst die optionale `wasm`-Schicht aus `xfetch-layers/wasm` mit `xfetch install wasm` (oder `xfetch layer install wasm`); ohne sie melden Wasm-Command-Addons einen Installationshinweis. Native Befehle brauchen die Schicht nicht.

```bash
xfetch install wasm
xfetch command install github
xfetch command install confighunter
xfetch command list
xfetch command search github
xfetch command info github
xfetch command update github
xfetch command rollback github
xfetch command remove github

xfetch run github -- rust-lang/rust
xfetch run github -- https://github.com/rust-lang/rust
xfetch run confighunter list
xfetch run confighunter install cyberpunk
```

Remote-Installationen bevorzugen veröffentlichte Prebuilt-Artefakte und prüfen
deren SHA-256 gegen `artifact_url` + `sha256` in `xfetch-command.json`.
`--source` baut aus dem Quellcode, `--prebuilt` verlangt ein Artefakt,
`--sha256 <64-hex-digest>` pinnt ein Artefakt aus einer unabhängigen Quelle und
`--repo <url>` installiert aus einem Fork oder Mirror. `--offline` blockiert
Katalog- und Remote-Installationen. Der Standardkatalog ist
`https://raw.githubusercontent.com/xfetch-cli/commands/main/index.json`; die
vereinheitlichte Form `xfetch addon command <action>` akzeptiert dieselben
Aktionen.

## Durch das Layout rendern

Die Befehlsausgabe ist reiner Text, ein Feld pro Zeile. `--render` schickt die
Zeilen durch Layout und Logo:

```bash
xfetch run github --render -- rust-lang/rust
xfetch --layout right run github --render -- rust-lang/rust
xfetch --json run github -- rust-lang/rust
```

Mit `--json` verpackt der Core die Ausgabe als
`{schema_version, command, args, lines}`.

## Offizielle Befehle

### github

Zeigt GitHub-Repository-Informationen aus `owner/repo`, einer GitHub-URL oder
`git@github.com:owner/repo.git`: vollständiger Name, Autor, Sprachen, Stars,
Forks, Watchers, offene Issues, Lizenz, Aktualisierungszeit, URL und
Beschreibung. Es läuft als sandboxed WebAssembly-Core-Modul mit HTTP-Zugriff
nur auf `https://api.github.com/repos/*` und einem 5-Sekunden-Request-Timeout
innerhalb eines 15-Sekunden-Gastlimits.

### confighunter

Listet, prüft und installiert vollständige Config-Presets aus
`xfetch-cli/configs` (Standardbranch `main`):

```bash
xfetch run confighunter list [--branch <branch>]
xfetch run confighunter info <preset> [--branch <branch>]
xfetch run confighunter install <preset> [--branch <branch>] [--no-backup] [--no-progress]
```

`info` zeigt die Anforderungsliste (Plugins, Erweiterungen, Fonts, Tools) und
das Preset-README. `install` lädt jede Datei herunter, prüft sie per SHA-256,
dekodiert Base64-Bildassets, staged sie, sichert ersetzte Dateien
standardmäßig und schreibt die Konfiguration nach `~/.config/xfetch` und gibt
das Preset-README mit der Anforderungsliste aus. Es hat nur
Lese-/Schreibzugriff auf dieses Verzeichnis und HTTP-Zugriff auf den
Configs-Raw-Host.

## Einen Befehl schreiben

Ein Command-Addon ist eine eigenständige Binärdatei oder ein WebAssembly-Gast
mit `xfetch-command.json`-Manifest:

```json
{
  "manifest_version": 1,
  "name": "github",
  "version": "0.1.2",
  "description": "Show GitHub repository information",
  "kind": "command",
  "runtime": "core",
  "build": "cargo build --release --target wasm32-wasip1 -p xfetch-command-github",
  "artifact": "dist/github.wasm",
  "capabilities": {
    "http": { "allow": ["https://api.github.com/repos/*"] }
  },
  "limits": {
    "timeout_ms": 15000,
    "memory_mb": 64,
    "output_kb": 64,
    "host_call_kb": 256
  },
  "artifact_url": "https://github.com/xfetch-cli/commands/releases/download/<tag>/github.wasm",
  "sha256": "<64-hex-digest>"
}
```

- `runtime: "core"` baut nach `wasm32-wasip1` und braucht zur Laufzeit die
  optionale `wasm`-Schicht; native Befehle werden ebenfalls unterstützt und
  laufen ohne Sandbox und ohne diese Schicht.
- Fähigkeiten sind standardmäßig verboten: nur benötigte HTTP-Hosts, Programme,
  Dateisystem-Mounts und Umgebungsvariablen deklarieren.
- `artifact_url` und `sha256` sind für Prebuilt-Kataloginstallationen Pflicht.

Request (stdin):

```json
{
  "version": 1,
  "kind": "command",
  "command": "github",
  "args": ["rust-lang/rust"],
  "cwd": "/home/user/project",
  "env": {}
}
```

Response (stdout): reiner Text, ein Feld pro Zeile. Es gibt keine JSON-Hülle;
der Core gibt die Zeilen unverändert aus. Diagnosen auf stderr, bei Fehler mit
Exit-Code ungleich null beenden. Admin-`describe`-Anfragen ergänzen
`operation: "describe"` und ein optionales `admin`-Objekt und geben stattdessen
JSON-Metadaten mit Name, Version, Kind, Beschreibung und Usage aus. Das
`xfetch-command-api`-Crate beantwortet das für Rust-Befehle automatisch.

## Umgebung und Kataloge

| Variable | Wirkung |
| --- | --- |
| `XFETCH_COMMAND_REPO` | Standard-Installationsrepository |
| `XFETCH_COMMAND_INDEX` | Katalog-URL oder lokaler Pfad |
| `XFETCH_COMMAND_DEV_DIR` | Zusätzliches Entwicklungsverzeichnis |

Siehe [Command SDK](https://github.com/xfetch-cli/api/blob/main/docs/command-sdk.md)
und das [Commands-Repository](https://github.com/xfetch-cli/commands).

## Verwandte Dokumente

- [Plugins](plugins)
- [Effekte](effects)
- [Erweiterungen](extensions)
- [Layer](layers)
- [WebAssembly-Gäste](wasm)
