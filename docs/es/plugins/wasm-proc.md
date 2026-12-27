# wasm-proc

Carga media, uso de memoria y uptime leidos de /proc en C sin libc.

- **Tipo:** `info_provider`
- **Artefacto:** `wasm-proc.wasm` (core module, menos de 2 KiB)
- **Capacidades:** `fs: /proc` (read-only)
- **Lenguaje:** C

## Instalacion

El soporte WebAssembly lo proporciona la capa opcional `wasm`: instálala con `xfetch install wasm` (o `xfetch layer install wasm`) antes de usar este plugin. El binario del núcleo no enlaza el runtime wasm; sin la capa, los plugins wasm muestran un aviso de instalación. Los plugins nativos no la necesitan.

```bash
xfetch install wasm
xfetch plugin install wasm-proc
# o desde un checkout local
xfetch plugin install ./plugins/wasm-proc
```

Las instalaciones de catálogo descargan el artefacto `.wasm` prebuilt fijado por `artifact_url` y `sha256` en el manifiesto del plugin. Un checkout local compila mediante el manifiesto cuando hace falta; `--source` fuerza la compilación y `--prebuilt` exige un artefacto publicado.

## Configuracion

```jsonc
{
    "info_plugins": [{ "plugin": "wasm-proc", "args": {} }],
    "modules": ["plugin:wasm-proc"]
}
```

## Argumentos

Ninguno.

## Salida

```
load: 2.39 2.33 1.63
uptime: 6h 40m
memory: 8% used (7.9 GiB / 93.8 GiB)
```

## Notas

El manifiesto preabre /proc en solo lectura. Solo Linux y WSL, porque depende de procfs.
