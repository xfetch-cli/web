# Installation, Kataloge und Multi-Repo

## Installationsquellen

`xfetch layer install` akzeptiert:

| Quelle | Beispiel |
| --- | --- |
| Katalogname | `xfetch layer install dev` |
| Installations-Alias | `xfetch install wasm` |
| Lokales Verzeichnis | `xfetch layer install ./dev` |
| Direkte native Datei | `xfetch layer install ./xfetch-layer-inventory` |
| Direkte Wasm-Datei | `xfetch layer install ./inventory.wasm` |
| URL | `xfetch layer install https://example.com/inventory.wasm --sha256 <hex>` |
| Repository | `xfetch layer install git --repo https://github.com/xfetch-layers/git.git` |
| Katalog-Prebuilt erzwungen | `xfetch layer install dev --prebuilt` |
| Katalog-Source erzwungen | `xfetch layer install dev --source` |

`xfetch install <name>` ist ein Core-Alias für `xfetch layer install <name>`
(nützlich für optionale Runtime-Layer wie `wasm`). Lokale Verzeichnisse können
sein:

- ein natives Cargo-Crate: der Installer führt Cargo aus und kopiert
  `target/release/xfetch-layer-<name>`;
- eine Wasm-Quelle mit `xfetch-layer.json` und einem Feld `artifact`,
  `artifact_url` oder `build`.

Direkte native Dateien werden mit `--sha256`-Prüfung kopiert, wenn angegeben.
Native Source-Builds lehnen `--sha256` ab; nutze ein Wasm-Artefakt, wenn
Provenienz gepinnt werden muss. `--prebuilt` und `--source` schließen sich
gegenseitig aus; `--prebuilt` verlangt einen Katalognamen und ein
veröffentlichtes Artefakt für den Host.

## Installiertes Layout

```text
~/.config/xfetch/layers/
├── xfetch-layer-inventory          # natives Binary (oder .exe unter Windows)
├── xfetch-layer-inventory.json     # Manifest-Sidecar (Wasm oder nativer guest_runtime-Provider)
├── xfetch-layer-inventory.wasm     # Wasm-Artefakt (alternative Runtime)
└── xfetch-layer-inventory.install.json
```

Native Binärdateien nutzen `.exe` unter Windows. Wasm- und Sidecar-Namen
enthalten nie das Suffix `.exe`. Die Installation eines nativen Layers aus einem
Quellverzeichnis oder Katalog kopiert `xfetch-layer.json`/`layer.json` neben das
Binary als Sidecar, wenn vorhanden, und entfernt sonst ein veraltetes Sidecar;
direkte native Dateiinstallationen unter Windows und Linux kopieren ebenfalls ein
benachbartes `<stem>.json`, `xfetch-layer.json` oder `layer.json` als Sidecar.
Die Installation über die andere Runtime entfernt das alte Artefakt.

Lookup-Reihenfolge für `xfetch <name>`:

1. expliziter Pfad mit Separator;
2. Layer-Verzeichnis;
3. `XFETCH_LAYER_DEV_DIR`;
4. `PATH`.

Eine lose Datei im aktuellen Verzeichnis überschattet nie einen installierten
Layer.

## Katalogschema

Jedes Layer-Repository veröffentlicht `index.json` in seinem Root. Der aktuelle
`dev`-Index ist:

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

`catalog_version` gehört hier zu diesem Layer-Repository und entspricht bei den
offiziellen Repos derzeit der Layer-Version (`dev` `0.1.0`, `security` `0.1.0`,
`git` `0.1.0` bei Layer-Version `0.2.0`, `net` `0.1.0`, `wasm` `0.1.0`). Es ist
nicht der `catalog_version` des zentralen Routing-Katalogs (`0.2.0`).

Von der Layer-Policy erforderlich (der Core-Katalogparser toleriert einige
fehlende optionale Felder, daher muss die CI des Layer-Repositories diese
erzwingen):

- `name`;
- `description`;
- `version`;
- `kind: "layer"`;
- `runtime`;
- `path`;
- `install`.

Optionale Felder:

- `repo`: Source-Repository-Override; muss bei Vorhandensein zur Route passen;
- `ref`: Tag, Branch oder Commit;
- `sdk_version`;
- `min_xfetch_version`;
- `category`: Routen-Override; muss bei Vorhandensein zur Route passen;
- `guest_runtime` (in `xfetch-layer.json`; in Katalogeinträgen informativ);
- `capabilities` (informativ).

Offizielle Layer-Versionen und minimale Cores:

| Layer | `version` | `sdk_version` | `min_xfetch_version` | `path` |
| --- | --- | --- | --- | --- |
| `dev` | `0.1.0` | `0.3.3` | `1.0.5` | `.` |
| `security` | `0.1.0` | `0.3.3` | `1.0.5` | `.` |
| `git` | `0.2.0` | `0.3.3` | `1.0.5` | `.` |
| `net` | `0.1.0` | `0.3.3` | `1.0.5` | `.` |
| `wasm` | `0.1.0` | `0.3.3` | `1.0.7` | `.` |

Der Core validiert `schema_version == 1`. Layer-Indizes werden normalerweise aus
der Root-`xfetch-layer.json` generiert und enthalten einen Eintrag.

### Prebuilt-Artefakt-Sidecar

Native Layer können `xfetch-artifacts.json` im Repository-Root (oder im `path`
des Katalogeintrags; Root ist das Standardlayout) veröffentlichen:

```json
{
  "schema_version": 1,
  "kind": "layer",
  "artifacts": {
    "aarch64-apple-darwin": {
      "url": "https://github.com/xfetch-layers/dev/releases/download/v0.1.0/xfetch-layer-dev-aarch64-apple-darwin",
      "sha256": "<64-hex-digest>"
    },
    "x86_64-unknown-linux-gnu": {
      "url": "https://github.com/xfetch-layers/dev/releases/download/v0.1.0/xfetch-layer-dev-x86_64-unknown-linux-gnu",
      "sha256": "<64-hex-digest>"
    }
  }
}
```

`dev` und `wasm` veröffentlichen die fünf Targets `aarch64-apple-darwin`,
`aarch64-unknown-linux-gnu`, `x86_64-apple-darwin`, `x86_64-pc-windows-msvc`
und `x86_64-unknown-linux-gnu`; `net` hat derzeit eine leere `artifacts`-Map
(Beta), und `git`/`security` haben keinen Sidecar. Rohe Release-Binärdateien
heißen `xfetch-layer-<name>-<target-triple>`.

## Aktuelles Core-Verhalten

Die lokale Implementierung liest einen zentralen Routing-Katalog:

- `XFETCH_LAYER_INDEX`, falls gesetzt (URL oder lokaler Pfad);
- sonst
  `https://raw.githubusercontent.com/xfetch-layers/catalog/main/index.json`.

Der zentrale Katalog (`catalog_version` `0.2.0`) enthält geordnete `routes`:

| Kategorie | Priorität | Beschreibung | Repository |
| --- | --- | --- | --- |
| `dev` | 0 | Developer workflow layers | `https://github.com/xfetch-layers/dev.git` |
| `security` | 10 | Security, audit and verification layers | `https://github.com/xfetch-layers/security.git` |
| `git` | 20 | Git repository inspection layer | `https://github.com/xfetch-layers/git.git` |
| `net` | 30 | Local network monitoring toolkit | `https://github.com/xfetch-layers/net.git` |
| `wasm` | 40 | WebAssembly guest runtime and tooling | `https://github.com/xfetch-layers/wasm.git` |

`dev` ist die erste Route. Für jede Route lädt der Core die `index.json` des
Layer-Repositories und sucht den Layer-Namen; der erste Treffer gewinnt.

```text
xfetch layer install <name>
  -> zentraler Routing-Katalog
  -> Routen in Reihenfolge (dev zuerst)
  -> Layer-Repository-Index
  -> passender Eintrag
  -> aus Entry-Repo/Pfad installieren (Prebuilt-Artefakt, wenn verfügbar)
```

- `--repo` umgeht das Routing für eine Installation.
- Lokale Pfade, Dateien und URLs umgehen das Routing.
- `--all`, `search`, `available` und `update` aggregieren Einträge aus allen
  Routen in Reihenfolge.
- Wenn keine Route passt, fällt der Core auf `XFETCH_LAYER_REPO` zurück, derzeit
  `https://github.com/xfetch-layers/dev.git`.
- Eine Route, deren Index nicht geladen werden kann, wird gemeldet und
  übersprungen, damit ein nicht verfügbares Layer-Repository die übrigen nicht
  verbirgt.
- `--all` kann nicht mit `--repo` kombiniert werden; `install --all` installiert
  jeden gerouteten Eintrag, fährt nach Einzelfehlern fort und gibt Zusammen-
  fassungen installiert/bereits installiert/nicht installiert aus.

### Prebuilt-Installations- und Update-Richtlinie

- Kataloginstallationen und `xfetch layer update` bevorzugen ein veröffentlichtes
  Prebuilt-Artefakt für das Host-Target. Der Sidecar wird aus dem Repository am
  `ref` des Katalogeintrags (Standard `main`) gelesen; Target-Schlüssel werden
  vom spezifischsten zum allgemeinsten abgeglichen (voller Triple,
  `<os>-<arch>`, `<arch>-<os>`, und `universal-apple-darwin` unter macOS).
- Die Artefakt-Bytes werden vor dem Schreiben gegen SHA-256 verifiziert; die
  Repository-`xfetch-layer.json` wird geladen und als Layer-Sidecar gespeichert.
- `--prebuilt` verlangt einen Katalognamen und ein Host-Artefakt und schlägt
  fehl, statt aus dem Quellcode zu kompilieren. `--source` überspringt die
  Prebuilt-Auflösung und baut aus dem Quellcode. Ohne `--prebuilt` fällt eine
  nicht unterstützte Plattform oder ein fehlendes Artefakt auf einen Source-Build
  zurück.
- `layer update <name>` folgt standardmäßig der Receipt-Methode;
  `--prebuilt`/`--source` überschreiben sie. `update --all` und `install --all`
  nutzen dieselbe Richtlinie (`install --all` lädt standardmäßig Prebuilt-
  Downloads, mit `--source` erzwungenem Source-Build).
- Prebuilt-Metadaten- und Digest-Fehler sind fail-closed: ungültiges JSON/Schema,
  unsichere URLs, ungültige SHA-256-Metadaten oder Digest-Mismatches werden als
  Fehler gemeldet und lösen nie einen stillen Source-Neubau aus. Update behält
  die installierte Version und endet mit Non-Zero-Exit.

Die verbleibende Einschränkung ist, dass der Core eine Routing-Katalogquelle
liest. Mehrere Routing-Kataloge oder ein Katalog-von-Katalogen sind zukünftige
Arbeit.

## Empfohlene Organisation

```text
github.com/xfetch-layers/
├── .github/          Org-Profil, Issue-Templates, Community-Dateien
├── docs/             Nutzer- und Autorendokumentation (Authoring-Kopie)
├── catalog/          geordneter Routing-Katalog und Validator
├── dev/              Layer-Repository: das `dev`-Bundle + index.json
├── git/              Layer-Repository: das `git`-Bundle + index.json
├── net/              Layer-Repository: das `net`-Bundle + index.json
├── wasm/             Layer-Repository: die wasm-Gast-Runtime + index.json
├── security/         Layer-Repository: das Security-Bundle + index.json
└── sysops/           zukünftiges Layer-Repository
```

`xfetch-layers/docs` enthält die zweisprachigen Authoring-Guides (`en/`, `es/`);
Layer-Repositories spiegeln eigene `docs/en`- und `docs/es`-Guides, Struktur und
Feature-Referenzen. Die Dokumentation des Katalog-Repositories
(`catalog/docs/{en,es}/discovery-structure.md`) ist die aktuellste
Routing-Referenz; dieser Website-Abschnitt spiegelt beide.

Ein Layer-Repository ist normalerweise ein installierbarer Layer mit mehreren
Features:

```text
dev/
├── Cargo.toml
├── Cargo.lock
├── xfetch-layer.json
├── index.json
├── xfetch-artifacts.json
├── README.md
├── CHANGELOG.md
├── LICENSE
├── docs/
│   ├── README.md
│   ├── en/ (Guides, structure.md, features/, structure/)
│   └── es/ (Guides, estructura.md, features/, structure/)
├── scripts/ (generate_catalog.py, ci.sh, native-artifacts.sh)
├── src/
│   ├── main.rs
│   └── features/
│       ├── mod.rs, feature.rs, layer.rs, registry.rs, help.rs
│       ├── util/
│       ├── project/
│       ├── tools/
│       ├── review/
│       ├── release/
│       ├── summary/
│       ├── check/
│       └── tree/
└── .github/workflows/ (ci.yml, security.yml, native-artifacts.yml)
```

Features sind Module im Layer-Crate. Sie sind keine unabhängigen Layer und haben
keine unabhängigen Katalogeinträge. Ein Feature hinzuzufügen veröffentlicht
denselben Layer mit neuer Version.

## Benennung

Layer-Befehlsnamen sind global. Zwei Layer-Repositories dürfen nicht denselben
Layer-Namen installieren.

Empfohlene Regeln:

- Kleinbuchstaben-Kebab-Case: `dev`, `security`, `git`, `net`, `wasm`, `sysops`;
- Repository-Name, Manifest-Name, Installationsname und Binärname sollten
  übereinstimmen;
- eingebaute xfetch-Unterbefehle vermeiden: `plugin`, `extension`, `command`,
  `layer`, `run`, `theme`, `logo`, `effects`, `addon`, `update`, `doctor`,
  `modules`, `config`, `completions`, `man`, `schema`, `paths`, `env`,
  `build-info`, `self-uninstall`. Beachte, dass `install` jetzt ein Core-Alias
  von `layer install` ist und ebenfalls nicht als Layer-Name verwendet werden
  sollte, während `wasm` ein offizieller Layer-Name ist (kein reservierter
  Core-Unterbefehl);
- Namen vermeiden, die wahrscheinlich zukünftige Core-Befehle sind;
- Feature-Namen leben unter dem Layer (`xfetch dev review`), nicht im globalen
  Namespace; ein Feature, das einen eigenen Top-Level-Befehl braucht, wird ein
  separater Layer (z. B. `git` -> `xfetch git`, `net` -> `xfetch net`);
- ein Name muss über alle Routen hinweg eindeutig sein.

Artefakt- und Manifestnamen folgen automatisch:

```text
xfetch-layer-<name>
xfetch-layer-<name>.wasm
xfetch-layer-<name>.json
xfetch-layer-<name>-<target-triple>
```

## Versionierung

Es gibt unabhängige Versionen:

- die Layer-Paketversion (`Cargo.toml`, Manifest-`version`, Katalog-`version`);
- der `catalog_version` der Layer-Repository-`index.json` (Release-Zug dieses
  Repositories);
- der `catalog_version` des zentralen Routing-Katalogs (`0.2.0`), der nur
  strukturelle Änderungen am Routing-Repository verfolgt (Schema, Layout oder
  Routing-Mechanik); eine Route hinzuzufügen erhöht ihn nicht;
- der xfetch-Release-Zug (`min_xfetch_version` und `sdk_version` für
  `xfetch-layer-api`).

Regeln:

- `min_xfetch_version` ist die minimale Core-Version, die den Layer ausführen
  kann (`1.0.5` für dev/security/git/net; `1.0.7` für wasm).
- `sdk_version` zeichnet die `xfetch-layer-api`-Version auf (`0.3.3`).
- Ein Layer kann unabhängig vom Core veröffentlichen, aber Protokoll- und
  WIT-Versionen bleiben bis zu einem bewussten Vertragsrelease fest.
- Ändere `schema_version` nicht ohne eine bewusste Core-Vertragsänderung.

## Kataloggenerierung

Halte `index.json` generiert, nicht von Hand editiert. Offizielle
Layer-Repositories mit Generator (`dev`, `git`, `net`, `wasm`) liefern
`scripts/generate_catalog.py`, das die Root-`xfetch-layer.json` liest und den
Einzeleintrag-Index schreibt; `security` hält seinen Einzeleintrag-Index mit
Manifest und Versionsprüfungen synchron:

```bash
python3 scripts/generate_catalog.py
python3 scripts/generate_catalog.py --check
```

Für Repositories mit `layers/<name>`-Quellen liest der Generator jedes
Layer-Manifest, schreibt stabile sortierte Einträge, enthält `kind: "layer"`,
bewahrt `repo`, `ref`, `sdk_version` und `min_xfetch_version` und schlägt bei
Namenskollisionen mit einem Built-in oder einem anderen Repository fehl.

## Routing-Katalog-Validierung

Das zentrale Repository `xfetch-layers/catalog` enthält die geordneten Routen,
keine aggregierte Kopie jedes Layer-Eintrags.

```bash
cd xfetch-layers/catalog
python3 scripts/validate.py
bash scripts/ci.sh
```

Der Validator erzwingt:

- `schema_version: 1`;
- `dev` als erste Route;
- eindeutige Routennamen und nicht absteigende geordnete Prioritäten;
- `repo` und `index` (HTTPS) an jeder Route;
- sichere, eindeutige Layer-Namen ohne Kollision mit Built-in-Befehlen;
- `kind: "layer"` und gültige Runtime bei Einträgen, wenn vorhanden;
- Konsistenz von Entry-Kategorie/Repo mit Routen.

Kategorie-Repositories behalten ihre eigene `index.json`. Der zentrale Katalog
zeigt nur auf sie. Ein Feature zu einem Layer-Repository hinzuzufügen genügt;
bei dynamischem Routing ist kein zentraler Eintrag nötig.

## Vertrauen

Ein Katalog ist Discovery-Metadatum, keine Capability-Gewährung. Die Installation
verifiziert weiterhin:

- Manifestschema;
- Prebuilt-Artefakt-Metadaten und SHA-256-Digest (fail-closed);
- Wasm-Artefakt und optionales `--sha256`;
- Repository- und Pfadsicherheit;
- Validierung des installierten Namens;
- Source-Build mit Cargo, wenn der Source-Pfad genutzt wird.

Lass einen Katalogeintrag nicht stillschweigend die Nutzerabsicht überschreiben.
Der Nutzer sollte Repository und Artefaktquelle vor der Installation sehen
können.
