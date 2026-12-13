# Metadaten

`xfetch security metadata <FILE> [--json]` meldet Dateisystem-Metadaten für
eine Datei, ein Verzeichnis oder einen Symlink, ohne Dateiinhalte zu lesen oder
etwas zu ändern.

## Nutzung

```bash
xfetch security metadata README.md
xfetch security metadata ./src
xfetch security metadata README.md --json
xfetch security metadata /path/to/link
```

Relative Pfade werden gegen das Arbeitsverzeichnis der Layer-Anfrage
aufgelöst.

## Textausgabe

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

## JSON-Ausgabe

Das Objekt enthält:

- `path`, `name` und `extension`;
- `kind`: `file`, `directory`, `symlink` oder `other`;
- `symlink` und, bei Links, `target`;
- `size_bytes` und `readonly`;
- `modified`, `accessed` und `created` als Unix-Sekunden und Nanosekunden;
- Unix-Details: `permissions`, `mode`, `uid`, `gid`, `inode`, `device`,
  `hard_links`, `block_size` und `blocks`;
- Windows-Details: `file_attributes`.

Nicht verfügbare Zeitstempel oder Felder werden weggelassen.

## Verhalten

- Ein Symlink wird als Symlink mit seinem Ziel gemeldet. Größe und Zeitstempel
  stammen vom Ziel, wenn es auflösbar ist; ein defekter Link fällt auf die
  Link-Metadaten zurück.
- Fehlende Pfade und Berechtigungsfehler sind Befehlsfehler.
- Der Befehl liest nur Metadaten: keine Dateiinhalte, kein Netzwerk und keine
  Berechtigungsänderungen.
- Das Feature folgt demselben `Feature`-Vertrag wie `inventory`; siehe
  [Entwicklung](security-development.md).

## Quell-Layout

```text
src/features/metadata/
  mod.rs       Feature-Implementierung, Argument-Parsing und Pfadauflösung
  report.rs    Metadatenmodell, Inspektion und menschenlesbare Ausgabe
  platform.rs  Unix- und Windows-spezifische Metadatenfelder
  tests.rs     Unit-Tests
```
