# wasm-night-mode

Desactiva los colores fuera de la ventana diurna (proveedor de config WebAssembly).

- **Tipo:** `config_provider`
- **Artefacto:** `xfetch-extension-wasm-night-mode.wasm` (core module)
- **Runtime:** core module WebAssembly (`wasm32-wasip1`), proporcionado por la capa opcional `wasm` de `xfetch-layers/wasm`
- **Capacidades:** none (reads the WASI clock)
- **Lenguaje:** Rust

## Instalacion

El soporte WebAssembly no está enlazado en el binario del núcleo. Instala primero la capa opcional `wasm` con `xfetch install wasm` (o `xfetch layer install wasm`); sin ella, las extensiones wasm muestran un aviso de instalación. Las extensiones nativas no la necesitan.

```bash
xfetch install wasm
xfetch extension install wasm-night-mode
# o desde un checkout local
xfetch extension install ./extensions/wasm-night-mode
```

Las instalaciones de catálogo descargan el artefacto `.wasm` prebuilt fijado por `artifact_url` y `sha256` en el manifiesto; un checkout local compila mediante el manifiesto cuando hace falta. `--source` fuerza la compilación y `--prebuilt` exige un artefacto publicado.

## Configuracion

```jsonc
{
    "config_providers": [
        {
            "extension": "wasm-night-mode",
            "args": {
                "utc_offset": 2,
                "night_start": 22,
                "night_end": 7,
                "dim_colors": true,
                "night_palette": "dots"
            }
        }
    ]
}
```

## Argumentos

| Campo | Tipo | Por defecto | Descripcion |
|-------|------|---------|-------------|
| `night_start` | number | `22` | Primera hora (incluida) de la ventana nocturna. |
| `night_end` | number | `7` | Primera hora de la ventana diurna; puede cruzar medianoche. |
| `utc_offset` | number | `0` | Horas desde UTC, en lugar de una base de zonas horarias. |
| `dim_colors` | bool | `true` | Pone `show_colors: false` de noche. |
| `night_palette` | string | unchanged | Estilo de paleta opcional aplicado de noche. |

## Comportamiento

De dia la config se devuelve sin cambios; de noche se apagan los colores (y se cambia la paleta si se configura).
