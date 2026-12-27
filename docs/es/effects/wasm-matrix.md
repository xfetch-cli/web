# wasm-matrix

Reveal de glifos estilo Matrix compilado a WebAssembly. Cada carácter visible se
mezcla con glifos deterministas y se resuelve por delante de la curva de
progreso; el frame final siempre es el contenido original.

- **Runtime:** core module WebAssembly (`wasm32-wasip1`), proporcionado por la capa opcional `wasm` de `xfetch-layers/wasm`.
- **Artefacto:** `xfetch-effect-wasm-matrix.wasm`.
- **Plataformas:** Linux, macOS y Windows con la capa opcional `wasm` instalada (`xfetch install wasm`).
- **Capacidades:** ninguna (cómputo puro); el manifiesto no declara hosts.

## Compilar e instalar

El soporte WebAssembly no está enlazado en el binario del núcleo. Instala primero la capa opcional `wasm` con `xfetch install wasm` (o `xfetch layer install wasm`); sin ella, los efectos wasm muestran un aviso de instalación. Los efectos nativos no la necesitan.

```bash
xfetch install wasm
rustup target add wasm32-wasip1
cargo build --release --target wasm32-wasip1 -p xfetch-effect-wasm-matrix

xfetch effects install wasm-matrix
# o desde un checkout local (compila vía manifiesto cuando hace falta)
xfetch effects install ./effects/wasm-matrix
```

Las instalaciones de catálogo descargan el artefacto `.wasm` prebuilt fijado por `artifact_url` y `sha256` en el manifiesto; un checkout local compila mediante el manifiesto cuando hace falta. `--source` fuerza la compilación y `--prebuilt` exige un artefacto publicado.

## Configuración

```jsonc
{
  "effects": [
    { "plugin": "wasm-matrix", "duration_ms": 900, "fps": 30 }
  ]
}
```

| Campo | Tipo | Default | Descripción |
| --- | --- | --- | --- |
| `plugin` | string | — | Debe ser `wasm-matrix`. |
| `duration_ms` | number | `900` | Duración total en milisegundos. |
| `fps` | number | `30` | Frames por segundo. |
| `style` | string | none | Aceptado por el protocolo; no usado. |
| `args` | object | none | Aceptado por el protocolo; no usado. |
| `timeout_secs` | number | límite del manifiesto | Red de seguridad del guest. |

## Comportamiento

- Frames = `duration_ms * fps / 1000` (al menos uno).
- Las secuencias ANSI se mantienen; solo se mezclan caracteres visibles.
- Responde a `describe` de admin y sigue el protocolo de efectos. Los logs del
  guest pasan por el host bridge.

## Protocolo

El mismo contrato `xfetch-effect-api` que los efectos nativos: este core module
lee el JSON `EffectRequest` de stdin y escribe el JSON `EffectResponse` en
stdout; los componentes usan el world `effect` de `xfetch:runtime@0.1.0`. Ver el
[Effect SDK](https://github.com/xfetch-cli/api/blob/main/docs/effect-sdk.md) e
[Invitados WebAssembly](../wasm.md).
