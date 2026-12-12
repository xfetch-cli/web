# Inventar und Vertrauen

## Berichtsinhalt

Ein Bericht enthält:

- die XFetch-Version;
- Betriebssystem, Prozessarchitektur und Kernel-Release oder Windows-Build;
- Gesamt-RAM in Bytes;
- die Linux-Distributions-ID, wenn verfügbar.

Nicht verfügbare Messungen werden durch `null` dargestellt. Hostnamen,
Benutzerkonten, IP-Adressen, Seriennummern und Prozesslisten werden
weggelassen.

## Signaturen

Signaturen sind abgetrennte OpenSSH-Signaturen. Der Signier-Namespace ist
`xfetch-inventory`. Die Verifikation authentifiziert die Berichtsbytes gemäß
deiner lokalen Vertrauensliste; beschaffe Signatur-Public-Keys daher über einen
vertrauenswürdigen Kanal.

Für unbeaufsichtigtes Signieren mit einem verschlüsselten Schlüssel lade ihn in
`ssh-agent` und übergib den zugehörigen Public Key an `--key`.

Verwende eine Shell, die die nativen Ausgabebytes beim Umleiten erhält, etwa
Bash oder PowerShell 7.4 oder später.

## Version 1 und Version 2

Version-1-Berichte werden weiterhin unterstützt. Für Flotteneinsatz sammle
einen Version-2-Bericht mit signierter Asset-ID und Erfassungszeit:

```bash
xfetch security inventory collect --asset-id fleet-01 > inventory.json
xfetch security inventory sign inventory.json --key ./inventory-key > inventory.sig
xfetch security inventory verify inventory.json --signature inventory.sig \
  --allowed-signers ./fleet-01.signers --identity fleet-01 \
  --asset-id fleet-01 --max-age-secs 86400
xfetch security inventory schema --version 2
```

Halte die Zuordnung von Asset-IDs zu autorisierten Signierschlüsseln außerhalb
des Berichts.

## Widerruf und Aktualität

Verwende `--revoked-keys FILE` mit Verifikation oder Vergleich, um eine
OpenSSH-Schlüssel-Widerrufsliste oder eine Datei mit widerrufenen Public Keys
bereitzustellen. Entferne einen kompromittierten Schlüssel aus der
Vertrauensliste und halte die Widerrufsdaten aktuell.

Ein Höchstalter erfordert eine erwartete Asset-ID und lehnt Berichte aus der
Zukunft ab. Es gilt für beide Eingaben eines Vergleichs. Asset-gebundene
Berichte müssen dasselbe Asset beschreiben und in chronologischer Reihenfolge
erscheinen.

## Limits

- Berichte und Signaturen: 16 KiB.
- Vertrauenslisten: 256 KiB.
- Widerrufsdateien: 1 MiB.

## Privilegien

Native Layer laufen mit den Rechten des aktuellen Nutzers. Der Layer ist nicht
sandboxed; verwende nur Vertrauenslisten und Signierschlüssel, die du
kontrollierst.

Siehe die
[Sicherheitsrichtlinie](https://github.com/xfetch-layers/security/blob/main/SECURITY.md)
für Meldungen und die verbleibenden Vertrauensannahmen.
