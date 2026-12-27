# wasm-python-pulse

Reveal línea a línea con un cursor de gradiente de bloques, escrito en Python y
compilado a un componente WebAssembly con `componentize-py`. El último frame es
exactamente el contenido renderizado, así que encadenar con otros efectos es
transparente.

- **Runtime:** componente WebAssembly, world `effect`, proporcionado por la capa opcional `wasm` de `xfetch-layers/wasm`.
- **Artefacto:** `wasm-python-pulse.wasm`.
- **Plataformas:** Linux, macOS y Windows con la capa opcional `wasm` instalada (`xfetch install wasm`).
- **Capacidades:** ninguna (solo `log`); el host aplica el deadline del
  manifiesto mediante epoch interruption.
- **Toolchain:** `componentize-py` >= 0.25.

## Compilar e instalar

El soporte WebAssembly no está enlazado en el binario del núcleo. Instala primero la capa opcional `wasm` con `xfetch install wasm` (o `xfetch layer install wasm`); sin ella, los efectos wasm muestran un aviso de instalación. Los efectos nativos no la necesitan.

```bash
xfetch install wasm
python3 -m venv .venv
. .venv/bin/activate
pip install -r requirements.txt
componentize-py -d ../../../api/wit -w effect componentize app -p . -o dist/wasm-python-pulse.wasm

xfetch effects install wasm-python-pulse
# o desde un checkout local
xfetch effects install ./effects/wasm-python-pulse
```

Las instalaciones de catálogo descargan el artefacto `.wasm` prebuilt fijado por `artifact_url` y `sha256` en el manifiesto; un checkout local compila mediante el manifiesto cuando hace falta. `--source` fuerza la compilación y `--prebuilt` exige un artefacto publicado.

## Configuración

```jsonc
{
  "effects": [
    { "plugin": "wasm-python-pulse", "duration_ms": 800, "fps": 30 }
  ]
}
```

| Campo | Tipo | Default | Descripción |
| --- | --- | --- | --- |
| `plugin` | string | — | Debe ser `wasm-python-pulse`. |
| `duration_ms` | number | `800` | Duración total en milisegundos. |
| `fps` | number | `30` | Frames por segundo. |
| `style` | string | none | Aceptado por el protocolo; no usado. |
| `args` | object | none | Aceptado por el protocolo; no usado. |
| `timeout_secs` | number | límite del manifiesto | Red de seguridad del guest. |

## Comportamiento

- Revela una línea por vez con `líneas mostradas = ceil(progreso * total)`.
- Añade un cursor de bloque (`▁▂▃▄▅▆▇█`) hasta mostrar la última línea.
- Los frames previos esperan `1000 / fps`; el final es inmediato e idéntico al
  contenido.
- Responde a `describe` de admin con nombre, versión, kind, descripción y
  opciones.

## Protocolo

Lee un string JSON `EffectRequest` y devuelve un string JSON `EffectResponse`;
el frame final debe coincidir con las líneas originales. Ver el
[Effect SDK](https://github.com/xfetch-cli/api/blob/main/docs/effect-sdk.md).
