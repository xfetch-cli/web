# Installation, Kataloge und Multi-Repo

## Installationsquellen

`xfetch layer install` akzeptiert:

| Quelle | Beispiel |
| --- | --- |
| Katalogname | `xfetch layer install inventory` |
| Lokales Verzeichnis | `xfetch layer install ./dev` |
| Direkte native Datei | `xfetch layer install ./xfetch-layer-inventory` |
| Direkte Wasm-Datei | `xfetch layer install ./inventory.wasm` |
| URL | `xfetch layer install https://example.com/inventory.wasm --sha256 <hex>` |
| Repository | `xfetch layer install inventory --repo https://github.com/xfetch-layers/dev.git` |

Lokale Verzeichnisse können sein:

- ein natives Cargo-Crate: Der Installer führt `cargo build --release` aus und
  kopiert `target/release/xfetch-layer-<name>`;
- eine Wasm-Quelle mit `xfetch-layer.json` und einem Feld `artifact`,
  `artifact_url` oder `build`.

Direkte native Dateien werden mit `--sha256`-Verifikation kopiert, wenn
angegeben. Native Source-Builds lehnen `--sha256` ab; verwende ein
Wasm-Artefakt, wenn Provenance gepinnt werden muss.

## Installiertes Layout

```text
~/.config/xfetch/layers/
├── xfetch-layer-inventory          # nativ
├── xfetch-layer-inventory.wasm     # Wasm
├── xfetch-layer-inventory.json     # Wasm-Sidecar-Manifest
└── xfetch-layer-inventory.install.json
```

Native Binärdateien verwenden unter Windows `.exe`. Wasm- und Sidecar-Namen
enthalten nie das Suffix `.exe`.

Suchreihenfolge:

1. ausdrücklicher Pfad mit einem Trenner;
2. Layer-Verzeichnis;
3. `XFETCH_LAYER_DEV_DIR`;
4. `PATH`.

Eine reine Datei im aktuellen Verzeichnis verdeckt niemals einen installierten
Layer.

## Katalog-Schema

Der Katalog ist ein JSON-Dokument, das vom Repository-Root ausgeliefert wird:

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
      "repo": "https://github.com/xfetch-layers/dev.git",
      "ref": "v0.2.0",
      "sdk_version": "0.3.3",
      "min_xfetch_version": "1.0.5"
    }
  ]
}
```

Von der Layer-Richtlinie erforderlich (der aktuelle Core-Katalogparser
toleriert fehlende optionale Felder, daher muss die CI der Layer-Repositories
diese erzwingen):

- `name`;
- `description`;
- `version`;
- `kind: "layer"`;
- `runtime`;
- `path`;
- `install`.

Optionale Felder:

- `repo`: Überschreibung des Quell-Repositories;
- `ref`: Tag, Branch oder Commit;
- `sdk_version`;
- `min_xfetch_version`;
- `guest_runtime`;
- `capabilities` (informativ).

Der Core validiert `schema_version == 1`. Die Layer-Familie filtert Einträge
nach `kind: "layer"`, wenn der Katalog mit Commands geteilt wird.

## Aktuelles Core-Verhalten

Die lokale Implementierung liest einen zentralen Routing-Katalog:

- `XFETCH_LAYER_INDEX`, falls gesetzt;
- andernfalls
  `https://raw.githubusercontent.com/xfetch-layers/catalog/main/index.json`.

Der zentrale Katalog enthält geordnete `routes`:

| Route | Priorität | Repository |
| --- | --- | --- |
| `dev` | 0 | `https://github.com/xfetch-layers/dev.git` |
| `security` | 10 | `https://github.com/xfetch-layers/security.git` |

`dev` ist die erste Route. Für jede Route ruft der Core die `index.json` des
Layer-Repositories ab und sucht nach dem Layer-Namen. Der erste Treffer
gewinnt.

```text
xfetch layer install <name>
  -> zentraler Routing-Katalog
  -> Routen in Reihenfolge (dev zuerst)
  -> Layer-Repository-Index
  -> passender Eintrag
  -> Installation aus Repository/Pfad des Eintrags
```

- `--repo` umgeht das Routing für eine Installation.
- Lokale Pfade, Dateien und URLs umgehen das Routing.
- `--all`, `search`, `available` und `update` aggregieren Einträge aus allen
  Routen in Reihenfolge.
- Wenn keine Route passt, fällt der Core auf `XFETCH_LAYER_REPO` zurück,
  derzeit `https://github.com/xfetch-layers/dev.git`.
- Eine Route, deren Index nicht abgerufen werden kann, wird gemeldet und
  übersprungen, damit ein nicht verfügbares Layer-Repository die übrigen nicht
  verbirgt.

Die verbleibende Einschränkung ist, dass der Core eine Routing-Katalogquelle
liest. Mehrere Routing-Kataloge oder ein Katalog-von-Katalogen-Format sind
zukünftige Arbeit.

## Empfohlene Organisation

```text
github.com/xfetch-layers/
├── .github/          Organisationsprofil, Issue-Vorlagen, Community-Dateien
├── docs/             kanonische zweisprachige Layer-Dokumentation
├── catalog/          geordneter Routing-Katalog und Validator
├── dev/              Layer-Repository: das `dev`-Bundle + index.json
├── git/              Layer-Repository: das `git`-Bundle + index.json
├── security/         Layer-Repository: das Security-Bundle + index.json
├── sysops/           zukünftiges Layer-Repository
└── ...
```

Ein Layer-Repository ist normalerweise ein installierbarer Layer mit mehreren
Features:

```text
dev/
├── Cargo.toml
├── Cargo.lock
├── xfetch-layer.json
├── index.json
├── README.md
├── CHANGELOG.md
├── docs/
├── src/
│   ├── main.rs
│   └── features/
│       ├── mod.rs
│       ├── project/
│       ├── tools/
│       ├── review/
│       ├── release/
│       ├── summary.rs
│       └── check.rs
├── scripts/
└── .github/workflows/
```

Features sind Module innerhalb des Layer-Crates. Sie sind keine unabhängigen
Layer und erhalten keine unabhängigen Katalogeinträge. Das Hinzufügen eines
Features veröffentlicht denselben Layer mit einer neuen Version.

## Benennung

Layer-Befehlsnamen sind global. Zwei Layer-Repositories dürfen nicht denselben
Layer-Namen installieren.

Empfohlene Regeln:

- Kleinbuchstaben-Kebab-Case verwenden: `dev`, `security`, `sysops`;
- Repository-Name, Manifest-Name, Installationsname und Binärname sollten
  übereinstimmen;
- eingebaute xfetch-Unterbefehle vermeiden: `plugin`, `theme`, `wasm`,
  `schema`, `layer`, `run`, `doctor`, `update`, `config`, `paths`, `env`,
  `modules`, `completions`, `man`, `build-info`, `self-uninstall`;
- Namen vermeiden, die wahrscheinlich zukünftige Core-Befehle werden;
- Feature-Namen leben unter dem Layer (`xfetch dev review`), nicht im globalen
  Layer-Namespace; ein Feature, das einen eigenen Top-Level-Befehl benötigt,
  wird ein separater Layer (zum Beispiel `git` -> `xfetch git`).

Die Artefakt- und Manifest-Namen folgen automatisch:

```text
xfetch-layer-<name>
xfetch-layer-<name>.wasm
xfetch-layer-<name>.json
```

## Versionierung

Es existieren zwei unabhängige Versionen:

- die Layer-Paketversion (`Cargo.toml`, Manifest-`version`, Katalog-`version`);
- der xfetch-Release-Zug (`catalog_version`, `min_xfetch_version`).

Regeln:

- `min_xfetch_version` ist die minimale Core-Version, die den Layer ausführen
  kann.
- `sdk_version` hält die Version von `xfetch-layer-api` fest.
- `catalog_version` verfolgt den Release-Zug des Layer-Repositories, nicht die
  Layer-Semver.
- Ein Layer kann unabhängig vom Core veröffentlicht werden, aber Protokoll-
  und WIT-Versionen bleiben fest, bis ein bewusster Vertrags-Release erfolgt.

## Katalog-Erzeugung

Halte `index.json` generiert, nicht handbearbeitet:

```bash
python3 scripts/generate_catalog.py
python3 scripts/generate_catalog.py --check
```

Der Generator sollte:

- `layers/*` durchsuchen;
- jedes Manifest oder `Cargo.toml` lesen;
- stabile sortierte Einträge schreiben;
- `kind: "layer"` einfügen;
- `repo`, `ref`, `sdk_version` und `min_xfetch_version` bewahren;
- fehlschlagen, wenn ein Layer-Name mit einem eingebauten Befehl oder einem
  anderen Layer-Repository kollidiert.

## Validierung des Routing-Katalogs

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
- eindeutige Routennamen und geordnete Prioritäten;
- `repo` und `index` bei jeder Route;
- sichere, eindeutige Layer-Namen, die nicht mit eingebauten Befehlen
  kollidieren;
- `kind: "layer"` bei Einträgen, wenn vorhanden.

Kategorie-Repositories behalten ihre eigene `index.json`. Der zentrale Katalog
verweist nur auf sie. Das Hinzufügen eines Features zu einem Layer-Repository
genügt; kein zentraler Eintrag ist erforderlich, wenn das Routing dynamisch ist.

Der Core verwendet bereits standardmäßig den zentralen Routing-Katalog. Die
verbleibende Arbeit ist operativ: die Layer-Repositories erstellen, ihre Indizes
veröffentlichen und ihre Routen zu `xfetch-layers/catalog` hinzufügen.

## Vertrauen

Ein Katalog ist Discovery-Metadaten, keine Fähigkeitsgewährung. Die Installation
verifiziert weiterhin:

- Manifest-Schema;
- Wasm-Artefakt;
- optionales `--sha256`;
- Repository- und Pfadsicherheit;
- Validierung des installierten Namens.

Lass nicht zu, dass ein Katalogeintrag die Absicht des Nutzers stillschweigend
überschreibt. Der Nutzer sollte Repository und Artefaktquelle vor der
Installation sehen können.
