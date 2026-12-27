# Themes

Das Theme-System trennt das visuelle Erscheinungsbild (Farben, Icons, Layout) von der Modulkonfiguration, sodass du das Aussehen wechseln kannst, ohne deine Moduleinrichtung anzutasten.

## Architektur

Themes arbeiten auf der Konfigurationsebene, bevor eine Darstellung oder Plugin-Ausfuhrung erfolgt.

```
config.jsonc (theme: "berlin", modules: [...])
       |
       v
   Lade Standardkonfiguration
       |
       v
   Lade config.jsonc des Benutzers
       |
       v
   Lade theme/<name>.jsonc
       |
       v
   Zusammenfuhrung: defaults <- config.jsonc <- theme
       |
       v
   Endgultige Konfiguration (vom Renderer verwendet)
```

## Merge-Reihenfolge (letzter gewinnt)

Jede Ebene kann jedes visuelle Feld uberschreiben. Seit **v0.2.0** hat das Theme die hochste Prioritat:

| Ebene | Quelle | Inhalt |
|-------|--------|--------|
| 1. Standardwerte | Fest codiert in `config.rs` | Standard-Icons, Farben, Layout |
| 2. Benutzerkonfiguration | `config.jsonc` | `modules`, `info_plugins`, sowie Uberschreibungen fur jedes visuelle Feld |
| 3. Theme-Datei | `themes/<name>.jsonc` | `colors`, `layout`, `palette_style`, `logo_path`, `logo_color`, `logo_colors`, `header_icons`, `footer_text`, `show_colors` |

Ein Feld in der **Theme-Datei** gewinnt immer gegenuber demselben Feld in `config.jsonc` oder den Standardwerten.

### Details der Zusammenfuhrung

Die Zusammenfuhrung verwendet `deep_merge()`, das Schlussel fur Schlussel arbeitet:

- **Objekte:** werden rekursiv zusammengefuhrt — jeder Schlussel wird unabhangig aufgelost
- **Strings, Zahlen, Booleans:** der Overlay ersetzt die Basis
- **Leere Strings:** ein leerer String uberschreibt *nicht* einen nicht-leeren String (verhindert, dass Themes versehentlich Icons loschen)
- **Leere Objekte `{}`:** keine Operation — vorhandene Schlussel bleiben erhalten

> **Hinweis zur Aktualisierung (v0.1.x → v0.2.0):** In v0.1.x gewann `config.jsonc` gegenuber dem Theme.
> Wenn du aktualisierst, kann deine vorhandene Konfiguration das Theme uberschreiben. Exportiere dein aktuelles Aussehen mit
> `xfetch theme export my-look`, setze `"theme": "my-look"` und entferne die visuellen Felder aus `config.jsonc`.

## Theme-Dateiformat

Eine Theme-Datei ist ein JSONC-Dokument, das nur visuelle Felder enthält. Sie darf `modules`, `info_plugins`, `config_providers` oder andere nicht-visuelle Schlüssel nicht enthalten; nicht-visuelle Schlüssel werden bei der Installation abgelehnt und beim Merge ignoriert.

```jsonc
{
    "layout": "section",
    "show_colors": true,
    "palette_style": "circles",
    "colors": {
        "os": "Magenta",
        "cpu": "Red",
        "memory": "Yellow",
        "disk": "Cyan",
        "shell": "Green",
        "wm": "Blue"
    }
}
```

### Unterstutzte Felder

| Feld | Typ | Beschreibung |
|------|-----|-------------|
| `layout` | `string` oder `null` | Name des Layout-Stils: `default`, `section`, `section-box`, `custom-x`, `right`, `pacman`, `side-block`, `tree`, `box`, `line`, `dots`, `bottom_line`, `compact`, `minimal`, `horizontal`, `bottom` |
| `colors` | `object` | Modulspezifische Farbzuordnung; Schlüssel können `plugin:<name>` enthalten |
| `palette_style` | `string` oder `null` | Palettenanzeige: `squares`, `circles`, `triangles`, `lines` |
| `show_colors` | `boolean` | Inline-ANSI-Farbindikatoren ein-/ausschalten |
| `logo_path` | `string` oder `null` | Pfad zu einer Logo-Datei (ASCII, PNG, JPEG) |
| `logo_color` | `string` oder `null` | Farbe für ASCII-Logos (Name, Hex oder RGB) |
| `logo_colors` | `array` oder `null` | Farben pro Zeile für ASCII-Logos (`Zeile i` verwendet `logo_colors[i % len]`); hat Vorrang vor `logo_color` |
| `header_icons` | `array` oder `null` | Header-Icons für Pac-Man-Layout |
| `footer_text` | `string` oder `null` | Footer-Text für Pac-Man-Layout |

Themes enthalten keine `icons` — die Icon-Wahl ist Sache der Schriftart des Benutzers; der Kern fullt Icons aus den eingebauten Standards auf.

## Theme-Auflosung

Wenn xfetch eine Konfiguration mit `theme: "dracula"` ladet, durchsucht der Resolver in dieser Reihenfolge:

1. **Direkter Pfad** -- Wenn der Wert ein Dateipfad ist (enthalt `/` oder beginnt mit `~`), wird er direkt geladen
2. **Themes-Verzeichnis** -- Suche nach `<name>.jsonc` in `~/.config/xfetch/themes/`

Wenn das Theme nicht gefunden wird, wird die Konfiguration unverandert ohne das Theme geladen.

## CLI-Befehle

```bash
# Installierte Themes auflisten
xfetch theme list

# Ein Theme aktivieren (setzt das Feld "theme" in config.jsonc)
xfetch theme set nord

# Eine Theme-Datei entfernen
xfetch theme remove nord

# Aktuelle visuelle Konfiguration als Theme-Datei exportieren
xfetch theme export my-theme

# Ein Theme für einen Lauf anwenden, ohne die Konfiguration zu bearbeiten
xfetch --theme nord

# Maschinenlesbare Theme-Liste
xfetch --json theme list

# Remote-Registry
xfetch theme search dark
xfetch theme info nord
xfetch theme install nord
xfetch theme install nord --force
xfetch theme update nord
xfetch theme update --all --check
xfetch theme list --json
```

Die Registry liegt unter `https://raw.githubusercontent.com/xfetch-cli/themes/main/index.json`; sie lässt sich mit `XFETCH_THEME_INDEX` überschreiben. Installierte Themes schreiben ein `.<name>.xfetch-meta.json`-Sidecar mit Version und Quelle, und `theme list` enthält diese Metadaten. `theme search`, `theme info`, `theme install` und `theme update` sind mit `--offline` blockiert. Alle akzeptieren `--json`; `theme update --check` endet mit Exit-Code 1, wenn ein Update verfügbar ist.

### Exportverhalten

`xfetch theme export <name>` erfasst den aktuellen Laufzeit-Status (nach der Zusammenführung) und schreibt ihn nach `~/.config/xfetch/themes/<name>.jsonc`. Dies ermöglicht es, dein Aussehen zu teilen, ohne deine Modulliste offenzulegen.

Die exportierte Datei enthält nur:
- `layout`
- `colors`
- `palette_style`
- `header_icons`
- `footer_text`
- `logo_path`
- `logo_color`
- `logo_colors`
- `show_colors`

Icons werden nie exportiert.

## Abwartskompatibilitat

Das Theme-System ist vollstandig abwartskompatibel:

- **Ohne `theme`-Feld:** Alles funktioniert genau wie zuvor. Die Konfigurationsdatei enthalt alle visuellen Felder direkt.
- **Vorhandene Konfigurationen:** Konnen durch Exportieren migriert werden: `xfetch theme export current`, danach setze `"theme": "current"` und entferne die visuellen Felder aus der Hauptkonfiguration.
- **Plugin-Konfigurationen:** Plugin-Referenzen (`info_plugins`) bleiben ausschlieblich in `config.jsonc`, niemals in Theme-Dateien.

## Verzeichnisstruktur

```
~/.config/xfetch/
    config.jsonc            # Module, Plugins und optionale Theme-Referenz
    themes/
        dracula.jsonc       # Theme-Dateien: Farben, Layout
        nord.jsonc
        catppuccin-mocha.jsonc
        retro-pacman.jsonc
        berlin.jsonc
        tree-compact.jsonc
```

## Offizielle Theme-Registry

Themes werden aus der offiziellen Registry unter `github.com/xfetch-cli/themes` installiert; sie sind nicht im Kern-Binary enthalten. Die Registry ist in `index.json` definiert, mit Theme-Dateien unter `colors/`. Nutze `xfetch theme search`, `xfetch theme info <name>` oder das `theme-manager`-Plugin, um die vollständige Liste zu durchsuchen. Repräsentative Themes:

| Theme | Layout | Stil |
|-------|--------|------|
| `dracula` | section | Dunkle Magenta-, Rot- und Cyan-Palette |
| `nord` | section | Kuhle Blau- und Arktis-Cyan-Palette |
| `catppuccin-mocha` | section | Warme Mokka-Pastell-Palette |
| `retro-pacman` | pacman | Klassischer Pac-Man-Arcade-Stil mit Header-Icons und Footer-Text |
| `berlin` | default | Keine Farben und keine Icons: saubere Nur-Text-Ausgabe |
| `tree-compact` | tree | Hierarchisches Baum-Layout mit kuhlem Blau-Grun-Schema |
| `bogota` | bottom | Unteres Layout mit warmer Rot-, Magenta- und Wei-Palette |
| `helsinki` | line | Einzeiliges Layout mit Grun-, Blau- und Magenta-Akzentmischung |
| `lahabana` | section | Abschnitts-Layout mit Rot-, Magenta- und Wei-Palette |
| `london` | minimal | Minimale Graustufen-Palette (Wei und Grau) |
| `madrid` | default | Standard-Layout mit Rot-, Grun- und Blau-Trikolore-Palette |
| `miami` | section | Abschnitts-Layout mit Magenta-, Cyan- und Wei-Vaporwave-Palette |
| `oslo` | compact | Kompaktes Layout mit kuhler Blau-, Cyan- und Wei-Palette |
| `paris` | box | Box-Layout mit Rot-, Magenta- und Wei-Palette |
| `praha` | section | Abschnitts-Layout mit Rot- und Magenta-Palette, Dreiecks-Swatches |
| `tokio` | horizontal | Horizontales Layout mit Rot-, Weiß- und Magenta-Palette |
| `x` | section | Abschnitts-Layout mit Cyan-, Magenta- und Weiß-Akzenten |

Der Registry-Index enthält außerdem viele Editor- und Terminal-Paletten — zum Beispiel Varianten von `dracula-soft`, `dracula-pro`, `one-dark`, `tokyo-night`, `gruvbox`, `catppuccin`, `solarized`, `monokai`, `kanagawa`, `rose-pine`, `everforest`, `nord-aurora`, `nord-frost`, `ayu`, `material`, `night-owl`, `synthwave-84`, `cyberpunk`, `zenburn` und `papercolor`.

## Implementierungsdetails

### Konfigurationsladung (`config.rs`)

Die Zusammenfuhrung verwendet `serde_json::Value` Deep-Merge vor der Deserialisierung:

1. Parse `config.jsonc` als `serde_json::Value`
2. Deserialisiere zu `Config`, um das `theme`-Feld zu extrahieren
3. Wenn `theme` gesetzt ist, lade die Theme-Datei als `serde_json::Value`
4. Erstelle ein leeres `Value` und fuhre in der Reihenfolge zusammen: defaults → config.jsonc → theme
5. Deserialisiere das zusammengefuhrte Ergebnis zu `Config`

### Theme-Verwaltung (`themes/mod.rs`)

- `list_themes()` -- Durchsucht `~/.config/xfetch/themes/` nach `*.jsonc`-Dateien
- `set_active_theme()` -- Liest `config.jsonc`, setzt das `theme`-Feld, schreibt zuruck
- `remove_theme()` -- Loscht eine Theme-Datei aus dem Themes-Verzeichnis
- `export_current_theme()` -- Erstellt eine JSONC-Datei aus den visuellen Feldern der aktuellen Config
