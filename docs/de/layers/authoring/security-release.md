# Sicherheit, Tests und Release

## Sicherheitsmodell

### Native Layer

Native Layer sind gewöhnliche Prozesse mit den Rechten des aufrufenden
Nutzers. Sie sind **nicht sandboxed**. Behandle sie wie jede ausführbare Datei,
die du aus dem Internet installierst:

- prüfe die Quelle;
- bevorzuge signierte Releases und Prüfsummen;
- installiere nur aus vertrauenswürdigen Katalog-Repositories;
- führe keine Layer aus, die Secrets lesen, die sie nicht benötigen;
- beachte, dass ein Layer Dateien lesen, Prozesse starten und das Netzwerk
  nutzen kann.

Ein nativer Layer, der Berichte signiert oder Anmeldedaten verwaltet, erweitert
die Vertrauensgrenze. Seine Provenance ist wichtig.

### Wasm-Layer

Wasm-Layer laufen unter wasmtime mit einem standardmäßig verweigerten Manifest:

- HTTP erfordert `capabilities.http.allow`;
- exec erfordert `capabilities.exec.allow`;
- Dateisystem erfordert `capabilities.fs`;
- Umgebung erfordert `capabilities.env`;
- Argumente erfordern `capabilities.args`;
- Zeit, Speicher, Ausgabe und Host-Aufrufgröße sind durch `limits` begrenzt.

Ein Wasm-Layer, der `ssh-keygen` benötigt, braucht weiterhin `exec.allow` und
die relevanten FS-Mounts. HTTP zu verweigern ist ein starker Weg, ein
Offline-Feature zu erzwingen.

## Bedrohungs-Checkliste

- [ ] Der Layer-Name wird validiert und kann nicht aus dem Layer-Verzeichnis
      ausbrechen.
- [ ] Der Layer akzeptiert keine Pfade außerhalb der vorgesehenen Wurzeln.
- [ ] Dateilesevorgänge sind begrenzt (Größe und Zeilenlimits).
- [ ] Die Ausgabe ist begrenzt.
- [ ] Fehler geben keine Secrets preis.
- [ ] Der Layer loggt keine Schlüssel, Tokens oder privaten Pfade.
- [ ] Der Layer schreibt außer der Protokollantwort nichts nach stdout.
- [ ] Hooks laufen nicht in `--share` oder der TUI-Vorschau.
- [ ] Ein fehlgeschlagener Hook kann den Fetch nicht abbrechen.
- [ ] Ein Befehl mit Exit-Code ungleich null wird weitergegeben.
- [ ] Wasm-Manifeste gewähren minimale Fähigkeiten und Limits.
- [ ] Downloads werden mit `--sha256` gepinnt, wenn Provenance wichtig ist.
- [ ] Die Release-Artefakte werden mit Prüfsummen versehen und, wo anwendbar,
      signiert.
- [ ] Die README sagt Nutzern, worauf der Layer zugreifen kann.

## Umgang mit Secrets

- Committe nie Schlüssel, Tokens, Passwörter oder private Pfade in ein
  Layer-Repository.
- Übergib Secrets nicht auf der Kommandozeile, wenn die Prozessliste sichtbar
  ist.
- Bevorzuge Umgebungsvariablen, Secret-Manager oder Dateien mit restriktiven
  Berechtigungen.
- Gib Secrets nicht in `stderr`, Logs oder Fehlermeldungen aus.
- Ein nativer Layer kann alles lesen, was der Nutzer lesen kann; behaupte nichts
  anderes.

## Tests

### Unit-Tests

Teste die reine Logik:

- argv-Parsing und -Validierung;
- Erstellung von Bericht/Schema;
- Erstellung der Antwort;
- Hook-Konfigurations- und Zeilenersetzung;
- Fehlerpfade und Exit-Codes;
- begrenzte Lesevorgänge.

Rust:

```bash
cargo fmt --all --check
cargo clippy --workspace --all-targets -- -D warnings
cargo test --workspace
```

### Integrationstests mit einem nativen Fixture

Ein Shell-Skript genügt, um den Core-Dispatch zu testen:

```bash
#!/bin/sh
# ~/.config/xfetch/layers/xfetch-layer-echo
case "$XFETCH_LAYER_OPERATION" in
  describe)
    printf '%s' '{"name":"echo","version":"0.1.0","kind":"layer","description":"Echo","usage":"xfetch echo","commands":[{"name":"echo"}],"hooks":[],"options":[]}'
    ;;
  *)
    printf '{"stdout":"hello %s","exit_code":0}' "$1"
    ;;
esac
```

Dann:

```bash
xfetch echo world
xfetch --json echo world
xfetch layer info echo
```

Die Core-Tests in `xfetch/tests/cli.rs` verwenden dieses Muster unter Unix.
Schütze Shell-Fixtures mit `#[cfg(unix)]`.

### Wasm-Tests

- Baue das Artefakt für `wasm32-wasip1` oder das Component Model.
- Führe `xfetch wasm inspect ./artifact.wasm --json` aus.
- Führe `xfetch wasm run ./artifact.wasm --kind layer --request '<json>'` aus.
- Installiere lokal und führe `xfetch <name>` aus.
- Teste verweigerte Fähigkeiten: HTTP, exec, fs, env.
- Teste die Ausgabe-, Speicher- und Timeout-Limits.

### Katalog-Tests

- `python3 scripts/generate_catalog.py --check`.
- Validiere JSON mit `python3 -m json.tool index.json`.
- Stelle sicher, dass jeder Eintrag `kind: "layer"` hat.
- Stelle sicher, dass keine doppelten Namen existieren.
- Stelle sicher, dass kein Name mit einem eingebauten Befehl kollidiert.
- Stelle sicher, dass `min_xfetch_version` und `sdk_version` vorhanden sind.
- Teste, dass Einträge aus mehreren Layer-Repositories deterministisch
  zusammengeführt und sortiert werden.

### Core-Integrationstests

Wenn der Layer zusammen mit einer Core-Änderung entwickelt wird:

```bash
cd xfetch-cli/xfetch
cargo fmt --all --check
cargo clippy --all-targets -- -D warnings
cargo test --all-targets
cargo check --no-default-features
```

## Release

### Release eines Kategorie-Repositories

1. Layer-Versionen in `Cargo.toml` und Manifesten erhöhen.
2. `CHANGELOG.md` aktualisieren.
3. `index.json` neu generieren.
4. Das lokale Gate ausführen.
5. Wasm-Artefakte bauen.
6. Das Layer-Release taggen.
7. Release-Assets veröffentlichen:
   - native Archive pro Ziel, wenn als Binärdateien verteilt;
   - Wasm-Artefakte;
   - `SHA256SUMS`;
   - optionale Signaturen.
8. Den Routing-Katalog aktualisieren, wenn ein neuer Layer oder Eintrag
   benötigt wird.

### Versionierung

- Layer-Semver ist unabhängig vom Core.
- `min_xfetch_version` ist der minimale kompatible Core.
- `sdk_version` ist die verwendete Version von `xfetch-layer-api`.
- `catalog_version` verfolgt den Release-Zug des Layer-Repositories.
- Ändere die Protokoll- oder WIT-Version nicht ohne einen bewussten
  Vertrags-Release in `xfetch-cli/api`.

### Artefakt-Integrität

- Veröffentliche Prüfsummen für jedes Artefakt.
- Signiere Release-Prüfsummen, wenn das Projekt dies unterstützt.
- Behalte `sha256` im Manifest für Integrität; verwende vom Nutzer geliefertes
  `--sha256` für Provenance.
- Ein eingechecktes Wasm-Artefakt darf niemals stillschweigend auf eine
  unverifizierte URL zurückfallen.
- Dokumentiere den genauen Build-Befehl und die Rust-Version.

### Dokumentation

Jeder Layer benötigt:

- `README.md` mit Nutzung, Installation, Sicherheitshinweisen und Beispielen;
- `CHANGELOG.md`;
- Lizenz;
- Katalogeintrag;
- Tests;
- eine Support-/Sicherheitskontakt-Richtlinie.

Die zentralen Docs und die README pro Layer dürfen sich nicht widersprechen.
Wenn sich das Verhalten ändert, aktualisiere beide.

## Release-Checkliste

- [ ] `cargo fmt --all --check`
- [ ] `cargo clippy --workspace --all-targets -- -D warnings`
- [ ] `cargo test --workspace`
- [ ] Wasm-Build und `xfetch wasm inspect`
- [ ] lokale Installation und `xfetch <name>`
- [ ] Hook-Test, wenn der Layer Hooks verwendet
- [ ] Katalog-`--check`
- [ ] Prüfsummen
- [ ] Signaturen, wenn anwendbar
- [ ] Changelog
- [ ] Docs
- [ ] Aktualisierung des Routing-Katalogs
