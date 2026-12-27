# Contribuir

## Compilación desde el Código Fuente

xfetch está escrito en Rust (edición 2024) con una versión mínima de Rust de 1.98.0. Las dependencias se resuelven desde crates.io: `sinf` 0.1.3 y los cuatro crates `xfetch-*-api` 0.3.3. No hace falta un checkout hermano de `api` ni un parche local de `sinf`.

### Prerrequisitos

- Toolchain de Rust 1.98+ (edición 2024; instálelo mediante `rustup` en rust-lang.org)
- Cargo (incluido con Rust)
- Compilador/enlazador de C

### Clonar y Compilar

```bash
git clone https://github.com/xfetch-cli/xfetch.git
cd xfetch
cargo build --release
```

El binario se ubicará en `target/release/xfetch`.

### Instalar desde el Código Fuente

```bash
cargo install --path .
```

Esto instala el binario en `~/.cargo/bin/xfetch`.

## Estructura del Proyecto

El ecosistema de xfetch está organizado como una arquitectura multi-repositorio bajo las organizaciones de GitHub `xfetch-cli` y `xfetch-layers`:

```
xfetch-cli/
  xfetch/       # Aplicación CLI principal (Rust)
  api/          # Crates API/SDK compartidos (publicados en crates.io)
  configs/      # Configuraciones predefinidas públicas
  plugins/      # Implementaciones de plugins oficiales
  effects/      # Efectos de introducción oficiales
  extensions/   # Extensiones proveedoras de configuración oficiales
  commands/     # Addons de comandos oficiales
  themes/       # Registro de temas
  logos/        # Catálogo de logos ASCII
  web/          # Página de aterrizaje y documentación (Next.js)

xfetch-layers/
  catalog/      # Catálogo de enrutamiento de capas
  dev/          # Capas de desarrollo
  git/          # Capa git
  net/          # Capa de monitorización de red
  wasm/         # Capa opcional de runtime WebAssembly
  security/     # Capa security
```

### CLI Principal (`xfetch/`)

El binario del core vive bajo `src/` y se divide en carpetas de responsabilidad (`cli/`, `config/`, `info/`, `ui/`, `addons/`, `plugins/`, `effects/`, `extensions/`, `commands/`, `layers/`, `update/`, `runtime/`, más módulos de soporte para caché, escrituras atómicas, hashing, red y subprocesos). Los runtimes de invitados no se enlazan en el core: el runtime WebAssembly vive en la capa opcional `wasm` y el core conserva solo la costura genérica `src/addons/runtime/`.

La arquitectura, el mapa de código, el pipeline de build/release y la checklist de desarrollo autoritativos están en los capítulos de estructura upstream:

- [Índice de estructura](https://github.com/xfetch-cli/xfetch/tree/main/docs/en/structure)
- [01 Arquitectura](https://github.com/xfetch-cli/xfetch/blob/main/docs/en/structure/01-architecture.md)
- [02 Diseño del código](https://github.com/xfetch-cli/xfetch/blob/main/docs/en/structure/02-code-layout.md)
- [03 Compilación y release](https://github.com/xfetch-cli/xfetch/blob/main/docs/en/structure/03-build-and-release.md)
- [04 Desarrollo](https://github.com/xfetch-cli/xfetch/blob/main/docs/en/structure/04-development.md)
- [05 Candidatos y fronteras](https://github.com/xfetch-cli/xfetch/blob/main/docs/en/structure/05-candidates-and-boundaries.md)

El espejo en español está en [`docs/es/structure/`](https://github.com/xfetch-cli/xfetch/tree/main/docs/es/structure) (mapa: `docs/es/estructura.md`).

### Estructura de la documentación

La documentación upstream se divide en guías de tarea y capítulos de estructura para mantenedores:

```
docs/
  README.md           # Índice bilingüe de documentación
  en/
    guides/           # Guías de usuario y autores de addons
    structure/        # Capítulos de arquitectura y desarrollo
    structure.md      # Mapa de estructura
  es/
    guides/           # Guías en español
    structure/        # Capítulos de estructura en español
    estructura.md     # Mapa de estructura en español
```

El inglés es la fuente de autoría; actualiza el espejo español en el mismo cambio. La salida de ayuda y la documentación no contienen emojis.

## Flujo de Trabajo de Desarrollo

### Ejecutar Pruebas

```bash
# Ejecutar todas las pruebas
cd xfetch
cargo test

# Ejecutar pruebas con salida
cargo test -- --nocapture

# Ejecutar una prueba específica
cargo test nombre_prueba
```

Las pruebas unitarias viven junto a su módulo en `tests.rs` o carpetas `tests/`. Las pruebas de integración de la CLI viven en `tests/` (`cli.rs`, `share_mode.rs`, `help_snapshots.rs` y `snapshots/`), ejecutando el binario compilado con directorios `HOME`/`XDG` aislados. `scripts/test-cli-sandbox.sh` es una comprobación manual del binario de release.

### Calidad del Código

```bash
# Lint
cargo clippy --all-targets -- -D warnings

# Formateo
cargo fmt

# Verificación (compilación rápida, sin binario)
cargo check
```

### Pruebas de Plugins

```bash
# Probar un plugin de información mediante el protocolo JSON
echo '{"version":1,"kind":"info_provider","args":null}' \
  | ./target/release/xfetch-plugin-my-plugin

# Probar un plugin de animación de logo
echo '{"version":1,"kind":"logo_animation","lines":["hello"],"args":{"fps":12}}' \
  | ./target/release/xfetch-plugin-my-plugin
```

Los artefactos de invitados wasm requieren la capa opcional de runtime `wasm` (`xfetch install wasm`). Las guías de autoría y notas del SDK están en la [documentación de xfetch-cli/api](https://github.com/xfetch-cli/api/tree/main/docs).

## Escritura de Plugins

### Convención de Nomenclatura

Los binarios de plugins deben seguir la convención de nomenclatura `xfetch-plugin-<nombre>` para que el núcleo pueda descubrirlos.

### Protocolo de Plugins

Los plugins se comunican con el núcleo de xfetch mediante un protocolo JSON sobre stdin/stdout:

1. El núcleo escribe una petición JSON al stdin del plugin
2. El plugin procesa la petición
3. El plugin escribe una respuesta JSON a stdout
4. En caso de error, el plugin escribe a stderr y sale con estado distinto de cero

### Esqueleto Mínimo de Plugin de Información

```rust
use xfetch_plugin_api::{
    read_info_plugin_args_or_default,
    write_info_lines,
};

#[derive(Debug, Default, serde::Deserialize)]
struct PluginArgs {}

fn main() {
    let _args = match read_info_plugin_args_or_default::<PluginArgs>() {
        Ok(value) => value,
        Err(err) => {
            eprintln!("{}", err);
            std::process::exit(1);
        }
    };

    let lines = vec!["Hello from plugin".to_string()];

    if let Err(err) = write_info_lines(lines) {
        eprintln!("{}", err);
        std::process::exit(1);
    }
}
```

### Cargo.toml para Plugins

```toml
[package]
name = "xfetch-plugin-my-plugin"
version = "0.1.0"
edition = "2024"

[dependencies]
serde = { version = "1", features = ["derive"] }
serde_json = "1"
xfetch-plugin-api = "0.3.3"
```

### Estándares para Plugins

- Escriba todo el código y la documentación en inglés
- Use el crate compartido `xfetch-plugin-api` (crates.io) para los tipos de protocolo
- Maneje los errores explícitamente -- escriba a stderr y salga con código distinto de cero
- No use librerías de visualización o terminal (el núcleo maneja el renderizado)
- Mantenga los plugins enfocados en una única responsabilidad
- Minimice las dependencias
- Maneje fallos de red o E/S de forma graceful con mensajes informativos

## Proceso de Pull Request

1. Haga un fork del repositorio y cree una rama de funcionalidad desde el último `dev`
2. Implemente sus cambios siguiendo los estándares de codificación
3. Asegúrese de que `cargo build --release` se ejecute correctamente
4. Añada pruebas para la nueva funcionalidad
5. Ejecute `cargo test` y `cargo clippy --all-targets -- -D warnings`
6. Envíe un pull request contra `dev` con una descripción clara de sus cambios

## Pruebas

### Categorías de Pruebas

| Categoría | Ubicación | Descripción |
|-----------|-----------|-------------|
| Pruebas unitarias | Junto a los módulos (`tests.rs` / `tests/`) | Pruebas para funciones individuales |
| Pruebas de integración CLI | `tests/` (`cli.rs`, `share_mode.rs`) | Comprobaciones end-to-end con HOME/XDG aislados |
| Snapshots de ayuda | `tests/help_snapshots.rs`, `tests/snapshots/` | Contratos de ayuda y salida determinista |
| Pruebas de protocolo de plugins | Repositorio `xfetch-cli/api` | Pruebas de serialización y validación |

### Cobertura de Pruebas Existente

- Sistema de caché: set/get, expiración, claves faltantes, limpieza
- Análisis de configuración: árbol de módulos, prevención de inyección
- Renderizado de diseños: clásico, side-block, árbol, casos vacíos
- Carga de logos: logo predeterminado, expansión de ruta
- Módulos de información: hostname, batería, GPU, paquetes, SO, kernel, uptime, datetime, usuario, escritorio, sondas extendidas
- Sistema de plugins: nomenclatura, descubrimiento de binarios, directorios candidatos

## Seguridad

- Reporte vulnerabilidades de seguridad a `x@xscriptor.com`
- Tiempo de respuesta objetivo: dentro de 7 días
- No exponga secretos o tokens en argumentos de plugins en el control de versiones
- Use variables de entorno o configuración segura para datos sensibles

## Licencia

El core de xfetch está licenciado bajo GPL-3.0-only. Al contribuir, acepta que sus contribuciones al core se licenciarán bajo GPL-3.0-only. Los addons de terceros pueden usar sus propias licencias bajo la excepción de addons.
