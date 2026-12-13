# Tests

## Lokale Prüfungen

Führe vor dem Öffnen eines Pull Requests dieselben Prüfungen wie die CI aus:

```bash
cargo fmt --all -- --check
cargo clippy --locked --all-targets -- -D warnings
cargo test --locked
cargo build --release --locked
```

Die Testsuite deckt Inventar, Signaturverifikation und -vergleich,
Metadatenverhalten und Argument-Parsing ab. Füge Tests neben dem Feature in
`src/features/<name>/` hinzu.

## CI

Der Workflow in
[.github/workflows/ci.yml](https://github.com/xfetch-layers/security/blob/main/.github/workflows/ci.yml)
führt aus:

- den Inventar-Layer auf `ubuntu-latest`, `macos-latest` und
  `windows-latest`;
- stabile Rust-Prüfungen unter Linux;
- ein RustSec-Audit der Lockfile und Abhängigkeitsänderungen;
- eine wöchentliche Advisory-Prüfung vom Standard-Branch.

Feature-Arbeit muss alle bestehen, bevor sie gemergt wird.

## Release-Validierung

Der Release-Workflow testet und baut die getaggte Quelle mit Rust 1.100.1 und
gesperrten Abhängigkeiten für die drei Zielarchive. Vergleiche vor der
Veröffentlichung den Release-Commit mit der für jedes Archiv erfassten
Provenance.

Siehe [Release](security-release.md) für die Veröffentlichungscheckliste und
die Archiv-Verifikationsbefehle.
