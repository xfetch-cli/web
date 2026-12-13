# wasm-matrix

Matrix-artiger Glyphen-Reveal, kompiliert zu WebAssembly. Jedes sichtbare Zeichen
wird mit deterministischen Glyphen verwürfelt und löst sich vor der
Fortschrittskurve auf; der letzte Frame entspricht immer dem Originalinhalt.

- **Runtime:** WebAssembly-Core-Modul (`wasm32-wasip1`).
- **Artefakt:** `xfetch-effect-wasm-matrix.wasm`.
- **Plattformen:** Linux, macOS und Windows in einem Wasm-fähigen xfetch-Build.
- **Fähigkeiten:** keine (reine Berechnung); das Manifest deklariert keine Hosts.

## Bauen und installieren

```bash
rustup target add wasm32-wasip1
cargo build --release --target wasm32-wasip1 -p xfetch-effect-wasm-matrix

xfetch effects install wasm-matrix
# oder aus einem lokalen Checkout (baut bei Bedarf über das Manifest)
xfetch effects install ./effects/wasm-matrix
```

## Konfiguration

```jsonc
{
  "effects": [
    { "plugin": "wasm-matrix", "duration_ms": 900, "fps": 30 }
  ]
}
```

| Feld | Typ | Standard | Beschreibung |
| --- | --- | --- | --- |
| `plugin` | string | — | Muss `wasm-matrix` sein. |
| `duration_ms` | number | `900` | Gesamtdauer in Millisekunden. |
| `fps` | number | `30` | Frames pro Sekunde. |
| `style` | string | none | Vom Protokoll akzeptiert, ungenutzt. |
| `args` | object | none | Vom Protokoll akzeptiert, ungenutzt. |
| `timeout_secs` | number | Manifest-Limit | Sicherheitsnetz für den Gast. |

## Verhalten

- Frames = `duration_ms * fps / 1000` (mindestens einer).
- ANSI-Sequenzen bleiben intakt; nur sichtbare Zeichen werden verwürfelt.
- Beantwortet Admin-`describe` und folgt sonst dem Effekt-Protokoll. Gast-Logs
  laufen über die Host-Bridge.

## Protokoll

Derselbe `xfetch-effect-api`-JSON-Vertrag wie native Effekte; die Komponente
nutzt die `effect`-World aus `xfetch:runtime@0.1.0`. Siehe
[Effect SDK](https://github.com/xfetch-cli/api/blob/main/docs/effect-sdk.md) und
[WebAssembly-Gäste](wasm).
