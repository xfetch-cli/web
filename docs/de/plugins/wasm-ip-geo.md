# wasm-ip-geo

Oeffentliche IP, Standort, Netzwerk und Zeitzone ueber ipapi.co, als Python-Komponente.

- **Art:** `info_provider`
- **Artefakt:** `wasm-ip-geo.wasm` (component)
- **Faehigkeiten:** `https://ipapi.co/*`
- **Sprache:** Python (componentize-py)

## Installation

WebAssembly-Unterstützung wird von der optionalen `wasm`-Laufzeitschicht bereitgestellt: Installiere sie mit `xfetch install wasm` (oder `xfetch layer install wasm`), bevor du dieses Plugin nutzt. Das Kern-Binary linkt die Wasm-Laufzeit nicht; ohne die Schicht melden Wasm-Plugins einen Installationshinweis. Native Plugins brauchen sie nicht.

```bash
xfetch install wasm
xfetch plugin install wasm-ip-geo
# oder aus einem lokalen Checkout
xfetch plugin install ./plugins/wasm-ip-geo
```

Kataloginstallationen laden das vorgebaute `.wasm`-Artefakt herunter, das durch `artifact_url` und `sha256` im Plugin-Manifest gepinnt ist. Ein lokaler Checkout baut bei Bedarf über das Manifest; `--source` erzwingt einen Build und `--prebuilt` verlangt ein veröffentlichtes Artefakt.

## Konfiguration

```jsonc
{
    "info_plugins": [{ "plugin": "wasm-ip-geo", "args": { "fields": ["ip", "location", "org", "timezone"] } }],
    "modules": ["plugin:wasm-ip-geo"]
}
```

## Argumente

| Feld | Typ | Standard | Beschreibung |
|-------|------|---------|-------------|
| `fields` | string[] | all four | Beliebige aus `ip`, `location`, `org`, `timezone`. |

## Ausgabe

```
ip: 203.0.113.42 (IPv4)
location: Madrid, MD - Spain
network: Example Telecom S.A.
timezone: Europe/Madrid (UTC+0200)
```

## Hinweise

Nur ipapi.co ist erlaubt. Die Komponente braucht rund 256 MiB Speicher, da CPython eingebettet ist.
