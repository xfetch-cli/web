# decrypt

Revela cada línea de contenido desde glifos mezclados antes de asentarse en el
texto final. El scramble es determinista y las secuencias ANSI (colores e iconos
Nerd Font) se mantienen intactas.

- **Runtime:** ejecutable nativo (`xfetch-effect-decrypt`).
- **Plataformas:** Linux, macOS y Windows.
- **Capacidades:** ninguna; cómputo puro sobre las líneas renderizadas.

## Instalar

```bash
xfetch effects install decrypt
# o desde un checkout local
xfetch effects install ./effects/decrypt
```

## Configuración

```jsonc
{
  "effects": {
    "plugin": "decrypt",
    "duration_ms": 1500,
    "fps": 30
  }
}
```

| Campo | Tipo | Default | Descripción |
| --- | --- | --- | --- |
| `plugin` | string | — | Debe ser `decrypt`. |
| `duration_ms` | number | `1500` | Duración total en milisegundos. |
| `fps` | number | `30` | Frames por segundo. |
| `style` | string | none | Aceptado por el protocolo; no usado. |
| `args` | object | none | Aceptado por el protocolo; no usado. |
| `timeout_secs` | number | default del core | Red de seguridad del proceso. |

Los efectos son opt-in: sin el binario instalado, xfetch renderiza normal. Para
encadenarlo con otro efecto usa un array `"effects"`.

## Comportamiento

- Frames = `duration_ms * fps / 1000` (al menos uno).
- Cada frame espera `1000 / fps` ms.
- El frame final es exactamente el contenido renderizado.
- Responde a `describe` de admin con nombre, versión, kind y opciones.

## Protocolo

El request lleva las `lines` renderizadas más `style`, `duration_ms`, `fps` y
`args`; la respuesta es una lista no vacía de frames `{ delay_ms, lines }`. Ver
el [Effect SDK](https://github.com/xfetch-cli/api/blob/main/docs/effect-sdk.md).
