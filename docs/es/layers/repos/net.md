# Capa net

## Un repositorio, una capa

`xfetch-layers/net` publica **una capa nativa instalable** llamada `net`. Se
instala una vez desde el catálogo de enrutamiento:

```bash
xfetch layer install net
```

y expone la superficie de comandos top-level:

```bash
xfetch net <summary|interfaces|routes|neighbors|ports|dns|traffic|firewall|wireless|review|probe|report>
```

El repositorio, la capa y el comando comparten el nombre `net`:

- repositorio: `xfetch-layers/net`
- nombre de capa: `net`
- binario instalado: `xfetch-layer-net`
- comando: `xfetch net ...`

La versión de capa es `0.1.0`, SDK `xfetch-layer-api` `0.3.3` y core mínimo
`1.0.5`. Es un kit de monitorización de red local: read-only, local-first por
defecto, con sondeos activos explícitos y acotados. La lógica de red reutilizable
vive en crates externos de `rscluster` (principalmente
[`netsrs`](https://crates.io/crates/netsrs),
[fuente](https://github.com/rscluster/netsrs)); este crate posee el protocolo de
capa, la superficie CLI, la ayuda progresiva y el render JSON/texto.

`net` publica actualmente un `xfetch-artifacts.json` vacío (`artifacts: {}`), y
`native-artifacts.yml` está comentado durante beta. Por lo tanto las
instalaciones de catálogo compilan la capa desde el source commiteado hasta que
se active el workflow.

## Por qué este modelo

- Una instalación, una actualización, una versión para todo el toolkit de red.
- Parseo de argumentos, salida JSON, ayuda y tests compartidos.
- Sin ruido de catálogo: una entrada, `net`.
- Los límites de cada feature quedan dentro de `src/features/`; la lógica de red
  reutilizable vive en crates de `rscluster` con versionado independiente.
- El conocimiento de red queda reutilizable fuera de xfetch.

## Arquitectura y patrón de diseño

La capa es un **monolito modular** pragmático organizado **feature-first**
(package-by-feature, no package-by-layer). Cada directorio de primer nivel bajo
`src/features/` es una rebanada vertical que es dueña de los comandos, el
parseo, la orquestación de IO y la salida de un dominio de red. Añadir una
feature añade una rebanada; no añade un crate, un repositorio ni una entrada de
catálogo.

Dentro de una rebanada:

1. **Fachada de módulo.** Una carpeta de feature expone una superficie chica y
   estable desde su `mod.rs`. El `mod.rs` posee la implementación de `Feature`,
   el dispatch de comandos y la ayuda de la feature. Las fachadas de grupo solo
   declaran submódulos y reexportan con `pub(crate) use`; los módulos de feature
   reexportan solo sus puntos de entrada curados.
2. **Una responsabilidad por módulo.** Cada subcomando vive en su propia carpeta
   con el nombre del comando, con módulos de apoyo cortos (`collect.rs`,
   `parse.rs`, `render.rs`, `options.rs`) cuando hace falta. El parseo, modelos
   y reglas reutilizables se delegan a crates `rscluster` (`netsrs`). Los
   helpers compartidos por comandos hermanos quedan junto a esas carpetas; los
   de toda la feature en la raíz de la feature. El parseo compartido de flags
   CLI vive en `util/args.rs`.
3. **Command pattern.** Cada feature implementa el trait interno `Feature`
   (`name`, `summary`, `run`, `describe`) y expone un `static FEATURE`. La
   función `execute` parsea el primer argumento y despacha al subcomando; la
   ayuda es progresiva: `xfetch net --help` lista features, la ayuda de una
   feature lista comandos y la de un comando muestra uso y opciones.
4. **Collect → model → render.** La colección de datos (lecturas acotadas de
   procfs, sysfs, `/etc`, netlink o subprocesos acotados) está separada del
   parseo y la presentación. Los comandos colectan un snapshot, arman modelo/DTO
   mediante `netsrs` y renderizan texto o JSON.

Convenciones: los tests viven en archivos `tests.rs` hermanos declarados con
`#[cfg(test)] mod tests;`; la ayuda vive en archivos `help.rs` por nivel; el
código queda libre de Markdown; los límites y constantes viven en el módulo que
los posee; `main.rs`, `layer.rs`, `registry.rs` y `feature.rs` quedan finos. Los
comandos de red son read-only y locales por defecto; los sondeos activos son
explícitos, documentados y acotados. Secretos e identificadores sensibles no se
imprimen por defecto.

## Layout del repositorio

```text
net/
├── Cargo.toml, Cargo.lock
├── xfetch-layer.json
├── index.json
├── xfetch-artifacts.json
├── README.md, CHANGELOG.md, LICENSE
├── CONTRIBUTING.md, CODE_OF_CONDUCT.md, SECURITY.md
├── .github/workflows/{ci.yml,security.yml,native-artifacts.yml}
├── scripts/{generate_catalog.py,ci.sh,native-artifacts.sh}
├── docs/
│   ├── README.md
│   ├── en/ (guías, structure.md, features/<feature>.md, structure/*.md)
│   └── es/ (guías, estructura.md, features/<feature>.md, structure/*.md)
└── src/
    ├── main.rs
    └── features/
        ├── mod.rs, feature.rs, layer.rs, registry.rs, help.rs
        ├── util/{args,fs,process,format,...}.rs
        ├── summary/
        ├── interfaces/
        ├── routes/
        ├── neighbors/
        ├── ports/
        ├── dns/{resolvers,hosts,query}
        ├── traffic/
        ├── firewall/
        ├── wireless/
        ├── review/{listeners,config,hygiene,all}
        ├── probe/
        └── report/
```

Las features `dns` y `review` tienen carpetas de subcomandos; cada carpeta de
feature tiene `mod.rs`, `help.rs` y tests cuando corresponde.

## Referencia de comandos

Todos los comandos aceptan `--json` para salida estructurada y `-h`/`--help`.
Los comandos de snapshot, review y report son read-only y locales por defecto.
`dns query` y `probe` son las únicas operaciones activas de red; son explícitas,
acotadas por timeout y nunca corren desde la recolección por defecto ni desde
hooks. Los fallos de recolectores se reportan en notas en vez de hacer fallar el
snapshot.

### `summary`

```bash
xfetch net summary [--json]
```

Consolida interfaces, rutas por defecto, resolvers DNS, vecinos, sockets,
enlaces wireless y estado de firewall en un snapshot local. Los fallos de
recolectores se listan en `notes` y se cuentan en la salida de texto en lugar de
abortar.

Forma JSON:

```json
{
  "interfaces": { "count": 3, "up": 2, "ipv4_addresses": 2, "ipv6_addresses": 2 },
  "default_routes": [],
  "dns": { "resolvers": ["192.168.1.1"], "search": [] },
  "neighbors": 2,
  "sockets": { "listening": 10, "established": 6, "total": 16 },
  "wireless": 1,
  "firewall": { "backend": "nftables", "readable": true, "rule_count": 2 },
  "notes": []
}
```

### `interfaces`

```bash
xfetch net interfaces [--all] [--json]
```

Lista interfaces con tipo (`loopback`, `ethernet`, `wireless`, `bridge`, `tun`,
`veth`, `docker`), estado, MAC, MTU, velocidad, direcciones y flags. Loopback se
oculta por defecto; `--all` lo incluye.

Campos JSON por interfaz: `name`, `index`, `kind`, `state`, `mac`, `mtu`, `flags`,
`speed_mbps`, `addresses` (strings CIDR).

### `routes`

```bash
xfetch net routes [--family ipv4|ipv6] [--json]
```

Muestra tablas de ruteo IPv4 e IPv6, gateways por defecto, dispositivos y
métricas. `--family <name>` (o `--family=<name>`) filtra la familia.

Campos JSON por ruta: `family`, `destination`, `gateway`, `interface`, `metric`,
`scope`, `default`.

### `neighbors`

```bash
xfetch net neighbors [--family ipv4|ipv6] [--json]
```

Lista entradas de caché de vecinos ARP y NDP con dirección, interfaz, MAC y
estado. `--family <name>` o `--family=<name>` filtra la familia.

Campos JSON por vecino: `family`, `address`, `mac`, `interface`, `state`.

### `ports`

```bash
xfetch net ports [--listening] [--tcp|--udp] [--process] [--json]
```

Lista sockets TCP/UDP locales: sockets en escucha y conexiones establecidas, con
los sockets en escucha ordenados primero.

Opciones: `--listening`, `--tcp`, `--udp`, `--process` (búsqueda best-effort de
pid/proceso: escaneo de fds en `/proc` en Linux, tabla de procesos en Windows,
columna `process:pid` de `netstat -anv` en macOS), `--json`, `-h`/`--help`.

Campos JSON por socket: `transport`, `family`, `local`, `remote`, `state`,
`listening`, `uid`, `inode`, `pid`, `process`.

Caveats: `--process` es best effort. En Linux `/proc/<pid>/fd` puede estar
denegado sin privilegios; procesos protegidos de Windows pueden omitirse; la
columna de `netstat -anv` en macOS puede omitir filas. Los sockets igual se
listan con `pid=-`/`process=-` en texto o `null` en JSON y el comando tiene
éxito. En macOS, `netstat` trunca endpoints IPv6 largos con scope en columnas de
ancho fijo, por lo que se omiten filas con endpoints no parseables.

### `dns`

```bash
xfetch net dns [resolvers|hosts|query]
xfetch net dns resolvers [--json]
xfetch net dns hosts [--json]
xfetch net dns query <name> [--type A|AAAA|CNAME|MX|NS|PTR|TXT] [--timeout-ms N] [--json]
```

- `resolvers` (default): resolvers, dominios de búsqueda y opciones configurados.
  Linux lee `/etc/resolv.conf`; Windows consulta DnsClient; macOS parsea
  `scutil --dns` y usa `/etc/resolv.conf` como respaldo.
- `hosts`: entradas parseadas de `/etc/hosts` en Linux/macOS y archivo hosts de
  Windows.
- `query`: una consulta DNS UDP explícita contra el primer resolver configurado.
  `--type` selecciona `A`, `AAAA`, `CNAME`, `MX`, `NS`, `PTR` o `TXT`;
  `--timeout-ms` es 1–60000 ms (default 2000). Es una operación activa de red y
  nunca corre desde recolección de snapshot ni desde hooks.

Formas JSON: config de resolvers (`resolvers`, `search`, `options`), entradas de
hosts (`address`, `names`), resultado de query (`name`, `resolver`,
`record_type`, `rcode`, `elapsed_ms`, `records`).

`dns query` sale con `0` cuando el intercambio DNS tiene éxito aunque el rcode no
sea cero (por ejemplo `NXDOMAIN`) o no haya registros. Errores de resolver,
timeout o argumentos inválidos salen con `2`.

### `traffic`

```bash
xfetch net traffic [--sample-ms N] [--json]
```

Muestra contadores por interfaz (`rx`/`tx` bytes, paquetes, errores, drops). Con
`--sample-ms N` (100–10000) toma dos muestras y calcula tasas por segundo.

Campos JSON sin muestreo: `interface`, `rx_bytes`, `rx_packets`, `rx_errors`,
`rx_dropped`, `tx_bytes`, `tx_packets`, `tx_errors`, `tx_dropped`. Con muestreo:
`interface`, `elapsed_ms`, `rx_bytes_per_sec`, `tx_bytes_per_sec`,
`rx_packets_per_sec`, `tx_packets_per_sec`.

Los contadores vienen de procfs en Linux, estadísticas de adaptadores en Windows
o `netstat -inb` en macOS. macOS no informa paquetes descartados por separado,
así que allí los contadores de descarte son `0`.

### `firewall`

```bash
xfetch net firewall [--rules] [--json]
```

Inspección local read-only del firewall. En Linux detecta nftables (`nft list
ruleset`), luego iptables (`iptables-save`), luego archivos locales de ufw y
firewalld; Windows informa `windows-firewall`; macOS informa `macos-firewall`
del Application Firewall (`socketfilterfw`, políticas global/stealth y reglas de
apps, sin privilegios) y agrega políticas/reglas PF de `pfctl` cuando son
legibles.

Opciones: `--rules` (incluye líneas de reglas parseadas), `--json`, `-h`/`--help`.

Campos JSON: `backend`, `readable`, `rule_count`, `note`, `policies` (`table`,
`chain`, `verdict`), `rules` (`table`, `chain`, `action`, `description`).
`rule_count` se informa aunque no se pase `--rules`; el arreglo `rules` solo se
completa en JSON cuando se usa `--rules`.

Estas fuentes suelen requerir root (`nft`, `iptables-save`, `pfctl`). Cuando no
son legibles o no existen, la salida muestra `readable: no` y una `note`; si no
se identifica backend queda `unknown`. La capa nunca escala privilegios.

### `wireless`

```bash
xfetch net wireless [--show-ssid] [--json]
```

Muestra estado del enlace wireless local: status, calidad, señal, ruido, canal,
tx power, contadores y SSID. Los SSID se muestran como `<redacted>` salvo que se
pase `--show-ssid`.

Campos JSON: `interface`, `status`, `link_quality`, `signal_level_dbm`,
`noise_level_dbm`, `discarded_packets`, `missed_beacons`, `ssid`, `channel`,
`tx_power_dbm`.

Si falta `iw` o `/proc/net/wireless` se obtiene una lista vacía en lugar de un
error. En macOS, los dispositivos Wi-Fi y el estado vienen de hardware ports de
`networksetup` e `ipconfig getsummary` (con respaldo `networksetup
-getairportnetwork` para SSID); macOS puede redactar el SSID por privacidad, y
canal, señal, ruido y calidad quedan en `null` sin una fuente lenta o
privilegiada.

### `review`

```bash
xfetch net review [listeners|config|hygiene|all] [--json]
```

Ejecuta revisión por reglas sobre un snapshot local. `all` es el default e
incluye notas de firewall/recolectores. Cualquier diagnóstico produce exit code
`2`, incluidos hallazgos de severidad `info`; una corrida limpia imprime
`no findings` y sale con `0`.

Subcomandos:

- `listeners`: binds públicos (`NET-LISTEN-001`), puertos privilegiados
  (`NET-LISTEN-002`) y listeners en múltiples direcciones (`NET-LISTEN-003`).
- `config`: rutas por defecto (`NET-CONFIG-001`, `NET-CONFIG-002`), resolvers
  (`NET-CONFIG-003`), interfaces up sin direcciones (`NET-CONFIG-004`) e
  interfaces en modo promiscuo (`NET-CONFIG-005`).
- `hygiene`: mapeos duplicados IP/MAC de vecinos (`NET-HYG-001`,
  `NET-HYG-002`) y vecinos incompletos/fallidos (`NET-HYG-003`).
- `all`: todas las comprobaciones más `NET-REVIEW-001` (firewall no
  totalmente legible) y `NET-REVIEW-002` (una por cada nota de recolector en
  `Snapshot.notes`).

Forma JSON: `{ "scope": "all", "count": 2, "diagnostics": [{ "code",
"severity", "category", "message", "target" }] }`.

### `probe`

```bash
xfetch net probe <host> [--tcp PORT] [--timeout-ms N] [--json]
```

Sondeo activo explícito. Resuelve el host y, con `--tcp`, intenta una conexión
TCP acotada a cada dirección resuelta. Sin `--tcp` solo resuelve. Opciones:
`--tcp <port>` (1–65535), `--timeout-ms <N>` (1–60000, default 2000), `--json`,
`-h`/`--help`.

Campos JSON: `host`, `port`, `timeout_ms`, `success`, `resolved`, `attempts`
(`address`, `connected`, `elapsed_ms`, `error`).

Exit codes: sin `--tcp`, sale con `0` cuando resuelve al menos una dirección. Con
`--tcp`, sale con `1` si fallan todos los intentos (`success: false`); el éxito
parcial sale con `0`. Errores de resolución y argumentos inválidos salen con `2`.

### `report`

```bash
xfetch net report [--show-ssid] [--json]
```

Construye un reporte de snapshot local versionado (`schema_version: 1`). La
forma texto imprime conteos por sección; `--json` imprime el snapshot completo.
Los SSID se redactan salvo que se pase `--show-ssid`.

Forma JSON: `{ "schema_version": 1, "snapshot": { "interfaces", "routes",
"neighbors", "sockets", "dns": { "config", "hosts" }, "traffic", "firewall",
"wireless", "notes" } }`.

`snapshot.notes` registra fallos de recolectores para que los reportes parciales
sean explícitos; el estado del firewall puede ser ilegible sin privilegios y los
SSID quedan redactados salvo que se pase `--show-ssid`.

## Hook

`net` anuncia un hook opcional `post_render`. Cuando se habilita en la config
`layers`, agrega al contenido renderizado una línea compacta de resumen de red
construida desde el snapshot local básico (conteos de interfaces, ruta por
defecto, DNS, vecinos y sockets). Es read-only y pasivo; `pre_fetch` es un no-op.

```json
"layers": [
    { "layer": "net", "hooks": ["post_render"] }
]
```

## Manifiesto y entrada de catálogo

`xfetch-layer.json` en la raíz del repositorio:

```json
{
  "manifest_version": 1,
  "name": "net",
  "version": "0.1.0",
  "description": "Local network monitoring toolkit for xfetch",
  "kind": "layer",
  "runtime": "native",
  "entry": "run",
  "sdk_version": "0.3.3",
  "min_xfetch_version": "1.0.5",
  "limits": {
    "timeout_ms": 30000,
    "memory_mb": 64,
    "output_kb": 128,
    "host_call_kb": 64
  }
}
```

`index.json` contiene exactamente una entrada:

```json
{
  "schema_version": 1,
  "catalog_version": "0.1.0",
  "entries": [
    {
      "name": "net",
      "description": "Local network monitoring toolkit for xfetch",
      "version": "0.1.0",
      "kind": "layer",
      "runtime": "native",
      "path": ".",
      "install": "net",
      "sdk_version": "0.3.3",
      "min_xfetch_version": "1.0.5"
    }
  ]
}
```

`path` es `.` porque la raíz del repositorio es el source de la capa.
`xfetch-artifacts.json` (`schema_version: 1`, `kind: "layer"`, `artifacts: {}`)
es el sidecar prebuilt; la publicación está desactivada durante beta.

## Dependencias `rscluster` y desarrollo local

Las builds de producción y release declaran dependencias solo por versión desde
crates.io:

```toml
[dependencies]
xfetch-layer-api = "0.3.3"
netsrs = "0.1.0"
serde_json = "1.0.157"
```

La lógica de red reutilizable vive en repositorios completos `rscluster/<crate>`
con sus propios tests, README, licencia, changelog, CI y ciclo de release; la
capa nunca los vende ni copia, y esos crates nunca dependen de xfetch ni de la
capa. Durante el desarrollo local multi-repo, un `.cargo/config.toml` gitignored
opcional puede parchear temporalmente `netsrs` o `xfetch-layer-api` a checkouts
locales; las rutas dependen del layout. No commitees rutas locales: producción,
CI y releases de catálogo deben resolver `netsrs` desde crates.io.

```bash
cargo test
xfetch layer install .
xfetch net summary
```

CI local:

```bash
bash scripts/ci.sh
```

Ejecuta `cargo fmt --all -- --check`, `cargo clippy --all-targets -- -D warnings`,
`cargo test`, paridad del generador de catálogo, sintaxis JSON y chequeos de
schema/kind/artifacts de `xfetch-artifacts.json`, y `cargo audit` cuando está
instalado. `.github/workflows/security.yml` corre `cargo audit`; la CI valida el
crate, el índice de catálogo y el sidecar de artefactos.
`.github/workflows/native-artifacts.yml` (comentado durante beta) sigue el mismo
patrón de native artifacts que `dev`/`wasm`: plan, crear tag/release, compilar
cinco targets, publicar binarios crudos y actualizar `xfetch-artifacts.json`.

Para añadir una feature: creá `src/features/<name>/mod.rs` con su implementación
de `Feature` y `static FEATURE`, más `help.rs` y carpetas opcionales de
subcomandos con `tests.rs`; agregá `<name>` a `declare_features!` en
`src/features/mod.rs`, documentala en ambos idiomas, agregá tests y ejecutá
`bash scripts/ci.sh`. No agregues una entrada de catálogo ni un repo nuevo por
una feature. Checklist de release: bump de `Cargo.toml`/`xfetch-layer.json`,
actualizar `CHANGELOG.md`, regenerar `index.json`, correr CI y `xfetch git
release <version>`, mergear a `main`, verificar la ruta `net` e instalar.

## Seguridad y límites

- Capa nativa: corre sin sandbox con privilegios del usuario; inspeccioná el
  source o checksums de release antes de instalar.
- Los comandos de snapshot, review y report son read-only y locales por defecto.
- `dns query` y `probe` son operaciones activas de red explícitas con timeouts
  acotados; nunca corren desde hooks ni recolección por defecto.
- Los SSID Wi-Fi se redactan salvo que se pase `--show-ssid`.
- Fuentes ilegibles (por ejemplo reglas de firewall sin privilegios) se reportan
  como notas en vez de fallar silenciosamente o escalar privilegios.
- La recolección por plataforma se delega a `netsrs`: procfs/sysfs y utilidades
  de sistema acotadas en Linux; consultas PowerShell/CIM en Windows; llamadas
  read-only acotadas `ifconfig`, `netstat`, `scutil`, `arp`/`ndp`, `networksetup`,
  `ipconfig`, `pfctl` y `socketfilterfw` en macOS.
- `dev` posee flujo de desarrollo/proyecto/review; `net` no revisa documentos ni
  manifiestos de proyecto.
- `git` posee estado Git y chequeos de repositorio; `net` no lee estado Git.
- `security` posee inventario, firma/verificación OpenSSH, hashing, generación
  de manifiestos, escaneo de secretos, metadata de seguridad y claves SSH; `net`
  no debe hashear ni firmar artefactos, exponer secretos ni recolectar metadata
  de seguridad.
- Excluido deliberadamente de `net` por defecto: escaneo externo de internet o
  descubrimiento masivo de hosts, captura/interceptación de paquetes, extracción
  de credenciales o payloads, cambio de direcciones/rutas/reglas de firewall,
  MITM o ARP spoofing, y operaciones que requieren root o raw sockets sin un
  diseño explícito separado.
