# theme-sync

Wendet die aktive equisdots-Palette zur Laufzeit auf xfetch an. Liest die
equisdots-Settings und ein vorab generiertes xfetch-Theme und mischt die Farben
in die aufgelöste Konfiguration.

- **Kind:** `config_provider`; **Runtime:** WebAssembly-Core-Modul
  (`wasm32-wasip1`), bereitgestellt von der optionalen `wasm`-Schicht aus `xfetch-layers/wasm`.
- **Plattformen:** Linux und macOS; Windows wird nicht unterstützt.
- **Fähigkeiten:** `~/.config` nur lesend, Umgebung `HOME`.
- **Artefakt:** `theme-sync.wasm` (vorgebaut in `dist/`).

## Installieren

WebAssembly-Unterstützung ist nicht in das Kern-Binary gelinkt. Installiere zuerst die optionale `wasm`-Laufzeitschicht mit `xfetch install wasm` (oder `xfetch layer install wasm`); ohne sie melden Wasm-Erweiterungen einen Installationshinweis. Native Erweiterungen brauchen sie nicht.

```bash
xfetch install wasm
xfetch extension install theme-sync
```

Kataloginstallationen laden das vorgebaute `.wasm`-Artefakt herunter, das durch `artifact_url` und `sha256` im Manifest gepinnt ist; ein lokaler Checkout baut bei Bedarf über das Manifest. `--source` erzwingt einen Build und `--prebuilt` verlangt ein veröffentlichtes Artefakt.

## Konfiguration

```jsonc
{
  "config_providers": [
    {
      "extension": "theme-sync",
      "args": {
        "settings": "~/.config/hypr/settings.json",
        "themes_dir": "~/.config/xfetch/themes",
        "fallback": "x"
      },
      "timeout_secs": 3
    }
  ]
}
```

| Feld | Typ | Standard | Beschreibung |
| --- | --- | --- | --- |
| `settings` | string | `~/.config/hypr/settings.json` | equisdots-Settings; liest `bar.palette` und das Legacy-`dock.palette`. |
| `themes_dir` | string | `~/.config/xfetch/themes` | Verzeichnis mit `<slug>.jsonc`-Themes. |
| `fallback` | string | `x` | Palette-Slug, wenn Settings fehlen oder keine Palette nennen. |
| `force` | bool | `false` | Palette auch anwenden, wenn die Konfiguration bereits nicht-leere `colors` hat, und `logo_color` überschreiben. |

## Verhalten

- No-op, wenn die Konfiguration bereits ein nicht-leeres `colors`-Objekt hat,
  außer `force` ist gesetzt. So erbt eine Roulette-Route ohne Farben zur
  Laufzeit die aktive Palette.
- Liest zuerst `bar.palette`, dann `dock.palette`.
- Beide Pfade müssen unter `~/.config` liegen, dem einzigen vom Manifest
  erlaubten Dateisystem-Mount.
- Die Themes werden von equisdots/theme-sync erzeugt
  (`theme-sync.sh --targets xfetch`); diese Erweiterung liest sie nur.
- Bei Fehlern bleibt die Konfiguration unverändert.

## Bauen

```bash
rustup target add wasm32-wasip1
cargo build --release --target wasm32-wasip1 -p xfetch-extension-theme-sync
mkdir -p extensions/theme-sync/dist
cp target/wasm32-wasip1/release/xfetch-extension-theme-sync.wasm \
  extensions/theme-sync/dist/theme-sync.wasm
```

## Protokoll

Ein WebAssembly-Core-Modul mit dem JSON-Request/Response-Vertrag. Siehe
[Extension SDK](https://github.com/xfetch-cli/api/blob/main/docs/extension-sdk.md).
