# Fehlerbehebung

## `xfetch <name>` meldet „unknown command or layer“

Ursachen:

- der Layer ist nicht installiert;
- der Name passt nicht zu `xfetch-layer-<name>`;
- die Binärdatei liegt in einem Verzeichnis, das nicht durchsucht wird;
- der Name enthält ungültige Zeichen;
- eine reine Datei mit demselben Namen existiert nur im aktuellen Verzeichnis
  (sie wird absichtlich ignoriert).

Prüfungen:

```bash
xfetch layer list
xfetch layer info <name>
ls ~/.config/xfetch/layers/
echo "$PATH"
echo "$XFETCH_LAYER_DEV_DIR"
```

Behebung:

```bash
xfetch layer install <name>
# oder
xfetch layer install ./layers/<name>
# oder
XFETCH_LAYER_DEV_DIR=/path/to/layers xfetch <name>
```

## Ein eingebauter Befehl läuft statt meines Layers

Eingebaute Befehle gewinnen:

```text
plugin, extension, command, layer, run, theme, logo, effects, addon, install,
update, doctor, modules, config, completions, man, schema, paths, env,
build-info, self-uninstall
```

Benenne den Layer um. Verwende keinen eingebauten Namen. `wasm` ist kein
eingebauter Befehl mehr: Es ist der offizielle optionale Runtime-Layer, der nach
der Installation als Layer (`xfetch wasm ...`) aufgerufen wird. `install <name>`
ist ein eingebauter Alias von `layer install`.

## `--flag` wurde nicht von xfetch angewendet

Globale Flags müssen vor dem Layer-Namen stehen:

```bash
xfetch --json inventory
```

Nach dem Layer-Namen gehören Argumente dem Layer:

```bash
xfetch inventory --json
```

Der Layer muss `--json` selbst parsen. Verwende `xfetch layer info`, um zu
sehen, was der Layer anbietet.

## Der Layer endet mit „not executable“

Das native Artefakt existiert, aber das Ausführbar-Bit fehlt:

```bash
chmod +x ~/.config/xfetch/layers/xfetch-layer-<name>
```

Installiere neu oder baue mit den korrekten Berechtigungen neu. Der Installer
kopiert die Berechtigungen aus der Quelle.

## „returned invalid JSON“

Ein Layer muss genau ein `LayerResponse`-JSON-Objekt nach stdout schreiben. Er
darf keinen rohen Text, keine Logs und keine mehreren JSON-Dokumente ausgeben.

Korrekt:

```json
{"exit_code":0,"stdout":"hello","stderr":"","render":false}
```

Falsch:

```text
hello
```

Verwende `xfetch-layer-api::write_layer_response` oder serialisiere
`LayerResponse` selbst. Sende Diagnosen nach `stderr`.

## Hooks laufen nicht

Checkliste:

- [ ] Der Layer ist installiert.
- [ ] Der Layer ist in der `layers`-Konfiguration aufgeführt.
- [ ] Der gewünschte Hook steht im `hooks`-Array.
- [ ] Der Hook-Name ist exakt `pre_fetch` oder `post_render`.
- [ ] Du bist nicht in `--share`, der TUI-Vorschau oder `run --render`.
- [ ] Für `post_render` verwendest du den normalen Text-Fetch, nicht `--json`,
      `--get` oder ein Template.
- [ ] Der Hook hat gültiges JSON zurückgegeben.
- [ ] Der Hook hat sein Timeout nicht überschritten.

Beispiel:

```jsonc
{
  "layers": [
    { "layer": "dev-context", "hooks": ["pre_fetch"] }
  ]
}
```

## Hook läuft, ändert aber nichts

Für `pre_fetch` muss die Antwort `config` enthalten, und das Objekt muss als
vollständige `Config` geparst werden können:

```json
{ "exit_code": 0, "config": { "layout": "minimal", "modules": ["os"] } }
```

Für `post_render` muss die Antwort `lines` enthalten:

```json
{ "exit_code": 0, "lines": ["line one", "line two"] }
```

Die Rückgabe von `null` bedeutet „keine Änderung“.

## Hook-Änderungen gehen verloren

Der Core bewahrt:

- die `layers`-Liste des Nutzers;
- `no_color`;
- `disable_ip_fetching` bei `--offline`;
- `disable_cache` bei `--no-cache`.

Wenn dein Hook versucht, diese zu ändern, bleibt es nicht erhalten. Ändere
andere Felder.

## Wasm-Layer hat eine Fähigkeit verweigert bekommen

Untersuche das Sidecar-Manifest:

```bash
xfetch layer info <name>
cat ~/.config/xfetch/layers/xfetch-layer-<name>.json
```

Füge die minimale Fähigkeit hinzu und installiere neu. Beispiele:

- HTTP: Füge das URL-Glob zu `capabilities.http.allow` hinzu;
- exec: Füge den Programmdateinamen zu `capabilities.exec.allow` hinzu;
- Dateien: Füge einen schreibgeschützten Mount oder einen
  Host/Guest/Mode-Mount hinzu;
- env: Füge den Variablennamen zu `capabilities.env` hinzu.

Gewähre `["*"]` nur, wenn nötig.

## Wasm-Layer überschreitet das Timeout

- Erhöhe `limits.timeout_ms` im Manifest.
- Für Befehle ist ein ausdrückliches CLI-Timeout vom Layer-Dispatch nicht
  verfügbar; das Manifest ist maßgeblich.
- Für Hooks gilt das Manifest-Limit, nicht `timeout_secs`.
- Reduziere die Arbeit oder teile den Layer in Befehle auf.

## Nativer Layer überschreitet das Timeout

- Erhöhe `timeout_secs` in der `layers`-Konfiguration für Hooks.
- Erhöhe für einen nativen Befehl `limits.timeout_ms` im Sidecar-Manifest.
- `0` deaktiviert das native Limit, sollte aber vorsichtig verwendet werden.

## Wasm-Addons oder -Befehle melden einen fehlenden Runtime-Layer

Die Wasm-Runtime ist nicht mehr in den Core eingelinkt; sie wird als offizieller
Layer `wasm` ausgeliefert. Installiere ihn mit:

```bash
xfetch install wasm
# oder
xfetch layer install wasm
```

Ohne ihn ist `xfetch wasm ...` nicht verfügbar, und Installation/Ausführung von
Wasm-Plugins, -Effekten, -Extensions, -Commands oder -Layern schlägt mit einem
Installationshinweis fehl. `xfetch layer list` sollte `wasm` zeigen;
`xfetch wasm --help` sollte nach der Installation funktionieren. Der Layer
deklariert `guest_runtime` in seiner `xfetch-layer.json`; direkte
Native-Dateiinstallationen benötigen das benachbarte Manifest-Sidecar, um diese
Metadaten zu erhalten.

## Prebuilt-Artefakt-Installation oder -Update schlägt fehl

- **Keine `xfetch-artifacts.json` / kein Artefakt für diese Plattform**: Das
  Layer-Repository hat kein Prebuilt-Binary für das Host-Target. Installiere ohne
  `--prebuilt`, um aus dem Quellcode zu bauen, nutze `--source` oder verlasse
  dich auf den normalen Fallback. `net` hat derzeit eine leere `artifacts`-Map
  (Beta), während `git`/`security` keinen Sidecar haben.
- **`--prebuilt` verweigert den Source-Fallback**: `--prebuilt` gilt nur für
  Katalognamen und verlangt ein veröffentlichtes Artefakt für den Host. Es
  scheitert bei lokalen Pfaden, URLs, `--repo`, fehlenden Einträgen und nicht
  unterstützten Plattformen. Entferne `--prebuilt` (oder nutze `--source`), um
  aus dem Quellcode zu kompilieren.
- **SHA-256-Mismatch oder ungültige Metadaten**: Prebuilt-Install/Update ist
  fail-closed. Prüfe, ob Sidecar-URL/Digest zu den veröffentlichten Bytes und
  zum Schema passen (`schema_version: 1`, `kind: "layer"`, `artifacts`-Objekt mit
  64-Hex-Digests). Ein Mismatch ist ein Fehler und baut nie still neu; `update`
  behält die installierte Version und endet mit Non-Zero-Exit.
- **Source-Build erzwingen**: übergib `--source` an `xfetch layer install <name>`
  oder `xfetch layer update <name>` (und `layer update --all`), um
  Prebuilt-Artefakte zu ignorieren und aus committetem Quellcode zu bauen.
  `--prebuilt` und `--source` schließen sich aus.
- **`--prebuilt` mit `--repo`, einem Pfad oder einer URL**: nicht unterstützt;
  entferne `--prebuilt` oder nutze einen einfachen Katalognamen.
- **`--all` mit `--repo`**: wird als Nutzungsfehler abgelehnt.
- **Runtime-Layer-Sidecar fehlt nach Roh-Binary-Installation**: stelle sicher,
  dass das Release-Asset sein benachbartes Manifest hat (`xfetch-layer.json`, vom
  Installer als `xfetch-layer-<name>.json` kopiert), oder installiere neu aus
  dem Katalog mit einer Repository-`xfetch-layer.json`.

## `xfetch layer search` schlägt fehl oder findet nichts

- Die Standardquelle ist der zentrale Routing-Katalog
  `xfetch-layers/catalog` (`catalog_version` `0.2.0`).
- `dev` ist die erste Route; die aktuelle Reihenfolge ist `dev` (0), `security`
  (10), `git` (20), `net` (30), `wasm` (40), und jede Route verweist auf eine
  `index.json` eines Layer-Repositories.
- Wenn ein Layer-Repository-Index fehlt oder nicht verfügbar ist, wird diese
  Route mit einer Warnung übersprungen.
- Wenn keine Route den Layer enthält, liefert die Suche nichts. Prüfe für
  offizielle Layer, ob die Route existiert und ihre `index`-URL auf den
  `main`-Branch des Repositories zeigt; ein veralteter Fork/lokaler
  `XFETCH_LAYER_INDEX` kann neuere Routen ebenfalls verbergen.
- Verwende einen lokalen Routing-Katalog zum Testen:

```bash
XFETCH_LAYER_INDEX=./index.json xfetch layer search git
```

- Prüfe, ob der zentrale Katalog gültiges JSON mit `schema_version: 1` ist.
- Prüfe, ob jede Route `repo` und `index` hat.
- Prüfe Netzwerk und `--offline`.

## `xfetch layer install <name>` installiert aus dem falschen Repository

Der Core löst den Layer über die geordneten Routen auf und verwendet das `repo`
des passenden Eintrags. `dev` ist zuerst.

Prüfungen:

- Ist der Layer-Name über Layer-Indizes hinweg doppelt vorhanden? Duplikate
  sind ein Katalogfehler.
- Ist `dev` noch die erste Route?
- Entspricht die Routenreihenfolge deinen Erwartungen?
- Hat der Layer-Index-Eintrag den korrekten `name`/`install`?
- Verweisen Eintrag oder Route auf das beabsichtigte Repository?

Override für eine Installation:

```bash
xfetch layer install <name> --repo https://github.com/xfetch-layers/<layer>.git
```

## `xfetch schema <name>` kennt meinen Layer nicht

`xfetch schema` ist ein geschlossener Core-Befehl. Ein Layer kann keine
Schema-Art hinzufügen.

Verwende:

```bash
xfetch <name> schema
```

oder dokumentiere die Schema-Datei separat. Wenn exakt `xfetch schema <name>`
erforderlich ist, braucht der Core einen generischen
Schema-Delegationsmechanismus.

## `xfetch --help` listet den Layer nicht

Erwartet. Installierte Layer sind nicht Teil der statischen clap-Hilfe.
Verwende:

```bash
xfetch layer list
xfetch layer info <name>
```

Die TUI listet ebenfalls installierte Layer.

## Der Layer erscheint nicht in der TUI

- Ist er in `~/.config/xfetch/layers` oder `XFETCH_LAYER_DEV_DIR` installiert?
- Beginnt der Dateiname mit `xfetch-layer-`?
- Ist es eine native Binärdatei oder `.wasm`?
- Unter Windows: native verwendet `.exe`, Wasm nicht.

## `layer info` kann den Layer nicht beschreiben

`layer info` führt die Operation `describe` aus. Wenn der Layer sie nicht
implementiert, warnt der Core.

Behebung:

- Verwende `read_layer_request()` aus dem SDK für automatisches describe;
- oder gib einen gültigen `LayerDescription` aus dem `describe`-Zweig zurück;
- oder ignoriere die Warnung, wenn keine Metadaten benötigt werden.

## Überraschungen bei Windows-Namen

Korrekte Namen:

```text
xfetch-layer-<name>.exe        native
xfetch-layer-<name>.wasm       wasm
xfetch-layer-<name>.json       sidecar
```

Die Wasm- und Sidecar-Namen enthalten nie `.exe`.

## Runtime-Wechsel lässt die alte Binärdatei aktiv

Installer entfernen das Artefakt der alternativen Laufzeit für Layer. Wenn du
Dateien manuell kopiert hast, entferne die veraltete:

```bash
xfetch layer remove <name>
xfetch layer install <source>
```

## Nicht-UTF-8-Argumente

Der CLI-Parser lehnt Nicht-UTF-8-argv ab. Verwende UTF-8-Pfade und -Argumente.

## Logs und Diagnose

- `--verbose` / `--log-level debug` für Core-Diagnose.
- `--log-json` für maschinenlesbare Logs.
- `stderr` des Layers wird vom Core ausgegeben.
- Bei Hooks sind Fehler Warnungen; prüfe stderr nach einem Fetch.
