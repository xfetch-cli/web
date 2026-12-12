# glitch

Hace temblar el contenido con glifos mezclados, bursts de corrupción aleatorios,
desplazamientos de franjas horizontales y filas caídas antes de asentarse en el
texto real. Las secuencias ANSI se mantienen intactas en cada frame.

- **Runtime:** ejecutable nativo (`xfetch-effect-glitch`).
- **Plataformas:** Linux, macOS y Windows.
- **Capacidades:** ninguna; cómputo puro sobre las líneas renderizadas.

## Instalar

```bash
xfetch effects install glitch
# o desde un checkout local
xfetch effects install ./effects/glitch
```

## Configuración

```jsonc
{
  "effects": {
    "plugin": "glitch",
    "duration_ms": 800,
    "fps": 30
  }
}
```

| Campo | Tipo | Default | Descripción |
| --- | --- | --- | --- |
| `plugin` | string | — | Debe ser `glitch`. |
| `duration_ms` | number | `800` | Duración total en milisegundos. |
| `fps` | number | `30` | Frames por segundo. |
| `style` | string | none | Aceptado por el protocolo; no usado. |
| `args` | object | none | Aceptado por el protocolo; no usado. |
| `timeout_secs` | number | default del core | Red de seguridad del proceso. |

## Encadenado

```jsonc
{
  "effects": [
    { "plugin": "glitch", "duration_ms": 700, "fps": 30 },
    { "plugin": "decrypt", "duration_ms": 1000, "fps": 30 }
  ]
}
```

## Comportamiento

- Frames = `duration_ms * fps / 1000` (al menos uno).
- Cada frame espera `1000 / fps` ms.
- El último frame es el contenido sin tocar.
- Responde a `describe` de admin con nombre, versión, kind y opciones.

## Protocolo

Habla `xfetch-effect-api`: un `EffectRequest` JSON de entrada y un
`EffectResponse` con `frames` no vacío de salida. Ver el
[Effect SDK](https://github.com/xfetch-cli/api/blob/main/docs/effect-sdk.md).
