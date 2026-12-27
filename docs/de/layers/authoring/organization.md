# Organisation und Dokumentation

## Die Frage

Das Layer-Ökosystem lebt in `github.com/xfetch-layers` als separate Repositories,
gruppiert nach Operationstyp: `dev`, `git`, `security`, `net` und `wasm`. Wo
soll die gemeinsame Dokumentation leben?

Betrachtete Optionen:

1. `github.com/xfetch-layers/docs` (eigenes Repository).
2. `github.com/xfetch-layers/handbook`.
3. `github.com/xfetch-cli/layers` (Core-Org).
4. Nur in jedem Layer-Repository.
5. In `xfetch-cli/xfetch/docs`.
6. In `xfetch-cli/api/docs`.

## Entscheidung

**`github.com/xfetch-layers/docs`** ist das gemeinsame Nutzer- und
Autorendokumentations-Repository.

Warum:

- Die Dokumentation handelt vom Layer-Ökosystem, nicht von der Core-Binärdatei.
- Layer-Maintainer leben in der `xfetch-layers`-Org und besitzen die Docs.
- Docs evolvieren mit den Layer-Repositories ohne den Core-Release-Zug zu folgen.
- Das Org-Profil verlinkt auf eine stabile URL:
  `https://github.com/xfetch-layers/docs`.
- GitHub Pages kann sie als `https://xfetch-layers.github.io/docs/` oder später
  unter einer eigenen Domain veröffentlichen.
- Der Wire-Vertrag bleibt in `xfetch-cli/api`; die Docs fassen ihn zusammen und
  verlinken darauf, statt kanonische Rust-Typen zu duplizieren.

Der lokale `xfetch-layers/docs`-Checkout ist eine Authoring-Kopie mit englischen
und spanischen Guides. Implementierungen, Manifeste, Indizes und Feature-
Referenzen leben in jedem Layer-Repository. Die Dokumentation des zentralen
Routing-Katalogs (`xfetch-layers/catalog/docs/{en,es}/discovery-structure.md`)
ist die aktuellste Routing-Referenz; die xfetch-Website spiegelt die kuratierte
Layer-Dokumentation unter `docs/{en,es,de}/layers/`.

## Was lebt wo

| Inhalt | Owner | Repository |
| --- | --- | --- |
| Wire-Protokoll, WIT, SDK-Crate | Core-/API-Maintainer | `xfetch-cli/api` |
| Core-Dispatch, Hooks, Install-/Prebuilt-Richtlinie | Core-Maintainer | `xfetch-cli/xfetch` |
| Nutzer- und Autorendokumentation für Layer | Layer-Maintainer | `xfetch-layers/docs` |
| Layer-Code, Manifeste und Feature-Docs | Layer-Maintainer | `xfetch-layers/dev`, `security`, `git`, `net`, `wasm` |
| Routing-Katalog und Validator | Katalog-Maintainer | `xfetch-layers/catalog` |
| Org-Profil und Community-Dateien | Org-Maintainer | `xfetch-layers/.github` |
| Kurzer Einstiegspunkt | Core-Maintainer | `xfetch-cli/xfetch/docs/en/guides/LAYERS.md` |
| Website-Layer-Docs | Web-Maintainer | `xfetch-cli/web/docs/{en,es,de}/layers/` |

Diese Aufteilung vermeidet doppelte Protokolle in mehreren Repos und PRs gegen
das Core-Repo für Dokumentation.

## Repository-Karte

```text
xfetch-layers/
├── .github/
│   ├── profile/README.md
│   ├── ISSUE_TEMPLATE/
│   └── ...
├── docs/
│   ├── README.md
│   ├── en/ (01-overview.md … 09-quick-reference.md)
│   └── es/ (01-vision-general.md … 09-referencia-rapida.md)
├── catalog/
│   ├── index.json
│   ├── README.md
│   ├── docs/{en,es}/discovery-structure.md
│   ├── scripts/{validate.py,ci.sh}
│   └── CHANGELOG.md
├── dev/          ein nativer Layer + index.json + xfetch-artifacts.json
├── git/          ein nativer Layer + index.json
├── security/     ein nativer Layer + index.json
├── net/          ein nativer Layer + index.json + xfetch-artifacts.json
├── wasm/         ein nativer Layer + index.json + xfetch-artifacts.json + Crate
└── sysops/       zukünftiges Beispiel-Layer-Repository
```

Aktuelle offizielle Layer-Repositories:

- `xfetch-layers/dev`: `dev`-Layer mit `project`, `tools`, `review`, `release`,
  `summary`, `check`, `tree`; veröffentlicht Prebuilt-Binärdateien für fünf
  Targets;
- `xfetch-layers/git`: `git`-Layer (Version 0.2.0) mit Gruppen state, history,
  workflow, hygiene, workspace und `repo`;
- `xfetch-layers/security`: `security`-Layer mit offline `inventory` und
  Datei-`metadata`-Features;
- `xfetch-layers/net`: `net`-Layer mit zwölf lokalen Netzwerküberwachungs-Features,
  nutzt `rscluster/netsrs`; Prebuilt-Veröffentlichung während Beta deaktiviert;
- `xfetch-layers/wasm`: `wasm`-Layer plus publizierbares Crate `xfetch-layer-wasm`
  (Bibliothek `xfetch_wasm_runtime`), das den optionalen Wasm-Gast-Runtime-Layer
  und das `xfetch-runtime/1`-Provider-Protokoll bereitstellt.

`sysops`, `cloud` und `ai` sind Beispiele möglicher zukünftiger Layer-Repositories,
keine aktuellen Routen.

### `xfetch-layers/docs`

Zweck:

- Autor- und Nutzer-Guides für das Layer-Modell;
- Protokollzusammenfassung und Hook-Guide;
- Native- und Wasm-Authoring-Tutorials;
- Katalog- und Multi-Repo-Guide;
- Security-, Test- und Release-Guide;
- Fehlerbehebung und Schnellreferenz.

Das Docs-Repo enthält englische und spanische Guides unter `en/` und `es/`,
nummeriert 01–09 (Überblick, Architektur und Vertrag, native Layer, Wasm-Layer,
Installation/Kataloge/Multi-Repo, Security/Tests/Release, Fehlerbehebung,
Organisation/Docs, Schnellreferenz). Jeder Guide spiegelt sein Gegenstück in der
anderen Sprache. Interne Entscheidungsrecords sind nicht Teil der öffentlichen
Docs.

### Layer-Repositories und ihre Docs

Jedes Layer-Repository ist ein vollständiges, eigenständiges Projekt mit:

- `Cargo.toml`, `Cargo.lock`, `xfetch-layer.json`, `index.json`, `README.md`,
  `CHANGELOG.md`, Lizenz und Security-Policy;
- optionaler `xfetch-artifacts.json` für vorgebaute native Binärdateien (Root-Pfad);
- `scripts/` und `.github/workflows/` für Kataloggenerierung, CI, Security-Audit
  und Artefakt-/Release-Automation, wie im jeweiligen Repo genutzt (z. B. bringt
  `dev` `generate_catalog.py`, `ci.sh`, `native-artifacts.sh`, `ci.yml`,
  `security.yml` und `native-artifacts.yml` mit; `security` dokumentiert seinen
  eigenen CI-/Release-Flow);
- `src/main.rs` und `src/features/`-Module;
- `docs/README.md` plus gespiegelte `docs/en/`- und `docs/es/`-Guides,
  `structure.md`/`estructura.md`, Feature-Referenzen wo vorhanden
  (`features/<feature>.md` in dev/git/net; Feature-READMEs unter
  `src/features/<feature>/README.md` in security), und `structure/`-Kapitel
  (wasm behält `docs/WASM.md` und ein Struktur-README).

Feature-Dokumentation ist pro Feature pro Sprache, wo der Baum aufgeteilt ist
(`docs/en/features/<feature>.md` und `docs/es/features/<feature>.md` in dev, git
und net). Layer-Repositories kopieren die zentralen Protokolldocs nicht; sie
verlinken auf das Docs-Repo und `xfetch-cli/api` und halten ihre eigene
Befehlsmorphologie und Verträge.

### `xfetch-layers/catalog`

Zweck:

- die geordneten Layer-Routen halten, mit `dev` zuerst, dann `security` (10),
  `git` (20), `net` (30), `wasm` (40);
- jede Route auf die Raw-URL der `index.json` eines Layer-Repositories zeigen;
- Routenreihenfolge, Namen und Schema validieren;
- Duplikate und Built-in-Kollisionen ablehnen;
- die Discovery-URL des Cores bereitstellen
  (`https://raw.githubusercontent.com/xfetch-layers/catalog/main/index.json`).

Der Katalog dupliziert keine Layer-Einträge; jedes Layer-Repository
veröffentlicht seine eigene `index.json`. `catalog_version` `0.2.0` ändert sich
nur bei strukturellen Änderungen am Routing-Repository, nicht beim Hinzufügen
einer Route.

### `xfetch-layers/.github`

Zweck:

- Org-Profil;
- Issue- und PR-Templates;
- Community-Health-Dateien;
- Links zu `docs`, `catalog` und den Layer-Repositories.

Lege hier keine langen Docs ab; `.github` ist ein Einstiegspunkt, keine
Dokumentationsseite.

## Warum nicht `xfetch-cli/layers`

Ein `xfetch-cli/layers`-Repo würde zwei Ownership-Modelle mischen:
Core-Maintainer besitzen den Core-Release-Zug, Layer-Maintainer die Layer-Repos.
Es würde auch Mehrdeutigkeit mit `xfetch-cli/api` und `xfetch-cli/xfetch`
schaffen. Nutze es nur als temporären Pointer auf `xfetch-layers/docs`, nie als
kanonisches Zuhause.

## Warum ein Layer pro Repository

Ein Repository pro Layer:

- gibt jedem Layer klare Ownership und Release-Kadenz;
- mappt eine Route auf ein Manifest und einen Katalogeintrag;
- hält CI und Release auf den Layer fokussiert;
- lässt Features Code und Tests innerhalb des Layers teilen;
- vermeidet ein Monorepo, in dem ein kaputter Layer unabhängige Layer blockiert.

Features gehören in den Layer. Teilt eine Gruppe von Features Zweck, Versionierung
oder Vertrauensgrenze nicht mehr, kann sie ein separates Layer-Repository werden
(`git` wurde aus `dev` herausgelöst; `net` und `wasm` sind separate Repos).

## Warum nicht nur READMEs pro Repo

READMEs pro Repo sind nötig, aber unzureichend:

- jedes Repo würde das Protokoll duplizieren;
- der Vertrag würde driften;
- Nutzer hätten keinen Ort, um das Modell zu lernen;
- Security- und Release-Richtlinien würden auseinanderlaufen.

## Dokumentationsregeln

- Englisch, Spanisch und der deutsche Website-Spiegel werden für Layer-Docs
  synchron gehalten; Layer-Repositories spiegeln en/es-Feature- und
  Struktur-Docs.
- Der kanonische Wire-Vertrag ist `xfetch-cli/api`; verlinke darauf.
- Kanonisches Core-Verhalten ist `xfetch-cli/xfetch`; verlinke darauf.
- Die Routing-Katalog-Dokumentation ist die aktuellste Quelle für
  Katalogstruktur/-routen; gleiche ältere Authoring-Kopien damit ab.
- Jedes Codebeispiel muss kompilieren oder klar als Pseudocode markiert sein.
- Beschreibe keine Features, die die Implementierung nicht hat.
- Markiere zukünftige Arbeit ausdrücklich.
- Veröffentliche keine internen Entscheidungsrecords im öffentlichen Docs-Repo.
- Keine Emojis in Source, Docs oder generiertem Kontext.
- Keine Credentials, Tokens oder privaten Pfade in Beispielen.

## Dokumentations-Lebenszyklus

1. Core-Vertragsänderungen landen in `xfetch-cli/api`.
2. Core-Verhaltensänderungen landen in `xfetch-cli/xfetch`.
3. Layer-Repo-Docs und README werden mit dem Layer-Release aktualisiert.
4. Gemeinsame Docs werden in `xfetch-layers/docs` und im Website-Spiegel
   aktualisiert.
5. Der Routing-Katalog ändert sich nur bei Layer-Routen oder Routing-Mechanik;
   Layer-Index-Einträge werden beim Release aktualisiert.

Dokumentation ist Teil des Vertrags. Ein Layer-Release, das nutzersichtbares
Verhalten ohne Docs ändert, ist unvollständig.

## Aktueller Stand und verbleibende Arbeit

Abgeschlossen:

- `xfetch-layers/docs`, `.github`, `catalog` mit Validator und fünf aktiven
  Routen;
- Layer-Repositories `dev`, `git`, `security`, `net` und `wasm`, jeweils mit
  Manifest, generierter `index.json`, README, zweisprachigen Docs und CI;
- Wasm-Runtime in den `wasm`-Layer extrahiert mit Provider-Protokoll, Bibliothek
  und Prebuilt-Artefakten; der Core behält nur den generischen Runtime-Seam;
- vorgebaute native Artefakte für `dev` und `wasm` (und deaktivierter Beta-
  Workflow für `net`) mit SHA-256-Sidecars und Install/Update-Richtlinie;
- Feature-Docs unter `docs/{en,es}/features/` in jedem Layer-Repo.

Optionale verbleibende Arbeit:

- generische `xfetch schema <layer>`-Delegation;
- dynamische Layer-Auflistung in `xfetch --help`, Completionen und Man-Page;
- Online-Routen-Health-Checks in CI;
- mehrere Routing-Katalogquellen / Katalog-von-Katalogen;
- Prebuilt-Artefakt-Veröffentlichung für `net` nach Beta aktivieren.

## Entscheidungszusammenfassung

| Entscheidung | Empfehlung |
| --- | --- |
| Kanonisches gemeinsames Docs-Repo | `xfetch-layers/docs` |
| Repo-Name | `docs` |
| Vertrags-Repo | `xfetch-cli/api` |
| Core-Verhaltensdocs | `xfetch-cli/xfetch` |
| Layer-Code | Layer-Repos in `xfetch-layers` |
| Katalog | `xfetch-layers/catalog` |
| Org-Profil | `xfetch-layers/.github` |
| Repo pro Layer | Ja, ein Layer pro Repository mit Feature-Modulen |
| `xfetch-cli/layers` | Nein, außer als Pointer |
| Sprachen | Englisch und Spanisch (Website zusätzlich Deutsch) |
| Generierte Site | GitHub Pages aus `docs` |
