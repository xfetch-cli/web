# theme-sync

Aplica la paleta activa de equisdots a xfetch en runtime. Lee el archivo de
settings de equisdots y un tema de xfetch pregenerado, y mezcla los colores en
el config resuelto.

- **Kind:** `config_provider`; **runtime:** core module WebAssembly
  (`wasm32-wasip1`), proporcionado por la capa opcional `wasm` de `xfetch-layers/wasm`.
- **Plataformas:** Linux y macOS; Windows no está soportado.
- **Capacidades:** `~/.config` de solo lectura, entorno `HOME`.
- **Artefacto:** `theme-sync.wasm` (prebuilt en `dist/`).

## Instalar

El soporte WebAssembly no está enlazado en el binario del núcleo. Instala primero la capa opcional `wasm` con `xfetch install wasm` (o `xfetch layer install wasm`); sin ella, las extensiones wasm muestran un aviso de instalación. Las extensiones nativas no la necesitan.

```bash
xfetch install wasm
xfetch extension install theme-sync
```

Las instalaciones de catálogo descargan el artefacto `.wasm` prebuilt fijado por `artifact_url` y `sha256` en el manifiesto; un checkout local compila mediante el manifiesto cuando hace falta. `--source` fuerza la compilación y `--prebuilt` exige un artefacto publicado.

## Configuración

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

| Campo | Tipo | Default | Descripción |
| --- | --- | --- | --- |
| `settings` | string | `~/.config/hypr/settings.json` | Settings de equisdots; lee `bar.palette` y el legacy `dock.palette`. |
| `themes_dir` | string | `~/.config/xfetch/themes` | Directorio con temas `<slug>.jsonc`. |
| `fallback` | string | `x` | Slug de paleta si falta settings o no declara paleta. |
| `force` | bool | `false` | Aplica la paleta aunque el config ya tenga `colors` no vacío, y sobrescribe `logo_color`. |

## Comportamiento

- No-op si el config ya tiene un objeto `colors` no vacío, salvo `force`. Esto
  permite que una ruta de roulette sin colores herede la paleta activa en
  runtime.
- Lee `bar.palette` y luego `dock.palette`.
- Ambas rutas deben estar bajo `~/.config`, el único mount de filesystem que
  concede el manifiesto.
- Los temas los genera equisdots/theme-sync (`theme-sync.sh --targets xfetch`);
  esta extensión solo los lee.
- Ante fallo, el config queda intacto.

## Compilar

```bash
rustup target add wasm32-wasip1
cargo build --release --target wasm32-wasip1 -p xfetch-extension-theme-sync
mkdir -p extensions/theme-sync/dist
cp target/wasm32-wasip1/release/xfetch-extension-theme-sync.wasm \
  extensions/theme-sync/dist/theme-sync.wasm
```

## Protocolo

Core module WebAssembly con el contrato JSON de request/response. Ver el
[Extension SDK](https://github.com/xfetch-cli/api/blob/main/docs/extension-sdk.md).
