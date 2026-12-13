# Release und Repository-Kontrollen

## Review- und Branch-Regeln

Schicke Änderungen über einen Pull Request an `dev`. Schütze `dev` und `main`
mit Repository-Rulesets, die Pull Requests verlangen, Force-Pushes und
Branch-Löschung blockieren und die folgenden GitHub-Actions-Checks erfordern.
Wähle bei der Konfiguration der Regeln die Actions-Integration als erwartete
Quelle.

- `Inventory layer (ubuntu-latest)`
- `Inventory layer (macos-latest)`
- `Inventory layer (windows-latest)`
- `Stable Rust (Linux)`
- `RustSec audit`

Aktiviere die Regeln, nachdem diese Check-Namen in GitHub erscheinen.
Beschränke Updates auf Release-Tags für Maintainer. Aktiviere privates
Vulnerability-Reporting in den Repository-Einstellungen, damit der Melde-Link
in [der Richtlinie](https://github.com/xfetch-layers/security/blob/main/SECURITY.md)
funktioniert.

Der CI-Workflow prüft Abhängigkeitsänderungen und führt eine wöchentliche
Advisory-Prüfung vom Standard-Branch aus. Dependabot zielt für routinehafte
Versionsupdates auf `dev`. Prüfe Commits aus Git-gepinnten Abhängigkeiten
separat.

## Eine Version veröffentlichen

1. Prüfe die auditierten Änderungen in `dev`. Aktualisiere Paketversion,
   Cargo-Lockfile, Manifest, Katalogeintrag und Changelog gemeinsam, wenn du
   eine Release-Version vergibst.
2. Öffne einen Release-Pull-Request von `dev` nach `main` und warte auf seine
   Checks. Der zentrale XFetch-Katalog liest die `index.json` dieses
   Repositories aus `main`. Koordiniere diesen Merge als
   Quellveröffentlichungsdatum.
3. Tagge den geprüften Commit auf `main` mit seiner exakten Version, etwa
   `v0.1.0` für Version `0.1.0`. Führe **Build release artifacts** von `main`
   mit diesem Tag aus. Der Workflow testet und baut die getaggte Quelle mit
   Rust 1.100.1 und den gesperrten Abhängigkeiten. Starte den Dispatch, während
   das Tag auf den aktuellen `main`-Commit zeigt, damit die Provenance denselben
   gebauten Commit identifiziert.
4. Lade die drei Workflow-Artefakte herunter. Hänge ihre Archive und
   Prüfsummen an ein GitHub Release für das vorhandene Tag. Vergleiche den
   Release-Commit mit der für jedes Archiv erfassten Provenance, bevor du
   veröffentlichst.
5. Prüfe auf einer sauberen XFetch-Installation, dass
   `xfetch layer install security` den Katalogeintrag auflöst und
   `xfetch security inventory --help` läuft.

Die Standard-Katalogroute baut aus dem Kategorie-Repository. Verwende ein
verifiziertes Release-Archiv, wenn du die Build-Provenance der Binärdatei vor
der Installation verifizieren musst.

## Ein Release-Archiv verifizieren und installieren

Verifiziere das Archiv gegen das offizielle GitHub-Repository, bevor du es
entpackst. Ersetze `REVIEWED_RELEASE_COMMIT_SHA` durch den vollständigen
Commit-SHA des geprüften Release-Tags.

```sh
gh attestation verify ./xfetch-layer-security-v0.1.0-x86_64-unknown-linux-gnu.tar.gz \
  --repo xfetch-layers/security \
  --signer-workflow xfetch-layers/security/.github/workflows/release.yml \
  --source-digest REVIEWED_RELEASE_COMMIT_SHA
tar -xzf xfetch-layer-security-v0.1.0-x86_64-unknown-linux-gnu.tar.gz
xfetch layer install ./xfetch-layer-security
```

Verwende das Archiv für deine Plattform und hänge unter Windows `.exe` an den
extrahierten ausführbaren Namen an. Die mit jedem Archiv gelieferte Prüfsumme
ermöglicht es dir auch, eine Beschädigung nach dem Download zu erkennen.
