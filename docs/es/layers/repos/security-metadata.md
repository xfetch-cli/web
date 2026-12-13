# Metadatos

`xfetch security metadata <ARCHIVO> [--json]` informa los metadatos del sistema
de archivos de un archivo, directorio o symlink sin leer su contenido ni
modificar nada.

## Uso

```bash
xfetch security metadata README.md
xfetch security metadata ./src
xfetch security metadata README.md --json
xfetch security metadata /ruta/al/enlace
```

Las rutas relativas se resuelven contra el directorio de trabajo del
`LayerRequest`.

## Salida de texto

```text
Path: /home/user/README.md
Name: README.md
Extension: md
Kind: file
Size: 5788 bytes
Read-only: no
Permissions: 0o644
Modified: 1796733977.691939154 (Unix seconds)
Accessed: 1796733977.691776660 (Unix seconds)
Created: 1796733977.691776660 (Unix seconds)
Owner: uid=1000 gid=1000
Mode: 0o644
Inode: 11955436
Device: 59
Hard links: 1
Blocks: 16 x 4096 bytes
```

## Salida JSON

El objeto contiene:

- `path`, `name` y `extension`;
- `kind`: `file`, `directory`, `symlink` u `other`;
- `symlink` y, en enlaces, `target`;
- `size_bytes` y `readonly`;
- timestamps `modified`, `accessed` y `created` en segundos Unix y nanosegundos;
- detalles Unix: `permissions`, `mode`, `uid`, `gid`, `inode`, `device`,
  `hard_links`, `block_size` y `blocks`;
- detalles Windows: `file_attributes`.

Los timestamps o campos no disponibles se omiten.

## Comportamiento

- Un symlink se informa como symlink con su target. El tamaño y los timestamps
  vienen del target cuando se puede resolver; un enlace roto usa los metadatos
  del enlace.
- Rutas inexistentes y errores de permisos son errores del comando.
- El comando solo lee metadatos: no lee contenido, no usa red y no cambia
  permisos.
- La feature sigue el mismo contrato `Feature` que `inventory`; ver
  [Desarrollo](security-development.md).

## Estructura del código

```text
src/features/metadata/
  mod.rs       Feature, parsing de argumentos y resolución de rutas
  report.rs    Modelo de metadatos, inspección y salida de texto
  platform.rs  Campos específicos de Unix y Windows
  tests.rs     Tests unitarios
```
