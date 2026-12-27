# Struktur des Git-Layers

## Ein Repository, ein Layer

`xfetch-layers/git` veröffentlicht **einen Layer** namens `git`. Er wird einmal
aus dem Routing-Katalog installiert:

```bash
xfetch layer install git
```

und stellt den Top-Level-Befehl bereit:

```bash
xfetch git [status|branch|tags|release|conflicts|since|stash|changelog|diffstat|contributors|commit|hooks|tracked-ignored|ignore|large|binary|worktrees|submodules|repo]
```

Repository, Layer und Befehl teilen den Namen `git`:

- Repository: `xfetch-layers/git`
- Layer-Name: `git`
- Installierte Binärdatei: `xfetch-layer-git`
- Befehl: `xfetch git ...`

Der Core löst das erste Top-Level-Token als Layer-Namen auf, daher kann ein
Layer nur einen Top-Level-Befehl anbieten. `xfetch git` existiert, weil dieses
Repository einen Layer namens `git` ausliefert, nicht weil ein `dev`-Layer
umbenannt wurde. Ein Repository ohne vorveröffentlichtes Binary baut bei der
Kataloginstallation aus dem committeten Quellcode; `--source` erzwingt einen
Source-Build, oder ein verifiziertes Release-Archiv kann manuell installiert
werden.

## Warum dieses Modell

- Eine Installation, ein Update, eine Version für die Git-Oberfläche.
- Kein `dev`-Präfix bei jedem Aufruf.
- Unabhängiger Katalogeintrag und Release-Zug.
- Gemeinsame JSON-, Hilfe- und Testlogik in einem Crate.
- Der Layer kann seine Git-Unterbefehle erweitern, ohne den Core zu ändern.

## Architektur und Designmuster

Das Crate ist ein kleiner **feature-first modularer Monolith**. Die Git-Domäne
ist ein vertikaler Slice unter `src/features/git/`, aufgeteilt nach
Verantwortung:

1. **Modul-Fassade.** `git/mod.rs` verdrahtet das `GitFeature`, den
   Usage-String und den Befehls-Re-Export. `dispatch.rs` routet Unterbefehle,
   `metadata.rs` besitzt Hilfe und Befehlsmetadaten, und `classify.rs` hält den
   gemeinsamen Conventional-Commit-Klassifizierer. Submodule bleiben privat,
   sodass Refactorings lokal bleiben.
2. **Eine Verantwortung pro Befehl.** `context/` besitzt den begrenzten
   Git-Runner und das Repository-Modell; die Befehlsgruppen (`state/`,
   `history/`, `workflow/`, `hygiene/`, `workspace/`, `remote/`) halten eine
   Datei pro Befehl plus eine dünne `mod.rs`-Fassade. Gemeinsame Helfer leben in
   `util/` (`format`, `fs`, `semver`).
3. **Command-Muster.** `GitFeature` implementiert das interne Trait `Feature`
   (`name`, `summary`, `run`, `describe`) und stellt ein `static FEATURE`
   bereit. Der Layer-Runner liest `LayerRequest`, behandelt
   `command`/`describe`/Hooks und delegiert an das Feature.
4. **Sammeln → Modell → Rendern.** Befehle führen begrenzte `git`-Subprozesse
   aus, bauen ein kleines JSON-Modell und rendern Text- oder `--json`-Ausgabe.
   Parser und Validatoren sind von IO getrennt.

Konventionen:

- Tests liegen neben dem Modul, das sie testen, in `#[cfg(test)] mod tests`.
- Limits und Konstanten leben in dem Modul, das sie besitzt.
- `main.rs`, `layer.rs` und `feature.rs` bleiben dünn.
- `git/mod.rs` bleibt dünn; `dispatch.rs` und `metadata.rs` besitzen Routing und
  Hilfe.
- `util/` ist nach Belangen aufgeteilt (`format`, `fs`, `semver`) und über eine
  Fassade re-exportiert.
- Code bleibt frei von Markdown: Dokumentation lebt unter `docs/`.

Es ist ein **feature-first modularer Monolith mit Modul-Fassaden und explizitem
Befehls-Dispatch**, mit der Feature-Dokumentation in einem getrennten Docs-Baum.

## Repository-Layout

```text
git/
├── Cargo.toml, Cargo.lock
├── xfetch-layer.json
├── index.json
├── README.md, CHANGELOG.md, LICENSE, SECURITY.md
├── .github/
│   ├── dependabot.yml
│   └── workflows/{ci.yml,release.yml}
├── scripts/{generate_catalog.py,ci.sh}
├── docs/
│   ├── README.md
│   ├── en/ (Guides, structure.md, features/git.md, structure/*.md)
│   └── es/ (Guides, estructura.md, features/git.md, structure/*.md)
└── src/
    ├── main.rs
    └── features/
        ├── mod.rs, feature.rs, layer.rs
        ├── util/{format,fs,semver}.rs
        └── git/
            ├── mod.rs, dispatch.rs, metadata.rs, classify.rs
            ├── context/{git,status,info,refs}.rs
            ├── state/{status,branch,tags,release,conflicts}.rs
            ├── history/{since,stash,changelog,diffstat,contributors,shortlog}.rs
            ├── workflow/{commit,validate,hooks}.rs
            ├── hygiene/{tracked_ignored,ignore,large,binary,sniff}.rs
            ├── workspace/{worktrees,submodules}.rs
            └── remote/repo/{mod,args,config,fetch,logo,model,parse,render}.rs + logos/*.txt
```

## Befehlsreferenz

Dispatch und gemeinsames Verhalten:

- Ohne Unterbefehl läuft `status`.
- Beginnt das erste Argument mit `-`, wird es an `status` weitergegeben, sodass
  `xfetch git --json` und `xfetch git --short` funktionieren.
- `xfetch git --help` (`-h`, `help`) gibt die Feature-Hilfe aus; jeder Befehl
  besitzt seine eigene `--help`.
- Jeder Befehl akzeptiert `--json` und `-h`/`--help`. Numerische Optionen
  akzeptieren auch `--flag=value`, wo dokumentiert (`--since=`, `--limit=`,
  `--threshold=`, `--gap=`, `--width=`).
- Unbekannte Optionen, zusätzliche Positionsargumente und ungültige Zahlen
  enden mit `2`.
- Befehle führen `git` lokal aus dem Working Directory der Layer-Anfrage (`cwd`)
  aus.
- Der Layer ist read-only: keine Commits, Hook-Installation, Fetches, Checkouts,
  Diff-Ausgaben oder Repository-Schreibvorgänge. Alle Befehle sind offline außer
  `repo`, das read-only GitHub-API-Anfragen stellt.
- Ergebnisse gehen nach stdout; Diagnostik nach stderr. Exit `0` ist Erfolg
  (auch bei leeren Ergebnismengen); `2` ist ungültige Nutzung oder
  Validierungsfehler. Fehlender Upstream oder nicht verfügbare Daten sind `none`
  im Text und `null` in JSON. Die Ausgabe ist begrenzt, lange Listen gedeckelt.

| Befehl | Optionen | JSON-Schlüssel |
| --- | --- | --- |
| `status` | `--json`, `--short` | `repo`, `root`, `branch`, `commit`, `subject`, `dirty`, `staged`, `modified`, `untracked`, `conflicted`, `upstream`, `ahead`, `behind` |
| `branch` | `--json` | `current`, `default`, `count`, `branches[]` (`name`, `current`, `default`, `upstream`, `ahead`, `behind`, `merged`, `stale`, `last_commit_unix`) |
| `tags` | `--json` | `count`, `latest`, `commits_since_latest`, `tags[]` (`name`, `commit`, `created_unix`, `semver`) |
| `release <version>` | `--json` | `version`, `valid`, `clean`, `tag`, `checks[]` (`check`, `status`, `detail`) |
| `conflicts` | `--json` | `count`, `files[]` |
| `since [ref]` | `--json` | `from`, `range`, `commits`, `files_changed`, `authors[]` (`commits`, `author`) |
| `stash` | `--json` | `count`, `entries[]` (`ref`, `message`, `date`) |
| `changelog` | `--since <ref>` (oder Positions-Ref), `--json` | `from`, `range`, `commits`, `groups` (Objekt nach Typ; Einträge mit `hash`, `subject`, `author`) |
| `diffstat [ref]` | `--limit N` (Standard 20, Clamp 1..=500), `--json` | `range`, `files_changed`, `additions`, `deletions`, `binary`, `files[]` (`path`, `additions`, `deletions`, `binary`) |
| `contributors` | `--since <ref>`, `--limit N` (Standard 20, Clamp 1..=500), `--json` | `range`, `count`, `authors[]` (`commits`, `author`) |
| `commit <message>...` | `--free`, `--json` | `valid`, `message`, `errors[]` |
| `hooks` | `--json` | `hooks_dir`, `custom_hooks_path`, `installed`, `available`, `hooks[]` (`name`, `installed`, `executable`, `sample`) |
| `tracked-ignored` | `--json` | `count`, `files[]` |
| `ignore <path>...` | `--json`, `--` | `checked`, `ignored`, `entries[]` (`path`, `ignored`, `rule`) |
| `large` | `--limit N` (Standard 20), `--threshold <KiB>` (Standard 512), `--json` | `tracked_files`, `threshold_bytes`, `total_bytes`, `files[]` (`path`, `size_bytes`) |
| `binary` | `--limit N` (Standard 50), `--json` | `count`, `scanned`, `files[]` (`path`, `size_bytes`) |
| `worktrees` | `--json` | `count`, `worktrees[]` (`path`, `head`, `branch`, `bare`, `detached`, `locked`, `lock_reason`, `prunable`) |
| `submodules` | `--json` | `count`, `submodules[]` (`path`, `commit`, `state`, `describe`) |
| `repo <owner/repo|url>` | `--json`, `--logo`/`--no-logo`, `--glyphs`/`--no-glyphs`, `--gap N`, `--width N` | `repo`, `author`, `languages[]`, `stars`, `forks`, `watchers`, `open_issues`, `license`, `updated`, `url`, `description` |

### Verhaltensdetails

- **`status`**: ermittelt Repo-Root (`git rev-parse --show-toplevel`), Branch,
  letzten Commit/Betreff, Porcelain-Zähler, Upstream und Ahead/Behind. Endet
  außerhalb eines Git-Repositories mit Exit `2`. `--short` gibt
  `repo@branch commit* upstream +ahead -behind` aus (`*` markiert dirty; Upstream
  fehlt, wenn keiner existiert).
- **`branch`**: listet bis zu 200 lokale Branches; Default-Branch kommt aus
  `refs/remotes/origin/HEAD`, dann `main`, `master`, aktueller Branch. `merged`
  wird gegen den Default-Branch berechnet; `stale` ist true für nicht-default,
  nicht-aktuelle Branches, deren letzter Commit älter als 30 Tage ist.
  Ahead/Behind wird nur mit Upstream berechnet.
- **`tags`**: bis zu 500 Tags, sortiert nach neuestem Creator-Datum, plus
  letzter Tag und `commits_since_latest` (`<latest>..HEAD` oder `HEAD` ohne
  Tags; `null` wenn nicht berechenbar). Nicht-Semver-Tags erscheinen mit
  `semver: false`.
- **`release <version>`**: prüft, dass `git status --porcelain` leer ist (`git
  clean`) und Tag `v<version>` oder `<version>` existiert (`git tag`). Beide
  Checks nutzen `ok`/`warn`; `valid` verlangt beide. Exit `0` wenn sauber und
  getaggt, sonst `2`. Erstellt nie Tags.
- **`conflicts`**: `git diff --name-only --diff-filter=U -z`, begrenzt auf 500
  Pfade. Leeres Ergebnis ist erfolgreich.
- **`since`**: Default-Referenz ist letzter Tag, dann `HEAD~10`, wenn diese
  Revision existiert, sonst der Root-Commit; Range `<ref>..HEAD`. Ungültige
  Referenzen enden mit `2`; Autoren auf 20 begrenzt.
- **`stash`**: listet `git stash list`-Einträge ohne Diffs; leere oder nicht
  verfügbare Stash-Liste ist erfolgreich.
- **`changelog`**: bis zu 500 Commits im Range; ohne `--since` letzter Tag, dann
  volle Historie (`range: HEAD`). Gruppen: `feat`, `fix`, `docs`, `style`,
  `refactor`, `perf`, `test`, `build`, `ci`, `chore`, `revert` und `other`. Text
  beginnt mit `# Changelog draft` und `Range:`.
- **`diffstat`**: mit Referenz vergleicht `<ref>..HEAD`; ohne Referenz den
  Working Tree gegen `HEAD` (oder leeren Tree, wenn `HEAD` nicht existiert).
  Nutzt `git diff --numstat --no-renames -z`, begrenzt auf 5.000 geparste
  Datensätze, sortiert nach Gesamt-Änderungszeilen absteigend. Binäreinträge
  nutzen `null` für additions/deletions und `binary: true`.
- **`contributors`**: `git shortlog -sn` über `<ref>..HEAD` mit `--since`, sonst
  `HEAD`.
- **`commit`**: verbindet Positionswörter mit einzelnen Leerzeichen; validiert
  den Betreff (nicht leer, max. 72 Zeichen, kein abschließender Punkt) und
  standardmäßig Conventional Commits (`feat`, `fix`, `docs`, `style`, `refactor`,
  `perf`, `test`, `build`, `ci`, `chore`, `revert`; optionaler Scope in
  Kleinbuchstaben; nicht leere Beschreibung). `--free` prüft nur strukturelle
  Regeln. Erstellt nie einen Commit; ungültige Nachrichten enden mit `2`.
- **`hooks`**: prüft die 24 Standard-Hook-Namen im Repo-Hooks-Verzeichnis oder
  `core.hooksPath`; meldet `installed`, `executable` und `sample`
  (`<name>.sample`). Installiert oder verändert nie Hooks.
- **`tracked-ignored`**: `git ls-files -ci --exclude-standard`, begrenzt auf 500
  Dateien.
- **`ignore <path>...`**: 1..=100 Pfade über `git check-ignore -v --non-matching
  -- <paths>`; Exit `1` von `git check-ignore` wird zu leerer Trefferliste mit
  Exit `0`. Nutze `--` für Pfade, die mit `-` beginnen; Optionen stehen vor `--`.
  Deaktiviert Pfad-Quoting (`core.quotepath=false`) und normalisiert
  Windows-Pfadtrenner.
- **`large`**: bis zu 20.000 getrackte Dateien aus `git ls-files -z`; Treffer mit
  Größe >= `threshold * 1024`, sortiert nach Größe absteigend und auf `--limit`
  gekürzt; `total_bytes` summiert alle getrackten Größen. Endet immer mit `0`,
  außer bei ungültiger Nutzung.
- **`binary`**: scannt bis zu 5.000 getrackte Dateien; binär, wenn die Endung
  `png`, `jpg`, `jpeg`, `gif`, `pdf`, `zip`, `gz`, `xz`, `zst`, `bz2`, `7z`,
  `exe`, `dll`, `so`, `dylib`, `wasm`, `class`, `jar`, `ico`, `woff`, `woff2`,
  `ttf`, `otf`, `mp3`, `mp4`, `mov`, `webm` ist, oder wenn die ersten 8.192
  Bytes ein NUL enthalten. `scanned` ist die Zahl der betrachteten Dateien (max.
  5.000).
- **`worktrees`**: `git worktree list --porcelain -z`, max. 100; meldet Path,
  Head, Branch (ohne `refs/heads/`, `null` bei detached), bare, detached,
  locked, lock reason, prunable. Offline; erstellt, sperrt oder entfernt nie
  Worktrees.
- **`submodules`**: `git submodule status`, max. 500; Status-Mapping:
  Leerzeichen=`initialized`, `-`=`uninitialized`, `+`=`modified`,
  `U`=`conflict`, sonst=`unknown`; offline; führt nie `submodule update` aus.
- **`repo`**: akzeptiert `owner/repo`, `https://github.com/owner/repo`,
  `http://github.com/owner/repo` oder `git@github.com:owner/repo.git` (optionales
  `.git` wird entfernt); Owner/Repo-Namen werden validiert (ASCII-Buchstaben,
  Ziffern, `.`, `_`, `-`; kein führendes `-`, `.` oder `..`). Sendet read-only
  HTTPS-Anfragen an `api.github.com/repos/{owner}/{repo}` plus `/languages` mit
  5-Sekunden-Timeout, bis zu 5 Redirects, 256-KiB-Antwortlimit und GitHub-JSON-
  Headern. `GH_TOKEN`/`GITHUB_TOKEN` heben optional das Rate-Limit. Sprachen
  werden nach Bytes absteigend, dann Name sortiert; ein `/languages`-Fehler
  degradiert zu leerer Liste. Text rendert das eingebettete Half-Block-Logo der
  vorherrschenden Sprache (24 Sprachen unter `remote/repo/logos/*.txt`;
  unbekannte Sprachen nutzen ein Fallback-Logo ohne extra Anfragen) neben
  Info-Zeilen. Layout-Optionen: `--logo`/`--no-logo` (`XFETCH_GIT_LOGO`),
  `--glyphs`/`--no-glyphs` (`XFETCH_GIT_GLYPHS`), `--gap N`/`--gap=N` Standard
  12 max. 40 (`XFETCH_GIT_GAP`), `--width N` Standard `COLUMNS` oder 80 mit
  Clamp 40..=400 (`XFETCH_GIT_WIDTH`). Git-artige Env-Booleans akzeptieren
  `1`/`true`/`on`/`yes` und `0`/`false`/`off`/`no`. `--json` ignoriert
  Layout-Optionen.

### Defaults und Limits

| Befehl | Default oder Grenze |
| --- | --- |
| `branch` | Bis 200 lokale Branches; stale nach 30 Tagen |
| `tags` | Bis 500 Tags |
| `release` | Genau eine nicht leere `<version>`; akzeptiert Tag `v<version>` oder `<version>` |
| `conflicts` | Bis 500 Pfade |
| `since` | Letzter Tag, dann `HEAD~10`, wenn vorhanden, sonst Root-Commit; Autoren max. 20 |
| `stash` | Begrenzte Ausgabe |
| `changelog` | Letzter Tag, dann volle Historie; bis 500 Commits |
| `diffstat` | `--limit 20` (Clamp 1..=500); bis 5.000 geparste Datensätze |
| `contributors` | `--limit 20` (Clamp 1..=500) |
| `commit` | Betreff max. 72 Zeichen; kein abschließender Punkt |
| `hooks` | 24 Standard-Hook-Namen |
| `tracked-ignored` | Bis 500 Dateien |
| `ignore` | 1..=100 Pfade |
| `large` | `--limit 20`, `--threshold 512` KiB; bis 20.000 getrackte Dateien |
| `binary` | `--limit 50`; bis 5.000 gescannte Dateien; erste 8.192 Bytes gesnifft |
| `worktrees` | Bis 100 Worktrees |
| `submodules` | Bis 500 Submodule |
| `repo` | 5 s Timeout, 5 Redirects, 256 KiB Body; Gap max. 40; Width 40..=400 |

## JSON-Ausgabe

Alle Befehle emittieren ein JSON-Objekt mit stabilen Schlüsseln. Beispiel:

```json
{
  "repo": "xfetch-layers/git",
  "branch": "main",
  "commit": "abc1234",
  "dirty": false,
  "upstream": "origin/main",
  "ahead": 0,
  "behind": 0
}
```

Diagnostik geht nach stderr, sodass JSON-stdout an `jq` gepiped werden kann.
Fehlender Upstream oder nicht verfügbare Werte sind `null` in JSON und `none` im
Text.

## Manifest und Katalogeintrag

`xfetch-layer.json` im Repository-Root:

```json
{
  "manifest_version": 1,
  "name": "git",
  "version": "0.2.0",
  "description": "Git repository state, history and hygiene for xfetch",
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

`index.json` enthält genau einen Eintrag:

```json
{
  "schema_version": 1,
  "catalog_version": "0.1.0",
  "entries": [
    {
      "name": "git",
      "description": "Git repository state, history and hygiene for xfetch",
      "version": "0.2.0",
      "kind": "layer",
      "runtime": "native",
      "path": ".",
      "install": "git",
      "sdk_version": "0.3.3",
      "min_xfetch_version": "1.0.5"
    }
  ]
}
```

`path` ist `.`, weil der Repository-Root die Layer-Quelle ist; `catalog_version`
ist die Katalogdokumentversion, unabhängig von der Layer-Version `0.2.0`. Die
Layer-Version muss in `Cargo.toml`, `xfetch-layer.json` und `index.json`
(`entries[0].version`) übereinstimmen. Generiere den Index mit:

```bash
python3 scripts/generate_catalog.py
python3 scripts/generate_catalog.py --check
```

## Validierung, Entwicklung und Release

Lokale CI:

```bash
bash scripts/ci.sh
```

Führt `cargo fmt --all -- --check`, `cargo clippy --all-targets -- -D warnings`,
`cargo test`, `python3 scripts/generate_catalog.py --check` und
`python3 -m json.tool index.json` aus.

Lokale Installation nutzt den Working Tree:

```bash
cargo build --release
xfetch layer install .
xfetch git --short
```

Eine Kataloginstallation per Name sieht nur committeten Repository-Inhalt:

```bash
xfetch layer install git
```

Produktions- und Release-Builds hängen von `xfetch-layer-api = "0.3.3"` aus
crates.io ab; lokale Entwicklung kann temporär eine gitignorierte
`.cargo/config.toml` mit Patch auf einen API-Checkout nutzen. CI führt denselben
Patch aus einem benachbarten API-Checkout aus und läuft bei Pushes auf `main`
und PRs auf `main`/`dev`; Dependabot zielt wöchentlich auf `dev`.

Einen Befehl hinzufügen: wähle eine Verantwortungsgruppe unter
`src/features/git/` (`state`, `history`, `workflow`, `hygiene`, `workspace`,
`remote`), nutze den `context`-Runner/Modell wieder, registriere ihn in
`dispatch.rs`, `metadata.rs` und dem Usage-String in `mod.rs`, füge Befehlsdatei
und Tests hinzu, aktualisiere beide Sprachdokus und führe `bash scripts/ci.sh`
aus. Editiere für einen normalen Befehl nicht `main.rs`, `layer.rs` oder
`feature.rs` und füge kein Crate oder keinen Katalogeintrag hinzu.

Release-Checkliste:

1. `version` in `Cargo.toml` und `xfetch-layer.json` bumpen.
2. `index.json` neu generieren.
3. `CHANGELOG.md` aktualisieren.
4. `bash scripts/ci.sh` ausführen.
5. Versions-, Changelog- und Index-Änderungen committen.
6. Den reviewed Commit auf `main` taggen (`vX.Y.Z`) und den manuellen Workflow
   `Build release artifacts` ausführen (`release.yml`, `workflow_dispatch`, nur
   auf `main`). Er validiert, dass Tag, Cargo-, Manifest- und Index-Version
   passen, testet/baut locked dependencies für `x86_64-unknown-linux-gnu`,
   `aarch64-apple-darwin` und `x86_64-pc-windows-msvc` und lädt
   `xfetch-layer-git-vX.Y.Z-<target>.tar.gz` plus `.sha256` als Workflow-
   Artefakte hoch. Es gibt keinen `xfetch-artifacts.json`-Sidecar; hänge Archive
   bei Bedarf manuell an ein GitHub Release an, und Kataloginstallationen bauen
   aus dem Quellcode.
7. Prüfe, dass die Route mit `xfetch layer install git` auflöst, und optional die
   Git-Bereitschaft mit `xfetch git release <version>`.

Versionierung: Semver; neuer Befehl/Verhaltensänderung erhöht Minor, Fixes
erhöhen Patch; `sdk_version` `0.3.3` und `min_xfetch_version` `1.0.5` exakt
halten; nie einen neuen Katalogeintrag für einen Befehl anlegen.

## Grenzen und Kandidaten

- `dev` besitzt Projekt-/Build-/Review-/Versionsprüfungen; `git` besitzt
  Git-Inspektion inklusive Release-Sauberkeit und Tags.
- `security` besitzt Inventar, Hashing, Signierung, Secrets, Datei-Metadaten und
  SSH-Keys; `git` darf keine Secrets lesen oder Security-Metadaten berichten.
- `net` besitzt lokale Netzwerküberwachung.
- Außer der expliziten `repo`-Abfrage bei GitHub nutzt der Layer nie das
  Netzwerk; Remote-Tracking-Daten sind nur das, was das lokale Repository bereits
  enthält.
- Implementierte Befehle schließen `conflicts`, `diffstat`, `contributors`,
  `ignore`, `worktrees`, `submodules`, `release` und `repo` ein. Verbleibende
  Read-only-Kandidaten: `activity` (Commits pro Zeitraum), `hotspots` (am
  häufigsten geänderte Dateien), `lfs` (LFS-Dateien/Pointer offline), `shallow`
  (Shallow-Clone-Status) und `sparse` (Sparse-Checkout-Status).
