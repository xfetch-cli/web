# wasm-crypto

Krypto-Spotpreise (BTC, ETH, ...) aus einem sandboxed WebAssembly-Gast.

- **Art:** `info_provider`
- **Artefakt:** `xfetch-plugin-wasm-crypto.wasm` (core module)
- **Faehigkeiten:** `https://api.coinbase.com/*`
- **Sprache:** Rust

## Installation

WebAssembly-Unterstützung wird von der optionalen `wasm`-Laufzeitschicht bereitgestellt: Installiere sie mit `xfetch install wasm` (oder `xfetch layer install wasm`), bevor du dieses Plugin nutzt. Das Kern-Binary linkt die Wasm-Laufzeit nicht; ohne die Schicht melden Wasm-Plugins einen Installationshinweis. Native Plugins brauchen sie nicht.

```bash
xfetch install wasm
xfetch plugin install wasm-crypto
# oder aus einem lokalen Checkout
xfetch plugin install ./plugins/wasm-crypto
```

Kataloginstallationen laden das vorgebaute `.wasm`-Artefakt herunter, das durch `artifact_url` und `sha256` im Plugin-Manifest gepinnt ist. Ein lokaler Checkout baut bei Bedarf über das Manifest; `--source` erzwingt einen Build und `--prebuilt` verlangt ein veröffentlichtes Artefakt.

## Konfiguration

```jsonc
{
    "info_plugins": [{ "plugin": "wasm-crypto", "args": { "assets": ["BTC", "ETH"], "currency": "EUR" } }],
    "modules": ["plugin:wasm-crypto"]
}
```

## Argumente

| Feld | Typ | Standard | Beschreibung |
|-------|------|---------|-------------|
| `assets` | string[] | `["BTC","ETH","SOL"]` | Symbole (maximal fuenf). |
| `currency` | string | `USD` | Quotierungswaehrung; Symbole fuer USD, EUR und GBP. |

## Ausgabe

```
BTC: $77,331.71
ETH: $2,536.05
```

## Hinweise

Das Manifest erlaubt nur den Coinbase-Ursprung; jede andere URL wird verweigert. Fehler pro Asset werden als `unavailable`-Zeile angezeigt.
