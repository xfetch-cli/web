# decrypt

Enthüllt jede Inhaltszeile aus verwürfelten Glyphen, bevor sie sich auf dem
endgültigen Text einpendelt. Die Verwürfelung ist deterministisch, ANSI-Sequenzen
(Farben und Nerd-Font-Icons) bleiben intakt.

- **Runtime:** native Binärdatei (`xfetch-effect-decrypt`).
- **Plattformen:** Linux, macOS und Windows.
- **Fähigkeiten:** keine; reine Berechnung über die gerenderten Zeilen.

## Installieren

```bash
xfetch effects install decrypt
# oder aus einem lokalen Checkout
xfetch effects install ./effects/decrypt
```

## Konfiguration

```jsonc
{
  "effects": {
    "plugin": "decrypt",
    "duration_ms": 1500,
    "fps": 30
  }
}
```

| Feld | Typ | Standard | Beschreibung |
| --- | --- | --- | --- |
| `plugin` | string | — | Muss `decrypt` sein. |
| `duration_ms` | number | `1500` | Gesamtdauer in Millisekunden. |
| `fps` | number | `30` | Frames pro Sekunde. |
| `style` | string | none | Vom Protokoll akzeptiert, ungenutzt. |
| `args` | object | none | Vom Protokoll akzeptiert, ungenutzt. |
| `timeout_secs` | number | Core-Standard | Sicherheitsnetz für den Prozess. |

Effekte sind Opt-in: Ohne installierte Binärdatei rendert xfetch normal. Zum
Verketten ein `"effects"`-Array verwenden.

## Verhalten

- Frames = `duration_ms * fps / 1000` (mindestens einer).
- Jeder Frame wartet `1000 / fps` ms.
- Der letzte Frame entspricht exakt dem gerenderten Inhalt.
- Beantwortet Admin-`describe` mit Name, Version, Kind und Optionen.

## Protokoll

Die Anfrage enthält die gerenderten `lines` plus `style`, `duration_ms`, `fps`
und `args`; die Antwort ist eine nicht-leere Liste von `{ delay_ms, lines }`.
Siehe [Effect SDK](https://github.com/xfetch-cli/api/blob/main/docs/effect-sdk.md).
