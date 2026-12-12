# Struktur des Git-Layers

## Ein Repository, ein Layer

`xfetch-layers/git` veröffentlicht **einen Layer** namens `git`. Er wird einmal
installiert:

```bash
xfetch layer install git --repo https://github.com/xfetch-layers/git.git
```

und stellt den Top-Level-Befehl bereit:

```bash
xfetch git [status|branch|tags|conflicts|since|stash|changelog|diffstat|contributors|commit|hooks|tracked-ignored|ignore|large|binary|worktrees|submodules]
```

Repository, Layer und Befehl teilen den Namen `git`:

- Repository: `xfetch-layers/git`
- Layer-Name: `git`
- Installierte Binärdatei: `xfetch-layer-git`
- Befehl: `xfetch git ...`

Der Core löst das erste Top-Level-Token als Layer-Namen auf, daher kann ein
Layer nur einen Top-Level-Befehl anbieten. `xfetch git` existiert, weil dieses
Repository einen Layer namens `git` ausliefert, nicht weil ein `dev`-Layer
umbenannt wurde.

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

1. **Modul-Fassade.** `git/mod.rs` stellt eine kleine Oberfläche bereit: das
   `GitFeature`, den Usage-String, die Befehlsmetadaten und `execute`.
   Submodule bleiben privat, sodass Refactorings lokal bleiben.
2. **Eine Verantwortung pro Modul.** `context/` besitzt den Git-Runner und das
   Repository-Modell; `state/` besitzt Status/Branch/Tags/Konflikte;
   `history/` besitzt Since/Stash/Changelog/Diffstat/Contributors; `workflow/`
   besitzt Commit/Hooks; `hygiene/` besitzt
   Tracked-Ignored/Ignore/Large/Binary; und `workspace/` besitzt
   Worktrees/Submodule.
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
- `util/` ist nach Belangen aufgeteilt (`fs`, `semver`) und über eine Fassade
  re-exportiert.

## Repository-Layout

```text
git/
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
        ├── util/
        │   ├── mod.rs
        │   ├── fs.rs
        │   └── semver.rs
        └── git/
            ├── mod.rs
            ├── README.md
            ├── context/
            │   ├── mod.rs
            │   ├── git.rs
            │   ├── status.rs
            │   ├── info.rs
            │   └── refs.rs
            ├── state/mod.rs
            ├── history/mod.rs
            ├── workflow/mod.rs
            ├── hygiene/mod.rs
            └── workspace/mod.rs
```

### `src/main.rs`

Der Einstiegspunkt ruft nur `features::run()` auf.

### `src/features/`

- `feature.rs` definiert das interne Trait `Feature`.
- `layer.rs` liest `LayerRequest`, behandelt `command`, `describe`,
  `pre_fetch` und `post_render`, ruft das Git-Feature auf und schreibt eine
  `LayerResponse`.
- `git/mod.rs` dispatcht Unterbefehle und besitzt Feature-Hilfe und
  -Metadaten.
- `util/` hält Pfadauflösungs-, Zeit- und Semver-Helfer.

## Befehlsoberfläche

| Befehl | Zweck |
| --- | --- |
| `xfetch git` / `status` | Repository, Branch, Commit, Status und Upstream |
| `branch` | Lokale Branches mit Upstream, Ahead/Behind und Markern |
| `tags` | Tags, letztes Tag und Commits seitdem |
| `conflicts` | Dateien mit ungelösten Merge-Konflikten |
| `since [ref]` | Commits, Dateien und Autoren seit einer Referenz |
| `stash` | Stash-Einträge |
| `changelog` | Ein Changelog aus Conventional Commits entwerfen |
| `diffstat [ref]` | Geänderte Dateien und Zeilen seit einer Referenz oder dem Arbeitsbaum |
| `contributors` | Top-Autoren nach Commit-Anzahl |
| `commit <msg>` | Eine Commit-Nachricht validieren |
| `hooks` | Git-Hooks und ihr Zustand |
| `tracked-ignored` | Verfolgte Dateien, die `.gitignore` entsprechen |
| `ignore <path>` | Erklären, welche `.gitignore`-Regel auf einen Pfad passt |
| `large` | Größte verfolgte Dateien |
| `binary` | Verfolgte Binärdateien |
| `worktrees` | Worktrees, Branches und Zustand |
| `submodules` | Submodule und ihr Zustand |

Alle Befehle akzeptieren `--json`. Validierungsfehler enden mit Code `2`.

## Befehlsreferenz

Jeder Befehl akzeptiert `-h`/`--help` und `--json`. Befehle führen `git` lokal
aus dem Arbeitsverzeichnis der Layer-Anfrage aus; keiner schreibt ins
Repository, installiert Hooks, ändert die Konfiguration oder verwendet das
Netzwerk. Lange Listen sind begrenzt. Fehlende Upstream-Daten sind `none` im
Text und `null` in JSON.

| Befehl | Optionen | JSON-Schlüssel |
| --- | --- | --- |
| `status` | `--json`, `--short` | `repo`, `root`, `branch`, `commit`, `subject`, `dirty`, `staged`, `modified`, `untracked`, `conflicted`, `upstream`, `ahead`, `behind` |
| `branch` | `--json` | `current`, `default`, `count`, `branches[]` (`name`, `current`, `default`, `upstream`, `ahead`, `behind`, `merged`, `stale`, `last_commit_unix`) |
| `tags` | `--json` | `count`, `latest`, `commits_since_latest`, `tags[]` (`name`, `commit`, `created_unix`, `semver`) |
| `conflicts` | `--json` | `count`, `files[]` |
| `since [ref]` | `--json` | `from`, `range`, `commits`, `files_changed`, `authors[]` |
| `stash` | `--json` | `count`, `entries[]` (`ref`, `message`, `date`) |
| `changelog` | `--since <ref>`, `--json` | `from`, `range`, `commits`, `groups` (feat, fix, docs, style, refactor, perf, test, build, ci, chore, revert, other) |
| `diffstat [ref]` | `--limit N`, `--json` | `range`, `files_changed`, `additions`, `deletions`, `binary`, `files[]` |
| `contributors` | `--since <ref>`, `--limit N`, `--json` | `range`, `count`, `authors[]` (`author`, `commits`) |
| `commit <message>` | `--free`, `--json` | `valid`, `message`, `errors[]` |
| `hooks` | `--json` | `hooks_dir`, `custom_hooks_path`, `installed`, `available`, `hooks[]` (`name`, `installed`, `executable`, `sample`) |
| `tracked-ignored` | `--json` | `count`, `files[]` |
| `ignore <path>...` | `--json`, `--` | `checked`, `ignored`, `entries[]` (`path`, `ignored`, `rule`) |
| `large` | `--limit N`, `--threshold KiB`, `--json` | `tracked_files`, `threshold_bytes`, `total_bytes`, `files[]` (`path`, `size_bytes`) |
| `binary` | `--limit N`, `--json` | `count`, `scanned`, `files[]` (`path`, `size_bytes`) |
| `worktrees` | `--json` | `count`, `worktrees[]` (`path`, `head`, `branch`, `bare`, `detached`, `locked`, `lock_reason`, `prunable`) |
| `submodules` | `--json` | `count`, `submodules[]` (`path`, `commit`, `state`, `describe`) |

Standardwerte: `since` verwendet das letzte Tag, dann `HEAD~10`; `changelog`
verwendet das letzte Tag, dann die vollständige Historie; `diffstat` vergleicht
gegen `HEAD` oder den Arbeitsbaum, wenn keine Referenz angegeben ist; `large`
zeigt 20 Dateien über 512 KiB; `binary` scannt höchstens 50 Treffer;
`contributors` listet die Top 20 Autoren, sofern `--limit` es nicht ändert.

`commit` validiert standardmäßig Conventional Commits (Typ, optionaler Scope,
Beschreibung, Länge, abschließender Punkt) und `--free` prüft nur die
strukturellen Regeln. `ignore` übergibt Pfade nach `--` wörtlich. `worktrees`
und `submodules` melden den rohen Zustand, ohne das Netzwerk zu berühren oder
etwas auszuchecken.

## Verhalten

- Führt `git` aus dem Arbeitsverzeichnis der Layer-Anfrage aus.
- `status` schlägt außerhalb eines Git-Repositories fehl; Befehle, die nicht
  laufen können, melden ein leeres Ergebnis.
- Schreibgeschützt: keine Commits, Hook-Installation, Netzwerkzugriffe oder
  Diff-Ausgabe.
- Die Ausgabe ist begrenzt; lange Listen sind gekappt.
- Fehlende Upstream-Daten sind `none` im Text und `null` in JSON.

## Kandidaten für Git-Werkzeuge

Die erste Runde ist implementiert: `conflicts`, `diffstat`, `contributors`,
`ignore`, `worktrees` und `submodules`. Verbleibende schreibgeschützte
Ergänzungen, die zu diesem Layer passen und `dev` oder `security` nicht
überlappen:

| Kandidat | Befehl | Hinweise |
| --- | --- | --- |
| Aktivität | `xfetch git activity` | Commit-Anzahlen pro Zeitraum aus der lokalen Historie. |
| Hotspots | `xfetch git hotspots` | Am häufigsten geänderte Dateien. |
| LFS | `xfetch git lfs` | LFS-Dateien und -Pointer, offline. |
| Shallow | `xfetch git shallow` | Zustand eines Shallow-Clones. |
| Sparse Checkout | `xfetch git sparse` | Zustand des Sparse-Checkouts. |

Der `security`-Layer besitzt Inventar, Hashing, Signieren, Secrets,
Datei-Metadaten und SSH-Schlüssel. Dieser Layer darf keine Secrets lesen oder
Sicherheitsmetadaten melden.

## Manifest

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

## Validierung

```bash
bash scripts/ci.sh
```

Das Skript führt `cargo fmt --check`, `cargo clippy --all-targets -D warnings`,
`cargo test`, die Kataloggenerator-Prüfung und eine JSON-Syntaxprüfung aus.
