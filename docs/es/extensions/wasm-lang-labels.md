# wasm-lang-labels

Traduce las etiquetas de los modulos segun el idioma del sistema (componente Python).

- **Tipo:** `config_provider`
- **Artefacto:** `wasm-lang-labels.wasm` (component)
- **Runtime:** componente WebAssembly, proporcionado por la capa opcional `wasm` de `xfetch-layers/wasm`
- **Capacidades:** `env: LANG, LC_ALL, LC_MESSAGES`
- **Lenguaje:** Python (componentize-py)

## Instalacion

El soporte WebAssembly no está enlazado en el binario del núcleo. Instala primero la capa opcional `wasm` con `xfetch install wasm` (o `xfetch layer install wasm`); sin ella, las extensiones wasm muestran un aviso de instalación. Las extensiones nativas no la necesitan.

```bash
xfetch install wasm
xfetch extension install wasm-lang-labels
# o desde un checkout local
xfetch extension install ./extensions/wasm-lang-labels
```

Las instalaciones de catálogo descargan el artefacto `.wasm` prebuilt fijado por `artifact_url` y `sha256` en el manifiesto; un checkout local compila mediante el manifiesto cuando hace falta. `--source` fuerza la compilación y `--prebuilt` exige un artefacto publicado.

## Configuracion

```jsonc
{
    "config_providers": [
        {
            "extension": "wasm-lang-labels",
            "args": { "language": "es" }
        }
    ]
}
```

## Argumentos

| Campo | Tipo | Por defecto | Descripcion |
|-------|------|---------|-------------|
| `language` | string | from `LANG` | Sobrescribe la deteccion por entorno; incluye `es`, `en` y `de`. |

## Comportamiento

Rellena el mapa `labels` de los modulos conocidos sin pisar las etiquetas que ya personalizaste, incluidas las ocultas a proposito.
