# Übersicht

`security` ist ein optionaler nativer
[XFetch](https://github.com/xfetch-cli/xfetch)-Layer. Er sammelt offline ein
Systeminventar, signiert Snapshots mit OpenSSH, verifiziert Signaturen,
vergleicht zwei signierte Snapshots und meldet Datei- oder
Verzeichnis-Metadaten.

## Plattformen und Voraussetzungen

- Linux, macOS und Windows.
- XFetch 1.0.5 oder später mit Unterstützung für native Layer.
- Signieren und Verifizieren benötigen OpenSSH 8.1 oder später in einem
  absoluten `PATH`-Eintrag.
- Kataloginstallationen benötigen keine Rust-Toolchain. Source-Builds benötigen
  Rust 1.97 oder später.
- Inventarbefehle funktionieren nach der Installation offline. Ein Source-Build
  kann Abhängigkeiten herunterladen.

## Installation

Aus dem Katalog:

```bash
xfetch layer install security
xfetch security inventory --help
```

Aus dem Quellcode:

```bash
git clone --branch dev --single-branch https://github.com/xfetch-layers/security.git security
cd security
cargo build --release --locked
xfetch layer install ./target/release/xfetch-layer-security
```

Hänge unter Windows `.exe` an den Binärpfad an.

## Befehle

| Befehl | Zweck |
| --- | --- |
| `xfetch security inventory` | Ein Systeminventar sammeln und als JSON ausgeben |
| `xfetch security inventory collect --asset-id <ID>` | Einen Version-2-Bericht sammeln, der an ein Asset gebunden ist |
| `xfetch security inventory sign <FILE> --key <KEY>` | Eine abgetrennte OpenSSH-Signatur erzeugen |
| `xfetch security inventory verify <FILE>` | Eine Signatur gegen erlaubte Signierer verifizieren |
| `xfetch security inventory compare <BEFORE> <AFTER>` | Zwei verifizierte Berichte vergleichen |
| `xfetch security inventory schema --version <N>` | Das Berichtsschema ausgeben |
| `xfetch security metadata <FILE> [--json]` | Datei- oder Verzeichnis-Metadaten melden |

## Verwandte Dokumente

- [Nutzung](security-usage.md)
- [Inventar und Vertrauen](security-inventory.md)
- [Entwicklung](security-development.md)
- [Metadaten](security-metadata.md)
- [Tests](security-testing.md)
- [Release](security-release.md)
- [Fehlerbehebung](security-troubleshooting.md)
