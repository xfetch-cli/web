# Entwicklung

## Layer-Struktur

`security` ist ein nativer XFetch-Layer mit mehreren unabhängigen Features. Das
Layer-Protokoll bleibt unverändert: XFetch sendet eine `LayerRequest`, und der
Layer gibt eine `LayerDescription` oder `LayerResponse` aus
`xfetch-layer-api` zurück.

```text
src/main.rs                 Einstiegspunkt; ruft features::run() auf
src/features/mod.rs         Feature-Registry und einziger Layer-Export
src/features/feature.rs     Gemeinsames Feature-Trait
src/features/layer.rs       Anfragebehandlung, Command-Dispatch und describe()
src/features/registry.rs    Feature-Suche
src/features/inventory/     Offline-Inventar und Berichtssignaturen
src/features/metadata/      Datei- und Verzeichnis-Metadaten
```

`main.rs` enthält kein Protokoll, kein Argument-Parsing und keine
Feature-Logik:

```rust
mod features;

fn main() {
    features::run();
}
```

`features/mod.rs` ist der einzige Export auf Layer-Ebene. Es deklariert die
Feature-Module und baut die Registry aus einer Liste:

```rust
declare_features!(inventory, metadata);
```

Das Makro expandiert zu den Moduldeklarationen und dem `FEATURES`-Slice, den
`registry.rs` und `layer.rs` verwenden.

## Feature-Vertrag

Jedes Feature implementiert das interne Trait `Feature`:

```rust
pub(crate) trait Feature: Sync {
    fn name(&self) -> &'static str;
    fn command(&self) -> clap::Command;
    fn run(&self, matches: &clap::ArgMatches, request: &LayerRequest)
        -> Result<String, String>;
    fn describe(&self) -> LayerCommand;
}
```

- `name` ist der Clap-Unterbefehlsname, etwa `inventory` oder `metadata`.
- `command` definiert Argumente und Hilfetext.
- `run` führt das Feature mit geparsten Matches und der ursprünglichen Anfrage
  aus, einschließlich `cwd` und Umgebungsvariablen.
- `describe` liefert den Befehlseintrag, der von `xfetch security --help` und
  der Discovery verwendet wird.

`layer.rs` erstellt den Top-Level-Befehl, fügt jedes registrierte Feature hinzu,
findet das ausgewählte Feature und konvertiert sein Ergebnis in eine
`LayerResponse`. `describe()` sammelt Befehlsmetadaten aus derselben Registry.

## Ein Feature hinzufügen

1. Erstelle `src/features/<name>/` und implementiere das Feature in seiner
   `mod.rs`.
2. Exportiere einen `pub(crate)`-Feature-Typ und einen
   `pub(crate) static FEATURE`-Wert.
3. Implementiere `Feature` für diesen Typ.
4. Füge den Modulnamen zu `declare_features!` in `src/features/mod.rs` hinzu.

Das ist die einzige gemeinsame Datei, die sich für ein normales Befehlsfeature
ändert. Ändere `src/main.rs`, `src/features/layer.rs` oder
`src/features/registry.rs` nicht.

Füge neue Crates zu
[Cargo.toml](https://github.com/xfetch-layers/security/blob/main/Cargo.toml)
hinzu und aktualisiere
[Cargo.lock](https://github.com/xfetch-layers/security/blob/main/Cargo.lock).
Wenn ein Feature gemeinsames Hook-Verhalten benötigt, erweitere `layer.rs`;
derzeit geben `pre_fetch` und `post_render` eine leere Antwort zurück.

Halte feature-spezifische Module, Tests und Dokumentation im eigenen Ordner.

## Befehlsfluss

1. XFetch schreibt eine Layer-Anfrage nach stdin.
2. `layer.rs` parst sie mit `parse_layer_request`.
3. Für `command` parst Clap den Feature-Befehl und seine Argumente.
4. `registry.rs` löst das Feature nach Namen auf.
5. Die `run`-Methode des Features gibt stdout als String oder einen Fehler
   zurück.
6. `layer.rs` schreibt die endgültige `LayerResponse`.

Für `describe` baut `layer.rs` eine `LayerDescription` aus der Registry.

## Bauen und testen

Das Layer-SDK ist an eine Git-Revision gepinnt und in `Cargo.lock`
festgehalten.

```bash
cargo fmt --all -- --check
cargo clippy --locked --all-targets -- -D warnings
cargo test --locked
```

[CI](https://github.com/xfetch-layers/security/blob/main/.github/workflows/ci.yml)
testet das Inventar unter Linux, macOS und Windows und prüft die
Rust-Lockfile mit RustSec. Siehe [Tests](security-testing.md) und
[Release](security-release.md).
