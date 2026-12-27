# Documentación de xfetch

Una herramienta multiplataforma de información del sistema escrita en Rust.

- **Versión:** 1.0.8
- **Licencia:** GPL-3.0-only
- **Autor:** xscriptor
- **Repositorio:** github.com/xfetch-cli/xfetch

---

## Tabla de contenidos

1. [Primeros pasos](getting-started.md)
   - Instalación rápida, primera ejecución y repaso de la CLI
   - Actualizar xfetch y variables de entorno
2. [Instalación](installation.md)
   - Linux, macOS, Windows, WSL y Android
   - Compilación manual, gestores de paquetes, firmas e integración con el shell
3. [Benchmarks](benchmarks.md)
   - Latencia, RSS y huella en macOS, Windows y Linux
   - xfetch frente a fastfetch y otras herramientas fetch
4. [Generación de config](gen-config.md)
   - `--gen-config`, detección del logo de la distro y fallbacks offline
5. [Configuración](configuration.md)
   - Formato JSONC y todos los campos de configuración
   - Grupos de módulos, iconos, colores, labels y formats
   - Plugins, extensiones, efectos, capas y ajustes de daemon
6. [Referencia de la CLI](cli.md)
   - Opciones globales, modos de salida, overrides y plantillas
   - Todos los subcomandos, códigos de salida, logs y variables de entorno
7. [Módulos](modules.md)
   - Módulos del núcleo, hardware, software, red y sesión
   - Sondas extendidas de CPU, disco, red e inventario de hardware
   - Módulos provistos por plugins
8. [Layouts](layouts.md)
   - Classic, section, Pac-Man, tree, box, compact y más
   - Agrupación de módulos y comportamiento de los iconos
9. [Layout Custom-X](custom-x.md)
   - Plantillas de bordes, placeholders y variantes tipo sección
10. [Presets](presets.md)
    - Presets de layout y showcase
    - Presets de plugins e invitados WebAssembly
11. [Temas](themes.md)
    - Orden de merge, formato del archivo de tema y comandos
    - Registro, temas incluidos y migración
12. [Plugin Theme Manager](theme-manager.md)
    - Listar, buscar, inspeccionar e instalar temas
13. [Personalización](customization.md)
    - Logos ASCII e imagen, animación, iconos, colores y paletas
    - Labels, plantillas de valores y colores por fila del logo
14. [Uso avanzado](advanced-usage.md)
    - Benchmark, caché, privacidad, modo share, TUI y comportamiento multiplataforma
    - Automatización y rendimiento
15. [Modo daemon](daemon.md)
    - Daemon de logo animado y daemon de estadísticas en vivo
    - Configuración, hot reload y solución de problemas
16. [Capas](layers.md)
    - Features instalables invocadas como `xfetch <nombre>`
    - Hooks del fetch, protocolo, catálogos y capas WebAssembly
    - Autoría:
      - [Visión general](layers/authoring/overview.md)
      - [Arquitectura y contrato](layers/authoring/architecture.md)
      - [Crear una capa nativa](layers/authoring/native.md)
      - [Crear una capa WebAssembly](layers/authoring/wasm.md)
      - [Instalación, catálogos y multirepo](layers/authoring/catalogs.md)
      - [Seguridad, pruebas y release](layers/authoring/security-release.md)
      - [Solución de problemas](layers/authoring/troubleshooting.md)
      - [Organización y documentación](layers/authoring/organization.md)
      - [Referencia rápida](layers/authoring/quick-reference.md)
    - Repositorios de capas:
      - [Catálogo de enrutamiento](layers/repos/catalog.md)
      - [Capa dev](layers/repos/dev.md)
      - [Capa git](layers/repos/git.md)
      - [Capa net](layers/repos/net.md)
      - [Capa wasm](layers/repos/wasm.md)
      - [Security: visión general](layers/repos/security-overview.md)
      - [Security: uso](layers/repos/security-usage.md)
      - [Security: inventario y confianza](layers/repos/security-inventory.md)
      - [Security: desarrollo](layers/repos/security-development.md)
      - [Security: pruebas](layers/repos/security-testing.md)
      - [Security: publicación](layers/repos/security-release.md)
      - [Security: solución de problemas](layers/repos/security-troubleshooting.md)
      - [Security: metadatos](layers/repos/security-metadata.md)
17. [Configuración de submódulos](submodules-configuration.md)
    - Labels, formats y campos de GPU por plataforma
18. [Plugins](plugins.md)
    - Info providers, animación del logo y protocolo JSON
    - Plugins oficiales:
      - animate-logo
      - banner
      - banner-text
      - chocolatey
      - display-resolution
      - docker
      - gauges
      - github-stats
      - langs
      - music-player
      - temperature
      - theme-detection
      - theme-manager
      - timezone
      - user-info
      - wasm-crypto
      - wasm-ip-geo
      - wasm-pacman
      - wasm-proc
      - weather
19. [Invitados WebAssembly](wasm.md)
    - Core modules y componentes, manifiestos, capacidades y límites
    - Host calls y tooling
20. [Extensiones](extensions.md)
    - Config providers, recursos de admin y protocolo JSON
    - Extensiones oficiales:
      - config-roulette
      - layout-override
      - theme-sync
      - wasm-lang-labels
      - wasm-night-mode
      - wasm-updates-footer
21. [Efectos](effects.md)
    - Animaciones de entrada, encadenado y protocolo JSON
    - Efectos oficiales:
      - [decrypt](effects/decrypt.md)
      - [glitch](effects/glitch.md)
      - [wasm-matrix](effects/wasm-matrix.md)
      - [wasm-python-pulse](effects/wasm-python-pulse.md)
22. [Comandos addon](commands.md)
    - Comandos oficiales `github` y `confighunter`
    - Ejecución con `--render` y autoría de comandos
23. [Contribuir](contributing.md)
    - Compilar desde el código, estructura del proyecto y tests
    - Proceso de pull request
24. [Roadmap](roadmap.md)
    - Fases pasadas y actuales
    - Planes futuros
25. [Seguridad](security.md)
    - Reportar vulnerabilidades y versiones soportadas
26. [Soporte](support.md)
    - Obtener ayuda y expectativas de respuesta
27. [Changelog](changelog.md)
    - Historial de versiones hasta 1.0.8
28. [Código de conducta](code-of-conduct.md)
    - Estándares y reporte
29. [Licencia](license.md)
    - Términos GPL-3.0-only y la excepción de addons
30. [Atribuciones](attributions.md)
    - Versiones y licencias de dependencias
31. [Desinstalación](uninstallation.md)
    - Eliminación rápida y manual en cada plataforma
