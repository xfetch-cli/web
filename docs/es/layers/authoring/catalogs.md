# Instalación, catálogos y multirepo

## Fuentes de instalación

`xfetch layer install` acepta:

| Fuente | Ejemplo |
| --- | --- |
| Nombre de catálogo | `xfetch layer install dev` |
| Alias de instalación | `xfetch install wasm` |
| Directorio local | `xfetch layer install ./dev` |
| Archivo nativo directo | `xfetch layer install ./xfetch-layer-inventory` |
| Archivo wasm directo | `xfetch layer install ./inventory.wasm` |
| URL | `xfetch layer install https://example.com/inventory.wasm --sha256 <hex>` |
| Repositorio | `xfetch layer install git --repo https://github.com/xfetch-layers/git.git` |
| Prebuilt de catálogo exigido | `xfetch layer install dev --prebuilt` |
| Source de catálogo forzado | `xfetch layer install dev --source` |

`xfetch install <nombre>` es un alias del core para `xfetch layer install
<nombre>` (útil para capas de runtime opcionales como `wasm`). Los directorios
locales pueden ser:

- un crate Cargo nativo: el instalador ejecuta Cargo y copia
  `target/release/xfetch-layer-<name>`;
- un source wasm con `xfetch-layer.json` y un campo `artifact`, `artifact_url` o
  `build`.

Los archivos nativos directos se copian con verificación `--sha256` cuando se
pasa. Los builds nativos desde source rechazan `--sha256`; usá un artefacto wasm
cuando haya que fijar procedencia. `--prebuilt` y `--source` son mutuamente
excluyentes; `--prebuilt` exige un nombre de catálogo y un artefacto publicado
para el host.

## Layout instalado

```text
~/.config/xfetch/layers/
├── xfetch-layer-inventory          # binario nativo (o .exe en Windows)
├── xfetch-layer-inventory.json     # sidecar de manifiesto (wasm o provider guest_runtime nativo)
├── xfetch-layer-inventory.wasm     # artefacto wasm (runtime alternativo)
└── xfetch-layer-inventory.install.json
```

Los binarios nativos usan `.exe` en Windows. Los nombres wasm y sidecar nunca
incluyen el sufijo `.exe`. Instalar una capa nativa desde un directorio de source
o catálogo copia `xfetch-layer.json`/`layer.json` junto al binario como sidecar
si existe y elimina un sidecar viejo si no; las instalaciones directas de
archivo nativo en Windows y Linux también copian un `<stem>.json`,
`xfetch-layer.json` o `layer.json` hermano como sidecar. Instalar sobre el otro
runtime elimina el artefacto viejo.

Orden de lookup para `xfetch <nombre>`:

1. path explícito con separador;
2. directorio de capas;
3. `XFETCH_LAYER_DEV_DIR`;
4. `PATH`.

Un archivo suelto en el directorio actual nunca sombrea una capa instalada.

## Esquema de catálogo

Cada repositorio de capa publica `index.json` en su raíz. El índice actual de
`dev` es:

```json
{
  "schema_version": 1,
  "catalog_version": "0.1.0",
  "entries": [
    {
      "name": "dev",
      "description": "Developer workflow toolkit for xfetch",
      "version": "0.1.0",
      "kind": "layer",
      "runtime": "native",
      "path": ".",
      "install": "dev",
      "sdk_version": "0.3.3",
      "min_xfetch_version": "1.0.5"
    }
  ]
}
```

`catalog_version` aquí pertenece a ese repositorio de capa y actualmente coincide
con la versión de capa en los repos oficiales (`dev` `0.1.0`, `security`
`0.1.0`, `git` `0.1.0` con versión de capa `0.2.0`, `net` `0.1.0`, `wasm`
`0.1.0`). No es el `catalog_version` del catálogo central de enrutamiento
(`0.2.0`).

Requerido por la política de capas (el parser del core tolera algunos campos
opcionales faltantes, así que la CI del repo de capa debe exigirlos):

- `name`;
- `description`;
- `version`;
- `kind: "layer"`;
- `runtime`;
- `path`;
- `install`.

Campos opcionales:

- `repo`: override del repositorio fuente; debe coincidir con la ruta si existe;
- `ref`: tag, branch o commit;
- `sdk_version`;
- `min_xfetch_version`;
- `category`: override de ruta; debe coincidir con la ruta si existe;
- `guest_runtime` (en `xfetch-layer.json`; informativo en entradas);
- `capabilities` (informativo).

Versiones oficiales y cores mínimos:

| Capa | `version` | `sdk_version` | `min_xfetch_version` | `path` |
| --- | --- | --- | --- | --- |
| `dev` | `0.1.0` | `0.3.3` | `1.0.5` | `.` |
| `security` | `0.1.0` | `0.3.3` | `1.0.5` | `.` |
| `git` | `0.2.0` | `0.3.3` | `1.0.5` | `.` |
| `net` | `0.1.0` | `0.3.3` | `1.0.5` | `.` |
| `wasm` | `0.1.0` | `0.3.3` | `1.0.7` | `.` |

El core valida `schema_version == 1`. Los índices de capa se generan normalmente
desde el `xfetch-layer.json` raíz y contienen una entrada.

### Sidecar de artefactos prebuilt

Las capas nativas pueden publicar `xfetch-artifacts.json` en la raíz del
repositorio (o en el `path` de la entrada de catálogo; la raíz es el layout
estándar):

```json
{
  "schema_version": 1,
  "kind": "layer",
  "artifacts": {
    "aarch64-apple-darwin": {
      "url": "https://github.com/xfetch-layers/dev/releases/download/v0.1.0/xfetch-layer-dev-aarch64-apple-darwin",
      "sha256": "<digest-hex-64>"
    },
    "x86_64-unknown-linux-gnu": {
      "url": "https://github.com/xfetch-layers/dev/releases/download/v0.1.0/xfetch-layer-dev-x86_64-unknown-linux-gnu",
      "sha256": "<digest-hex-64>"
    }
  }
}
```

`dev` y `wasm` publican los cinco targets `aarch64-apple-darwin`,
`aarch64-unknown-linux-gnu`, `x86_64-apple-darwin`, `x86_64-pc-windows-msvc` y
`x86_64-unknown-linux-gnu`; `net` mantiene actualmente un mapa `artifacts` vacío
(beta), y `git`/`security` no tienen sidecar. Los binarios crudos de release se
llaman `xfetch-layer-<name>-<target-triple>`.

## Comportamiento actual del core

La implementación local lee un catálogo central de enrutamiento:

- `XFETCH_LAYER_INDEX` si está definido (URL o ruta local);
- si no,
  `https://raw.githubusercontent.com/xfetch-layers/catalog/main/index.json`.

El catálogo central (`catalog_version` `0.2.0`) contiene `routes` ordenadas:

| Categoría | Prioridad | Descripción | Repositorio |
| --- | --- | --- | --- |
| `dev` | 0 | Developer workflow layers | `https://github.com/xfetch-layers/dev.git` |
| `security` | 10 | Security, audit and verification layers | `https://github.com/xfetch-layers/security.git` |
| `git` | 20 | Git repository inspection layer | `https://github.com/xfetch-layers/git.git` |
| `net` | 30 | Local network monitoring toolkit | `https://github.com/xfetch-layers/net.git` |
| `wasm` | 40 | WebAssembly guest runtime and tooling | `https://github.com/xfetch-layers/wasm.git` |

`dev` es la primera ruta. Para cada ruta el core descarga el `index.json` del
repositorio de capa y busca el nombre de capa; gana la primera coincidencia.

```text
xfetch layer install <name>
  -> catálogo central de enrutamiento
  -> rutas en orden (dev primero)
  -> índice del repo de capa
  -> entrada coincidente
  -> instalar desde repo/path de la entrada (artefacto prebuilt si existe)
```

- `--repo` saltea el enrutamiento para una instalación.
- Paths locales, archivos y URLs saltean el enrutamiento.
- `--all`, `search`, `available` y `update` agregan entradas de todas las rutas
  en orden.
- Si ninguna ruta coincide, el core cae a `XFETCH_LAYER_REPO`, actualmente
  `https://github.com/xfetch-layers/dev.git`.
- Una ruta cuyo índice no se puede descargar se informa y se salta para que un
  repo no disponible no oculte el resto.
- `--all` no se puede combinar con `--repo`; `install --all` instala todas las
  entradas enrutadas, sigue tras fallos individuales e imprime resúmenes de
  instaladas/ya instaladas/no instaladas.

### Política de instalación y actualización prebuilt

- Las instalaciones de catálogo y `xfetch layer update` prefieren un artefacto
  prebuilt publicado para el target del host. El sidecar se lee del repositorio
  en el `ref` de la entrada (default `main`); las claves de target se eligen de
  más específica a menos (triple completo, `<os>-<arch>`, `<arch>-<os>`, y
  `universal-apple-darwin` en macOS).
- Los bytes del artefacto se verifican contra SHA-256 antes de escribir; el
  `xfetch-layer.json` del repositorio se descarga y guarda como sidecar de la
  capa.
- `--prebuilt` exige un nombre de catálogo y un artefacto del host, y falla en
  vez de compilar desde source. `--source` omite la resolución prebuilt y
  compila desde source. Sin `--prebuilt`, una plataforma no soportada o un
  artefacto ausente cae a build desde source.
- `layer update <nombre>` sigue el método del receipt de instalación por
  defecto; `--prebuilt`/`--source` lo reemplazan. `update --all` e `install --all`
  usan la misma política (`install --all` usa descargas prebuilt por defecto, con
  `--source` forzando source).
- Los fallos de metadatos o digest prebuilt son fail-closed: JSON/schema
  inválido, URLs inseguras, metadatos SHA-256 inválidos o mismatches de digest se
  informan como errores y nunca disparan una recompilación silenciosa desde
  source. Update mantiene la versión instalada y sale con código distinto de
  cero.

La limitación restante es que el core lee una sola fuente de catálogo de
enrutamiento. Múltiples catálogos o un catálogo-de-catálogos son trabajo futuro.

## Organización recomendada

```text
github.com/xfetch-layers/
├── .github/          perfil de org, plantillas de issues, ficheros de comunidad
├── docs/             documentación de usuario y autor (copia de autoría)
├── catalog/          catálogo de enrutamiento ordenado y validador
├── dev/              repo de capa: bundle `dev` + index.json
├── git/              repo de capa: bundle `git` + index.json
├── net/              repo de capa: bundle `net` + index.json
├── wasm/             repo de capa: runtime de invitados wasm + index.json
├── security/         repo de capa: bundle de seguridad + index.json
└── sysops/           futuro repo de capa
```

`xfetch-layers/docs` contiene las guías bilingües de autoría (`en/`, `es/`); cada
repositorio de capa refleja sus propias guías `docs/en` y `docs/es`, estructura y
referencias por feature. La documentación del repo de catálogo
(`catalog/docs/{en,es}/discovery-structure.md`) es la referencia de enrutamiento
más reciente; esta sección web refleja ambas.

Un repositorio de capa es normalmente una capa instalable con varias features:

```text
dev/
├── Cargo.toml
├── Cargo.lock
├── xfetch-layer.json
├── index.json
├── xfetch-artifacts.json
├── README.md
├── CHANGELOG.md
├── LICENSE
├── docs/
│   ├── README.md
│   ├── en/ (guías, structure.md, features/, structure/)
│   └── es/ (guías, estructura.md, features/, structure/)
├── scripts/ (generate_catalog.py, ci.sh, native-artifacts.sh)
├── src/
│   ├── main.rs
│   └── features/
│       ├── mod.rs, feature.rs, layer.rs, registry.rs, help.rs
│       ├── util/
│       ├── project/
│       ├── tools/
│       ├── review/
│       ├── release/
│       ├── summary/
│       ├── check/
│       └── tree/
└── .github/workflows/ (ci.yml, security.yml, native-artifacts.yml)
```

Las features son módulos dentro del crate de la capa. No son capas independientes
y no tienen entradas de catálogo independientes. Añadir una feature publica la
misma capa con una versión nueva.

## Nombres

Los nombres de comando de capa son globales. Dos repositorios de capa no deben
instalar el mismo nombre.

Reglas recomendadas:

- usá kebab-case en minúsculas: `dev`, `security`, `git`, `net`, `wasm`,
  `sysops`;
- el nombre del repo, manifiesto, instalación y binario deberían coincidir;
- evitá subcomandos built-in de xfetch: `plugin`, `extension`, `command`,
  `layer`, `run`, `theme`, `logo`, `effects`, `addon`, `update`, `doctor`,
  `modules`, `config`, `completions`, `man`, `schema`, `paths`, `env`,
  `build-info`, `self-uninstall`. Notá que `install` es ahora un alias del core
  de `layer install` y tampoco debería usarse como nombre de capa, mientras que
  `wasm` es un nombre de capa oficial (no un subcomando reservado del core);
- evitá nombres que probablemente sean futuros comandos del core;
- los nombres de feature viven bajo la capa (`xfetch dev review`), no en el
  namespace global; una feature que necesita su propio comando top-level se
  convierte en capa separada (por ejemplo `git` -> `xfetch git`, `net` ->
  `xfetch net`);
- un nombre debe ser único en todas las rutas.

Los nombres de artefacto y manifiesto siguen automáticamente:

```text
xfetch-layer-<name>
xfetch-layer-<name>.wasm
xfetch-layer-<name>.json
xfetch-layer-<name>-<target-triple>
```

## Versionado

Existen versiones independientes:

- la versión del paquete de capa (`Cargo.toml`, `version` del manifiesto,
  `version` del catálogo);
- el `catalog_version` de `index.json` del repo de capa (tren de release de ese
  repo);
- el `catalog_version` del catálogo central de enrutamiento (`0.2.0`), que sigue
  solo cambios estructurales del repo de rutas (esquema, layout o mecánica de
  enrutamiento); añadir una ruta no lo incrementa;
- el tren de release de xfetch (`min_xfetch_version`, y `sdk_version` para
  `xfetch-layer-api`).

Reglas:

- `min_xfetch_version` es la versión mínima del core que puede ejecutar la capa
  (`1.0.5` para dev/security/git/net; `1.0.7` para wasm).
- `sdk_version` registra la versión de `xfetch-layer-api` (`0.3.3`).
- Una capa puede publicar independientemente del core, pero las versiones de
  protocolo y WIT quedan fijas hasta un release deliberado de contrato.
- No cambies `schema_version` sin un cambio deliberado de contrato del core.

## Generación de catálogo

Mantené `index.json` generado, no editado a mano. Los repos oficiales de capa con
generador (`dev`, `git`, `net`, `wasm`) traen `scripts/generate_catalog.py`, que
lee el `xfetch-layer.json` raíz y escribe el índice de una entrada; `security`
mantiene su índice de una entrada alineado con su manifiesto y chequeos de
versión:

```bash
python3 scripts/generate_catalog.py
python3 scripts/generate_catalog.py --check
```

Para repos con sources `layers/<name>`, el generador lee cada manifiesto de capa,
escribe entradas ordenadas estables, incluye `kind: "layer"`, preserva `repo`,
`ref`, `sdk_version` y `min_xfetch_version`, y falla ante colisiones de nombre con
un built-in u otro repositorio.

## Validación del catálogo de enrutamiento

El repositorio central `xfetch-layers/catalog` contiene las rutas ordenadas, no
una copia agregada de cada entrada de capa.

```bash
cd xfetch-layers/catalog
python3 scripts/validate.py
bash scripts/ci.sh
```

El validador exige:

- `schema_version: 1`;
- `dev` como primera ruta;
- nombres de ruta únicos y prioridades ordenadas no decrecientes;
- `repo` e `index` (HTTPS) en cada ruta;
- nombres de capa seguros, únicos y sin colisión con comandos built-in;
- `kind: "layer"` y runtime válido en entradas cuando existan;
- consistencia de categoría/repo de entrada con las rutas.

Los repos de categoría mantienen su propio `index.json`. El catálogo central solo
apunta a ellos. Añadir una feature a un repo de capa es suficiente; no se
requiere una entrada central cuando el enrutamiento es dinámico.

## Confianza

Un catálogo es metadata de descubrimiento, no una concesión de capacidades. La
instalación sigue verificando:

- schema del manifiesto;
- metadatos de artefacto prebuilt y digest SHA-256 (fail-closed);
- artefacto wasm y `--sha256` opcional;
- seguridad de repositorio y paths;
- validación del nombre instalado;
- build desde source con Cargo cuando se usa el path de source.

No dejes que una entrada de catálogo reemplace la intención del usuario en
silencio. El usuario debería poder ver el repositorio y la fuente del artefacto
antes de instalar.
