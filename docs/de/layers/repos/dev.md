# Struktur des Dev-Layers

## Ein Repository, ein Layer, viele Features

`xfetch-layers/dev` ist ein **einzelner Layer**. Er wird einmal installiert:

```bash
xfetch layer install dev
```

und stellt eine Reihe von Entwickler-Features bereit:

```bash
xfetch dev project [detect]
xfetch dev project doctor
xfetch dev tools [versions]
xfetch dev review doc <path> [--format ...]
xfetch dev release check
xfetch dev summary
xfetch dev check
```

Die Features sind Module in einem Crate. Sie sind keine unabhängigen Layer und
haben keine unabhängigen Katalogeinträge. Ein Feature hinzuzufügen bedeutet,
denselben `dev`-Layer zu aktualisieren. Der Git-Zustand liegt im separaten
`git`-Layer, der aus `xfetch-layers/git` veröffentlicht wird; verwende
`xfetch git ...` für Repository-Befehle.

## Warum dieses Modell

- Eine Installation, ein Update, eine Version.
- Gemeinsames Argument-Parsing, JSON-Ausgabe, Hilfe und Tests.
- Kein Katalograuschen: ein Eintrag, `dev`.
- Feature-Grenzen bleiben in `src/features/`.
- Der Layer kann wachsen, ohne Repositories oder Installationsschritte zu
  vervielfachen.

## Architektur und Designmuster

Der Layer ist ein pragmatischer **modularer Monolith**, organisiert
**feature-first** (Package-by-Feature, nicht Package-by-Layer). Jedes
Top-Level-Verzeichnis unter `src/features/` ist ein vertikaler Slice, der die
Befehle, das Parsing, die IO und die Ausgabe für eine Entwicklerdomäne besitzt.
Ein Feature hinzuzufügen fügt einen Slice hinzu; es fügt kein Crate, kein
Repository und keinen Katalogeintrag hinzu.

Innerhalb eines Slice folgt der Code vier Ideen:

1. **Modul-Fassade.** Ein Feature-Ordner stellt über seine `mod.rs` eine
   kleine, stabile Oberfläche bereit. `mod.rs` deklariert nur Submodule und
   re-exportiert die Elemente, die anderer Code verwenden darf, mit
   `pub(crate) use`. Befehlspfade bleiben stabil, auch wenn die Implementierung
   aufgeteilt wird, sodass Refactorings lokal bleiben.
2. **Eine Verantwortung pro Modul.** Jeder Befehl lebt in seiner eigenen Datei
   (`doctor.rs`, `license.rs`, `container.rs`, `check.rs`, ...).
   Befehlübergreifende Helfer leben in benannten Support-Modulen (`args.rs`,
   `files.rs`, `paths.rs`, `walk.rs`, `markdown.rs`, `versions.rs`) statt in
   einer Sammel-`utils`-Datei.
3. **Command-Muster.** Jedes Feature implementiert das Trait `Feature` (`name`,
   `summary`, `run`, `describe`) und stellt ein `static FEATURE` bereit. Die
   `execute`-Funktion des Features parst das erste Argument und dispatcht zum
   passenden Unterbefehl; `describe` gibt die `LayerCommand`-Metadaten zurück,
   die für `--help` und die Layer-Registry verwendet werden.
4. **Sammeln → Modell → Rendern.** Datenerfassung (Dateisystem, begrenzte
   Subprozesse) ist vom Parsing und von der Darstellung getrennt. Befehle bauen
   ein kleines Modell/DTO und rendern es dann als Text, `--short` oder JSON.
   Parser und Validatoren sind von IO isoliert.

Konventionen:

- Tests liegen neben dem Modul, das sie testen, in `#[cfg(test)] mod tests`.
- Limits und Konstanten leben in dem Modul, das sie besitzt.
- `main.rs`, `layer.rs`, `registry.rs` und `feature.rs` bleiben dünn;
  Feature-Code ändert sie für einen normalen Befehl nicht.
- `util/` ist selbst nach Belangen aufgeteilt (`process`, `fs`, `toolchain`,
  `semver`) und über eine Fassade re-exportiert, sodass Aufrufstellen weiterhin
  `util::project_root` und ähnliche Pfade verwenden.

Dies ist kein Ports-and-Adapters- oder Clean-Architecture-Setup: Es gibt keine
Domain/Application/Infrastructure-Schichtung. Es ist ein **feature-first
modularer Monolith mit Modul-Fassaden und explizitem Command-Dispatch**.

## Repository-Layout

```text
dev/
├── Cargo.toml
├── Cargo.lock
├── xfetch-layer.json
├── index.json
├── README.md
├── CHANGELOG.md
├── .gitignore
├── .github/workflows/ci.yml
├── scripts/
│   ├── generate_catalog.py
│   └── ci.sh
├── docs/
│   ├── README.md
│   ├── en/structure.md
│   └── es/estructura.md
└── src/
    ├── main.rs
    └── features/
        ├── mod.rs
        ├── feature.rs
        ├── layer.rs
        ├── registry.rs
        ├── util/
        │   ├── mod.rs
        │   ├── process.rs
        │   ├── fs.rs
        │   ├── toolchain.rs
        │   └── semver.rs
        ├── project/
        │   ├── mod.rs
        │   ├── detect.rs
        │   ├── health/
        │   │   ├── mod.rs
        │   │   ├── args.rs
        │   │   ├── doctor.rs
        │   │   ├── readme.rs
        │   │   ├── license.rs
        │   │   ├── editorconfig.rs
        │   │   ├── structure.rs
        │   │   └── files.rs
        │   ├── hygiene/
        │   │   ├── mod.rs
        │   │   ├── args.rs
        │   │   ├── walk.rs
        │   │   ├── gitignore.rs
        │   │   ├── todo.rs
        │   │   └── size.rs
        │   └── ecosystem/
        │       ├── mod.rs
        │       ├── args.rs
        │       ├── paths.rs
        │       ├── container.rs
        │       ├── workspace.rs
        │       ├── deps.rs
        │       └── ci.rs
        ├── tools/
        │   ├── mod.rs
        │   ├── versions.rs
        │   └── env/mod.rs
        ├── review/
        │   ├── mod.rs
        │   ├── markdown.rs
        │   ├── doc.rs
        │   ├── links/
        │   │   ├── mod.rs
        │   │   ├── files.rs
        │   │   └── targets.rs
        │   ├── shell.rs
        │   ├── changelog.rs
        │   ├── toc.rs
        │   ├── schema.rs
        │   └── parser/
        │       ├── mod.rs
        │       ├── json.rs
        │       ├── jsonc.rs
        │       ├── toml.rs
        │       └── markdown.rs
        ├── release/
        │   ├── mod.rs
        │   ├── args.rs
        │   ├── check.rs
        │   ├── semver.rs
        │   └── versions.rs
        ├── summary/
        │   └── mod.rs
        └── check/
            └── mod.rs
```

### `src/main.rs`

Der Einstiegspunkt ruft nur `features::run()` auf. Er enthält kein Protokoll,
kein Argument-Parsing und keine Feature-Logik.

### `src/features/`

`src/features/mod.rs` ist der einzige Layer-Export. Das Makro
`declare_features!` deklariert die Feature-Module und baut die Registry aus
einer Liste.

- `feature.rs` definiert das interne Trait `Feature`: `name`, `summary`, `run`
  und `describe`.
- `layer.rs` liest `LayerRequest`, behandelt `command`, `describe`,
  `pre_fetch` und `post_render`, dispatcht Features, besitzt die Top-Level-Hilfe
  und schreibt eine `LayerResponse`.
- `registry.rs` löst ein Feature nach Namen auf.

Jedes Feature ist ein Ordner mit eigenem Modulbaum und Tests. Befehlsmodule
halten Argument-Parsing, Textausgabe, optionale JSON-Ausgabe und Feature-Hilfe
zusammen; gemeinsame Helfer folgen der oben beschriebenen Konvention „ein Modul
pro Verantwortung“.

Beispiele der Aufteilung:

- `project/health/`, `project/hygiene/` und `project/ecosystem/` gruppieren
  Befehle nach Belang und halten ihre Helfer (`files`, `walk`, `paths`, `args`)
  lokal.
- `release/` teilt die Feature-Shell, `check`, `semver` und Versionsleser.
- `review/` hält den Dokumentbefehl in `doc.rs`, teilt Markdown-Slugs in
  `markdown.rs` und teilt die Linkprüfung unter `review/links/`.

Aktuelle Features:

| Modul | Befehl | Zweck |
| --- | --- | --- |
| `project/` | `xfetch dev project` | Erkennung, Health-Checks, Hygiene und Ökosystem-Fakten |
| `tools/` | `xfetch dev tools` | Werkzeugversionen, Umgebung und Toolchain-Pins |
| `review/` | `xfetch dev review` | Dokumente, Links, Shell, Changelogs, TOC und Schemas |
| `release/` | `xfetch dev release` | Release-Preflight und Versionskonsistenz |
| `summary/` | `xfetch dev summary` | Projekt- und Werkzeugübersicht |
| `check/` | `xfetch dev check` | Formatter, Linter und Tests erkennen und ausführen |

## Befehlsreferenz

Jeder Befehl akzeptiert `-h`/`--help`; das Flag `--json` ist verfügbar, wo ein
strukturiertes Ergebnis nützlich ist. Alle Pfade und die Erkennung werden gegen
das Arbeitsverzeichnis der Layer-Anfrage aufgelöst. Der Layer ist
schreibgeschützt und offline, sofern ein Befehl nicht ausdrücklich etwas
anderes sagt.

### project

```text
xfetch dev project [detect] [--json]
xfetch dev project doctor [--json]
xfetch dev project readme [--json]
xfetch dev project license [--json]
xfetch dev project editorconfig [--json]
xfetch dev project structure [--json]
xfetch dev project gitignore [--json]
xfetch dev project todo [--json]
xfetch dev project size [--limit N] [--json]
xfetch dev project container [--json]
xfetch dev project workspace [--json]
xfetch dev project deps [--json]
xfetch dev project ci [--json]
```

| Befehl | Prüfungen |
| --- | --- |
| `detect` | Marker-Dateien, Sprachen und Paketmanager. |
| `doctor` | Aggregiert die Health-Checks zu einem Bericht. |
| `readme` | Titel, Installation, Nutzung, Lizenz, Contributing, Tests und Badges. |
| `license` | Erkennt die Lizenzdatei und vergleicht sie mit Manifest-Metadaten. |
| `editorconfig` | Validiert Struktur und Werte der `.editorconfig`. |
| `structure` | Erwartete Dateien für den erkannten Projekttyp. |
| `gitignore` | Schlägt `.gitignore`-Muster für den Projekttyp vor. |
| `todo` | Scannt TODO/FIXME/HACK/XXX-Marker. |
| `size` | Größte Dateien und Verzeichnisse (`--limit`, Standard 15). |
| `container` | Dockerfile-, Compose- und devcontainer-Konfiguration. |
| `workspace` | Cargo-Workspace-Mitglieder und doppelte Abhängigkeitsversionen. |
| `deps` | Lockfile- und Manifest-Zusammenfassung. |
| `ci` | Erkannte CI-Konfiguration und Workflow-Auslöser. |

### tools

```text
xfetch dev tools [versions|list] [--json]
xfetch dev tools env [--json]
xfetch dev tools toolchain [--json]
```

`versions` meldet Rust, Cargo, Git, Node.js, npm, pnpm, Yarn, Python, pip, Go,
Java, Docker, Make und CMake; fehlende Werkzeuge verwenden `null` in JSON.
`env` meldet OS, Shell, Terminal, CI, Locale und PATH, ohne verdächtig wirkende
Variablen auszugeben. `toolchain` vergleicht Pins in `rust-toolchain.toml`,
`rust-toolchain`, `.nvmrc`, `.python-version`, `go.mod` und ähnlichen Dateien
mit den installierten Werkzeugen.

### review

```text
xfetch dev review doc <path> [--format auto|json|jsonc|toml|markdown] [--json]
xfetch dev review links <path> [--json]
xfetch dev review shell <path>... [--shell bash|sh|zsh] [--json]
xfetch dev review changelog [path] [--json]
xfetch dev review toc <path> [--check] [--json]
xfetch dev review schema check <doc> --schema <file> [--json]
```

Validierungsbefehle enden bei Fehlern mit `2` und geben mit `--json` einen
strukturierten Bericht aus. `doc` prüft JSON-/JSONC-/TOML-Syntax und
Markdown-Fences, ATX-Heading-Abstände und Steuerzeichen. `links` löst relative
Links und `#anchors` innerhalb der Datei auf und ignoriert externe URLs. `shell`
führt den gewählten Interpreter nur mit `-n` aus. `changelog` prüft die
Keep-a-Changelog-Form. `toc` gibt ein Inhaltsverzeichnis aus oder verifiziert
Anker mit `--check`. `schema check` validiert JSON gegen die unterstützte
JSON-Schema-Teilmenge: `type`, `required`, `properties`,
`additionalProperties`, `items`, `enum`, `const`, `minLength`, `maxLength`,
`minimum` und `maximum`.

### release

```text
xfetch dev release [check] [--json]
xfetch dev release semver [version] [--json]
```

`check` vergleicht Versionen in `Cargo.toml`, `xfetch-layer.json`, `index.json`
und `CHANGELOG.md` und meldet dann Git-Sauberkeit und ob das Release-Tag
existiert. Abweichungen und fehlende Manifeste schlagen fehl; ein fehlender
Changelog-Eintrag, ein schmutziger Baum oder ein fehlendes Tag sind Warnungen.
`semver` validiert eine Version oder jede Manifest-Version und endet bei
ungültigen Werten mit `2`.

### summary und check

```text
xfetch dev summary [--json]
xfetch dev check [--list|--run] [--json]
```

`summary` kombiniert die Projekterkennung mit den Versionen von `rustc`,
`cargo`, `node`, `python3`, `go` und `docker` in einem Objekt. `check` erkennt
die Formatter-, Linter- und Testbefehle für das Projekt (Cargo, Node-Skripte,
Ruff/pytest, Make), ohne sie standardmäßig auszuführen; `--run` führt jeden
verfügbaren Befehl aus und endet mit `2`, wenn einer fehlschlägt. Es werden nur
lokale Werkzeuge verwendet und nichts installiert.

## JSON-Ausgabe

Strukturierte Befehle geben ein JSON-Objekt mit stabilen Schlüsseln und ohne
Fortschrittsausgabe auf stdout aus. Diagnosen gehen nach stderr, sodass die
Ausgabe direkt an `jq` gepipet werden kann. Zum Beispiel:

```json
{
  "path": "README.md",
  "format": "markdown",
  "valid": false,
  "errors": ["line 2: unclosed fenced code block"]
}
```

## Kandidaten für Entwicklerwerkzeuge

Schreibgeschützte Offline-Ergänzungen, die zum `dev`-Layer passen und den
`security`-Layer **nicht** überlappen. Sie halten den Feature-Vertrag ein
(`--help`, `--json` wo strukturiert, begrenzte IO, kein Netzwerk, keine Secrets)
und enden bei Validierungsfehlern mit Code `2`.

| Kandidat | Befehl | Warum er passt |
| --- | --- | --- |
| Umgebungsschlüssel-Diff | `xfetch dev project env` | Schlüssel über `.env`, `.env.example` und `.env.sample` vergleichen; fehlende/zusätzliche Schlüssel melden, niemals Werte. |
| Skript-Inventar | `xfetch dev project scripts` | `package.json`-Skripte, Makefile-Ziele, justfile/Taskfile-Tasks und Cargo-Aliase auflisten. |
| Datei-Hygiene | `xfetch dev review file-hygiene` | Nachgestellte Leerzeichen, CRLF, fehlender abschließender Zeilenumbruch, BOM und lange Zeilen. |
| Merge-Marker | `xfetch dev review conflicts` | Übrig gebliebene `<<<<<<<` / `>>>>>>>`-Marker in verfolgten Dateien erkennen. |
| Tool-Doctor | `xfetch dev tools doctor` | Toolchain-Pins und CI-Anforderungen mit installierten Werkzeugen vergleichen. |
| Sprachstatistiken | `xfetch dev project languages` | Datei-/LOC-Zahlen pro Sprache, unter Wiederverwendung des Hygiene-Walkers. |
| Release-Notes | `xfetch dev release notes` | Notizen aus Conventional Commits seit dem letzten Tag entwerfen. |
| Exponierte Ports | `xfetch dev project ports` | `EXPOSE`- und Compose-`ports`-Einträge aus Container-Dateien lesen. |
| CI-Erklärung | `xfetch dev ci explain` | Workflow-Jobs, Matrix und Trigger aus lokalen Dateien zusammenfassen. |

### Abgrenzung zum `security`-Layer

Der `security`-Layer besitzt Inventarsammlung, OpenSSH-Signieren/Verifikation,
Berichtsvergleich und Datei-Metadaten (Berechtigungen, Eigentümer, Modus, Inode,
Größen, Zeitstempel). Hashing, Manifest-Erzeugung, Secret-Scanning und
SSH-Schlüsselverwaltung gehören ebenfalls dorthin. `dev` darf auf Dateien
verweisen, aber keine Secrets lesen, Artefakte hashen oder signieren oder
Sicherheitsmetadaten melden, daher sind diese Kandidaten bewusst aus dieser
Liste ausgeschlossen.

## Layer-Manifest

`xfetch-layer.json` im Repository-Root:

```json
{
  "manifest_version": 1,
  "name": "dev",
  "version": "0.2.0",
  "description": "Developer workflow toolkit for xfetch",
  "kind": "layer",
  "runtime": "native",
  "entry": "run",
  "sdk_version": "0.3.3",
  "min_xfetch_version": "1.0.5",
  "limits": {
    "timeout_ms": 30000,
    "memory_mb": 64,
    "output_kb": 128,
    "host_call_kb": 64
  }
}
```

Der Verzeichnisname, Manifest-Name, Installationsname und Binärname verwenden
alle `dev`:

```text
xfetch-layer-dev
```

## Katalogeintrag

`index.json` enthält genau einen Eintrag:

```json
{
  "schema_version": 1,
  "catalog_version": "0.2.0",
  "entries": [
    {
      "name": "dev",
      "description": "Developer workflow toolkit for xfetch",
      "version": "0.2.0",
      "kind": "layer",
      "runtime": "native",
      "path": ".",
      "install": "dev",
      "sdk_version": "0.3.3",
      "min_xfetch_version": "1.0.5"
    }
  ]
}
```

`path` ist `.`, weil das Repository-Root die Layer-Quelle ist.

Generiere ihn mit:

```bash
python3 scripts/generate_catalog.py
python3 scripts/generate_catalog.py --check
```

## Ein Feature hinzufügen

1. Erstelle `src/features/<name>/mod.rs` mit seiner `Feature`-Implementierung
   und `static FEATURE`.
2. Füge `<name>` zu `declare_features!` in `src/features/mod.rs` hinzu.
3. Füge seine Feature-README hinzu und verlinke sie von `README.md` und dieser
   Datei aus.
4. Füge Tests hinzu.
5. Führe `bash scripts/ci.sh` aus.

Ändere `src/main.rs`, `src/features/layer.rs` oder `src/features/registry.rs`
nicht für ein normales Befehlsfeature. Füge keinen neuen Katalogeintrag hinzu
und teile das Feature nicht in ein anderes Repository auf, es sei denn, es hört
auf, ein Entwickler-Feature zu sein.

## Feature-Verträge

Jedes Feature sollte:

- `--help` akzeptieren;
- `--json` unterstützen, wenn es strukturierte Daten produziert;
- standardmäßig menschenlesbaren Text ausgeben;
- stdout für das Ergebnis und stderr für Diagnosen reservieren;
- bei ungültiger Eingabe einen Exit-Code ungleich null zurückgeben, wenn es ein
  Validator ist;
- Dateilesevorgänge und Subprozessausgabe begrenzen;
- Netzwerkzugriff vermeiden, sofern nicht ausdrücklich erforderlich;
- keine Secrets lesen.

## Das `review`-Feature

Das Review-Feature gruppiert Dokumentprüfungen:

```text
xfetch dev review doc <path> [--format auto|json|jsonc|toml|markdown]
xfetch dev review links <path>
xfetch dev review shell <path>... [--shell bash|sh|zsh]
xfetch dev review changelog [path]
xfetch dev review toc <path> [--check]
xfetch dev review schema check <doc> --schema <file>
```

Jeder Befehl akzeptiert `--json` und endet bei Validierungsfehlern mit Code `2`.

Formate:

- `auto`: aus `.json`, `.jsonc`, `.toml`, `.md` oder `.markdown` ableiten;
- `json`: striktes JSON;
- `jsonc`: JSON mit Kommentaren;
- `toml`: TOML;
- `markdown`: ausgewogene Fenced-Code-Blöcke, ATX-Heading-Abstände und
  Steuerzeichen.

Ungültige Dokumente enden mit Code `2`. Der JSON-Bericht ist:

```json
{
  "path": "README.md",
  "format": "markdown",
  "valid": false,
  "errors": ["line 2: unclosed fenced code block"]
}
```

Die Markdown-Prüfung ist absichtlich strukturell, kein vollständiger
CommonMark-Lint.

## Validierung

```bash
bash scripts/ci.sh
```

Es führt aus:

```bash
cargo fmt --all -- --check
cargo clippy --all-targets -- -D warnings
cargo test
python3 scripts/generate_catalog.py --check
python3 -m json.tool index.json
```

## Lokale Installation

```bash
cargo build
xfetch layer install .
xfetch dev summary
xfetch dev project doctor
```

Die Git-Repository-Inspektion lebt im separaten `git`-Layer:
`xfetch layer install git --repo https://github.com/xfetch-layers/git.git` und
dann `xfetch git --short`.

Der direkte Pfad verwendet den Arbeitsbaum. Eine Kataloginstallation per Name
verwendet `XFETCH_LAYER_REPO` und sieht nur Inhalte, die im Repository
committet sind.

## Abhängigkeitsmodell

`Cargo.toml` deklariert die veröffentlichte Version:

```toml
[dependencies]
xfetch-layer-api = "0.3.3"
```

Lokale Entwicklung verwendet eine gitignorierte `.cargo/config.toml`:

```toml
[patch.crates-io]
xfetch-layer-api = { path = "../../api/crates/layer-api" }
```

CI generiert denselben Patch aus einem benachbarten API-Clone. Wenn
`xfetch-layer-api` 0.3.3 veröffentlicht ist, wird der Patch nicht mehr
benötigt.

## Release

1. Erhöhe `version` in `Cargo.toml` und `xfetch-layer.json`.
2. Aktualisiere `CHANGELOG.md`.
3. Generiere `index.json` neu.
4. Führe `bash scripts/ci.sh` aus.
5. Tagge und veröffentliche aus dem Kategorie-Repository.
6. Stelle sicher, dass die `dev`-Route in `xfetch-layers/catalog` auf dieses
   Repository verweist.
