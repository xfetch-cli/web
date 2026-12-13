# Modo daemon

El modo daemon fija un fetch animado en la parte superior de la terminal y lo
repite en segundo plano, dejando la shell usable debajo — sin splits ni
multiplexores. Un segundo modo, el **daemon de estadísticas en vivo**, vuelve a
probar un conjunto ligero de módulos cada pocos segundos y redibuja el bloque
fijado.

## Daemon de logo animado

### Cómo funciona

Cuando el modo daemon está activo, xfetch hace fork al fondo: el padre escribe
su PID en `~/.config/xfetch/daemon.pid` y sale de inmediato, así que el prompt
vuelve al instante. El hijo mantiene el bucle de animación fijado arriba,
reservando las filas superiores con una región de scroll (`DECSTBM`) y dibujando
cada frame con posicionamiento absoluto del cursor.

En Windows no hay `fork`: el padre renderiza el primer frame y lanza un worker
que hereda la consola. `xfetch --daemon-stop` señaliza un evento de parada
(nombrado) o termina el worker para restaurar la terminal. El worker también
sale cuando la shell abandona la consola.

### Activación

```bash
xfetch --daemon
```

O desde el archivo de configuración:

```jsonc
{
    "daemon": true,
    "logo_animation": {
        "plugin": "animate-logo",
        "style": "frame",
        "fps": 6,
        "frames_path": "~/.config/xfetch/logos/fox.txt"
    }
}
```

El flag `--daemon` sobrescribe el valor `daemon` del config. El modo daemon
requiere un bloque `logo_animation` con un plugin; sin él no hace nada.

### Detener el daemon

```bash
xfetch --daemon-stop
```

Lee el PID de `~/.config/xfetch/daemon.pid`, verifica que sea un proceso xfetch,
envía `SIGTERM` y restaura la terminal (cursor visible, scroll region
restablecida, PID eliminado). En Windows el mismo comando señaliza el evento de
parada; si el worker no sale en un segundo, se termina y la terminal se
restaura desde el comando de stop.

### Configuración

| Campo | Tipo | Default | Descripción |
| --- | --- | --- | --- |
| `daemon` | boolean | `false` | Activa el modo daemon animado. |
| `daemon_min_rows` | number | `6` | Filas mínimas libres debajo del bloque fijado. |

### Detalles de comportamiento

- La animación solo corre en terminales TTY; con redirecciones o pipes se
  muestra el logo estático.
- El bloque se redibuja en una sola escritura atómica por frame; el cursor se
  restaura tras cada frame, así que la entrada de teclado no se perturba.
- Los resizes de terminal (`SIGWINCH`) se detectan y recalculan la geometría.
- En modo daemon la animación se repite indefinidamente: `duration_ms` y `loop`
  se ignoran. Usa `"daemon": false` para una animación finita.
- Los logos altos ocupan casi toda una terminal de 30 filas; las figuras
  medianas (~13-17 filas) funcionan mejor.
- `~/.config/xfetch/daemon.rows` guarda la altura del bloque para integración
  opcional con la shell.
- Ambos daemons salen solos al cerrar la terminal, restauran la terminal y
  eliminan sus archivos PID/rows.

## Daemon de estadísticas en vivo

El daemon live (`daemon_live`) es hermano del daemon de logo. Fija el bloque del
fetch arriba y vuelve a probar un subconjunto ligero de módulos cada pocos
segundos, redibujándolo con valores frescos (cpu, memoria, swap, disco,
batería, uptime, datetime).

Los dos modos son independientes y comparten la maquinaria de fijado y scroll.

### Activación

```jsonc
{
    "daemon_live": true,
    "daemon_live_refresh": 2
}
```

La activación es solo por config; los flags de terminal solo deshabilitan,
detienen o fuerzan reload:

```bash
xfetch --no-daemon-live       # deshabilita aunque el config lo active
xfetch --daemon-live-stop     # detiene el daemon live
xfetch --daemon-live-reload   # fuerza hot reload
```

### Configuración

| Campo | Tipo | Default | Descripción |
| --- | --- | --- | --- |
| `daemon_live` | boolean | `false` | Activa el daemon live. |
| `daemon_live_refresh` | number | por plataforma | Segundos entre refrescos: Linux 2, macOS 3, Windows 5. |
| `daemon_live_modules` | array | por plataforma | Módulos a refrescar. Linux/macOS: `cpu, memory, swap, disk, battery, uptime, datetime`; Windows excluye `battery` salvo que se añada. |
| `daemon_live_reload` | boolean | `false` | Vigila el config y el tema activo y reaplica cambios sin reiniciar. |
| `daemon_min_rows` | number | `6` | Filas mínimas libres debajo del bloque (compartido con el daemon animado). |

### Detalles de comportamiento

- Si `logo_animation` está configurado, el logo sigue animándose mientras el
  contenido se refresca; si no, el logo es estático.
- Solo se prueban los módulos de `daemon_live_modules` en cada tick; el trabajo
  pesado (paquetes, IP pública, plugins) nunca se reejecuta.
- El PID es `~/.config/xfetch/daemon_live.pid`, separado del daemon animado.
- El hot reload comprueba mtimes del config y del tema con un poll ligero; los
  cambios se aplican en ~100 ms. Reaplicar reejecuta los config providers
  (extensiones) y, si cambió la animación, relanza el plugin del logo.
- Para detenerlo usa `--daemon-live-stop`; poner `daemon_live` en `false` no
  detiene un daemon en ejecución.
- Los resizes se manejan como en el daemon animado.

## Solución de problemas

- Si el PID falta o está obsoleto, los comandos de stop informan "No daemon
  running" y limpian el archivo.
- Un daemon matado con `SIGKILL` no puede limpiar; el comando de stop (o
  `pkill xfetch`) elimina el archivo sobrante.
- En salidas no TTY, los modos daemon caen al render estático.
- Ambos daemons funcionan en Linux, macOS y Windows; Windows usa consola
  compartida y eventos de parada nombrados.

## Documentos relacionados

- [Referencia de la CLI](cli)
- [Configuración](configuration)
- [Uso avanzado](advanced-usage)
- [Personalización](customization)
