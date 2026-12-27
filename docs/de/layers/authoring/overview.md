# Übersicht

## Was ein Layer ist

Ein Layer ist ein vollständiges, installierbares Feature für xfetch. Es ist
eine ausführbare Datei oder ein WebAssembly-Gast, den der Core als separaten
Prozess ausführt. Die Installation eines Layers macht seine Befehle verfügbar;
die Aktivierung in der Konfiguration erlaubt ihm die Teilnahme am
Fetch-Lebenszyklus.

Die entscheidende Eigenschaft ist die Befehlsoberfläche:

```bash
xfetch <layer> [args...]
```

Ein Layer namens `inventory` wird als `xfetch-layer-inventory` installiert und
als `xfetch inventory` aufgerufen. Ein Layer namens `git` wird als
`xfetch git` aufgerufen. Ein `run`-Präfix ist nicht erforderlich.

Die zweite Eigenschaft ist die optionale Fetch-Hook-Oberfläche:

```jsonc
{
  "layers": [
    { "layer": "demo", "hooks": ["pre_fetch", "post_render"] }
  ]
}
```

Hooks sind Opt-in. Die Installation eines Layers verändert den Fetch nicht von
selbst.

## Vokabular

| Begriff | Bedeutung |
| --- | --- |
| Layer | Das logische Feature und sein ausführbares Artefakt bzw. Gast-Artefakt |
| Layer-Name | Der kurze Top-Level-Befehlsname, zum Beispiel `inventory` |
| Installierte Binärdatei | `xfetch-layer-<name>` (`xfetch-layer-<name>.exe` unter Windows) |
| Installiertes Wasm | `xfetch-layer-<name>.wasm` plus `xfetch-layer-<name>.json` |
| Layer-Verzeichnis | `~/.config/xfetch/layers` |
| Anfrage | JSON, das der Core über stdin an den Layer sendet |
| Antwort | JSON, das der Layer über stdout zurückgibt |
| Operation | `command`, `describe`, `pre_fetch` oder `post_render` |
| Hook | Ein Layer-Aufruf während des Fetch-Lebenszyklus |
| Katalog | Remote-`index.json`, die installierbare Layer bewirbt |
| Layer-Repository | Ein Repository wie `xfetch-layers/dev`, das ein Layer-Bundle ausliefert |
| Routing-Katalog | Geordnete Layer-Routen; `dev` zuerst, dann die Indizes der einzelnen Layer-Repositories |

## Die zwei Ausführungsoberflächen

### 1. Befehle

Der Core löst einen unbekannten Top-Level-Befehl als Layer auf:

```text
xfetch inventory
  -> clap external subcommand
  -> Core löst xfetch-layer-inventory auf
  -> operation = "command"
  -> argv = []
  -> Layer gibt LayerResponse { stdout: "<report JSON>", exit_code: 0 } zurück
  -> Core gibt stdout aus
```

Beispiele:

```bash
xfetch inventory
xfetch inventory sign report.json --key key
xfetch inventory verify report.json --signature report.sig \
  --allowed-signers allowed_signers --identity inventory-demo
xfetch inventory compare before.json after.json \
  --before-signature before.sig --after-signature after.sig \
  --allowed-signers allowed_signers --identity inventory-demo
```

Der Layer ist dafür verantwortlich, `argv` nach seinem eigenen Namen zu
parsen. Der Core kennt den Unterbefehlsbaum des Layers nicht.

### 2. Fetch-Hooks

Hooks sind ausdrücklich in der Konfiguration angegeben. Sie sind keine Befehle
und verlangen nicht, dass der Nutzer den Layer-Namen eingibt.

```jsonc
{
  "layers": [
    {
      "layer": "dev-context",
      "hooks": ["pre_fetch"],
      "args": { "profile": "work" },
      "timeout_secs": 10
    },
    {
      "layer": "dev-decorate",
      "hooks": ["post_render"],
      "args": { "style": "compact" }
    }
  ]
}
```

- `pre_fetch` erhält die aufgelöste Konfiguration und kann sie ersetzen. Nutze
  ihn, um Module, Layout, Farben, Labels, Formate, Effekte, Plugins,
  Logo-Einstellungen oder jedes andere Konfigurationsfeld zu ändern.
- `post_render` erhält die gerenderten Inhaltszeilen und kann sie ersetzen.
  Nutze ihn, um die ausgegebenen Zeilen zu dekorieren, zu filtern oder neu
  anzuordnen.

Hooks laufen in Konfigurationsreihenfolge. Ein fehlschlagender Hook wird auf
stderr gemeldet und übersprungen; er kann den Fetch nicht abbrechen.

## Native und WebAssembly-Layer

| Laufzeit | Artefakt | Prozessmodell | Am besten geeignet für |
| --- | --- | --- | --- |
| Native | `xfetch-layer-<name>` | Gewöhnlicher OS-Prozess, ohne Sandbox | Dateien, `ssh-keygen`, git, Paketmanager, lokale Werkzeuge |
| Wasm-Core-Modul | `xfetch-layer-<name>.wasm` | wasmtime, WASI, Manifest-Richtlinie | Portable Logik mit ausdrücklichen Fähigkeiten |
| Wasm-Komponente | `xfetch-layer-<name>.wasm` | wasmtime-Component-Model, typisierter WIT-Host | Portable Komponenten mit typisierten Host-Aufrufen |

Native Layer sind die einfachste Wahl, wenn das Feature lokale Werkzeuge
ausführen oder beliebige Dateien lesen muss. Wasm-Layer sind die Wahl, wenn
Portabilität und standardmäßig verweigerte Fähigkeiten wichtiger sind als
direkter Systemzugriff.

## Lebenszyklus

```text
Autor schreibt einen Layer
  -> baut native Binärdatei oder Wasm-Artefakt + xfetch-layer.json
  -> veröffentlicht einen Katalogeintrag (kind: "layer")
  -> veröffentlicht optional vorgebaute native Artefakte (xfetch-artifacts.json)
  -> Nutzer führt xfetch layer install <name> (oder xfetch install <name>) aus
     -> Core löst Katalog/Repository/Quelle auf
     -> bevorzugt ein verifiziertes Prebuilt-Artefakt für das Host-Target
     -> oder baut mit --source / ohne Artefakt aus dem Quellcode
     -> schreibt Artefakt + Sidecar + Installations-Receipt atomar
  -> Nutzer führt xfetch <name> [args...] aus
  -> optional: Nutzer fügt den Layer der Konfigurationsliste "layers" hinzu
     -> pre_fetch und/oder post_render laufen während des Fetch
```

Verwaltungsbefehle:

```bash
xfetch layer install <name|path|url>
xfetch install <name>
xfetch layer install <path> --repo <repo>
xfetch layer install <wasm-url> --sha256 <64-hex>
xfetch layer install <name> --prebuilt
xfetch layer install <name> --source
xfetch layer list
xfetch layer list --verbose
xfetch layer info <name>
xfetch layer search <query>
xfetch layer available
xfetch layer update <name>
xfetch layer update --all
xfetch layer update --all --check
xfetch layer rollback <name>
xfetch layer remove <name>
```

Aliase:

```bash
xfetch layers ...     # dasselbe wie xfetch layer ...
xfetch capas ...      # dasselbe wie xfetch layer ...
xfetch addon layer ...  # einheitliche Addon-Familienform
xfetch install <name> # dasselbe wie xfetch layer install <name>
```

## Wann ein Layer gebaut werden sollte

Baue einen Layer, wenn das Feature:

- einen eigenen Top-Level-Befehl verdient;
- außerhalb der Core-Binärdatei und des Core-Release-Zyklus leben kann;
- von unabhängiger Versionierung und Installation profitiert;
- die Fetch-Ausgabe auf eine Art ändern muss, die Opt-in ist;
- in einem Layer-Repository gruppiert werden sollte, etwa `dev`, `git`,
  `security`, `net` oder `wasm`.

Baue keinen Layer, wenn das Feature:

- vor jedem Installationsschritt verfügbar sein muss;
- sich in einen vorhandenen eingebauten Befehl integrieren muss, was die
  aktuelle Befehlsoberfläche nicht ausdrücken kann (zum Beispiel
  `xfetch schema inventory`);
- automatisch in `xfetch --help`, Completionen und der Man-Page erscheinen
  muss;
- aus Vertrauensgründen Teil der signierten Core-Binärdatei sein muss.

## Verhältnis zu anderen Addon-Familien

| Familie | Aufruf | Rolle | Konfiguration |
| --- | --- | --- | --- |
| Plugin | Während des Fetch | Info-Zeilen oder Logo-Frames hinzufügen | `info_plugins`, `logo_animation` |
| Effekt | Während des Fetch | Gerenderte Zeilen animieren | `effects` |
| Erweiterung | Beim Laden der Konfiguration | Die aufgelöste Konfiguration verändern | `config_providers` |
| Command-Addon | `xfetch run <name>` | Einen On-Demand-Befehl ausführen | keine |
| Layer | `xfetch <name>` | Top-Level-Befehl und optionale Fetch-Hooks | `layers` für Hooks |

## Aktueller Implementierungsstand

Implementiert:

- Protokollversion 1 und `kind: "layer"`;
- Crate `xfetch-layer-api` 0.3.3 und World `layer` in
  `xfetch:runtime@0.1.0`;
- direkter Dispatch über `xfetch <name>` und der Alias `xfetch install <name>`;
- native und Wasm-Ausführung; die Wasm-Runtime wird als optionaler offizieller
  Layer `wasm` (`xfetch install wasm`) ausgeliefert und der Core linkt wasmtime
  nicht mehr;
- `describe`;
- `pre_fetch` und `post_render`;
- install, list, info, search, update, rollback, remove;
- vorgebaute native Artefakte über `xfetch-artifacts.json`, SHA-256-Prüfung,
  `--prebuilt`/`--source`-Install/Update-Richtlinie, fail-closed Fehler;
- offizielle Routing-Einträge für `dev`, `security`, `git`, `net` und `wasm`;
- Receipts, Backup, Doctor, Pfade, Schema-Arten, TUI-Auflistung und
  -Beschreibung;
- Tests und Help-Snapshots.

Bekannte Einschränkungen:

- eine Routing-Katalogquelle;
- keine automatische Hilfe-/Completion-/Man-Integration;
- `xfetch schema` ist geschlossen;
- native Layer laufen ohne Sandbox;
- Nicht-UTF-8-Befehlsargumente werden abgelehnt.

Diese Einschränkungen werden an der jeweiligen Stelle erklärt und in
[08 Organisation und Dokumentation](organization.md) zusammengefasst.
