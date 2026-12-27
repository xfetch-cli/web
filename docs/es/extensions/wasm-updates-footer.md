# wasm-updates-footer

Anade el numero de actualizaciones pendientes al footer (proveedor de config WebAssembly).

- **Tipo:** `config_provider`
- **Artefacto:** `wasm-updates-footer.wasm` (core module)
- **Runtime:** core module WebAssembly (`wasm32-wasip1` vía `GOOS=wasip1`), proporcionado por la capa opcional `wasm` de `xfetch-layers/wasm`
- **Capacidades:** `exec: checkupdates, pacman`
- **Lenguaje:** Go (wasip1)

## Instalacion

El soporte WebAssembly no está enlazado en el binario del núcleo. Instala primero la capa opcional `wasm` con `xfetch install wasm` (o `xfetch layer install wasm`); sin ella, las extensiones wasm muestran un aviso de instalación. Las extensiones nativas no la necesitan.

```bash
xfetch install wasm
xfetch extension install wasm-updates-footer
# o desde un checkout local
xfetch extension install ./extensions/wasm-updates-footer
```

Las instalaciones de catálogo descargan el artefacto `.wasm` prebuilt fijado por `artifact_url` y `sha256` en el manifiesto; un checkout local compila mediante el manifiesto cuando hace falta. `--source` fuerza la compilación y `--prebuilt` exige un artefacto publicado.

## Configuracion

```jsonc
{
    "config_providers": [
        {
            "extension": "wasm-updates-footer",
            "args": {
                "program": "pacman",
                "args": ["-Qu"],
                "prefix": " · ",
                "up_to_date": "up to date"
            },
            "timeout_secs": 15
        }
    ]
}
```

## Argumentos

| Campo | Tipo | Por defecto | Descripcion |
|-------|------|---------|-------------|
| `program` | string | `checkupdates` | Programa permitido; usa `pacman -Qu` si no existe. |
| `args` | string[] | `[]` | Argumentos pasados tal cual al programa. |
| `prefix` | string | ` · ` | Separador anadido antes del conteo. |
| `up_to_date` | string | `up to date` | Etiqueta cuando no hay actualizaciones. |

## Comportamiento

Escribe `12 updates` o `up to date` tras el footer configurado; los fallos son silenciosos y el conteo nunca se duplica.
