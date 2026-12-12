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
├── git/            Layer-Repository: das `git`-Bundle + index.json
├── security/       Layer-Repository: das Security-Bundle + index.json
├── sysops/         zukünftiges Layer-Repository
└── .github/        Organisationsprofil und Community-Dateien
```

## Die drei Ebenen

| Ebene | Repository | Verantwortung |
| --- | --- | --- |
| Routing | `xfetch-layers/catalog` | Geordnete Routen; `dev` zuerst |
| Layer-Katalog | `xfetch-layers/dev`, `xfetch-layers/security`, ... | Ein Eintrag für den Layer in diesem Repository |
| Layer-Quelle | das Layer-Repository-Root, `layers/<name>` oder `commands/<name>` | Manifest, Cargo-Crate, Features, Tests, README |

Ein Layer-Repository ist normalerweise **ein Layer**: ein installierbares
Bundle mit mehreren Features. `dev` ist ein Layer mit den Features `project`,
`tools`, `review`, `release`, `summary` und `check`; `git` ist ein separater
Layer, weil Repository-Inspektion eine unabhängige Befehlsoberfläche ist.
Keines der beiden Repositories ist ein Katalog unabhängiger Entwickler-Layer.

Der Core liest den Routing-Katalog, dann den Layer-Index und installiert dann
die Layer-Quelle. Jeder Layer besitzt sein Manifest und seine
`xfetch <layer> --help`.

## Zentraler Routing-Katalog

`index.json` im Root dieses Repositories.

```json
{
  "schema_version": 1,
  "catalog_version": "0.1.0",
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
- Prioritäten müssen in Array-Reihenfolge nicht absteigend sein, wenn
  vorhanden.
- Jede Route muss `repo` und `index` haben.
- `entries` ist normalerweise leer; das Routing erfolgt dynamisch über
  Layer-Indizes.

### Warum `dev` zuerst kommt

`dev` ist die Standard- und erste Route. Es ist auch das Fallback-Repository,
wenn keine Route passt.

## Layer-Index

Jedes Layer-Repository veröffentlicht `index.json` in seinem Root. Sie hat
normalerweise einen Eintrag.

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

Ein Layer pro Repository ist das Standardmodell.

```text
dev/
├── Cargo.toml
├── xfetch-layer.json
├── index.json
├── README.md
├── docs/
└── src/
    ├── main.rs
    └── features/
        ├── project/
        ├── tools/
        ├── review/
        ├── release/
        ├── summary.rs
        └── check.rs
```

Das Root ist die Layer-Quelle, wenn `xfetch-layer.json` den angeforderten Namen
deklariert. Ein Repository kann auch mehrere Quellen unter `layers/<name>` oder
`commands/<name>` halten; der Core prüft das Root und diese Layouts. Der
`git`-Layer folgt demselben Ein-Repository/ein-Layer-Modell mit dem
Top-Level-Befehl `xfetch git`.

## Installationsauflösung

`xfetch layer install <name>`:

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
   4. aus dem aufgelösten Repository und Quellpfad installieren.
5. Wenn keine Route passt, auf das Standard-Layer-Repository zurückfallen,
   derzeit `https://github.com/xfetch-layers/dev.git`.
6. Wenn das Fallback-Repository den Layer nicht enthält, den Fehler melden.

`--all`, `search`, `available` und `update` aggregieren Einträge aus jeder Route
in Reihenfolge. Eine Route, deren Index nicht abgerufen werden kann, wird
gemeldet und übersprungen, damit ein nicht verfügbares Repository die übrigen
nicht verbirgt.

## Fallbacks und Fehler

| Situation | Verhalten |
| --- | --- |
| Zentraler Katalog nicht verfügbar | Installation fällt mit einer Warnung auf das Standard-Repository zurück |
| Ein Layer-Index nicht verfügbar | Diese Route wird mit einer Warnung übersprungen |
| Name in einer Route gefunden | Aus dieser Route installieren |
| Name in keiner Route gefunden | Standard-`dev`-Repository versuchen |
| Doppelte Namen über Routen hinweg | Validierungsfehler in diesem Katalog |
| `--offline` | Netzwerk-Katalogauflösung wird vor der Installation abgelehnt |

## Benennungsregeln

- Layer-Befehlsnamen sind global.
- Kleinbuchstaben-Kebab-Case: `dev`, `security`, `sysops`.
- Der installierte Name ist `xfetch-layer-<name>`.
- Eingebaute xfetch-Befehle vermeiden:
  `plugin`, `extension`, `command`, `layer`, `run`, `theme`, `logo`, `effects`,
  `addon`, `wasm`, `update`, `doctor`, `modules`, `config`, `completions`,
  `man`, `schema`, `paths`, `env`, `build-info`, `self-uninstall`.
- Ein Name muss über alle Routen hinweg eindeutig sein.

## Ein Layer-Repository hinzufügen

1. Erstelle `github.com/xfetch-layers/<name>`.
2. Füge `xfetch-layer.json` im Root hinzu.
3. Füge eine Layer-`index.json` mit einem Eintrag hinzu, `path: "."`.
4. Füge die Route zu diesem Repository hinzu:

```json
{
  "category": "sysops",
  "priority": 20,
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

- `catalog_version` verfolgt den Release-Zug dieses Routing-Repositories.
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
| `xfetch-cli/xfetch` | Core: liest diesen Katalog, löst Routen auf, installiert |
| `xfetch-cli/api` | Layer-Protokoll, WIT und SDK |
| `xfetch-layers/docs` | Nutzer- und Autorendokumentation |
| `xfetch-layers/catalog` | Dieser Routing-Katalog |
| `xfetch-layers/dev` | Erstes Layer-Repository: `dev`-Bundle |
| `xfetch-layers/security` | Security-Layer-Repository |
| `xfetch-layers/.github` | Organisationsprofil und Community-Dateien |

## Zukünftige Arbeit

- Core-Unterstützung für eine Katalogliste oder ein Katalog-von-Katalogen.
- Dynamische Layer-Auflistung in `xfetch --help` und Completionen.
- Generische `xfetch schema <layer>`-Delegation.
- Online-Routen-Health-Checks in CI.
