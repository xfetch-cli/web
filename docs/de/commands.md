# Command-Addons

Command-Addons fügen CLI-Befehle hinzu, die über xfetch installiert und
ausgeführt werden. Anders als Plugins, Effekte, Erweiterungen und Layer
berühren sie nie die Fetch-Pipeline: Der Core sendet eine JSON-Anfrage und liest
reine Textzeilen zurück.

## Installieren und ausführen

```bash
xfetch command install github
xfetch command install confighunter
xfetch command list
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
deren SHA-256. `--source` baut aus dem Quellcode, `--prebuilt` verlangt ein
Artefakt und `--repo <url>` installiert aus einem Fork oder Mirror. Der
Standardkatalog ist `xfetch-cli/commands/index.json`.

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

Zeigt GitHub-Repository-Informationen aus `owner/repo` oder einer GitHub-URL:
vollständiger Name, Autor, Sprachen, Stars, Forks, Watchers, offene Issues,
Lizenz, Aktualisierungszeit, URL und Beschreibung. Es läuft als sandboxed
WebAssembly-Core-Modul mit HTTP-Zugriff nur auf
`https://api.github.com/repos/*` und einem 5-Sekunden-Request-Timeout innerhalb
eines 15-Sekunden-Gastlimits.

### confighunter

Listet, prüft und installiert vollständige Config-Presets aus
`xfetch-cli/configs`:

```bash
xfetch run confighunter list [--branch <branch>]
xfetch run confighunter info <preset> [--branch <branch>]
xfetch run confighunter install <preset> [--branch <branch>] [--no-backup] [--no-progress]
```

`info` zeigt die Anforderungsliste (Plugins, Erweiterungen, Fonts, Tools) und
das Preset-README. `install` lädt jede Datei herunter, prüft sie per SHA-256,
stagged sie, sichert ersetzte Dateien standardmäßig und schreibt die
Konfiguration nach `~/.config/xfetch`. Es hat nur Lese-/Schreibzugriff auf
dieses Verzeichnis und HTTP-Zugriff auf den Configs-Raw-Host.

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

- `runtime: "core"` baut nach `wasm32-wasip1`; native Befehle werden ebenfalls
  unterstützt und laufen ohne Sandbox.
- Fähigkeiten sind standardmäßig verboten: nur benötigte HTTP-Hosts, Programme,
  Dateisystem-Mounts und Umgebungsvariablen deklarieren.
- `artifact_url` und `sha256` sind für Prebuilt-Kataloginstallationen Pflicht.

Request (stdin):

```json
{
  "version": 1,
  "kind": "command",
  "args": ["rust-lang/rust"],
  "cwd": "/home/user/project",
  "env": {},
  "operation": "apply",
  "admin": null
}
```

Response (stdout): reiner Text, ein Feld pro Zeile. Es gibt keine JSON-Hülle;
der Core gibt die Zeilen unverändert aus. Diagnosen auf stderr, bei Fehler mit
Exit-Code ungleich null beenden. Admin-`describe` gibt stattdessen JSON-Metadaten
mit Name, Version, Kind und Usage aus. Das `xfetch-command-api`-Crate
beantwortet das für Rust-Befehle automatisch.

## Umgebung und Kataloge

| Variable | Wirkung |
| --- | --- |
| `XFETCH_COMMAND_REPO` | Standard-Installationsrepository |
| `XFETCH_COMMAND_INDEX` | Katalog-URL oder lokaler Pfad |
| `XFETCH_COMMAND_DEV_DIR` | Zusätzliches Entwicklungsverzeichnis |

Siehe [Command SDK](https://github.com/xfetch-cli/api/blob/main/docs/command-sdk.md)
und die [Dokumentation des Commands-Repos](https://github.com/xfetch-cli/commands/tree/main/docs).

## Verwandte Dokumente

- [Plugins](plugins)
- [Effekte](effects)
- [Erweiterungen](extensions)
- [Layer](layers)
- [WebAssembly-Gäste](wasm)
