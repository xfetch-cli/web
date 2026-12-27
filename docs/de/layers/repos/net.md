# Net-Layer

## Ein Repository, ein Layer

`xfetch-layers/net` veröffentlicht **einen installierbaren nativen Layer** namens
`net`. Er wird einmal aus dem Routing-Katalog installiert:

```bash
xfetch layer install net
```

und stellt die Top-Level-Befehlsoberfläche bereit:

```bash
xfetch net <summary|interfaces|routes|neighbors|ports|dns|traffic|firewall|wireless|review|probe|report>
```

Repository, Layer und Befehl teilen den Namen `net`:

- Repository: `xfetch-layers/net`
- Layer-Name: `net`
- Installierte Binärdatei: `xfetch-layer-net`
- Befehl: `xfetch net ...`

Die Layer-Version ist `0.1.0`, SDK `xfetch-layer-api` `0.3.3` und minimaler Core
`1.0.5`. Es ist ein Toolkit zur lokalen Netzwerküberwachung: read-only,
standardmäßig local-first, mit expliziten, begrenzten aktiven Probes. Die
wiederverwendbare Netzwerklogik lebt in externen `rscluster`-Crates
(insbesondere [`netsrs`](https://crates.io/crates/netsrs),
[Quelle](https://github.com/rscluster/netsrs)); dieses Crate besitzt das
Layer-Protokoll, die CLI-Oberfläche, progressive Hilfe und JSON/Text-Rendering.

`net` veröffentlicht derzeit eine leere `xfetch-artifacts.json` (`artifacts: {}`),
und `native-artifacts.yml` ist während der Beta auskommentiert. Daher bauen
Kataloginstallationen den Layer aus dem committeten Quellcode, bis der Workflow
aktiviert wird.

## Warum dieses Modell

- Eine Installation, ein Update, eine Version für das Netzwerk-Toolkit.
- Gemeinsames Argument-Parsing, JSON-Ausgabe, Hilfe und Tests.
- Kein Katalograuschen: ein Eintrag, `net`.
- Feature-Grenzen bleiben in `src/features/`; wiederverwendbare Netzwerklogik
  lebt in `rscluster`-Crates mit unabhängiger Versionierung.
- Netzwerkwissen bleibt außerhalb von xfetch wiederverwendbar.

## Architektur und Designmuster

Der Layer ist ein pragmatischer **modularer Monolith**, organisiert
**feature-first** (Package-by-Feature, nicht Package-by-Layer). Jedes
Top-Level-Verzeichnis unter `src/features/` ist ein vertikaler Slice, der die
Befehle, das Parsing, die IO-Orchestrierung und die Ausgabe für eine
Netzwerkdomäne besitzt. Ein Feature hinzuzufügen fügt einen Slice hinzu; es fügt
kein Crate, kein Repository und keinen Katalogeintrag hinzu.

Innerhalb eines Slice:

1. **Modul-Fassade.** Ein Feature-Ordner stellt über seine `mod.rs` eine
   kleine, stabile Oberfläche bereit. Die Feature-`mod.rs` besitzt die
   `Feature`-Implementierung, den Befehls-Dispatch und die Feature-Hilfe.
   Gruppen-Fassaden deklarieren nur Submodule und re-exportieren mit
   `pub(crate) use`; Feature-Module re-exportieren nur ihre kuratierten
   Einstiegspunkte.
2. **Eine Verantwortung pro Modul.** Jeder Unterbefehl lebt in seinem eigenen
   nach dem Befehl benannten Ordner, mit kurzen Support-Modulen (`collect.rs`,
   `parse.rs`, `render.rs`, `options.rs`) bei Bedarf. Wiederverwendbares
   Parsing, Modelle und Regeln werden an `rscluster`-Crates (`netsrs`)
   delegiert. Helfer, die benachbarte Befehle teilen, bleiben neben diesen
   Ordnern; Feature-weite Helfer im Feature-Root. Gemeinsames CLI-Flag-Parsing
   lebt in `util/args.rs`.
3. **Command-Muster.** Jedes Feature implementiert das interne Trait `Feature`
   (`name`, `summary`, `run`, `describe`) und stellt ein `static FEATURE`
   bereit. Die `execute`-Funktion parst das erste Argument und dispatcht zum
   passenden Unterbefehl; die Hilfe ist progressiv: `xfetch net --help` listet
   Features, die Feature-Hilfe listet Befehle und die Befehls-Hilfe zeigt nur
   Usage und Optionen.
4. **Sammeln → Modell → Rendern.** Datenerfassung (begrenzte Reads von procfs,
   sysfs, `/etc`, Netlink oder begrenzte Subprozesse) ist vom Parsing und der
   Darstellung getrennt. Befehle sammeln einen Snapshot, bauen ein Modell/DTO
   über `netsrs` und rendern Text oder JSON.

Konventionen: Tests liegen in benachbarten `tests.rs`-Dateien, deklariert mit
`#[cfg(test)] mod tests;`; Hilfetexte liegen in `help.rs`-Dateien pro Ebene; Code
bleibt frei von Markdown; Limits und Konstanten leben im besitzenden Modul; und
`main.rs`, `layer.rs`, `registry.rs` und `feature.rs` bleiben dünn.
Netzbefehle sind standardmäßig read-only und lokal; aktive Probes sind
explizit, dokumentiert und begrenzt. Secrets und sensible Identifikatoren werden
standardmäßig nicht ausgegeben.

## Repository-Layout

```text
net/
├── Cargo.toml, Cargo.lock
├── xfetch-layer.json
├── index.json
├── xfetch-artifacts.json
├── README.md, CHANGELOG.md, LICENSE
├── CONTRIBUTING.md, CODE_OF_CONDUCT.md, SECURITY.md
├── .github/workflows/{ci.yml,security.yml,native-artifacts.yml}
├── scripts/{generate_catalog.py,ci.sh,native-artifacts.sh}
├── docs/
│   ├── README.md
│   ├── en/ (Guides, structure.md, features/<feature>.md, structure/*.md)
│   └── es/ (Guías, estructura.md, features/<feature>.md, structure/*.md)
└── src/
    ├── main.rs
    └── features/
        ├── mod.rs, feature.rs, layer.rs, registry.rs, help.rs
        ├── util/{args,fs,process,format,...}.rs
        ├── summary/
        ├── interfaces/
        ├── routes/
        ├── neighbors/
        ├── ports/
        ├── dns/{resolvers,hosts,query}
        ├── traffic/
        ├── firewall/
        ├── wireless/
        ├── review/{listeners,config,hygiene,all}
        ├── probe/
        └── report/
```

Die Features `dns` und `review` besitzen Unterbefehls-Ordner; jeder
Feature-Ordner hat `mod.rs`, `help.rs` und Tests, wo vorhanden.

## Befehlsreferenz

Alle Befehle akzeptieren `--json` für strukturierte Ausgabe und `-h`/`--help`.
Snapshot-, Review- und Report-Befehle sind standardmäßig read-only und lokal.
`dns query` und `probe` sind die einzigen aktiven Netzwerkoperationen; sie sind
explizit, per Timeout begrenzt und laufen nie aus der Standarderfassung oder aus
Hooks. Collector-Fehler werden in Notes berichtet, statt den Snapshot
fehlschlagen zu lassen.

### `summary`

```bash
xfetch net summary [--json]
```

Konsolidiert Interfaces, Default-Routen, DNS-Resolver, Nachbarn, Sockets,
Wireless-Links und Firewall-Status in einem lokalen Snapshot. Collector-Fehler
werden in `notes` gelistet und in der Textausgabe gezählt, statt den Snapshot
abzubrechen.

JSON-Form:

```json
{
  "interfaces": { "count": 3, "up": 2, "ipv4_addresses": 2, "ipv6_addresses": 2 },
  "default_routes": [],
  "dns": { "resolvers": ["192.168.1.1"], "search": [] },
  "neighbors": 2,
  "sockets": { "listening": 10, "established": 6, "total": 16 },
  "wireless": 1,
  "firewall": { "backend": "nftables", "readable": true, "rule_count": 2 },
  "notes": []
}
```

### `interfaces`

```bash
xfetch net interfaces [--all] [--json]
```

Listet Interfaces mit Art (`loopback`, `ethernet`, `wireless`, `bridge`, `tun`,
`veth`, `docker`), Status, MAC, MTU, Geschwindigkeit, Adressen und Flags.
Loopback wird standardmäßig ausgeblendet; `--all` schließt es ein.

JSON-Felder pro Interface: `name`, `index`, `kind`, `state`, `mac`, `mtu`,
`flags`, `speed_mbps`, `addresses` (CIDR-Strings).

### `routes`

```bash
xfetch net routes [--family ipv4|ipv6] [--json]
```

Zeigt IPv4- und IPv6-Routingtabellen, Default-Gateways, Geräte und Metriken.
`--family <name>` (oder `--family=<name>`) filtert die Adressfamilie.

JSON-Felder pro Route: `family`, `destination`, `gateway`, `interface`,
`metric`, `scope`, `default`.

### `neighbors`

```bash
xfetch net neighbors [--family ipv4|ipv6] [--json]
```

Listet ARP- und NDP-Nachbarcache-Einträge mit Adresse, Interface, MAC und
Status. `--family <name>` oder `--family=<name>` filtert die Familie.

JSON-Felder pro Nachbar: `family`, `address`, `mac`, `interface`, `state`.

### `ports`

```bash
xfetch net ports [--listening] [--tcp|--udp] [--process] [--json]
```

Listet lokale TCP/UDP-Sockets: lauschende Sockets und etablierte Verbindungen,
lauschende Sockets zuerst sortiert.

Optionen: `--listening`, `--tcp`, `--udp`, `--process` (Best-effort-PID/Prozess-
Lookup: `/proc`-FD-Scan unter Linux, Prozesstabelle unter Windows,
`netstat -anv`-Spalte `process:pid` unter macOS), `--json`, `-h`/`--help`.

JSON-Felder pro Socket: `transport`, `family`, `local`, `remote`, `state`,
`listening`, `uid`, `inode`, `pid`, `process`.

Caveats: `--process` ist Best-effort. Unter Linux kann `/proc/<pid>/fd` ohne
Privilegien verweigert werden; geschützte Windows-Prozesse können übersprungen
werden; die macOS-`netstat -anv`-Spalte kann Zeilen auslassen. Sockets werden
trotzdem mit `pid=-`/`process=-` im Text oder `null` in JSON gelistet und der
Befehl ist erfolgreich. Unter macOS kürzt `netstat` lange gescopte IPv6-Endpunkte
in festen Spaltenbreiten, sodass nicht parsebare Zeilen übersprungen werden.

### `dns`

```bash
xfetch net dns [resolvers|hosts|query]
xfetch net dns resolvers [--json]
xfetch net dns hosts [--json]
xfetch net dns query <name> [--type A|AAAA|CNAME|MX|NS|PTR|TXT] [--timeout-ms N] [--json]
```

- `resolvers` (Standard): konfigurierte Resolver, Suchdomains und Optionen.
  Linux liest `/etc/resolv.conf`; Windows fragt DnsClient-Einstellungen ab;
  macOS parst `scutil --dns` und fällt auf `/etc/resolv.conf` zurück.
- `hosts`: geparste `/etc/hosts`-Einträge unter Linux/macOS und die
  Windows-Hosts-Datei.
- `query`: eine explizite DNS-UDP-Abfrage gegen den ersten konfigurierten
  Resolver. `--type` wählt `A`, `AAAA`, `CNAME`, `MX`, `NS`, `PTR` oder `TXT`;
  `--timeout-ms` ist 1–60000 ms (Standard 2000). Dies ist eine aktive
  Netzwerkoperation und läuft nie aus der Snapshot-Erfassung oder aus Hooks.

JSON-Formen: Resolver-Config (`resolvers`, `search`, `options`), Hosts-Einträge
(`address`, `names`), Query-Ergebnis (`name`, `resolver`, `record_type`, `rcode`,
`elapsed_ms`, `records`).

`dns query` endet mit `0`, wenn der DNS-Austausch erfolgreich ist, auch wenn der
rcode nicht null ist (z. B. `NXDOMAIN`) oder keine Records existieren. Resolver-,
Timeout- oder Argumentfehler enden mit `2`.

### `traffic`

```bash
xfetch net traffic [--sample-ms N] [--json]
```

Zeigt Zähler pro Interface (`rx`/`tx` Bytes, Pakete, Fehler, Drops). Mit
`--sample-ms N` (100–10000) nimmt es zwei Samples und berechnet Raten pro
Sekunde.

JSON-Felder ohne Sampling: `interface`, `rx_bytes`, `rx_packets`, `rx_errors`,
`rx_dropped`, `tx_bytes`, `tx_packets`, `tx_errors`, `tx_dropped`. Mit Sampling:
`interface`, `elapsed_ms`, `rx_bytes_per_sec`, `tx_bytes_per_sec`,
`rx_packets_per_sec`, `tx_packets_per_sec`.

Zähler kommen aus Linux-procfs, Windows-Adapterstatistiken oder macOS
`netstat -inb`. macOS berichtet verworfene Pakete nicht separat, daher sind
Drop-Zähler dort `0`.

### `firewall`

```bash
xfetch net firewall [--rules] [--json]
```

Read-only-Inspektion der lokalen Firewall. Linux erkennt nftables (`nft list
ruleset`), dann iptables (`iptables-save`), dann lokale ufw- und
firewalld-Konfigurationsdateien; Windows meldet `windows-firewall`; macOS meldet
`macos-firewall` über die Application Firewall (`socketfilterfw`, Global-/Stealth-
Policies und App-Regeln, ohne Privilegien) und ergänzt PF-Policies/-Regeln aus
`pfctl`, wenn lesbar.

Optionen: `--rules` (geparste Regelzeilen einschließen), `--json`, `-h`/`--help`.

JSON-Felder: `backend`, `readable`, `rule_count`, `note`, `policies` (`table`,
`chain`, `verdict`), `rules` (`table`, `chain`, `action`, `description`).
`rule_count` wird auch ohne `--rules` berichtet; das `rules`-Array wird in JSON
nur mit `--rules` befüllt.

Diese Quellen benötigen häufig root (`nft`, `iptables-save`, `pfctl`). Wenn nicht
lesbar oder fehlend, zeigt die Ausgabe `readable: no` und eine `note`; ist kein
Backend erkennbar, bleibt es `unknown`. Der Layer eskaliert nie Privilegien.

### `wireless`

```bash
xfetch net wireless [--show-ssid] [--json]
```

Zeigt den lokalen Wireless-Link-Status: Status, Qualität, Signal, Rauschen,
Kanal, TX-Power, Zähler und SSID. SSIDs werden als `<redacted>` angezeigt, es sei
denn `--show-ssid` wird übergeben.

JSON-Felder: `interface`, `status`, `link_quality`, `signal_level_dbm`,
`noise_level_dbm`, `discarded_packets`, `missed_beacons`, `ssid`, `channel`,
`tx_power_dbm`.

Fehlendes `iw` oder `/proc/net/wireless` liefert eine leere Liste statt eines
Fehlers. Unter macOS kommen WLAN-Geräte und Link-Status aus `networksetup`-
Hardware-Ports und `ipconfig getsummary` (mit `networksetup -getairportnetwork`-
SSID-Fallback); macOS kann die SSID aus Datenschutzgründen redigieren, und Kanal,
Signal, Rauschen und Qualität bleiben `null` ohne langsame oder privilegierte
Quelle.

### `review`

```bash
xfetch net review [listeners|config|hygiene|all] [--json]
```

Führt regelbasierte Prüfung über einen lokalen Snapshot aus. `all` ist Standard
und schließt Firewall-/Collector-Notes ein. Jede Diagnose endet mit Code `2`,
auch `info`-Befunde; ein sauberer Lauf gibt `no findings` aus und endet mit `0`.

Unterbefehle:

- `listeners`: öffentliche Bindings (`NET-LISTEN-001`), privilegierte Ports
  (`NET-LISTEN-002`) und Multi-Address-Listener (`NET-LISTEN-003`).
- `config`: Default-Routen (`NET-CONFIG-001`, `NET-CONFIG-002`), Resolver
  (`NET-CONFIG-003`), Interface ohne Adresse aber up (`NET-CONFIG-004`) und
  promiskuitive Interfaces (`NET-CONFIG-005`).
- `hygiene`: doppelte Nachbar-IP/MAC-Mappings (`NET-HYG-001`, `NET-HYG-002`)
  und unvollständige/fehlgeschlagene Nachbarn (`NET-HYG-003`).
- `all`: alle Checks plus `NET-REVIEW-001` (Firewall nicht vollständig lesbar)
  und `NET-REVIEW-002` (je Collector-Note in `Snapshot.notes`).

JSON-Form: `{ "scope": "all", "count": 2, "diagnostics": [{ "code",
"severity", "category", "message", "target" }] }`.

### `probe`

```bash
xfetch net probe <host> [--tcp PORT] [--timeout-ms N] [--json]
```

Expliziter aktiver Netzwerk-Probe. Löst den Host auf und versucht mit `--tcp`
eine begrenzte TCP-Verbindung zu jeder aufgelösten Adresse. Ohne `--tcp` löst es
nur auf. Optionen: `--tcp <port>` (1–65535), `--timeout-ms <N>` (1–60000,
Standard 2000), `--json`, `-h`/`--help`.

JSON-Felder: `host`, `port`, `timeout_ms`, `success`, `resolved`, `attempts`
(`address`, `connected`, `elapsed_ms`, `error`).

Exit-Codes: ohne `--tcp` endet es mit `0`, wenn mindestens eine Adresse aufgelöst
wird. Mit `--tcp` endet es mit `1`, wenn alle Versuche fehlschlagen
(`success: false`); Teilerfolg endet mit `0`. Auflösungsfehler und ungültige
Argumente enden mit `2`.

### `report`

```bash
xfetch net report [--show-ssid] [--json]
```

Baut einen versionierten lokalen Snapshot-Report (`schema_version: 1`). Die
Textform gibt Abschnittszählungen aus; `--json` gibt den vollen Snapshot aus.
SSIDs werden redigiert, es sei denn `--show-ssid` ist gesetzt.

JSON-Form: `{ "schema_version": 1, "snapshot": { "interfaces", "routes",
"neighbors", "sockets", "dns": { "config", "hosts" }, "traffic", "firewall",
"wireless", "notes" } }`.

`snapshot.notes` protokolliert Collector-Fehler, damit Teilberichte explizit
sind; Firewall-Status kann ohne Privilegien unlesbar sein und SSIDs bleiben ohne
`--show-ssid` redigiert.

## Hook

`net` bewirbt einen optionalen `post_render`-Hook. Ist er in der
`layers`-Konfiguration aktiviert, hängt er eine kompakte Netzwerk-Zusammenfassungszeile
aus dem einfachen lokalen Snapshot an den gerenderten Inhalt an (Interface-,
Default-Route-, DNS-, Nachbar- und Socket-Zähler). Er ist read-only und passiv;
`pre_fetch` ist ein No-op.

```json
"layers": [
    { "layer": "net", "hooks": ["post_render"] }
]
```

## Manifest und Katalogeintrag

`xfetch-layer.json` im Repository-Root:

```json
{
  "manifest_version": 1,
  "name": "net",
  "version": "0.1.0",
  "description": "Local network monitoring toolkit for xfetch",
  "kind": "layer",
  "runtime": "native",
  "entry": "run",
  "sdk_version": "0.3.3",
  "min_xfetch_version": "1.0.5",
  "limits": {
    "timeout_ms": 30000,
    "memory_mb": 64,
    "output_kb": 128,
    "host_call_kb": 64
  }
}
```

`index.json` enthält genau einen Eintrag:

```json
{
  "schema_version": 1,
  "catalog_version": "0.1.0",
  "entries": [
    {
      "name": "net",
      "description": "Local network monitoring toolkit for xfetch",
      "version": "0.1.0",
      "kind": "layer",
      "runtime": "native",
      "path": ".",
      "install": "net",
      "sdk_version": "0.3.3",
      "min_xfetch_version": "1.0.5"
    }
  ]
}
```

`path` ist `.`, weil der Repository-Root die Layer-Quelle ist.
`xfetch-artifacts.json` (`schema_version: 1`, `kind: "layer"`, `artifacts: {}`)
ist der Prebuilt-Sidecar; die Veröffentlichung ist während der Beta deaktiviert.

## `rscluster`-Abhängigkeiten und lokale Entwicklung

Produktions- und Release-Builds deklarieren Version-only-Abhängigkeiten aus
crates.io:

```toml
[dependencies]
xfetch-layer-api = "0.3.3"
netsrs = "0.1.0"
serde_json = "1.0.157"
```

Wiederverwendbare Netzwerklogik lebt in vollständigen `rscluster/<crate>`-
Repositories mit eigenen Tests, README, Lizenz, Changelog, CI und Release-Zyklus;
der Layer vendort oder kopiert sie nie, und diese Crates hängen nie von xfetch
oder dem Layer ab. Während lokaler Multi-Repo-Entwicklung kann eine optionale
gitignorierte `.cargo/config.toml` `netsrs` oder `xfetch-layer-api` temporär auf
Workspace-Checkouts patchen; Pfade hängen vom Layout ab. Commite keine lokalen
Pfade: Produktion, CI und Katalog-Releases müssen `netsrs` aus crates.io
auflösen.

```bash
cargo test
xfetch layer install .
xfetch net summary
```

Lokale CI:

```bash
bash scripts/ci.sh
```

Führt `cargo fmt --all -- --check`, `cargo clippy --all-targets -- -D warnings`,
`cargo test`, Kataloggenerator-Parität, JSON-Syntax und Schema-/Kind-/Artifacts-
Prüfungen von `xfetch-artifacts.json` aus, sowie `cargo audit`, wenn installiert.
`.github/workflows/security.yml` läuft `cargo audit`; CI validiert Crate,
Katalogindex und Artefakt-Sidecar. `.github/workflows/native-artifacts.yml`
(während Beta auskommentiert) folgt demselben Native-Artifacts-Muster wie
`dev`/`wasm`: Plan, Tag/Release anlegen, fünf Targets bauen, rohe Binärdateien
veröffentlichen und `xfetch-artifacts.json` aktualisieren.

Ein Feature hinzufügen: erstelle `src/features/<name>/mod.rs` mit
`Feature`-Implementierung und `static FEATURE`, plus `help.rs` und optionalen
Unterbefehls-Ordnern mit `tests.rs`; füge `<name>` zu `declare_features!` in
`src/features/mod.rs` hinzu, dokumentiere es in beiden Sprachen, füge Tests hinzu
und führe `bash scripts/ci.sh` aus. Füge für ein Feature keinen Katalogeintrag
und kein neues Repository hinzu. Release-Checkliste: `Cargo.toml`/
`xfetch-layer.json` bumpen, `CHANGELOG.md` aktualisieren, `index.json` neu
generieren, CI und `xfetch git release <version>` ausführen, auf `main` mergen,
die `net`-Route prüfen und installieren.

## Sicherheit und Grenzen

- Nativer Layer: läuft ohne Sandbox mit Benutzerprivilegien; prüfe Quellcode
  oder Release-Checksums vor der Installation.
- Snapshot-, Review- und Report-Befehle sind standardmäßig read-only und lokal.
- `dns query` und `probe` sind explizite aktive Netzwerkoperationen mit
  begrenzten Timeouts; sie laufen nie aus Hooks oder Standarderfassung.
- WLAN-SSIDs werden ohne `--show-ssid` redigiert.
- Unlesbare Quellen (z. B. Firewall-Regeln ohne Privilegien) werden als Notes
  gemeldet, statt still zu scheitern oder Privilegien zu eskalieren.
- Plattform-Erfassung wird an `netsrs` delegiert: Linux procfs/sysfs und
  begrenzte Systemwerkzeuge; Windows PowerShell/CIM-Abfragen; macOS begrenzte
  read-only-Aufrufe von `ifconfig`, `netstat`, `scutil`, `arp`/`ndp`,
  `networksetup`, `ipconfig`, `pfctl` und `socketfilterfw`.
- `dev` besitzt Entwickler-Workflow/Projekt/Review; `net` prüft keine Dokumente
  oder Projektmanifeste.
- `git` besitzt Git-Zustand und Repository-Prüfungen; `net` liest keinen
  Git-Zustand.
- `security` besitzt Inventar, OpenSSH-Signierung/-Verifikation, Hashing,
  Manifest-Erzeugung, Secret-Scanning, Security-Metadaten und SSH-Keys; `net`
  darf keine Artefakte hashen oder signieren, keine Secrets exponieren und keine
  Security-Metadaten sammeln.
- Standardmäßig bewusst von `net` ausgeschlossen: externes Internet-Scanning
  oder massenhaftes Host-Discovery, Paket-Capture/-Interception, Extraktion von
  Credentials oder Payloads, Änderung von Adressen/Routen/Firewall-Regeln, MITM
  oder ARP-Spoofing und Operationen, die root oder Raw-Sockets ohne separates
  explizites Design erfordern.
