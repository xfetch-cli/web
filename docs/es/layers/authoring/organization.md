# Organización y documentación

## La pregunta

El ecosistema de capas vive en `github.com/xfetch-layers` como repositorios
separados agrupados por tipo de operación: `dev`, `git`, `security`, `net` y
`wasm`. ¿Dónde debería vivir la documentación compartida?

Opciones consideradas:

1. `github.com/xfetch-layers/docs` (repositorio dedicado).
2. `github.com/xfetch-layers/handbook`.
3. `github.com/xfetch-cli/layers` (org del core).
4. Solo dentro de cada repositorio de capa.
5. Dentro de `xfetch-cli/xfetch/docs`.
6. Dentro de `xfetch-cli/api/docs`.

## Decisión

**`github.com/xfetch-layers/docs`** es el repositorio compartido de
documentación de usuario y autor.

Por qué:

- La documentación trata del ecosistema de capas, no del binario core.
- Los mantenedores de capas viven en la org `xfetch-layers` y son dueños de los
  docs.
- Los docs evolucionan con los repos de capa sin seguir el tren del core.
- El perfil de la org enlaza a una URL estable:
  `https://github.com/xfetch-layers/docs`.
- GitHub Pages puede publicarlo como `https://xfetch-layers.github.io/docs/` o
  un dominio propio más adelante.
- El contrato de cable permanece en `xfetch-cli/api`; los docs lo resumen y
  enlazan en vez de duplicar tipos Rust canónicos.

El checkout local `xfetch-layers/docs` es una copia de autoría con guías en
inglés y español. Las implementaciones, manifiestos, índices y referencias por
feature viven en cada repositorio de capa. La documentación del catálogo central
de enrutamiento (`xfetch-layers/catalog/docs/{en,es}/discovery-structure.md`) es
la referencia de enrutamiento más reciente; la web de xfetch refleja la
documentación curada de capas bajo `docs/{en,es,de}/layers/`.

## Qué vive dónde

| Contenido | Dueño | Repositorio |
| --- | --- | --- |
| Protocolo de cable, WIT, crate SDK | mantenedores core/API | `xfetch-cli/api` |
| Dispatch del core, hooks, política install/prebuilt | mantenedores core | `xfetch-cli/xfetch` |
| Documentación de usuario y autor de capas | mantenedores de capas | `xfetch-layers/docs` |
| Código de capa, manifiestos y docs de features | mantenedores de capas | `xfetch-layers/dev`, `security`, `git`, `net`, `wasm` |
| Catálogo de enrutamiento y validador | mantenedores del catálogo | `xfetch-layers/catalog` |
| Perfil de org y ficheros de comunidad | mantenedores de org | `xfetch-layers/.github` |
| Punto de entrada corto | mantenedores core | `xfetch-cli/xfetch/docs/en/guides/LAYERS.md` |
| Docs de capas de la web | mantenedores web | `xfetch-cli/web/docs/{en,es,de}/layers/` |

Esta división evita duplicar el protocolo en varios repos y obligar a autores de
capas a abrir PRs contra el repo del core para documentación.

## Mapa de repositorios

```text
xfetch-layers/
├── .github/
│   ├── profile/README.md
│   ├── ISSUE_TEMPLATE/
│   └── ...
├── docs/
│   ├── README.md
│   ├── en/ (01-overview.md … 09-quick-reference.md)
│   └── es/ (01-vision-general.md … 09-referencia-rapida.md)
├── catalog/
│   ├── index.json
│   ├── README.md
│   ├── docs/{en,es}/discovery-structure.md
│   ├── scripts/{validate.py,ci.sh}
│   └── CHANGELOG.md
├── dev/          una capa nativa + index.json + xfetch-artifacts.json
├── git/          una capa nativa + index.json
├── security/     una capa nativa + index.json
├── net/          una capa nativa + index.json + xfetch-artifacts.json
├── wasm/         una capa nativa + index.json + xfetch-artifacts.json + crate
└── sysops/       futuro repo de capa de ejemplo
```

Repositorios oficiales actuales:

- `xfetch-layers/dev`: capa `dev` con `project`, `tools`, `review`, `release`,
  `summary`, `check`, `tree`; publica binarios prebuilt para cinco targets;
- `xfetch-layers/git`: capa `git` (versión 0.2.0) con grupos state, history,
  workflow, hygiene, workspace y `repo`;
- `xfetch-layers/security`: capa `security` con features offline `inventory` y
  `metadata` de archivos;
- `xfetch-layers/net`: capa `net` con doce features de monitorización de red
  local, usando `rscluster/netsrs`; publicación prebuilt desactivada durante
  beta;
- `xfetch-layers/wasm`: capa `wasm` más crate publicable `xfetch-layer-wasm`
  (librería `xfetch_wasm_runtime`), que provee el runtime opcional de invitados
  Wasm y el protocolo de provider `xfetch-runtime/1`.

`sysops`, `cloud` y `ai` son ejemplos de posibles repos de capa futuros, no rutas
actuales.

### `xfetch-layers/docs`

Propósito:

- guías de autor y usuario del modelo de capas;
- resumen de protocolo y guía de hooks;
- tutoriales de autoría nativa y wasm;
- guía de catálogos y multirepo;
- guía de seguridad, pruebas y release;
- solución de problemas y referencia rápida.

El repo de docs contiene guías en inglés y español bajo `en/` y `es/` numeradas
01–09 (visión general, arquitectura y contrato, capas nativas, capas wasm,
instalación/catálogos/multirepo, seguridad/pruebas/release, solución de
problemas, organización/docs, referencia rápida). Cada guía refleja su
contraparte en el otro idioma. Los registros internos de decisión no son parte de
los docs públicos.

### Repositorios de capa y sus docs

Cada repositorio de capa es un proyecto completo y autocontenido con:

- `Cargo.toml`, `Cargo.lock`, `xfetch-layer.json`, `index.json`, `README.md`,
  `CHANGELOG.md`, licencia y política de seguridad;
- `xfetch-artifacts.json` opcional para binarios nativos prebuilt (raíz del repo);
- `scripts/` y `.github/workflows/` para generación de catálogo, CI, auditoría de
  seguridad y automatización de artefactos/release, según el repo (por ejemplo
  `dev` trae `generate_catalog.py`, `ci.sh`, `native-artifacts.sh`, `ci.yml`,
  `security.yml` y `native-artifacts.yml`; `security` documenta su propio flujo
  de CI/release);
- `src/main.rs` y módulos `src/features/`;
- `docs/README.md` más guías espejo `docs/en/` y `docs/es/`,
  `structure.md`/`estructura.md`, referencias por feature donde existen
  (`features/<feature>.md` en dev/git/net; READMEs de feature bajo
  `src/features/<feature>/README.md` en security), y capítulos `structure/`
  (wasm mantiene `docs/WASM.md` y un README de estructura).

La documentación de features es por feature y por idioma donde el árbol está
dividido (`docs/en/features/<feature>.md` y `docs/es/features/<feature>.md` en
dev, git y net). Los repos de capa no copian los docs centrales de protocolo;
enlazan al repo de docs y a `xfetch-cli/api` y mantienen su propia morfología y
contratos de comandos.

### `xfetch-layers/catalog`

Propósito:

- guardar las rutas ordenadas de capas, con `dev` primero, luego `security` (10),
  `git` (20), `net` (30), `wasm` (40);
- apuntar cada ruta a la URL raw del `index.json` de un repo de capa;
- validar orden de rutas, nombres y schema;
- rechazar duplicados y colisiones con built-ins;
- proveer la URL de descubrimiento usada por el core
  (`https://raw.githubusercontent.com/xfetch-layers/catalog/main/index.json`).

El catálogo no duplica entradas de capa; cada repo publica su propio `index.json`.
`catalog_version` `0.2.0` cambia solo por cambios estructurales del repo de
enrutamiento, no por añadir una ruta.

### `xfetch-layers/.github`

Propósito:

- perfil de la org;
- plantillas de issues y PRs;
- ficheros de salud comunitaria;
- enlaces a `docs`, `catalog` y los repos de capa.

No pongas docs extensos aquí; `.github` es un punto de entrada, no un sitio de
documentación.

## Por qué no `xfetch-cli/layers`

Un repo `xfetch-cli/layers` mezclaría dos modelos de propiedad: mantenedores del
core dueños del tren del core y mantenedores de capas dueños de los repos de
capa. También crearía ambigüedad con `xfetch-cli/api` y `xfetch-cli/xfetch`. Usalo
solo como puntero temporal a `xfetch-layers/docs`, nunca como hogar canónico.

## Por qué una capa por repositorio

Un repositorio por capa:

- da a cada capa propiedad y cadencia de release claras;
- mapea una ruta a un manifiesto y una entrada de catálogo;
- mantiene CI y release acotados a la capa;
- deja que features compartan código y tests dentro de la capa;
- evita un monorepo donde una capa rota bloquea capas no relacionadas.

Las features pertenecen dentro de la capa. Si un grupo de features deja de
compartir propósito, versionado o límite de confianza, puede volverse un repo de
capa separado (`git` se separó de `dev`; `net` y `wasm` son repos separados).

## Por qué no solo READMEs por repo

Los READMEs por repo son necesarios pero insuficientes:

- cada repo duplicaría el protocolo;
- el contrato derivaría;
- los usuarios no tendrían un lugar para aprender el modelo;
- las políticas de seguridad y release divergirían.

## Reglas de documentación

- Inglés, español y el espejo alemán de la web se mantienen sincronizados para
  docs de capas; los repos de capa reflejan docs en/es de features y estructura.
- El contrato de cable canónico es `xfetch-cli/api`; enlazalo.
- El comportamiento canónico del core es `xfetch-cli/xfetch`; enlazalo.
- La documentación del catálogo de enrutamiento es la fuente más reciente para
  estructura/rutas; reconciliá copias de autoría viejas con ella.
- Cada muestra de código debe compilar o marcarse claramente como pseudocódigo.
- No describas features que la implementación no tiene.
- Marcá el trabajo futuro explícitamente.
- No publiques registros internos de decisión en el repo público de docs.
- Sin emojis en source, docs o contexto generado.
- Sin credenciales, tokens ni paths privados en ejemplos.

## Ciclo de vida de la documentación

1. Los cambios de contrato del core aterrizan en `xfetch-cli/api`.
2. Los cambios de comportamiento del core aterrizan en `xfetch-cli/xfetch`.
3. Los docs y README del repo de capa se actualizan con el release de capa.
4. Los docs compartidos se actualizan en `xfetch-layers/docs` y el espejo web.
5. El catálogo de enrutamiento cambia solo cuando cambian rutas o mecánica de
   enrutamiento; las entradas de índice de capa se actualizan al publicar.

La documentación es parte del contrato. Un release de capa que cambia
comportamiento visible sin docs está incompleto.

## Estado actual y trabajo restante

Completado:

- `xfetch-layers/docs`, `.github`, `catalog` con validador y cinco rutas activas;
- repos de capa `dev`, `git`, `security`, `net` y `wasm`, cada uno con manifiesto,
  `index.json` generado, README, docs bilingües y CI;
- runtime wasm extraído a la capa `wasm` con protocolo de provider, librería y
  artefactos prebuilt; el core mantiene solo el seam genérico de runtime;
- artefactos nativos prebuilt para `dev` y `wasm` (y workflow beta desactivado
  para `net`) con sidecars SHA-256 y política install/update;
- docs por feature bajo `docs/{en,es}/features/` en cada repo de capa.

Trabajo opcional restante:

- delegación genérica `xfetch schema <layer>`;
- listado dinámico de capas en `xfetch --help`, completions y man page;
- chequeos online de salud de rutas en CI;
- múltiples fuentes de catálogo de enrutamiento / catálogo-de-catálogos;
- activar la publicación de artefactos prebuilt de `net` al salir de beta.

## Resumen de decisiones

| Decisión | Recomendación |
| --- | --- |
| Repo compartido canónico de docs | `xfetch-layers/docs` |
| Nombre del repo | `docs` |
| Repo del contrato | `xfetch-cli/api` |
| Docs de comportamiento del core | `xfetch-cli/xfetch` |
| Código de capas | repos de capa en `xfetch-layers` |
| Catálogo | `xfetch-layers/catalog` |
| Perfil de org | `xfetch-layers/.github` |
| Repo por capa | Sí, una capa por repositorio con módulos de features |
| `xfetch-cli/layers` | No, salvo como puntero |
| Idiomas | Inglés y español (la web también alemán) |
| Sitio generado | GitHub Pages desde `docs` |
