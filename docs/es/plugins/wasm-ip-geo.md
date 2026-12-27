# wasm-ip-geo

IP publica, ubicacion, red y zona horaria via ipapi.co, como componente Python.

- **Tipo:** `info_provider`
- **Artefacto:** `wasm-ip-geo.wasm` (component)
- **Capacidades:** `https://ipapi.co/*`
- **Lenguaje:** Python (componentize-py)

## Instalacion

El soporte WebAssembly lo proporciona la capa opcional `wasm`: instálala con `xfetch install wasm` (o `xfetch layer install wasm`) antes de usar este plugin. El binario del núcleo no enlaza el runtime wasm; sin la capa, los plugins wasm muestran un aviso de instalación. Los plugins nativos no la necesitan.

```bash
xfetch install wasm
xfetch plugin install wasm-ip-geo
# o desde un checkout local
xfetch plugin install ./plugins/wasm-ip-geo
```

Las instalaciones de catálogo descargan el artefacto `.wasm` prebuilt fijado por `artifact_url` y `sha256` en el manifiesto del plugin. Un checkout local compila mediante el manifiesto cuando hace falta; `--source` fuerza la compilación y `--prebuilt` exige un artefacto publicado.

## Configuracion

```jsonc
{
    "info_plugins": [{ "plugin": "wasm-ip-geo", "args": { "fields": ["ip", "location", "org", "timezone"] } }],
    "modules": ["plugin:wasm-ip-geo"]
}
```

## Argumentos

| Campo | Tipo | Por defecto | Descripcion |
|-------|------|---------|-------------|
| `fields` | string[] | all four | Cualquiera de `ip`, `location`, `org`, `timezone`. |

## Salida

```
ip: 203.0.113.42 (IPv4)
location: Madrid, MD - Spain
network: Example Telecom S.A.
timezone: Europe/Madrid (UTC+0200)
```

## Notas

Solo esta permitido ipapi.co. El componente necesita unos 256 MiB de memoria porque incluye CPython.
