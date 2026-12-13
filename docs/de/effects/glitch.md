# glitch

Lässt den Inhalt durch verwürfelte Glyphen stottern, mit zufälligen
Korruptions-Bursts, horizontalen Slice-Verschiebungen und ausgelassenen Zeilen,
bevor er sich auf dem echten Text einpendelt. ANSI-Sequenzen bleiben in jedem
Frame intakt.

- **Runtime:** native Binärdatei (`xfetch-effect-glitch`).
- **Plattformen:** Linux, macOS und Windows.
- **Fähigkeiten:** keine; reine Berechnung über die gerenderten Zeilen.

## Installieren

```bash
xfetch effects install glitch
# oder aus einem lokalen Checkout
xfetch effects install ./effects/glitch
```

## Konfiguration

```jsonc
{
  "effects": {
    "plugin": "glitch",
    "duration_ms": 800,
    "fps": 30
  }
}
```

| Feld | Typ | Standard | Beschreibung |
| --- | --- | --- | --- |
| `plugin` | string | — | Muss `glitch` sein. |
| `duration_ms` | number | `800` | Gesamtdauer in Millisekunden. |
| `fps` | number | `30` | Frames pro Sekunde. |
| `style` | string | none | Vom Protokoll akzeptiert, ungenutzt. |
| `args` | object | none | Vom Protokoll akzeptiert, ungenutzt. |
| `timeout_secs` | number | Core-Standard | Sicherheitsnetz für den Prozess. |

## Verkettung

```jsonc
{
  "effects": [
    { "plugin": "glitch", "duration_ms": 700, "fps": 30 },
    { "plugin": "decrypt", "duration_ms": 1000, "fps": 30 }
  ]
}
```

## Verhalten

- Frames = `duration_ms * fps / 1000` (mindestens einer).
- Jeder Frame wartet `1000 / fps` ms.
- Der letzte Frame ist der unveränderte gerenderte Inhalt.
- Beantwortet Admin-`describe` mit Name, Version, Kind und Optionen.

## Protokoll

Spricht `xfetch-effect-api`: ein `EffectRequest`-JSON hinein, ein
`EffectResponse` mit nicht-leerer `frames`-Liste hinaus. Siehe
[Effect SDK](https://github.com/xfetch-cli/api/blob/main/docs/effect-sdk.md).
