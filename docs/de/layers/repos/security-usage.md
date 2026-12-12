# Nutzung

Alle Beispiele setzen voraus, dass der Layer installiert ist. Verwende Bash oder
PowerShell 7.4 oder später, wenn du Binär- oder exakte Byte-Ausgabe umleitest.

## Befehlsreferenz

```text
xfetch security inventory [collect] [--asset-id <id>]
xfetch security inventory schema [--version 1|2]
xfetch security inventory sign <report> --key <key>
xfetch security inventory verify <report> --signature <sig> --allowed-signers <file> --identity <name>
  [--revoked-keys <file>] [--asset-id <id>] [--max-age-secs <seconds>]
xfetch security inventory compare <before> <after>
  --before-signature <sig> --after-signature <sig>
  --allowed-signers <file> --identity <name>
  [--revoked-keys <file>] [--asset-id <id>] [--max-age-secs <seconds>]
xfetch security metadata <file|directory> [--json]
```

- `inventory` ohne Unterbefehl sammelt einen Version-1-Bericht.
- `collect --asset-id` sammelt einen Version-2-Bericht mit `asset_id` und
  `collected_at_unix_secs`.
- `schema --version` gibt JSON Schema Draft 2020-12 aus.
- `sign` gibt eine abgetrennte OpenSSH-Signatur im Namespace
  `xfetch-inventory` aus.
- `verify` und `compare` erfordern eine ausdrückliche `--allowed-signers`-Datei
  und eine Identität; Widerruf, Asset-Bindung und Aktualität sind optional.
- `metadata` ist in [Metadaten](security-metadata.md) dokumentiert.

## Inventar

```bash
xfetch security inventory > inventory.json
xfetch security inventory collect --asset-id fleet-01 > inventory.json
xfetch security inventory schema --version 2
```

Version-1-Berichte werden weiterhin unterstützt. Verwende
`collect --asset-id` für Flottenarbeit: Der Bericht trägt eine signierte
Asset-ID und Erfassungszeit, die die Verifikation prüfen kann.

## Einen Bericht signieren

Verwende für die Demo einen Wegwerfschlüssel und eine Wegwerf-Trust-Datei:

```bash
cd "$(mktemp -d)"
ssh-keygen -q -t ed25519 -N '' -f demo-key
printf 'demo %s\n' "$(cat demo-key.pub)" > allowed_signers

xfetch security inventory > inventory.json
xfetch security inventory sign inventory.json --key ./demo-key > inventory.sig
xfetch security inventory verify inventory.json --signature inventory.sig \
  --allowed-signers ./allowed_signers --identity demo
```

Das Verifikationsergebnis bestätigt Identität und Schema-Version:

```json
{
  "identity": "demo",
  "schema_version": 1,
  "verified": true
}
```

Die Signatur deckt die Originalbytes ab. Das Hinzufügen eines Zeilenumbruchs
ändert die Datei, selbst wenn die JSON-Werte gleich sind:

```bash
cp inventory.json edited.json
printf '\n' >> edited.json
xfetch security inventory verify edited.json --signature inventory.sig \
  --allowed-signers ./allowed_signers --identity demo
```

Der Befehl schlägt fehl, weil die signierten Bytes nicht mehr übereinstimmen.

## Zwei signierte Snapshots vergleichen

Jede Eingabe benötigt ihre eigene abgetrennte Signatur. Beide Signaturen müssen
verifiziert werden, bevor der Vergleich Änderungen meldet.

```bash
xfetch security inventory compare before.json after.json \
  --before-signature before.sig --after-signature after.sig \
  --allowed-signers ./allowed_signers --identity fleet-01
```

Die Ausgabe listet Unterschiede pro Feld. Fehlende Messungen werden als nicht
verfügbar markiert. Eine geänderte Speichergröße sieht so aus:

```json
{
  "differences": [
    {
      "after": 17179869184,
      "before": 8589934592,
      "field": "memory_total_bytes",
      "status": "changed"
    }
  ],
  "identity": "fleet-01",
  "schema_version": 1
}
```

## Mit Aktualität und Widerruf verifizieren

```bash
xfetch security inventory verify inventory.json --signature inventory.sig \
  --allowed-signers ./fleet-01.signers --identity fleet-01 \
  --asset-id fleet-01 --max-age-secs 86400 --revoked-keys ./revoked-keys
```

`--max-age-secs` erfordert eine erwartete Asset-ID und lehnt in der Zukunft
datierte Berichte ab. Asset-gebundene Berichte müssen dasselbe Asset
beschreiben und beim Vergleich in chronologischer Reihenfolge erscheinen.

## Metadaten

```bash
xfetch security metadata README.md
xfetch security metadata README.md --json
xfetch security metadata ./src
```

Das Feature meldet Berechtigungen, Eigentümerschaft, Zeitstempel,
Symlink-Informationen und plattformspezifische Felder. Siehe die
[Feature-README](https://github.com/xfetch-layers/security/blob/main/src/features/metadata/README.md).

## Verwandte Dokumente

- [Inventar und Vertrauen](security-inventory.md)
- [Release](security-release.md)
- [Fehlerbehebung](security-troubleshooting.md)
