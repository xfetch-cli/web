# Struktur des Dev-Layers

## Ein Repository, ein Layer, viele Features

`xfetch-layers/dev` ist ein **einzelner Layer**. Er wird einmal installiert:

```bash
xfetch layer install dev
```

und stellt sieben Entwickler-Features bereit:

```bash
xfetch dev project [detect]
xfetch dev project doctor
xfetch dev tools [versions]
xfetch dev review doc <path> [--format ...]
xfetch dev release [check]
xfetch dev summary [--lines]
xfetch dev check [--list|--run]
xfetch dev tree [path]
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
- Feature-Grenzen bleiben in `src/features/`; wiederverwendbare reine Textlogik
  liegt im externen Crate `reviewers`, Verzeichnis-Scan und Rendering in
  `dirrs`.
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
   kleine, stabile Oberfläche bereit. Die Feature-`mod.rs` besitzt die
   `Feature`-Implementierung, den Befehls-Dispatch und die Feature-Hilfe.
   Gruppen-Fassaden wie `health/mod.rs` deklarieren nur Submodule und
   re-exportieren mit `pub(crate) use`, was anderer Code nutzen darf;
   Feature-Module re-exportieren nur ihre kuratierten Einstiegspunkte.
2. **Eine Verantwortung pro Modul.** Jeder Unterbefehl lebt in seinem eigenen
   nach dem Befehl benannten Ordner (`doctor/`, `container/`, `check/`, ...),
   mit kurzen Support-Modulen darin, wenn nötig (`detect.rs`, `render.rs`,
   `options.rs`). Reine Textvalidierung wird an `reviewers` delegiert. Helfer,
   die benachbarte Befehle teilen, bleiben neben diesen Ordnern (`files.rs`,
   `paths.rs`); Helfer für das ganze Feature leben im Feature-Root (`walk.rs`,
   `format.rs`, `versions.rs`) statt in einer Sammel-`utils`-Datei.
3. **Command-Muster.** Jedes Feature implementiert das interne Trait `Feature`
   (`name`, `summary`, `run`, `describe`) und stellt ein `static FEATURE`
   bereit. Die `execute`-Funktion parst das erste Argument und dispatcht zum
   passenden Unterbefehl; `describe` gibt die `LayerCommand`-Metadaten zurück,
   die für `--help` und die Layer-Registry verwendet werden. Die Hilfe ist
   progressiv: `xfetch dev --help` listet Features, die Feature-Hilfe listet
   ihre Befehle und die Befehls-Hilfe zeigt nur dessen Usage und Optionen.
4. **Sammeln → Modell → Rendern.** Datenerfassung (Dateisystem, begrenzte
   Subprozesse) ist vom Parsing und der Darstellung getrennt. Befehle bauen ein
   kleines Modell/DTO und rendern es als Text oder JSON. Parser und Validatoren
   sind von IO isoliert.

Konventionen:

- Tests liegen in benachbarten `tests.rs`-Dateien, deklariert mit
  `#[cfg(test)] mod tests;`. Inline-Testmodule werden nicht verwendet.
- Hilfetexte sind pro Ebene in `help.rs`-Dateien getrennt: `features/help.rs`
  für den Layer, `<feature>/help.rs` für ein Feature und `<command>/help.rs`
  für einen Befehl.
- **Code bleibt frei von Markdown.** Feature-Dokumentation liegt in
  `docs/en/features/<feature>.md` und `docs/es/features/<feature>.md`; unter
  `src/` liegen keine `.md`-Dateien.
- **Ein Unterbefehl = ein Ordner mit seinem Namen.**
- Limits und Konstanten leben in dem Modul, das sie besitzt.
- `main.rs`, `layer.rs`, `registry.rs` und `feature.rs` bleiben dünn.
- `util/` ist nach Belangen aufgeteilt (`args`, `process`, `fs`, `toolchain`,
  `semver`) und über eine Fassade re-exportiert.

Dies ist kein Ports-and-Adapters- oder Clean-Architecture-Setup: es ist ein
**feature-first modularer Monolith mit Modul-Fassaden und explizitem
Befehls-Dispatch**, mit getrennten Bäumen für Code und Feature-Dokumentation.

## Repository-Layout

```text
dev/
├── Cargo.toml, Cargo.lock
├── xfetch-layer.json
├── index.json
├── xfetch-artifacts.json
├── README.md, CHANGELOG.md, LICENSE
├── .github/workflows/
│   ├── ci.yml
│   ├── security.yml
│   └── native-artifacts.yml
├── scripts/
│   ├── generate_catalog.py
│   ├── ci.sh
│   └── native-artifacts.sh
├── docs/
│   ├── README.md
│   ├── en/{01-overview,02-usage,03-feature-contracts,04-development,05-testing,06-release,07-troubleshooting}.md
│   ├── en/structure.md, en/structure/*.md
│   ├── en/features/{project,tools,review,release,summary,check,tree}.md
│   └── es/ (spanischer Spiegel: Guides, estructura.md, features/)
└── src/
    ├── main.rs
    └── features/
        ├── mod.rs, feature.rs, layer.rs, registry.rs, help.rs
        ├── util/{args,fs,process,semver,toolchain}.rs
        ├── project/  (detect, health/*, hygiene/*, ecosystem/*, scripts/, languages/, frameworks/, walk.rs, format.rs)
        ├── tools/    (versions/, env/, paths/, toolchain/)
        ├── review/   (doc/, links/, hygiene/, imports/, lines/, manifest/, all/, shell/, changelog/, toc/, schema/, files.rs)
        ├── release/  (check/, semver/, notes/, versions.rs)
        ├── summary/
        ├── check/    (detect.rs, render.rs)
        └── tree/     (options.rs)
```

Jeder Unterbefehls-Ordner hat `mod.rs`, `help.rs` und, wenn Tests existieren,
eine benachbarte `tests.rs`. Die externen Crates `reviewers` und `dirrs` leben
in eigenen Repositories und Release-Zyklen.

## Befehlsreferenz

Gemeinsame Konventionen des Layers:

- `xfetch dev --help` gibt die Feature-Liste aus; `xfetch dev <feature> --help`
  die Feature-Hilfe; `xfetch dev <feature> <command> --help` die Befehls-Hilfe.
- Jedes Feature akzeptiert `--json`, wo ein strukturiertes Ergebnis sinnvoll
  ist; Befehle unterstützen `-h`/`--help`.
- Pfade werden gegen das Working Directory der Layer-Anfrage (`cwd`) aufgelöst.
- Menschenlesbare Ausgabe geht nach stdout; Diagnostik nach stderr.
- Read-only und offline: keine Tool-Installation, keine Dateischreibvorgänge,
  keine Secrets in der Ausgabe (auch keine `.env`-Werte).
- Exit-Code `0` ist Erfolg; `2` ist ungültige Eingabe oder Validierungsfehler.
  Ein fehlgeschlagenes `xfetch dev check --run` endet ebenfalls mit `2`.
- Tree-Walks stoppen bei 50.000 Dateien und Tiefe 24, ignorieren Symlinks und
  überspringen `.git`, `target`, `node_modules`, `.venv`, `venv`, `dist`,
  `build`, `.next`, `.cache`, `vendor`, `.tox`, `.mypy_cache`,
  `.pytest_cache` und `__pycache__`.

### `project`

```text
xfetch dev project [detect|project] [--json]
xfetch dev project doctor [--json]
xfetch dev project readme [--json]
xfetch dev project license [--json]
xfetch dev project editorconfig [--json]
xfetch dev project structure [--json]
xfetch dev project gitignore [--json]
xfetch dev project env [--json]
xfetch dev project todo [--json]
xfetch dev project scripts [path] [--json] [--type <list>] [--limit N] [--glyphs|--no-glyphs]
xfetch dev project languages [path] [--primary] [--json] [--limit N] [--glyphs|--no-glyphs]
xfetch dev project frameworks [path] [--primary] [--kind <list>] [--limit N] [--glyphs|--no-glyphs] [--json]
xfetch dev project size [--limit N] [--json]
xfetch dev project container [--json]
xfetch dev project workspace [--json]
xfetch dev project deps [--json]
xfetch dev project ci [--json]
```

`xfetch dev project` ohne Unterbefehl (oder `project project`) führt `detect`
aus; ein führendes `-`-Argument wird an `detect` weitergegeben.

| Befehl | Verhalten / Optionen | JSON-Schlüssel |
| --- | --- | --- |
| `detect` | Marker-Dateien, erkannte Sprachen und Paketmanager. | `project`, `root`, `languages`, `managers`, `markers` |
| `doctor` | Aggregiert `readme`, `license`, `gitignore`, `editorconfig`, `ci`, `lockfile` und Toolchain-Pins. Endet immer mit `0`; `warnings` zählt Fehler/Mismatches. | `project`, `root`, `languages`, `managers`, `warnings`, `checks[]` (`check`, `status`, `detail`), `toolchain[]` |
| `readme` | Prüft README-Titel, Install, Usage und License (erforderlich) sowie Contributing/Tests/Badges (optional). Exit `2` bei ungültig. | `path`, `valid`, `checks{}` |
| `license` | Erkennt Lizenzdatei und vergleicht Manifest-Lizenz; Exit `2` nur wenn beide existieren und abweichen. | `license_file`, `detected`, `manifest`, `consistent`, `valid` |
| `editorconfig` | Validiert `.editorconfig`-Struktur/Werte; fehlende Datei liefert gültig mit Hinweis. Exit `2` bei ungültig. | `path`, `valid`, `sections`, `errors[]`, optional `note` |
| `structure` | Erwartete Dateien für den erkannten Projekttyp. Exit `2` wenn unvollständig. | `languages`, `checks[]` (`path`, `present`), `missing[]`, `complete` |
| `gitignore` | Schlägt `.gitignore`-Muster je Ökosystem vor. Endet immer mit `0`. | `present`, `patterns`, `suggested[]` (`pattern`, `ecosystem`, `present`), `missing[]` |
| `env` | Vergleicht Schlüssel zwischen `.env`, `.env.example` und `.env.sample`; Werte werden nie ausgegeben. Template-Reihenfolge: `.env.example`, `.env.sample`, `.env`. Exit `0` mit Hinweis, wenn keine Env-Dateien existieren. | `template`, `files[]` (`path`, `keys`), `missing[]`, `extra[]`, `in_sync`, optional `note` |
| `todo` | Scannt Textdateien bis 1 MiB nach `TODO`, `FIXME`, `HACK`, `XXX`; maximal 500 Treffer. | `scanned`, `matches`, `items[]` (`file`, `line`, `marker`, `text`) |
| `scripts` | Listet Skriptdateien per Dateiname/Endung/Shebang. Optionen: `[path]`, `--type <list>` (Aliase: `shell`→`sh`, `powershell`/`pwsh`→`ps1`, `batch`/`cmd`→`bat`, u. a.), `--limit N` (Standard 200, max. 500), `--glyphs` (standardmäßig an)/`--no-glyphs`. | `scanned`, `count`, `scripts[]` (`name`, `path`, `type`, `interpreter`, `glyph`) |
| `languages` | Zählt Dateien, Bytes und Zeilen je Sprache. Optionen: `[path]`, `--primary`, `--limit N` (Standard 20, max. 64), `--glyphs`/`--no-glyphs`. | `scanned`, `count`, `total_files`, `total_bytes`, `total_lines`, `languages[]` (`name`, `key`, `glyph`, `files`, `bytes`, `lines`, `percent`) |
| `frameworks` | Erkennt Frameworks aus Manifesten/Config-Dateinamen. Arten: `frontend`, `backend`, `mobile`, `desktop`, `ml`, `ui`, `build`, `testing`. Optionen: `[path]`, `--primary`, `--kind <list>`, `--limit N` (Standard 20, max. 64), `--glyphs`/`--no-glyphs`. | `scanned`, `manifests`, `count`, `frameworks[]` (`name`, `key`, `kind`, `glyph`, `version`, `sources[]` mit `path`, `kind`, `version`) |
| `size` | Größte Dateien und Top-Level-Verzeichnisse. `--limit N` (Standard 15) begrenzt beide Listen. | `files`, `total_bytes`, `top_files[]` (`path`, `size_bytes`), `top_dirs[]` (`path`, `size_bytes`) |
| `container` | Erkennt Dockerfiles (`stages`, `base_images`, `expose`, `user`, `has_cmd`), Compose-Dateien, Devcontainer und `.dockerignore`. | `dockerfiles[]`, `compose[]`, `devcontainer`, `dockerignore` |
| `workspace` | Cargo-Workspace-Mitglieder, Versionen und doppelte Abhängigkeitsversionen. Fehlerhaftes `Cargo.toml` endet mit `2`. | `is_workspace`, `members[]` (`path`, `name`, `version`), `duplicate_versions[]` (`name`, `versions`) |
| `deps` | Fasst Lockfiles zusammen: cargo, npm, pnpm, yarn, poetry, uv, pip, go, bundler, composer. | `managers[]` (`manager`, `file`, `entries`), `mixed` |
| `ci` | Erkennt CI-Konfigurationsdateien und extrahiert GitHub-Workflow-`name` und `-triggers`. | `files[]`, `workflows[]` (`path`, `name`, `triggers`) |

### `tools`

```text
xfetch dev tools [versions|list] [--json]
xfetch dev tools env [--json]
xfetch dev tools path [name...] [--json]
xfetch dev tools toolchain [--json]
```

`tools` ohne Unterbefehl führt `versions` aus; `list` ist ein Alias von
`versions`, und ein führendes `-`-Argument wird an `versions` weitergegeben.
Jeder Unterbefehl akzeptiert `--json` und `-h`/`--help`.

| Befehl | Verhalten | JSON-Schlüssel |
| --- | --- | --- |
| `versions` / `list` | Führt Versionsbefehle für `rustc`, `cargo`, `git`, `node`, `npm`, `pnpm`, `yarn`, `python3`, `pip3`, `go`, `java`, `docker`, `make`, `cmake`, `bun`, `deno`, `uv`, `rustup`, `terraform`, `kubectl`, `helm`, `podman`, `just`, `task` und `shellcheck` aus. Fehlende oder fehlschlagende Tools sind `not found` / `null`. | Objekt mit Schlüssel je Toolname; Werte sind Strings oder `null`. |
| `env` | OS, Arch, Family, Shell, Terminal, Locale, Zeitzone, CI-Provider, PATH-Einträge und Anzahl secret-artiger Env-Variablennamen (Namen/Werte werden nie ausgegeben). CI-Erkennung: `github`, `gitlab`, `circleci`, `travis`, `jenkins`, `buildkite`, `azure`, `drone`, `unknown`, `local`. | `os`, `arch`, `family`, `shell`, `terminal`, `lang`, `lc_all`, `timezone`, `ci`, `path_entries`, `secret_env_vars` |
| `path [name...]` | Findet benannte Executables (Standard: alle Tools der Versions-Tabelle) auf `PATH` und meldet Duplikate. Endet immer mit `0`, außer bei ungültiger Usage. | `tools[]` (`name`, `paths`, `duplicate`), `duplicates` |
| `toolchain` | Vergleicht Pins aus `rust-toolchain.toml`, `rust-toolchain`, `.nvmrc`, `.node-version`, `.python-version`, `.ruby-version`, `.tool-versions`, `go.mod` und `package.json` `engines.node` mit installierten Tools. Mismatches enden trotzdem mit `0`. | `pins`, `mismatches`, `toolchain[]` (`tool`, `expected`, `source`, `installed`, `matches`) |

### `review`

```text
xfetch dev review doc <path> [--all] [--format auto|<format>] [--json] [--line]
xfetch dev review links <path> [--all] [--json]
xfetch dev review hygiene <path> [--max-line N] [--json]
xfetch dev review file-hygiene <path> [--max-line N] [--json]
xfetch dev review imports <path> [--all] [--json]
xfetch dev review lines <path> [--language <list>] [--total] [--json] [--limit N]
xfetch dev review lines --all [--language <list>] [--total] [--json] [--limit N]
xfetch dev review manifest [path] [--json]
xfetch dev review all <path> [--json] [--line]
xfetch dev review shell <path>... [--shell bash|sh|zsh] [--shellcheck] [--json]
xfetch dev review changelog [path] [--json]
xfetch dev review toc <path> [--check] [--json]
xfetch dev review schema check <doc> --schema <file> [--json]
```

`xfetch dev review` ohne Befehl ist ein Nutzungsfehler. Jeder Unterbefehl
akzeptiert `--json` und `-h`/`--help` und endet bei Validierungsfehlern,
Argumentfehlern und Dateizugriffsfehlern mit `2`. Dateien sind auf 4 MiB
begrenzt, sofern kleinere Limits dokumentiert sind, und müssen gültiges UTF-8
sein; BOMs werden ignoriert. Nichts wird verändert, und nur `review shell`
startet ein externes Programm.

| Befehl | Optionen und Verhalten | JSON-Schlüssel |
| --- | --- | --- |
| `doc` | Validiert ein Dokument oder erfordert bei einem Verzeichnis `--all` bzw. ein explizites Format. `--format auto|<format>` unterstützt 38 Formate: `openapi`, `asyncapi`, `jsonschema`, `json`, `jsonc`, `json5`, `jsonl`, `toml`, `yaml`, `md`, `svg`, `xml`, `ini`, `properties`, `env`, `csv`, `tsv`, `hcl`, `kdl`, `graphql`, `sql`, `proto`, `html`, `rst`, `adoc`, `org`, `tex`, `typ`, `text`, `po`, `bib`, `diff`, `srt`, `vtt`, `ics`, `css`, `dockerfile`, `ron`. `auto` erkennt per Dateiname/Endung (`Dockerfile`, `openapi.yaml`, `asyncapi.yaml`, `*.schema.json`, `.env`, `.editorconfig`, `Cargo.lock`). Verzeichnis-Walks erlauben 500 Dateien und Tiefe 12 und überspringen `.git`, `target`, `node_modules`, `vendor`. `--all` inferiert das Format jeder Datei und stellt dem Ergebnis den Pfad voran. `--line` fügt Quellkontext und ein `diagnostics`-Array hinzu (`message`, `line`, `source`, `context[]` mit `line`, `text`). | `path`, `format`, `valid`, `errors[]`; mit `--line`: `diagnostics[]` |
| `links` | Prüft relative Links und `#Anker` in Markdown, HTML, CSS, SVG/XML, reStructuredText, AsciiDoc, Org, TeX, Typst, BibTeX, Protobuf, strukturierten JSON/YAML-Dokumenten und iCalendar. Externe URLs werden ignoriert. `--all` gibt jeden Link als `file:line target (status)` aus mit Status `ok`, `external`, `missing file` oder `missing anchor`. Limits: 500 Dateien, Tiefe 12, 5.000 Links. | `files`, `links`, `broken[]` (`file`, `line`, `link`, `reason`); mit `--all`: `valid`, `entries[]` (`file`, `line`, `link`, `status`) |
| `hygiene` / `file-hygiene` | Prüft BOM, CRLF, nachgestellte Leerzeichen, lange Zeilen und fehlenden finalen Newline. `--max-line N` standardmäßig 120. Binäre/Nicht-UTF-8-Dateien werden in Verzeichnissen übersprungen; eine explizit ungültige Datei ist ein Fehler. | Datei: `path`, `max_line`, `valid`, `issues[]` (`line`, `kind`, `message`). Verzeichnis: `path`, `max_line`, `valid`, `files`, `invalid`, `issues`, `results[]` (`path`, `valid`, `issues[]`). Arten: `bom`, `crlf`, `trailing-whitespace`, `long-line`, `missing-final-newline`. |
| `imports` | Prüft relative Imports in `.js`, `.jsx`, `.mjs`, `.cjs`, `.ts`, `.tsx`, `.mts`, `.cts`. Bare Pakete, `node:*`, URLs und Aliase sind extern. `--all` listet jeden Import mit Status `ok`, `external` oder `missing`. Limits: 500 Dateien, Tiefe 12, 5.000 Imports. | `files`, `imports`, `broken[]` (`file`, `line`, `import`, `kind`, `reason`); mit `--all`: `valid`, `entries[]` (`file`, `line`, `import`, `kind`, `status`). `kind`: `import`, `export`, `require`, `dynamic`. |
| `lines` | Zählt Code-/Kommentar-/Leerzeilen. `<path>` ist Datei oder Verzeichnis, oder `--all` scannt das aktuelle Verzeichnis (nicht mit Pfad kombinierbar). `--language <list>` akzeptiert Komma-getrennte Schlüssel, Wiederholung und `--language=`. `--total` hängt aggregierte Summen an den Text. `--limit N` standardmäßig 200, begrenzt auf 500. Dateien bis 1 MiB innerhalb eines 64-MiB-Budgets; Binärdateien/ungültiges UTF-8 werden übersprungen. | `scanned`, `count`, `code`, `comments`, `blank`, `files[]` (`path`, `code`, `comments`, `blank`) |
| `manifest` | Validiert Struktur und Semver von `Cargo.toml` und `package.json`. Ohne Pfad prüft es beide im Projekt-Root (mindestens eines muss existieren). Exit `2` bei ungültig. | `valid`, `manifests[]` (`path`, `kind`, `valid`, `version`, `errors`) |
| `all` | Führt `review doc --all` und `review links --all` über denselben Pfad aus; `review --all <path>` wird akzeptiert. Exit `2`, wenn ein Dokument ungültig oder ein Link defekt ist. | `valid`, `documents`, `links` |
| `shell` | Prüft die Syntax von `.sh`, `.bash`, `.zsh` und Shebang-Dateien mit `<shell> -n` (Standard `bash`; auch `sh`, `zsh`) oder `shellcheck` mit `--shellcheck`. Maximal 200 Dateien; 96 KiB erfasste Ausgabe. Nichts wird ausgeführt. | `files`, `invalid`, `results[]` (`path`, `valid`, `error`) |
| `changelog` | Validiert die Keep-a-Changelog-Form: Titel, `Unreleased`/Versionsabschnitte, Daten und erlaubte Gruppen (`Added`, `Changed`, `Deprecated`, `Removed`, `Fixed`, `Security`). Standardpfad `CHANGELOG.md`, Limit 256 KiB. | `path`, `valid`, `versions[]` (`version`, `date`), `errors[]` |
| `toc` | Gibt ein Markdown-Inhaltsverzeichnis aus oder prüft mit `--check` `#Anker`-Links derselben Datei. Limit 4 MiB. | Ohne Check: `path`, `headings[]` (`level`, `text`, `slug`), `toc`; mit `--check`: `path`, `headings`, `missing_anchors[]` |
| `schema check` | Validiert striktes JSON gegen eine JSON- oder YAML-Schema-Teilmenge: `type`, `required`, `properties`, `additionalProperties` (auch `false` ohne `properties`), `items`, `enum`, `const`, `minLength`, `maxLength`, `minimum`, `maximum` und boolesche Schemas. Beide Dateien bis 4 MiB. | `document`, `schema`, `valid`, `errors[]` |

### `release`

```text
xfetch dev release [check] [--json]
xfetch dev release semver [version] [--json]
xfetch dev release notes [version] [--path <file>] [--json]
```

`xfetch dev release` ohne Unterbefehl oder mit führendem `-` führt `check` aus.
Alle Befehle akzeptieren `--json`; unbekannte Argumente enden mit `2`.

| Befehl | Verhalten | JSON-Schlüssel |
| --- | --- | --- |
| `check` | Vergleicht Versionen in `Cargo.toml` (`package.version`), `xfetch-layer.json` (`version`), `index.json` (`entries[0].version`) und `CHANGELOG.md`. Checks: `cargo version`, `layer manifest`, `index version`, `version consistency`, `semver`, `changelog` (Status `ok`/`warn`). Fehlende Manifeste oder Mismatches enden mit `2`; ein fehlender Changelog-Eintrag ist eine Warnung. Committet, taggt oder veröffentlicht nie. | `version`, `valid`, `checks[]` (`check`, `status`, `detail`) |
| `semver [version]` | Validiert eine explizite Version (`source: "argument"`) oder alle Versionen aus den Manifesten. Akzeptiert optionales führendes `v`, `major.minor.patch`, optional `-prerelease` und `+build`. Ungültige Werte enden mit `2`. | `valid`, `invalid`, `versions[]` (`source`, `version`, `valid`) |
| `notes [version]` | Extrahiert den Körper eines Changelog-Abschnitts (Standardversion: Projektversion; Standardpfad: `CHANGELOG.md`). Fehlender Abschnitt endet mit `2`. | `path`, `version`, `found`, `notes` |

Git-Sauberkeits- und Release-Tag-Prüfungen liegen im `git`-Layer:
`xfetch git release <version>`.

### `summary`

```text
xfetch dev summary [--lines] [--json]
```

Kombiniert Projekterkennung mit den Versionen von `rustc`, `cargo`, `node`,
`python3`, `go` und `docker`. `--lines` durchsucht zusätzlich das Projekt und
fügt aggregierte Zeilenzahlen hinzu. Git-Zustand ist nicht enthalten. Fehlende
Tools sind `not found` im Text und `null` in JSON. Unbekannte Argumente enden
mit `2`.

JSON-Schlüssel: `project` (`project`, `root`, `languages`, `managers`,
`markers`), `tools` (Schlüssel `rustc`, `cargo`, `node`, `python3`, `go`,
`docker`) und mit `--lines` `lines` (`code`, `comments`, `blank`).

### `check`

```text
xfetch dev check [--list] [--run] [--json]
```

`--list` (Standard) meldet erkannte Befehle, ohne sie auszuführen; `--run`
führt jeden erkannten Befehl aus, dessen Programm auf `PATH` verfügbar ist. Das
letzte von `--list`/`--run` gewinnt. Die Ausgabe ist auf 96 KiB begrenzt;
nichts wird installiert.

| Projektmarker | Erkannte Befehle |
| --- | --- |
| `Cargo.toml` | `cargo fmt --all -- --check`, `cargo clippy --all-targets -- -D warnings`, `cargo test` |
| `package.json` mit `scripts` | `lint`, `typecheck`, `test`, `build`, falls vorhanden, ausgeführt als `<manager> run <script>` (`pnpm-lock.yaml`→`pnpm`, `yarn.lock`→`yarn`, `bun.lockb`/`bun.lock`→`bun`, sonst `npm`) |
| `pyproject.toml` mit `[tool.ruff]` / `[tool.pytest]` | `ruff check .` / `pytest` |
| `Makefile` mit `check:`-Target | `make check` |
| `go.mod` | `gofmt -l .`, `go vet ./...`, `go test ./...` |
| `Justfile`/`justfile`/`.justfile` mit `check` | `just check` |
| `Taskfile.yml`/`.yaml` oder `taskfile.yml`/`.yaml` mit `check` | `task check` |
| `build.gradle` / `build.gradle.kts` | `gradle check` |
| `pom.xml` | `mvn test` |
| `CMakeLists.txt` mit `build/CMakeCache.txt` | `cmake --build build` |

Jeder Eintrag hat `label`, `program`, `args`, `available`; `--run` fügt `ran`,
`success` und, wenn nicht leer, `stderr` hinzu. JSON-Form: `{"commands": [...]}`.
Exit `0` beim Reporting oder wenn alle ausgeführten Befehle erfolgreich sind;
`2` wenn `--run` einen Fehler hat.

### `tree`

```text
xfetch dev tree [path] [--limit N] [--hidden] [--dirs-only] [--size] [--metadata] [--stats] [--glyphs|--no-glyphs|--ascii] [--json]
```

| Option | Standard | Verhalten |
| --- | --- | --- |
| `[path]` | Projekt-Root | Zu scannendes Verzeichnis; fehlender Pfad oder Nicht-Verzeichnis endet mit `2` |
| `--limit N` | `500` | Begrenzt Einträge (max. 1000); kein Tiefen-Flag, rekursive Sicherheitstiefe 64 |
| `--hidden`, `-a` | aus | Schließt Punktnamen und Plattform-Hidden-Flags ein |
| `--dirs-only`, `-d` | aus | Nur Verzeichnisse |
| `--size` | aus | Datei- und rekursive Verzeichnisgrößen |
| `--metadata` | aus | Portable Metadaten für Root und Einträge (`len`, `readonly`, `modified`, `accessed`, `created`) |
| `--stats` | aus | Summen für Dateien/Verzeichnisse/Symlinks/Bytes |
| `--glyphs` / `--no-glyphs` / `--ascii` | Glyphen an | Unicode-Box-Connectors vs. ASCII |
| `--json` | aus | JSON-Ausgabe |

Einträge werden nach Namen sortiert; schwere Projektverzeichnisse (`.git`,
`target`, `node_modules`, ...) werden immer übersprungen; Symlinks zeigen
`name -> target` und werden nicht verfolgt. Nicht-fatale Traversal-Fehler
erscheinen in JSON und einem Textblock `errors:`. JSON-Schlüssel: `path`,
`entries`, `truncated`, `tree[]` (`name`, `path`, `kind`, `children[]`,
optional `size`, `target`, `metadata`), `errors[]` (`path`, `kind`, `message`),
optional `stats` (`files`, `directories`, `symlinks`, `bytes`) und `metadata`.
Scan, Metadaten, Stats, Baummodell und Text-Rendering werden an `dirrs`
delegiert.

## JSON-Ausgabekonventionen

Strukturierte Befehle geben ein JSON-Objekt mit stabilen Schlüsseln und ohne
Fortschrittsausgabe auf stdout aus. Diagnostik geht nach stderr, sodass stdout
direkt an `jq` gepiped werden kann. Beispiel-Validierungsbericht:

```json
{
  "path": "README.md",
  "format": "md",
  "valid": false,
  "errors": ["line 2: unclosed fenced code block"]
}
```

`tools`-JSON ist nach Toolname verschlüsselt; fehlende Tools verwenden `null`.
`summary` liefert ein Objekt mit `project` und `tools` (und optional `lines`).

## Hooks

`dev` bewirbt einen Hook, `post_render`. Wenn er in der `layers`-Konfiguration
aktiviert ist, hängt der Hook zwei Zeilen an den gerenderten Inhalt an:
`code: <N>` und `comments: <N>`, aggregiert mit demselben `review lines --all`
Scan am `cwd` der Anfrage. `pre_fetch` ist ein No-op. Der Hook lässt einen Fetch
nie fehlschlagen; ein unlesbares oder fehlendes Verzeichnis trägt Nullzählungen
bei.

```json
"layers": [
    { "layer": "dev", "hooks": ["post_render"] }
]
```

## Layer-Manifest

`xfetch-layer.json` im Repository-Root:

```json
{
  "manifest_version": 1,
  "name": "dev",
  "version": "0.1.0",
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

Verzeichnisname, Manifestname, Installationsname und Binärname verwenden alle
`dev`: `xfetch-layer-dev`.

## Katalogeintrag

`index.json` enthält genau einen Eintrag:

```json
{
  "schema_version": 1,
  "catalog_version": "0.1.0",
  "entries": [
    {
      "name": "dev",
      "description": "Developer workflow toolkit for xfetch",
      "version": "0.1.0",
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

`path` ist `.`, weil der Repository-Root die Layer-Quelle ist. Generiere ihn
mit:

```bash
python3 scripts/generate_catalog.py
python3 scripts/generate_catalog.py --check
```

`xfetch-artifacts.json` listet die Prebuilt-Binär-URL und den SHA-256 pro Target;
es wird vom Workflow `Native artifacts` auf `main` aktualisiert, nicht von Hand.

## Abhängigkeiten

Produktions- und Release-Builds lösen alle Abhängigkeiten aus crates.io auf:

```toml
[dependencies]
xfetch-layer-api = "0.3.3"
reviewers = "0.1.3"
dirrs = "0.1.1"
```

- `reviewers` ([rscluster/reviewers](https://github.com/rscluster/reviewers))
  besitzt reine Textprüfungen: Format-Validatoren (38 Formate), Link-Extraktion
  und Anker, Zeilenzählung, Imports, JSON-Schema-Instanzvalidierung,
  Changelog-Validierung/-Notizen, EditorConfig-Validierung, Datei-Hygiene,
  Dotenv-Schlüsselextraktion und Semver.
- `dirrs` ([rscluster/dirrs](https://github.com/rscluster/dirrs)) besitzt
  Verzeichnis-Scan, Baummodell, Metadaten, Stats und Text-Rendering.

Während lokaler Multi-Repo-Entwicklung kann eine optionale gitignorierte
`.cargo/config.toml` diese Crates temporär auf Workspace-Checkouts patchen; die
Pfade hängen vom Layout ab. Commite keine lokalen Pfad-Overrides: Produktion, CI
und Katalog-Releases müssen die crates.io-Versionen verwenden.

## Validierung und lokale Installation

```bash
bash scripts/ci.sh
```

CI führt aus:

```bash
cargo fmt --all -- --check
cargo clippy --all-targets -- -D warnings
cargo test
python3 scripts/generate_catalog.py --check
python3 -m json.tool index.json
# Schema-/Kind-/Artifacts-Prüfungen von xfetch-artifacts.json
cargo audit   # wenn cargo-audit installiert ist
```

Lokale Installation nutzt den Working Tree:

```bash
cargo build
xfetch layer install .
xfetch dev summary
```

Eine Kataloginstallation per Name nutzt den committeten Repository-Inhalt (und
ein veröffentlichtes Prebuilt-Binary, wenn verfügbar); `--source` baut aus dem
Quellcode. `XFETCH_LAYER_REPO` und `XFETCH_LAYER_INDEX` können für Tests auf
einen Fork oder lokalen Katalog zeigen.

## Ein Feature hinzufügen

1. Erstelle `src/features/<name>/mod.rs` mit seiner `Feature`-Implementierung
   und `static FEATURE`, plus `help.rs` und bei Bedarf einer benachbarten
   `tests.rs`. Jeder Unterbefehl bekommt einen eigenen Ordner mit `mod.rs`,
   `help.rs` und optionaler `tests.rs`.
2. Füge `<name>` zu `declare_features!` in `src/features/mod.rs` hinzu.
3. Füge Feature-Referenzdokus in beiden Sprachen unter
   `docs/en/features/<name>.md` und `docs/es/features/<name>.md` hinzu und
   verlinke sie aus `README.md`, `docs/README.md` und den Struktur-Guides.
4. Füge Tests hinzu und führe `bash scripts/ci.sh` aus.

Editiere für ein normales Befehls-Feature nicht `src/main.rs`,
`src/features/layer.rs` oder `src/features/registry.rs`. Füge keinen
Katalogeintrag hinzu und splitte das Feature nicht in ein anderes Repository,
solange es ein Entwickler-Feature bleibt. Feature-Verträge: `--help` auf jeder
Ebene akzeptieren, `--json` unterstützen, stdout für Ergebnisse und stderr für
Diagnostik behalten, Exit `2` bei Validierungsfehlern liefern, Lesezugriffe und
Subprozessausgabe begrenzen, Netzwerk vermeiden und nie Secrets ausgeben (auch
keine `.env`-Werte).

## Tests und Release

- Unit-Tests liegen in benachbarten `tests.rs`-Dateien und decken
  Feature-Orchestrierung, Validatoren, Hilfe-Hierarchie, Aliase,
  Verzeichnis-Traversal, `--all`, `--line`, Zeilenzählung, Imports, Env-Key-Diff,
  Tree-Ausgabe und Katalog-Parität ab.
- `.github/workflows/ci.yml` führt die lokale CI unter Linux aus, baut
  `--release` bei Pushes auf `main` und erstellt Tag/Release `vX.Y.Z`, wenn die
  Version neu ist. `.github/workflows/security.yml` führt `cargo audit` aus.
- `.github/workflows/native-artifacts.yml` baut rohe Binärdateien für
  `aarch64-apple-darwin`, `aarch64-unknown-linux-gnu`, `x86_64-apple-darwin`,
  `x86_64-pc-windows-msvc` und `x86_64-unknown-linux-gnu`, veröffentlicht sie
  als Release-Assets `xfetch-layer-dev-<target>` und aktualisiert
  `xfetch-artifacts.json` mit URLs und SHA-256-Digests.
- Release-Checkliste: `Cargo.toml` und `xfetch-layer.json` bumpen;
  `CHANGELOG.md` aktualisieren; `index.json` neu generieren; `scripts/ci.sh` und
  `xfetch dev release check`/`semver` ausführen; committen und auf `main`
  pushen/mergen; `xfetch git release <version>` prüfen; die `dev`-Route in
  `xfetch-layers/catalog` bestätigen.
- Versionierung: Semver; neues Feature/Befehl erhöht Minor, Fixes erhöhen Patch;
  `sdk_version` `0.3.3` und `min_xfetch_version` `1.0.5` exakt halten;
  veröffentliche denselben Layer mit neuer Version, nie einen neuen
  Katalogeintrag.

## Grenzen und Kandidaten

- `git`: Git-Zustandsinspektion und Git-spezifische Prüfungen (Release-Sauberkeit,
  Tags, Konflikte, Historie, Ignore-Regeln) leben im separaten `git`-Layer;
  weder `dev` noch `reviewers` führen sie aus.
- `security`: Inventarsammlung, OpenSSH-Signierung/-Verifikation,
  Report-Vergleich, Datei-Metadaten, Hashing, Manifest-Erzeugung, Secret-Scanning
  und SSH-Key-Handling leben im `security`-Layer. `dev` darf auf Dateien zeigen,
  aber keine Secrets exponieren, keine Artefakte hashen oder signieren und keine
  Security-Metadaten berichten.
- `net`: lokale Netzwerküberwachung lebt im separaten `net`-Layer.
- Verbleibende Read-only-/Offline-Kandidaten (nicht implementiert): `xfetch dev
  project tasks` (Package/Make/just/Task/Cargo-Aufgabeninventar), `xfetch dev
  tools doctor` (CI-Anforderungen vs. installierte Tools), `xfetch dev project
  ports` (Container-`EXPOSE`/Compose-Ports) und `xfetch dev ci explain`
  (Workflow-Jobs, Matrix und Trigger). Früher gelistete Kandidaten wie env,
  scripts, languages, hygiene, release notes und tree sind inzwischen
  implementiert.
