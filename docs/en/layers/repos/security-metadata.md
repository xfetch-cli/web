# Metadata

`xfetch security metadata <FILE> [--json]` reports filesystem metadata for a
file, directory or symlink without reading file contents or modifying anything.

## Usage

```bash
xfetch security metadata README.md
xfetch security metadata ./src
xfetch security metadata README.md --json
xfetch security metadata /path/to/link
```

Relative paths are resolved against the layer request working directory.

## Text output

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

## JSON output

The object contains:

- `path`, `name` and `extension`;
- `kind`: `file`, `directory`, `symlink` or `other`;
- `symlink` and, for links, `target`;
- `size_bytes` and `readonly`;
- `modified`, `accessed` and `created` timestamps as Unix seconds and
  nanoseconds;
- Unix details: `permissions`, `mode`, `uid`, `gid`, `inode`, `device`,
  `hard_links`, `block_size` and `blocks`;
- Windows details: `file_attributes`.

Unavailable timestamps or fields are omitted.

## Behavior

- A symlink is reported as a symlink with its target. Size and timestamps come
  from the target when resolvable; a broken link falls back to the link
  metadata.
- Missing paths and permission errors are command errors.
- The command only reads metadata: no file contents, no network and no
  permission changes.
- The feature follows the same `Feature` contract as `inventory`; see
  [Development](security-development.md).

## Source layout

```text
src/features/metadata/
  mod.rs       Feature implementation, argument parsing and path resolution
  report.rs    Metadata model, inspection and human-readable output
  platform.rs  Unix and Windows-specific metadata fields
  tests.rs     Unit tests
```
