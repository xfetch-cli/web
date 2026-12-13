# Organisation und Dokumentation

## Die Frage

Layer werden in `github.com/xfetch-layers` als separate Repositories leben,
gruppiert nach Operationstyp, zum Beispiel `dev`, `git`, `security` und
`sysops`.

Wo sollten die gemeinsamen Dokumentationen leben?

Optionen:

1. `github.com/xfetch-layers/docs` (neues Repository).
2. `github.com/xfetch-layers/handbook` (neues Repository).
3. `github.com/xfetch-cli/layers` (neues Repository in der Core-Organisation).
4. Nur innerhalb jedes Layer-Repositories.
5. Innerhalb von `xfetch-cli/xfetch/docs`.
6. Innerhalb von `xfetch-cli/api/docs`.

## Empfehlung

**Erstelle `github.com/xfetch-layers/docs`.**

Repo-Name: `docs`.

Warum:

- Die Dokumentation handelt vom Layer-Ökosystem, nicht von der
  Core-Binärdatei.
- Layer-Maintainer leben in der `xfetch-layers`-Organisation und können die
  Docs besitzen.
- Die Docs können sich mit den Layer-Repositories weiterentwickeln, ohne dem
  Core-Release-Zug zu folgen.
- Das Organisationsprofil kann auf eine stabile URL verlinken:
  `https://github.com/xfetch-layers/docs`.
- GitHub Pages kann sie als `https://xfetch-layers.github.io/docs/` oder
  später unter einer eigenen Domain veröffentlichen.
- Der Wire-Vertrag bleibt in `xfetch-cli/api`; die Docs fassen ihn zusammen
  und verlinken darauf, statt die kanonischen Rust-Typen zu duplizieren.

## Was wo lebt

| Inhalt | Eigentümer | Repository |
| --- | --- | --- |
| Wire-Protokoll, WIT, SDK-Crate | Core-/API-Maintainer | `xfetch-cli/api` |
| Core-Dispatch, Hooks, Installationsverhalten | Core-Maintainer | `xfetch-cli/xfetch` |
| Nutzer- und Autorendokumentation für Layer | Layer-Maintainer | `xfetch-layers/docs` |
| Layer-Code und Kataloge | Layer-Maintainer | `xfetch-layers/dev`, `xfetch-layers/security`, ... |
| Routing-Katalog | Katalog-Maintainer | `xfetch-layers/catalog` |
| Organisationsprofil und Community-Dateien | Org-Maintainer | `xfetch-layers/.github` |
| Kurzer Einstiegspunkt | Core-Maintainer | `xfetch-cli/xfetch/docs/LAYERS.md` |

Diese Aufteilung vermeidet zwei Fehler:

- das Protokoll in mehreren Repositories zu duplizieren;
- Layer-Autoren zu zwingen, für Dokumentation PRs gegen das Core-Repository zu
  öffnen.

## Empfohlener Repository-Satz

```text
xfetch-layers/
├── .github/
│   ├── profile/README.md
│   ├── ISSUE_TEMPLATE/
│   └── ...
├── docs/
│   ├── README.md
│   ├── en/
│   ├── es/
│   └── assets/
├── catalog/
│   ├── index.json
│   ├── scripts/generate_catalog.py
│   └── .github/workflows/
├── dev/
├── git/
├── security/
├── sysops/
└── ...
```

### `xfetch-layers/docs`

Zweck:

- Autorenhandbuch;
- Nutzerhandbuch;
- Protokollzusammenfassung;
- Hook-Handbuch;
- native und Wasm-Tutorials;
- Katalog- und Multi-Repo-Handbuch;
- Sicherheitsrichtlinie;
- Release-Handbuch;
- Fehlerbehebung.

Interne Entscheidungsdokumente sind nicht Teil des öffentlichen
Docs-Repositories. Halte sie im privaten/internen Raum des Teams, getrennt von
den öffentlichen Docs.

Struktur:

```text
docs/
├── README.md
├── en/
│   ├── 01-overview.md
│   ├── 02-architecture-and-contract.md
│   ├── 03-creating-a-native-layer.md
│   ├── 04-creating-a-wasm-layer.md
│   ├── 05-install-catalogs-and-multi-repo.md
│   ├── 06-security-testing-release.md
│   ├── 07-troubleshooting.md
│   ├── 08-organization-and-docs.md
│   └── 09-quick-reference.md
├── es/
│   └── ...
└── assets/
```

### `xfetch-layers/catalog`

Zweck:

- die geordneten Layer-Routen halten, mit `dev` zuerst;
- jede Route auf die `index.json` eines Layer-Repositories verweisen lassen;
- Routenreihenfolge, Namen und Schema validieren;
- Duplikate und Kollisionen mit eingebauten Befehlen ablehnen;
- die Discovery-URL bereitstellen, die der Core verwendet.

Der Core liest jeden Layer-Repository-Index in Routenreihenfolge. Der
Routing-Katalog dupliziert keine Layer-Einträge.

### `xfetch-layers/.github`

Zweck:

- Organisationsprofil;
- Issue- und PR-Vorlagen;
- Community-Health-Dateien;
- Links auf `docs` und `catalog`.

Lege die ausführlichen Docs nicht hier ab. Das `.github`-Repository ist ein
Einstiegspunkt, keine Dokumentationsseite.

### Layer-Repositories

Beispiele:

- `xfetch-layers/dev`;
- `xfetch-layers/security`;
- `xfetch-layers/git`;
- `xfetch-layers/sysops`;
- `xfetch-layers/cloud`;
- `xfetch-layers/ai`.

Jedes Repository liefert normalerweise einen installierbaren Layer mit
mehreren Features aus:

- `xfetch-layer.json` im Root;
- `src/main.rs` und Module unter `src/features/`;
- optionale Wasm-Quellen;
- `index.json` mit einem Eintrag;
- Tests;
- Release-Workflow;
- README und Docs.

## Warum nicht `xfetch-cli/layers`

Ein Repository `xfetch-cli/layers` würde zwei Eigentumsmodelle vermischen:

- Core-Maintainer besitzen den Core-Release-Zug;
- Layer-Maintainer besitzen die Layer-Repositories.

Es würde außerdem Mehrdeutigkeit mit `xfetch-cli/api` und `xfetch-cli/xfetch`
erzeugen. Verwende es nur als temporären Zeiger auf `xfetch-layers/docs`,
niemals als kanonisches Zuhause.

## Warum ein Layer pro Repository

Ein Repository pro Layer:

- gibt jedem Layer klare Eigentümerschaft und Release-Kadenz;
- ordnet eine Route einem Manifest und einem Katalogeintrag zu;
- hält CI und Release auf den Layer beschränkt;
- lässt Features Code und Tests innerhalb des Layers teilen;
- vermeidet ein Monorepo, in dem ein defekter Layer unabhängige Layer
  blockiert.

Features gehören in den Layer. Wenn eine Gruppe von Features aufhört, Zweck,
Versionierung oder Vertrauensgrenze zu teilen, kann sie ein separates
Layer-Repository werden.

## Warum nicht nur READMEs pro Repository

READMEs pro Repository sind erforderlich, aber nicht ausreichend:

- jedes Repository würde das Protokoll duplizieren;
- der Vertrag würde auseinanderdriften;
- Nutzer hätten keinen Ort, um das Modell zu lernen;
- Sicherheits- und Release-Richtlinie würden divergieren.

## Dokumentationsregeln

- Englisch und Spanisch sind erstklassig. Halte beide synchron.
- Der kanonische Wire-Vertrag ist `xfetch-cli/api`; verlinke darauf.
- Das kanonische Core-Verhalten ist `xfetch-cli/xfetch`; verlinke darauf.
- Jedes Codebeispiel muss kompilieren oder klar als Pseudocode gekennzeichnet
  sein.
- Beschreibe keine Features, die die lokale Implementierung nicht hat.
- Kennzeichne zukünftige Arbeit ausdrücklich.
- Veröffentliche keine internen Entscheidungsdokumente im öffentlichen
  Docs-Repository.
- Verwende keine Emojis in Quellcode, Docs oder generiertem Kontext.
- Keine Anmeldedaten, Tokens oder privaten Pfade in Beispielen.

## Dokumentationslebenszyklus

1. Core-Vertragsänderungen landen in `xfetch-cli/api`.
2. Core-Verhaltensänderungen landen in `xfetch-cli/xfetch`.
3. Die Layer-Docs werden in `xfetch-layers/docs` aktualisiert.
4. Layer-READMEs verlinken auf die aktualisierten Docs.
5. Der Routing-Katalog und die Layer-Indizes werden aktualisiert.

Dokumentation ist Teil des Vertrags. Ein Layer-Release, der nutzerseitiges
Verhalten ohne Docs ändert, ist unvollständig.

## Vorgeschlagene nächste Schritte

1. Erstelle `xfetch-layers/docs` mit dieser Struktur.
2. Verschiebe diese Autorenkopie dorthin, wobei Englisch und Spanisch erhalten
   bleiben.
3. Erstelle `xfetch-layers/.github` mit einem Profil, das auf die Docs
   verlinkt.
4. Erstelle `xfetch-layers/catalog`.
5. Erstelle das erste Layer-Repository, zum Beispiel `xfetch-layers/dev`.
6. Füge den Kataloggenerator und CI hinzu.
7. Der Core verwendet bereits standardmäßig den Routing-Katalog und löst
   einzelne Installationen aus gerouteten Einträgen auf. Optionale verbleibende
   Arbeit: generische Schema-Delegation und dynamische Hilfe/Completions.
8. Verschiebe `xfetch/docs/LAYERS.md` zu einem kurzen Zeiger.

## Entscheidungszusammenfassung

| Entscheidung | Empfehlung |
| --- | --- |
| Kanonisches Docs-Repository | `xfetch-layers/docs` |
| Repo-Name | `docs` |
| Vertrags-Repository | `xfetch-cli/api` |
| Dokumentation des Core-Verhaltens | `xfetch-cli/xfetch` |
| Layer-Code | Layer-Repositories in `xfetch-layers` |
| Katalog | `xfetch-layers/catalog` |
| Organisationsprofil | `xfetch-layers/.github` |
| Repository pro Layer | Ja, ein Layer pro Repository mit Feature-Modulen |
| `xfetch-cli/layers` | Nein, außer als Zeiger |
| Sprachen | Englisch und Spanisch |
| Generierte Website | GitHub Pages aus `docs` |
