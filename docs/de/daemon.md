# Daemon-Modus

Der Daemon-Modus heftet einen animierten Fetch oben im Terminal fest und lässt
ihn im Hintergrund weiterlaufen, sodass die Shell-Eingabe darunter nutzbar
bleibt – ohne Splits oder Multiplexer. Ein zweiter Modus, der **Live-Statistik-
Daemon**, fragt alle paar Sekunden eine leichte Modulmenge erneut ab und
zeichnet den fixierten Block neu.

## Animierter Logo-Daemon

### Funktionsweise

Bei aktivem Daemon-Modus forkt xfetch in den Hintergrund: Der Elternprozess
schreibt seine PID nach `~/.config/xfetch/daemon.pid` und beendet sich sofort,
damit der Prompt zurückkehrt. Das Kind rendert die Animationsschleife oben im
Terminal, reserviert die oberen Zeilen mit einer Scroll-Region (`DECSTBM`) und
zeichnet jeden Frame mit absoluter Cursorpositionierung.

Unter Windows gibt es kein `fork`: Der Elternprozess rendert den ersten Frame
und startet einen Worker, der die Konsole erbt. `xfetch --daemon-stop` signalisiert
ein benanntes Stop-Event (oder beendet den Worker), damit das Terminal in jedem
Fall wiederhergestellt wird. Der Worker beendet sich auch, wenn die Shell die
Konsole verlässt.

### Aktivierung

```bash
xfetch --daemon
```

Oder über die Konfiguration:

```jsonc
{
    "daemon": true,
    "logo_animation": {
        "plugin": "animate-logo",
        "style": "frame",
        "fps": 6,
        "frames_path": "~/.config/xfetch/logos/fox.txt"
    }
}
```

Das Flag `--daemon` überschreibt den `daemon`-Wert. Der Daemon-Modus benötigt
einen `logo_animation`-Block mit Plugin; ohne ihn tut er nichts.

### Daemon stoppen

```bash
xfetch --daemon-stop
```

Liest die PID aus `~/.config/xfetch/daemon.pid`, prüft, dass es ein
xfetch-Prozess ist, sendet `SIGTERM` und stellt das Terminal wieder her (Cursor
sichtbar, Scroll-Region zurückgesetzt, PID-Datei entfernt). Unter Windows
signalisiert derselbe Befehl das benannte Stop-Event; reagiert der Worker nicht
innerhalb einer Sekunde, wird er beendet und das Terminal vom Stop-Befehl
wiederhergestellt.

### Konfiguration

| Feld | Typ | Standard | Beschreibung |
| --- | --- | --- | --- |
| `daemon` | boolean | `false` | Animierten Daemon-Modus aktivieren. |
| `daemon_min_rows` | number | `6` | Mindestanzahl freier Zeilen unter dem Block. |

### Verhalten

- Die Animation läuft nur in TTY-Terminals; bei Umleitungen oder Pipes wird das
  statische Logo gezeigt.
- Der Block wird pro Frame in einem atomaren Schreibvorgang gezeichnet; der
  Cursor wird danach wiederhergestellt, sodass Tastatureingaben ungestört
  bleiben.
- Terminal-Resizes (`SIGWINCH`) werden erkannt und die Geometrie neu berechnet.
- Im Daemon-Modus looped die Animation unendlich: `duration_ms` und `loop`
  werden ignoriert. Für eine endliche Animation `"daemon": false` verwenden.
- Hohe Logos füllen fast ein 30-Zeilen-Terminal; mittlere Figuren (~13-17
  Zeilen) eignen sich am besten.
- `~/.config/xfetch/daemon.rows` speichert die Höhe des Blocks für optionale
  Shell-Integration.
- Beide Daemons beenden sich beim Schließen des Terminals selbst, stellen das
  Terminal wieder her und entfernen ihre PID-/Rows-Dateien.

## Live-Statistik-Daemon

Der Live-Daemon (`daemon_live`) ist ein Geschwister des animierten Daemons. Er
heftet den Fetch-Block oben fest und fragt alle paar Sekunden eine leichte
Modulmenge erneut ab (CPU, Speicher, Swap, Disk, Akku, Uptime, Datetime).

Beide Modi sind unabhängig und teilen die Pinning-/Scroll-Mechanik.

### Aktivierung

```jsonc
{
    "daemon_live": true,
    "daemon_live_refresh": 2
}
```

Die Aktivierung erfolgt nur über die Konfiguration; Terminal-Flags deaktivieren,
stoppen oder erzwingen nur einen Reload:

```bash
xfetch --no-daemon-live       # deaktiviert, auch wenn die Konfiguration es aktiviert
xfetch --daemon-live-stop     # stoppt den Live-Daemon
xfetch --daemon-live-reload   # erzwingt Hot Reload
```

### Konfiguration

| Feld | Typ | Standard | Beschreibung |
| --- | --- | --- | --- |
| `daemon_live` | boolean | `false` | Live-Daemon aktivieren. |
| `daemon_live_refresh` | number | plattformabhängig | Sekunden zwischen Aktualisierungen: Linux 2, macOS 3, Windows 5. |
| `daemon_live_modules` | array | plattformabhängig | Aktualisierte Module. Linux/macOS: `cpu, memory, swap, disk, battery, uptime, datetime`; Windows ohne `battery`, außer ergänzt. |
| `daemon_live_reload` | boolean | `false` | Überwacht Konfiguration und aktives Theme und wendet Änderungen ohne Neustart an. |
| `daemon_min_rows` | number | `6` | Mindestanzahl freier Zeilen unter dem Block (mit dem animierten Daemon geteilt). |

### Verhalten

- Ist `logo_animation` konfiguriert, animiert das Logo weiter, während Inhalte
  live aktualisiert werden; sonst ist das Logo statisch.
- Nur Module aus `daemon_live_modules` werden pro Tick geprüft; schwere Arbeit
  (Pakete, öffentliche IP, Plugins) läuft nie erneut.
- Die PID-Datei ist `~/.config/xfetch/daemon_live.pid`, getrennt vom animierten
  Daemon.
- Hot Reload prüft Config- und Theme-mtimes per leichtem Poll; Änderungen
  greifen in ~100 ms. Beim erneuten Anwenden laufen Config-Provider erneut und
  bei geänderten Animationseinstellungen wird das Logo-Plugin neu gestartet.
- Zum Stoppen `--daemon-live-stop` verwenden; `daemon_live: false` stoppt einen
  laufenden Daemon nicht.
- Resizes werden wie beim animierten Daemon behandelt.

## Fehlerbehebung

- Fehlt die PID-Datei oder ist sie veraltet, melden die Stop-Befehle "No daemon
  running" und räumen die Datei auf.
- Ein mit `SIGKILL` beendeter Daemon kann nicht aufräumen; der Stop-Befehl (oder
  `pkill xfetch`) entfernt die Reste.
- Bei Nicht-TTY-Ausgabe fallen die Daemon-Modi auf das statische Rendern
  zurück.
- Beide Daemons laufen unter Linux, macOS und Windows; Windows nutzt eine
  gemeinsame Konsole und benannte Stop-Events.

## Verwandte Dokumente

- [CLI-Referenz](cli)
- [Konfiguration](configuration)
- [Erweiterte Nutzung](advanced-usage)
- [Anpassung](customization)
