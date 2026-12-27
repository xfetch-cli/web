# wasm-pacman

Cuenta de paquetes de repositorio y AUR desde la base de datos local de pacman, escrito en Go.

- **Tipo:** `info_provider`
- **Artefacto:** `wasm-pacman.wasm` (core module)
- **Capacidades:** `exec: pacman`
- **Lenguaje:** Go (wasip1)

## Instalacion

El soporte WebAssembly lo proporciona la capa opcional `wasm`: instálala con `xfetch install wasm` (o `xfetch layer install wasm`) antes de usar este plugin. El binario del núcleo no enlaza el runtime wasm; sin la capa, los plugins wasm muestran un aviso de instalación. Los plugins nativos no la necesitan.

```bash
xfetch install wasm
xfetch plugin install wasm-pacman
# o desde un checkout local
xfetch plugin install ./plugins/wasm-pacman
```

Las instalaciones de catálogo descargan el artefacto `.wasm` prebuilt fijado por `artifact_url` y `sha256` en el manifiesto del plugin. Un checkout local compila mediante el manifiesto cuando hace falta; `--source` fuerza la compilación y `--prebuilt` exige un artefacto publicado.

## Configuracion

```jsonc
{
    "info_plugins": [{ "plugin": "wasm-pacman", "args": { "samples": 3 } }],
    "modules": ["plugin:wasm-pacman"]
}
```

## Argumentos

| Campo | Tipo | Por defecto | Descripcion |
|-------|------|---------|-------------|
| `samples` | number | `3` | Nombres de paquetes extranjeros anadidos como muestra. |

## Salida

```
packages: 1084 installed (1066 repo, 18 AUR/foreign)
foreign: android-sdk-cmdline-tools-latest, ...
```

## Notas

El manifiesto solo permite el programa `pacman`; no hay shell. Solo distribuciones de la familia Arch.
