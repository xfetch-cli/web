# Fehlerbehebung

## `unknown command or layer 'security'`

Installiere den Layer aus dem Katalog:

```bash
xfetch layer install security
xfetch security inventory --help
```

Wenn er bereits installiert ist, prüfe `xfetch layer list` und verwende den
exakten Layer-Namen. Katalogname, Manifest-Name und Binärname sind alle
kleingeschrieben `security`.

## OpenSSH fehlt oder ist zu alt

Signieren und Verifizieren benötigen OpenSSH 8.1 oder später in einem absoluten
`PATH`-Eintrag. Prüfe `ssh -V` und den `PATH` deiner Shell. Source-Builds
benötigen für die Inventarsammlung kein OpenSSH, für das Signieren aber schon.

## Signaturverifikation schlägt fehl

Verifiziere die Originalbytes. Ein abschließender Zeilenumbruch oder eine
Editor-Neuformatierung ändert den signierten Inhalt, selbst wenn die JSON-Werte
identisch aussehen. Verwende Bash oder PowerShell 7.4 oder später, damit die
Umleitung die native Ausgabe erhält.

Bestätige, dass `--allowed-signers` den Signatur-Public-Key enthält und
`--identity` zum Eintrag passt. Verwende für verschlüsselte Schlüssel
`ssh-agent` und übergib den zugehörigen Public Key an `--key`.

## Asset-gebundene Berichte werden abgelehnt

Version-2-Asset-Prüfungen erfordern die erwartete `--asset-id`. Der Vergleich
erfordert außerdem, dass beide Berichte dasselbe Asset beschreiben und
chronologisch geordnet sind. `--max-age-secs` lehnt in der Zukunft datierte
Berichte und Berichte ab, die älter als das Limit sind.

## Fehler bei widerrufenen Schlüsseln

Übergib die aktuellen Widerrufsdaten mit `--revoked-keys` und entferne
kompromittierte Schlüssel aus der Vertrauensliste. Halte die Widerrufsdaten für
Verifikation und Vergleich aktuell.

## Größenlimits

Berichte und Signaturen sind auf 16 KiB, Vertrauenslisten auf 256 KiB und
Widerrufsdateien auf 1 MiB begrenzt. Teile oder regeneriere übergroße Daten,
statt sie abzuschneiden.

## Windows

Hänge `.exe` an den installierten Binärpfad an. Verwende PowerShell 7.4 oder
später, wenn du Signaturen oder Berichtsausgabe umleitest.

## Privilegien nativer Layer

Native Layer laufen mit deinen Benutzerrechten und sind nicht sandboxed.
Installiere nur Layer und vertraue nur Schlüsseln, die du kontrollierst. Siehe
die
[Sicherheitsrichtlinie](https://github.com/xfetch-layers/security/blob/main/SECURITY.md).
