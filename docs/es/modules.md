# Módulos

xfetch proporciona 49 claves de módulo integradas, incluidas sondas extendidas de hardware y red, y admite módulos personalizados ilimitados a través de su sistema de plugins. Los módulos son las piezas individuales de información que se muestran en la salida.

Las claves extendidas con dos puntos (`cpu:*`, `disk:*`, `packages:*`, `interfaces:link`, `local_ip:v6`, `memory:hardware`) son submódulos opt-in: sus sondas solo se ejecutan cuando la clave está presente en `modules` y devuelven `N/A` cuando la plataforma o el hardware no pueden proporcionar datos. Los valores de múltiples entradas están acotados, el texto de visualización está saneado y los números de serie se omiten. Los valores extendidos están disponibles en el renderizado normal, `--get`, plantillas, `--json` (claves opcionales), políticas de daemon y la TUI. Ejecute `xfetch --list-modules` para ver el registro canónico y las plataformas.

## Módulos Principales del Sistema

| Clave | Descripción | Fuente |
|-------|-------------|--------|
| `os` | Nombre, versión y arquitectura del sistema operativo | crate sysinfo |
| `kernel` | Cadena de versión del kernel | crate sysinfo |
| `hostname` o `host` | Nombre de host de la máquina | crate sysinfo |
| `uptime` | Tiempo de actividad del sistema (ej., "2 hours, 15 mins") | crate sysinfo |
| `user` | Nombre de usuario actual | Variable de entorno `$USER` o `$USERNAME` |
| `datetime` | Fecha y hora actuales | En proceso / API de plataforma |

### Módulo: `os`

Muestra el nombre de la distribución del SO, la versión y la arquitectura.

```
OS: Arch Linux x86_64
OS: Ubuntu 24.04 LTS aarch64
OS: Windows 11 Pro 23H2 x86_64
OS: macOS 15.1 Sequoia arm64
```

### Módulo: `kernel`

Muestra la cadena de versión del kernel.

```
Kernel: 6.6.87.2-arch1-1
Kernel: 10.0.22631
Kernel: 24.1.0
```

### Módulo: `hostname`

Muestra el nombre de host del sistema.

```
Hostname: thinkpad-x1
Hostname: DESKTOP-ABC123
```

### Módulo: `uptime`

Muestra el tiempo de actividad del sistema en formato legible.

```
Uptime: 2 hours, 15 mins
Uptime: 14 days, 6 hours, 42 mins
```

### Módulo: `user`

Muestra el nombre de usuario actual.

```
User: xscriptor
User: john
```

### Módulo: `datetime`

Muestra la fecha y hora actuales en formato ISO.

```
Datetime: 2026-07-23 14:30:00
```

## Módulos de Hardware

| Clave | Descripción | Plataforma |
|-------|-------------|------------|
| `cpu` | Modelo de CPU, número de núcleos y frecuencia | todas |
| `cpu:temp` | Temperatura de CPU desde hwmon/thermal | Linux |
| `cpu:power` | Potencia de CPU desde RAPL/hwmon | Linux |
| `cpu:vendor` | Vendor de CPU y family/model/stepping | Linux, macOS, Windows |
| `cpu:microcode` | Revisión de microcódigo de CPU | Linux, macOS, Windows |
| `cpu:topology` | Sockets, núcleos físicos e hilos de CPU | Linux, Windows |
| `cpu:caches` | Niveles y tamaños de caché de CPU | Linux, Windows |
| `virtualization` | Detección de hipervisor y contenedor | Linux, macOS, Windows |
| `cgroup` | Versión de cgroup actual, límites de memoria/CPU/PID/IO y PSI | Linux |
| `gpu` | Modelo(s) de GPU | todas |
| `memory` | Uso de RAM: usado / total | crate sysinfo |
| `swap` | Uso de swap: usado / total | crate sysinfo |
| `disk` | Primer disco: usado / total / sistema de archivos | crate sysinfo |
| `disk:health` | Salud SMART del primer disco | Linux, Windows |
| `disk:io` | Contadores de E/S del primer disco | Linux, Windows |
| `disk:inodes` | Uso de inodos del primer disco | Linux |
| `disk:partitions` | Particiones montadas con tamaño, sistema de archivos y opciones de montaje | Linux, Windows |
| `disk:devices` | Dispositivos de almacenamiento físicos, modelo, tamaño y HDD/SSD | Linux, Windows |
| `power_supplies` | Baterías, UPS, red eléctrica, USB y suministros inalámbricos | Linux, macOS, Windows |
| `sensors` | Sensores de hardware (temperatura, ventilador, voltaje, potencia, humedad, energía, PWM) con unidades y alarmas | Linux, macOS |
| `firmware` | Inventario de BIOS, placa y chasis | Linux, Windows |
| `memory:hardware` | Módulos de memoria SMBIOS y ranuras ocupadas/vacías | Linux, Windows |
| `pci` | Dispositivos PCI con driver, enlace PCIe, NUMA e IOMMU | Linux, Windows |
| `displays` | Inventario de pantallas conectadas y tamaño físico | Linux, Windows |
| `battery` | Porcentaje y estado de la batería | todas |

### Módulo: `cpu`

Muestra el nombre de la marca de la CPU, el número de núcleos físicos y la frecuencia de operación.

```
CPU: Intel(R) Core(TM) i7-10750H @ 2.60GHz (12)
CPU: Apple M3 Pro (11)
CPU: AMD Ryzen 9 7950X (16) @ 4.50 GHz
```

### Módulos extendidos de CPU

Las sondas opt-in de CPU leen datos detallados; los valores solo se recogen cuando la clave está en `modules`:

- `cpu:temp` y `cpu:power` leen temperatura y potencia desde hwmon, thermal zones y RAPL (Linux).
- `cpu:vendor` informa vendor y family/model/stepping.
- `cpu:microcode` informa la revisión de microcódigo.
- `cpu:topology` informa sockets, núcleos físicos e hilos.
- `cpu:caches` informa niveles y tamaños de caché.

```
CPU temp: 47.0 °C
CPU power: 15.2 W
CPU vendor: GenuineIntel family 6 model 158 stepping 10
CPU microcode: 0xf4
CPU topology: 1 socket · 6 cores · 12 threads
CPU caches: L1 384 KiB · L2 1.5 MiB · L3 12 MiB
```

### Módulo: `gpu`

Muestra el modelo(s) de GPU. Múltiples GPUs se unen con " / ".

```
GPU: NVIDIA GeForce RTX 3060 / Intel UHD Graphics 630
GPU: Apple M3 Pro
GPU: Basic Render Driver
```

Métodos de detección por plataforma:

| Plataforma | Comando / Fuente |
|------------|------------------|
| Linux | `lspci -mm` (analiza controladores VGA/3D/Display) |
| Windows | `wmic path win32_videocontroller get name` o PowerShell |
| macOS | `system_profiler SPDisplaysDataType` (analiza "Chipset Model") |

### Módulo: `memory`

Muestra el uso de RAM en GiB con porcentaje.

```
Memory: 3.10 GiB / 7.74 GiB (40%)
Memory: 16.0 GiB / 32.0 GiB (50%)
```

### Módulo: `swap`

Muestra el uso de swap en GiB con porcentaje.

```
Swap: 1.20 GiB / 4.00 GiB (30%)
Swap: 0 B / 0 B (0%)
```

### Módulo: `disk`

Muestra el uso del primer disco detectado, la capacidad total y el tipo de sistema de archivos.

```
Disk: 120.5 GiB / 256 GiB (47%) - ext4
Disk: 0.00 GiB / 3.87 GiB (0%) - overlay
```

### Módulos extendidos de disco

Sondas opt-in de almacenamiento:

- `disk:health` informa salud SMART, temperatura, desgaste y horas encendido cuando la plataforma/driver los expone (`N/A` si no).
- `disk:io` informa contadores de lectura/escritura de por vida.
- `disk:inodes` informa uso de inodos (`usados / total (porcentaje)`).
- `disk:partitions` lista particiones montadas con tamaño, sistema de archivos y opciones de montaje.
- `disk:devices` lista dispositivos de almacenamiento físicos con modelo, tamaño y tipo HDD/SSD.

```
Disk health: Healthy · 38.0 °C · 4% wear · 1200 h
Disk I/O: 512.00 GiB read / 340.50 GiB written
Disk inodes: 1.2M / 7.8M (15%)
Disk partitions: / 256 GiB ext4 rw,relatime · /boot 1 GiB vfat rw
Disk devices: /dev/nvme0n1 512 GiB SSD (Samsung 980 PRO)
```

### Virtualización y cgroups

- `virtualization` detecta hipervisores y contenedores (Linux, macOS, Windows).
- `cgroup` informa la versión de cgroup actual, límites de memoria/CPU/PID/IO y PSI (Linux).

```
Virtualization: KVM / Docker
Cgroup: v2 · memory 8 GiB · cpu.max 400000 100000 · pids 512
```

### Módulos de inventario de hardware

Módulos opt-in de inventario de hardware:

- `power_supplies`: baterías, UPS, red eléctrica, USB y suministros inalámbricos (Linux, macOS, Windows).
- `sensors`: sensores de hardware (temperatura, ventilador, voltaje, potencia, humedad, energía, PWM) con unidades y alarmas (Linux, macOS).
- `firmware`: inventario de BIOS, placa y chasis (Linux, Windows).
- `memory:hardware`: módulos de memoria SMBIOS y ranuras ocupadas/vacías (Linux, Windows).
- `pci`: dispositivos PCI con driver, enlace PCIe, NUMA e IOMMU (Linux, Windows).
- `displays`: inventario de pantallas conectadas y tamaño físico (Linux, Windows).

Estas sondas acotan la salida de múltiples entradas y omiten los números de serie; el texto de visualización está saneado.

```
Power supplies: BAT0 85% Charging (51.2 Wh) · AC online
Sensors: cpu 47.0 °C · fan1 1200 RPM · nvme 38.0 °C
Firmware: BIOS 1.2.3 (2026-01-15) · Board X570 · Chassis Desktop
Memory hardware: 2/4 slots used · 16 GiB DDR4-3200 (x2)
PCI: 01:00.0 NVIDIA GA106 (nvidia) · PCIe 4.0 x16 · NUMA 0
Displays: eDP-1 1920x1080 14" (309x174 mm) · HDMI-A-1 2560x1440 27"
```

### Módulo: `battery`

Muestra el porcentaje de batería y el estado de carga.

```
Battery: 85% [Charging]
Battery: 42% [Discharging]
Battery: 100% [Charged]
Battery: N/A
```

Métodos de detección por plataforma:

| Plataforma | Fuente |
|------------|--------|
| Linux | `/sys/class/power_supply/BAT*/capacity` y `status` |
| macOS | `pmset -g batt` |
| Windows | `wmic path Win32_Battery` o PowerShell |

## Módulos de Software

| Clave | Descripción | Fuente |
|-------|-------------|--------|
| `packages` | Conteo total de paquetes en todos los gestores detectados | Comandos específicos de plataforma |
| `packages:<manager>` | Conteo de paquetes por gestor (ej., `packages:pacman`) | Comandos de gestor individual |
| `shell` | Nombre del shell actual | Variable de entorno `$SHELL` |
| `terminal` | Nombre del emulador de terminal | `$TERM_PROGRAM`, `$TERM` |
| `wm` | Gestor de ventanas o entorno de escritorio | `$XDG_CURRENT_DESKTOP` |

### Módulo: `packages`

Muestra el número total de paquetes instalados. Cuando se detectan múltiples gestores de paquetes, los conteos se unen con " + ".

```
Packages: 657 (pacman) + 45 (flatpak) + 12 (snap)
Packages: 128 (brew)
Packages: 24 (scoop)
```

**Gestores de paquetes compatibles por plataforma:**

| Plataforma | Gestores |
|------------|----------|
| Linux | pacman, aur, xpm, xp, xpm-aur, dpkg, rpm, flatpak, snap, apk, nix-env, xbps-query, portage |
| macOS | brew |
| Windows | scoop, winget |

### Módulo: `packages:<manager>`

Muestra el conteo de un gestor de paquetes específico individualmente:

```
packages:pacman  ->  657
packages:brew    ->  128
packages:scoop   ->  24
packages:aur     ->  21   (paquetes AUR, contados con `pacman -Qm`)
```

### Módulo: `shell`

Muestra el nombre del shell actual (nombre base de `$SHELL`).

```
Shell: zsh
Shell: bash
Shell: powershell
Shell: fish
```

### Módulo: `terminal`

Muestra el nombre del emulador de terminal.

```
Terminal: WezTerm
Terminal: Windows Terminal
Terminal: iTerm2
Terminal: Alacritty
Terminal: xterm-256color
```

Prioridad de detección: `$TERM_PROGRAM` > `$WT_SESSION` (Windows Terminal) > `$TERM`

### Módulo: `wm`

Muestra el gestor de ventanas o entorno de escritorio.

```
WM: Hyprland
WM: GNOME
WM: i3
WM: KDE
WM: Explorer
WM: Aqua
```

Detección: lee `$XDG_CURRENT_DESKTOP` y `$DESKTOP_SESSION`. Usa "Explorer" como fallback en Windows, "Aqua" en macOS.

## Módulos de Red

| Clave | Descripción | Plataforma |
|-------|-------------|------------|
| `local_ip` | Primera dirección IPv4 no loopback | todas |
| `local_ip:v6` | Primera dirección IPv6 no loopback | todas |
| `public_ip` | Dirección IP pública (requiere red) | todas |
| `interfaces` | Lista de interfaces de red con direcciones MAC e IPs | todas |
| `interfaces:link` | Estado del enlace, velocidad, duplex, carrier y contadores de drops/errores | Linux, macOS, Windows |
| `neighbors` | Tabla de vecinos ARP/NDP (entradas multicast filtradas) | Linux, macOS, Windows |
| `dns` | Servidores DNS configurados | Linux, Windows |
| `wifi` | SSID, señal y frecuencia Wi-Fi | Linux, Windows |

### Módulo: `local_ip`

Muestra la primera dirección IPv4 no loopback.

```
Local IP: 192.168.1.42
```

### Módulo: `local_ip:v6`

Muestra la primera dirección IPv6 no loopback.

```
Local IPv6: 2a01:db8::1234:5678
```

### Módulo: `public_ip`

Obtiene la dirección IP pública desde un servicio externo. **Aviso de privacidad:** Esto realiza una petición HTTP a un servicio de terceros. Deshabilítelo con `disable_ip_fetching: true` en su configuración.

```
Public IP: 203.0.113.42
```

Orden de fallback: `ifconfig.me` > `api.ipify.org` > `icanhazip.com`

Se almacena en caché durante 5 minutos por defecto.

### Módulo: `interfaces`

Muestra todas las interfaces de red detectadas con sus direcciones MAC y direcciones IP.

```
Interfaces: eth0 00:11:22:33:44:55 (192.168.1.42, fe80::211:22ff:fe33:4455)
Interfaces: wlan0 AA:BB:CC:DD:EE:FF (10.0.0.5)
```

### Módulos de red extendidos: `interfaces:link` y `neighbors`

- `interfaces:link` informa estado del enlace, velocidad, duplex, carrier y contadores de drops/errores.
- `neighbors` informa la tabla de vecinos ARP/NDP con entradas multicast filtradas.

```
Interface link: eth0 up · 1000 Mb/s full · carrier 1 · rx errors 0 · tx drops 0
Neighbors: 192.168.1.1 00:11:22:33:44:55 REACHABLE (eth0)
```

### Módulo: `dns` y `wifi`

Sondas de red opt-in:

- `dns` imprime los servidores DNS configurados separados por comas.
- `wifi` imprime SSID activo, señal (dBm), frecuencia e interfaz; los
  caracteres de control y de override bidireccional se eliminan del SSID y del
  nombre de interfaz antes de renderizar.

```
DNS: 1.1.1.1, 9.9.9.9
WiFi: MyNetwork (wlan0) -52 dBm 5180 MHz
```

## Modo share

`--share` oculta por defecto los módulos identificativos `user`,
`hostname`/`host`, `header`, `local_ip`, `local_ip:v6`, `public_ip`,
`interfaces` (incluida `interfaces:link`), `neighbors`, `dns`, `wifi`,
`palette` y la salida de plugins. Añada más exclusiones con `share_hide`.

## Módulos Especiales

| Clave | Descripción |
|-------|-------------|
| `palette` | Visualización de la paleta de colores ANSI |
| `header` | Línea usuario@hostname (usada en el diseño Pac-Man) |
| `sep` | Línea separadora (se renderiza como `---`) |
| `plugin:<name>` | Módulo provisto por un plugin instalado |

### Módulo: `palette`

Renderiza los 8 colores ANSI estándar en el estilo de paleta configurado (squares, circles, triangles, lines o dots).

### Módulo: `header`

Muestra una cadena `usuario@hostname`. Se usa principalmente en el diseño Pac-Man como título.

### Módulo: `sep`

Inserta una línea separadora visual (`---`) entre grupos de módulos.

## Módulos de Plugins

Los plugins proporcionan módulos adicionales usando el prefijo `plugin:<name>`:

```jsonc
{
    "modules": [
        "os",
        "kernel",
        "plugin:docker",
        "plugin:github-stats"
    ]
}
```

Cada plugin puede devolver una o más líneas de texto que se muestran bajo su clave de módulo. Consulte la [documentación de Plugins](plugins.md) para obtener detalles sobre todos los módulos de plugins disponibles.
