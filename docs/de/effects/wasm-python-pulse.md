# wasm-python-pulse

Zeilenweiser Reveal mit wachsendem Block-Gradient-Cursor, geschrieben in Python
und mit `componentize-py` zu einer WebAssembly-Komponente kompiliert. Der letzte
Frame entspricht exakt dem gerenderten Inhalt, Verkettung ist also nahtlos.

- **Runtime:** WebAssembly-Komponente, World `effect`, bereitgestellt von der optionalen `wasm`-Schicht aus `xfetch-layers/wasm`.
- **Artefakt:** `wasm-python-pulse.wasm`.
- **Plattformen:** Linux, macOS und Windows mit installierter optionaler `wasm`-Laufzeitschicht (`xfetch install wasm`).
- **Fähigkeiten:** keine (nur `log`); der Host erzwingt die Manifest-Deadline
  über Epoch Interruption.
- **Toolchain:** `componentize-py` >= 0.25.

## Bauen und installieren

WebAssembly-Unterstützung ist nicht in das Kern-Binary gelinkt. Installiere zuerst die optionale `wasm`-Laufzeitschicht mit `xfetch install wasm` (oder `xfetch layer install wasm`); ohne sie melden Wasm-Effekte einen Installationshinweis. Native Effekte brauchen sie nicht.

```bash
xfetch install wasm
python3 -m venv .venv
. .venv/bin/activate
pip install -r requirements.txt
componentize-py -d ../../../api/wit -w effect componentize app -p . -o dist/wasm-python-pulse.wasm

xfetch effects install wasm-python-pulse
# oder aus einem lokalen Checkout
xfetch effects install ./effects/wasm-python-pulse
```

Kataloginstallationen laden das vorgebaute `.wasm`-Artefakt herunter, das durch `artifact_url` und `sha256` im Manifest gepinnt ist; ein lokaler Checkout baut bei Bedarf über das Manifest. `--source` erzwingt einen Build und `--prebuilt` verlangt ein veröffentlichtes Artefakt.

## Konfiguration

```jsonc
{
  "effects": [
    { "plugin": "wasm-python-pulse", "duration_ms": 800, "fps": 30 }
  ]
}
```

| Feld | Typ | Standard | Beschreibung |
| --- | --- | --- | --- |
| `plugin` | string | — | Muss `wasm-python-pulse` sein. |
| `duration_ms` | number | `800` | Gesamtdauer in Millisekunden. |
| `fps` | number | `30` | Frames pro Sekunde. |
| `style` | string | none | Vom Protokoll akzeptiert, ungenutzt. |
| `args` | object | none | Vom Protokoll akzeptiert, ungenutzt. |
| `timeout_secs` | number | Manifest-Limit | Sicherheitsnetz für den Gast. |

## Verhalten

- Zeigt eine Zeile nach der anderen: `gezeigte Zeilen = ceil(progress * total)`.
- Hängt einen Block-Cursor (`▁▂▃▄▅▆▇█`) an, bis die letzte Zeile sichtbar ist.
- Vorherige Frames warten `1000 / fps`; der letzte ist sofort und identisch zum
  Inhalt.
- Beantwortet Admin-`describe` mit Name, Version, Kind, Beschreibung und
  Optionen.

## Protokoll

Liest einen `EffectRequest`-JSON-String und gibt einen `EffectResponse`-JSON-
String zurück; der letzte Frame muss den Originalzeilen entsprechen. Siehe
[Effect SDK](https://github.com/xfetch-cli/api/blob/main/docs/effect-sdk.md).
