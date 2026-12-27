# Struktur der Layer-Discovery

## Zweck

Dieses Repository ist der zentrale Discovery- und Routing-Punkt für
xfetch-Layer. Es beantwortet eine Frage:

> Gegeben einen Layer-Namen, welches Layer-Repository sollte
> `xfetch layer install` durchsuchen?

Es enthält keine Layer-Implementierungen oder -Manifeste. Diese leben in den
Layer-Repositories.

```text
github.com/xfetch-layers/
├── catalog/        dieses Repository: geordnete Routen
├── docs/           Nutzer- und Autorendokumentation
├── dev/            Layer-Repository: das `dev`-Bundle + index.json
├── security/       Layer-Repository: das Security-Bundle + index.json
├── git/            Layer-Repository: das `git`-Bundle + index.json
├── net/            Layer-Repository: das `net`-Bundle + index.json
├── wasm/           Layer-Repository: die wasm-Gast-Runtime + index.json
├── sysops/         zukünftiges Layer-Repository
└── .github/        Organisationsprofil und Community-Dateien
```

`xfetch-layers/docs` enthält die Autor- und Nutzerdokumentation (diese
Dokumentation wird unter `docs/*/layers/` in die xfetch-Website gespiegelt).
Implementierungen, Manifeste und Layer-Indizes leben in den oben gelisteten
Layer-Repositories.

## Die drei Ebenen

| Ebene | Repository | Verantwortung |
| --- | --- | --- |
| Routing | `xfetch-layers/catalog` | Geordnete Routen; `dev` zuerst |
| Layer-Katalog | `xfetch-layers/dev`, `xfetch-layers/security`, `xfetch-layers/git`, `xfetch-layers/net`, `xfetch-layers/wasm`, ... | Ein Eintrag für den Layer in diesem Repository |
| Layer-Quelle | das Layer-Repository-Root oder `layers/<name>` | Manifest, Cargo-Crate, Features, Tests, README |

Ein Layer-Repository ist normalerweise **ein Layer**: ein installierbares
Bundle mit mehreren Features. `dev` ist ein Layer mit den Features `project`,
`tools`, `review`, `release`, `summary`, `check` und `tree`. Es ist kein Katalog
unabhängiger Entwickler-Layer. Git-Inspektion lebt im eigenen `git`-Layer,
lokale Netzwerküberwachung in `net`, die WebAssembly-Runtime in `wasm` und
Security-Inventar/Signierung in `security`.

Der Core liest den Routing-Katalog, dann den Layer-Index und installiert dann
die Layer-Quelle. Jeder Layer besitzt sein Manifest und seine
`xfetch <layer> --help`.

## Zentraler Routing-Katalog

`index.json` im Root dieses Repositories:

```json
{
  "schema_version": 1,
  "catalog_version": "0.2.0",
  "default_category": "dev",
  "routes": [
    {
      "category": "dev",
      "priority": 0,
      "description": "Developer workflow layers",
      "repo": "https://github.com/xfetch-layers/dev.git",
      "index": "https://raw.githubusercontent.com/xfetch-layers/dev/main/index.json"
    },
    {
      "category": "security",
      "priority": 10,
      "description": "Security, audit and verification layers",
      "repo": "https://github.com/xfetch-layers/security.git",
      "index": "https://raw.githubusercontent.com/xfetch-layers/security/main/index.json"
    },
    {
      "category": "git",
      "priority": 20,
      "description": "Git repository inspection layer",
      "repo": "https://github.com/xfetch-layers/git.git",
      "index": "https://raw.githubusercontent.com/xfetch-layers/git/main/index.json"
    },
    {
      "category": "net",
      "priority": 30,
      "description": "Local network monitoring toolkit",
      "repo": "https://github.com/xfetch-layers/net.git",
      "index": "https://raw.githubusercontent.com/xfetch-layers/net/main/index.json"
    },
    {
      "category": "wasm",
      "priority": 40,
      "description": "WebAssembly guest runtime and tooling",
      "repo": "https://github.com/xfetch-layers/wasm.git",
      "index": "https://raw.githubusercontent.com/xfetch-layers/wasm/main/index.json"
    }
  ],
  "entries": []
}
```

### Top-Level-Felder

| Feld | Erforderlich | Bedeutung |
| --- | --- | --- |
| `schema_version` | Ja | Muss `1` sein |
| `catalog_version` | Ja | Release-Zug dieses Katalogs |
| `default_category` | Ja | Normalerweise `dev`; muss zur ersten Route passen |
| `routes` | Ja | Geordnete Routen |
| `entries` | Nein | Für ausdrückliche Overrides reserviert; normalerweise leer |

### Routenfelder

| Feld | Erforderlich | Bedeutung |
| --- | --- | --- |
| `category` | Ja | Routenname, normalerweise der Layer-Name und Repository-Name |
| `priority` | Nein | Niedrigere Werte werden zuerst durchsucht; die Array-Reihenfolge ist maßgeblich |
| `description` | Nein | Menschenlesbare Routenbeschreibung |
| `repo` | Ja | Git-Repository, das für die Installation verwendet wird |
| `index` | Ja | Raw-`index.json`-URL für dieses Layer-Repository |

### Regeln

- `dev` muss die erste Route sein.
- Routennamen müssen eindeutig sein.
- Prioritäten müssen in Array-Reihenfolge nicht absteigend sein, wenn vorhanden.
- Jede Route muss `repo` und `index` haben.
- `entries` ist normalerweise leer; das Routing erfolgt dynamisch über
  Layer-Indizes.
- Eine Layer-Route hinzuzufügen ändert `catalog_version` nicht; es ändert sich
  nur bei strukturellen Änderungen an diesem Repository (Schema, Layout oder
  Routing-Mechanik).

### Warum `dev` zuerst kommt

`dev` ist die Standard- und erste Route. Es ist auch das Fallback-Repository,
wenn keine Route passt.

## Layer-Index

Jedes Layer-Repository veröffentlicht `index.json` in seinem Root. Sie hat
normalerweise einen Eintrag. Der aktuelle `dev`-Eintrag:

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

Die aktuellen Layer-Versionen und minimalen Core-Versionen sind:

| Layer-Repository | Layer-Version | `catalog_version` in `index.json` | `min_xfetch_version` |
| --- | --- | --- | --- |
| `dev` | `0.1.0` | `0.1.0` | `1.0.5` |
| `security` | `0.1.0` | `0.1.0` | `1.0.5` |
| `git` | `0.2.0` | `0.1.0` | `1.0.5` |
| `net` | `0.1.0` | `0.1.0` | `1.0.5` |
| `wasm` | `0.1.0` | `0.1.0` | `1.0.7` |

Der Layer-Index darf `repo` weglassen; der Core füllt es aus der Route. Wenn
`repo` vorhanden ist, muss es zum Route-Repository passen. `category` darf
ebenfalls weggelassen werden; der Core füllt es aus der Route.

### Eintragsfelder

| Feld | Erforderlich | Bedeutung |
| --- | --- | --- |
| `name` | Ja | Globaler Layer-Befehlsname |
| `description` | Ja | Kurze nutzerseitige Beschreibung |
| `version` | Ja | Layer-Paketversion |
| `kind` | Ja | Muss `"layer"` sein |
| `runtime` | Ja | `native` oder `wasm` |
| `path` | Ja | Quellverzeichnis innerhalb des Repositories; `.` für das Root |
| `install` | Ja | Installationsname, normalerweise gleich `name` |
| `repo` | Nein | Repository-Override; muss zur Route passen |
| `ref` | Nein | Tag, Branch oder Commit |
| `sdk_version` | Nein | Verwendete `xfetch-layer-api`-Version |
| `min_xfetch_version` | Nein | Minimale Core-Version |
| `category` | Nein | Routen-Override; muss zur Route passen |

## Layer-Quelle

Ein Layer pro Repository ist das Standardmodell. Die Layer-Quelle ist das
Repository-Root, wenn `xfetch-layer.json` den angeforderten Namen deklariert.
Ein Repository kann auch mehrere Quellen unter `layers/<name>` halten; der Core
prüft das Root und diese Layouts.

`dev` ist das Beispiel für eine Root-Quelle:

```text
dev/
├── Cargo.toml
├── xfetch-layer.json
├── index.json
├── xfetch-artifacts.json
├── README.md
├── docs/
└── src/
    ├── main.rs
    └── features/
        ├── project/
        ├── tools/
        ├── review/
        ├── release/
        ├── summary/
        ├── check/
        └── tree/
```

Alle fünf offiziellen Repositories verwenden `path: "."`:

- `dev`: Cargo-Crate im Root, Features unter `src/features/`;
- `git`: Cargo-Crate im Root, ein `git`-Feature-Slice mit Befehlsgruppen;
- `security`: Cargo-Crate im Root, Features `inventory` und `metadata`;
- `net`: Cargo-Crate im Root, die zwölf Netzwerk-Features;
- `wasm`: Cargo-Crate im Root, Layer und Bibliothek (`xfetch-layer-wasm`,
  `xfetch_wasm_runtime`), mit `guest_runtime`-Metadaten im Manifest.

`dev`, `net` und `wasm` veröffentlichen `xfetch-artifacts.json` im
Repository-Root für vorgebaute native Binärdateien; `net` hat derzeit eine leere
`artifacts`-Map, sodass Installationen aus dem Quellcode bauen, bis sein
Workflow aktiviert ist. Der Wasm-Layer deklariert außerdem einen Provider über
`guest_runtime` in `xfetch-layer.json`.

## Installationsauflösung

`xfetch layer install <name>` (und sein Alias `xfetch install <name>`):

1. Liest den zentralen Routing-Katalog.
   - Standard-URL:
     `https://raw.githubusercontent.com/xfetch-layers/catalog/main/index.json`
   - Überschreiben mit `XFETCH_LAYER_INDEX` (URL oder lokaler Pfad).
2. Wenn `--repo` angegeben ist, das Routing umgehen und aus diesem Repository
   installieren.
3. Wenn `<name>` ein lokaler Pfad, eine Datei oder URL ist, das Routing
   umgehen.
4. Andernfalls `routes` in Reihenfolge durchlaufen, `dev` zuerst:
   1. Route-`index` abrufen;
   2. einen Eintrag finden, bei dem `name` oder `install` passt;
   3. `repo` und `category` aus der Route füllen, wenn sie fehlen;
   4. beim Katalogeintrag das Prebuilt-Artefakt für den Host auflösen, sofern
      nicht `--source` gesetzt ist;
   5. das verifizierte Prebuilt-Artefakt installieren oder mit `--source` bzw.
      wenn kein Artefakt für die Plattform veröffentlicht ist, auf die
      Layer-Quelle zurückfallen.
5. Wenn keine Route passt, auf das Standard-Layer-Repository zurückfallen,
   derzeit `https://github.com/xfetch-layers/dev.git`.
6. Wenn das Fallback-Repository den Layer nicht enthält, den Fehler melden.

`--prebuilt` verlangt einen Katalognamen und ein veröffentlichtes Artefakt für
das Host-Target und schlägt fehl, statt aus dem Quellcode zu kompilieren.
Prebuilt-Installationen sind fail-closed: ungültige Artefakt-Metadaten und
SHA-256-Fehler sind Fehler, keine stillen Source-Fallbacks. `install --all`,
`search`, `available` und `update` aggregieren Einträge aus jeder Route in
Reihenfolge. Eine Route, deren Index nicht abgerufen werden kann, wird gemeldet
und übersprungen, damit ein nicht verfügbares Repository die übrigen nicht
verbirgt. `layer update` und `install --all` verwenden dieselbe
Prebuilt/Source-Richtlinie; `--source` erzwingt Source-Builds.

## Fallbacks und Fehler

| Situation | Verhalten |
| --- | --- |
| Zentraler Katalog nicht verfügbar | Installation fällt mit einer Warnung auf das Standard-Repository zurück |
| Ein Layer-Index nicht verfügbar | Diese Route wird mit einer Warnung übersprungen |
| Name in einer Route gefunden | Aus dieser Route installieren |
| Name in keiner Route gefunden | Standard-`dev`-Repository versuchen |
| Doppelte Namen über Routen hinweg | Validierungsfehler in diesem Katalog |
| `--offline` | Netzwerk-Katalogauflösung wird vor der Installation abgelehnt |
| `--prebuilt` ohne Artefakt | Fehler; kein Source-Fallback |
| Ungültige Artefakt-Metadaten oder SHA-256-Mismatch | Fehler; fail-closed |
| `--source` | Prebuilt-Artefakte überspringen und aus dem Quellcode bauen |
| `--repo` mit `--all` | Nutzungsfehler |

## Benennungsregeln

- Layer-Befehlsnamen sind global.
- Kleinbuchstaben-Kebab-Case: `dev`, `security`, `git`, `net`, `wasm`, `sysops`.
- Der installierte Name ist `xfetch-layer-<name>`.
- Eingebaute xfetch-Befehle vermeiden:
  `plugin`, `extension`, `command`, `layer`, `run`, `theme`, `logo`, `effects`,
  `addon`, `update`, `doctor`, `modules`, `config`, `completions`,
  `man`, `schema`, `paths`, `env`, `build-info`, `self-uninstall`.
  Der Core stellt außerdem `install <name>` als Alias von `layer install`
  bereit, und `wasm` ist jetzt ein offizieller Layer statt eines reservierten
  Core-Unterbefehls.
- Ein Name muss über alle Routen hinweg eindeutig sein.

## Ein Layer-Repository hinzufügen

1. Erstelle `github.com/xfetch-layers/<name>`.
2. Füge `xfetch-layer.json` im Root hinzu.
3. Füge eine Layer-`index.json` mit einem Eintrag hinzu, `path: "."`.
4. Füge die Route zu diesem Repository hinzu:

```json
{
  "category": "sysops",
  "priority": 50,
  "description": "Operations toolkit",
  "repo": "https://github.com/xfetch-layers/sysops.git",
  "index": "https://raw.githubusercontent.com/xfetch-layers/sysops/main/index.json"
}
```

5. Halte `dev` an Index 0.
6. Führe aus:

```bash
python3 scripts/validate.py
```

## Ein Feature zu einem Layer hinzufügen

1. Füge das Feature-Modul unter `src/features/` hinzu.
2. Registriere es im Layer-Dispatcher und in der Hilfe.
3. Füge Tests und Dokumentation hinzu.
4. Veröffentliche denselben Layer mit einer neuen Version.

Füge für ein Feature keine neue zentrale Route und keinen neuen Layer-Eintrag
hinzu.

## Validierung

`scripts/validate.py` prüft:

- `schema_version == 1`;
- `catalog_version` ist vorhanden;
- `routes` ist ein nicht leeres Array;
- `dev` ist die erste Route;
- Routennamen sind eindeutig;
- jede Route hat `repo` und `index`;
- Prioritäten sind nicht absteigend;
- `default_category` passt zur ersten Route;
- Einträge haben `kind: "layer"`;
- Eintragsnamen sind sicher, eindeutig und nicht eingebaut;
- Eintrags-`runtime` ist `native` oder `wasm`;
- Einträge mit einer Kategorie passen zu einer Route;
- Einträge mit einem Repository passen zum Route-Repository.

Ausführen:

```bash
python3 scripts/validate.py
bash scripts/ci.sh
```

## Versionierung

- `catalog_version` verfolgt strukturelle Änderungen dieses Routing-Repositories
  (Schema, Layout oder Routing-Mechanik); eine Layer-Route hinzuzufügen erhöht
  es nicht.
- `catalog_version` des Layer-Index verfolgt dieses Layer-Repository.
- Layer-`version` ist die Paket-Semver des Layers.
- `min_xfetch_version` ist der minimale kompatible Core.
- `sdk_version` ist die Version von `xfetch-layer-api`.
- Ändere `schema_version` nicht ohne eine bewusste Core-Vertragsänderung.

## Lokales Testen

Verwende eine lokale Katalogdatei:

```bash
XFETCH_LAYER_INDEX=./index.json xfetch layer search git
XFETCH_LAYER_INDEX=./index.json xfetch layer install dev
```

Verwende einen lokalen Layer-Index während der Entwicklung:

```json
{
  "schema_version": 1,
  "routes": [
    {
      "category": "dev",
      "priority": 0,
      "repo": "/absolute/path/to/dev",
      "index": "/absolute/path/to/dev/index.json"
    }
  ],
  "entries": []
}
```

Der Core behandelt Nicht-URL-Quellen als lokale Pfade zum Testen.

## Beziehung zu den anderen Repositories

| Repository | Verantwortung |
| --- | --- |
| `xfetch-cli/xfetch` | Core: liest diesen Katalog, löst Routen auf, installiert, Prebuilt-Richtlinie |
| `xfetch-cli/api` | Layer-Protokoll, WIT und SDK |
| `xfetch-layers/docs` | Nutzer- und Autorendokumentation (Authoring-Kopie) |
| `xfetch-layers/catalog` | Dieser Routing-Katalog |
| `xfetch-layers/dev` | Erstes Layer-Repository: `dev`-Bundle |
| `xfetch-layers/security` | Security-Layer-Repository |
| `xfetch-layers/git` | Git-Repository-Inspektions-Layer-Repository |
| `xfetch-layers/net` | Layer-Repository für lokale Netzwerküberwachung |
| `xfetch-layers/wasm` | Layer-Repository für WebAssembly-Gast-Runtime und Tooling |
| `xfetch-layers/.github` | Organisationsprofil und Community-Dateien |

## Zukünftige Arbeit

- Core-Unterstützung für eine Katalogliste oder ein Katalog-von-Katalogen.
- Dynamische Layer-Auflistung in `xfetch --help` und Completionen.
- Generische `xfetch schema <layer>`-Delegation.
- Online-Routen-Health-Checks in CI.
