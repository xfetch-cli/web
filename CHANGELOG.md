# Changelog

## 2026-12-03 — TUI and admin API docs

- Synced the CLI reference in English, Spanish and German with `xfetch --tui`.
- Added v1.0.5 changelog entries for the TUI, admin API and reliability work.
- Expanded `.gitignore` for Next.js/build residue and documented the dev-branch PR workflow.

## 2026-11-07 — 3D landing visuals and v1.0.4 docs

- Rebuilt the hero as an interactive 3D keyboard: a procedural mechanical keyboard on a lit desk, a holographic terminal rendered to a canvas texture, keys that depress and glow on hover, and the typed characters appearing on the terminal screen in real time. The old DOM terminal is kept only as the no-WebGL fallback.
- Reworked the home banner as a live 3D surface built from the official SVG (canvas texture) with depth particles, a subtle tilt and the original image as fallback when WebGL, CORS or the network is unavailable.
- Replaced the isometric SVG architecture map with an interactive 3D scene: four stacked layers, glowing data-flow connectors, a WASM sandbox plane and clickable slabs that drive the existing detail panel. The SVG remains the fallback and the mobile layer list is unchanged.
- All scenes respect `prefers-reduced-motion`, pause when offscreen, cap DPR and follow the light/dark CSS palette.
- Docs synced with xfetch v1.0.4: all three changelogs (v1.0.2, v1.0.3, v1.0.4), a new CLI reference in English, Spanish and German, the `right` layout, addon install/update/rollback lifecycle, backup/restore, doctor and structured logging.
- Updated the landing version, layout options, roadmap phases and the theme sample to the current registry size.

## 2026-10-24 — Security update

- Updated Next.js from 16.3.1 to 16.4.3 and aligned `eslint-config-next` to 16.4.3, closing the critical Next.js advisories (including the unauthenticated RCE and cache-poisoning/SSRF reports).
- Updated the sharp override to 0.35.5 (libheif/librsvg fixes) and resolved the remaining transitive advisories: source-map-js 1.2.2, zod 4.6.7, js-yaml 4.3.2 and brace-expansion 1.1.21/5.0.12.
- `npm audit` now reports 0 vulnerabilities, including with `--omit=dev`. The static export still builds successfully (142 pages) and no site content or layout changed.
- Added `security-audit.yml` running `npm ci --ignore-scripts` and `npm audit --audit-level=high` on push, pull request and weekly schedules.
- Added weekly Dependabot updates for npm and GitHub Actions, pinned all workflow actions by commit SHA, disabled persisted checkout credentials, and moved Pages write/OIDC permissions to the deploy job only.

## 2026-09-12 — WebAssembly docs and home demo fix

- Added wiki pages for the WebAssembly runtime, the four wasm plugins and the three wasm extensions in English, Spanish and German; plugin index, presets and summary updated
- Fixed the home page demo: the GIF was rendered inside a `<video>` element, which never plays it; it is now an `<img>` with the GitHub Pages base path applied
- Documented the new `xfetch update` command in Getting Started (English, Spanish and German)
- Documented the Windows prebuilt installer (`install-prebuilt.ps1`) in the install instructions


## 2026-09-12 — weather docs glyphs

- Replaced the emoji condition icons in the weather plugin docs (English, Spanish and German) with the Nerd Font glyphs the plugin actually renders (U+E30D, U+E302, U+E315, U+E318, U+E31A, U+E376, U+E312).

## 2026-08-20 — v0.7.0 documentation sync

- Docs updated to match **xfetch v0.7.0** across English, Spanish and German:
  - `customization` documents the new `labels` map (rename or hide the row key
    per module, in every layout) and the `formats` map (value templates with
    `{field}` placeholders)
  - Field reference per module: CPU (`{brand}`/`{model}`/`{cores}`/`{freq}`),
    GPU (`{name}`/`{vendor}`/`{model}`/`{vram}`), memory/swap/disk, os,
    packages (per-manager fields), battery, uptime, datetime

## 2026-08-20 — v0.6.0 documentation sync

- Docs updated to match **xfetch v0.6.0** across English, Spanish and German:
  - Changelog pages now cover v0.4.0, v0.5.0 and v0.6.0
  - Themes documented with the new format (no `icons`, `logo_color`/`logo_colors`,
    `xfetch-cli/themes` registry, 17 themes)
  - `theme-manager` registry fixed to `xfetch-cli/themes`
  - New plugin pages: `chocolatey` and `temperature`
  - New config keys: `daemon_live*`, `os_wsl_style`, `show_keys`, `key_width`,
    `logo_color`/`logo_colors`/`logo_padding`/`logo_type`, `custom_x`, `effects`,
    `timeout_secs`
  - Layouts `section-box` and `custom-x` added; `horizontal`/`bottom` descriptions fixed
  - Windows package managers updated (`winget` in, `choco` out of the core)
  - Getting-started reflects `--gen-config` (no more bundled `configs/` folder)
  - Roadmap items completed as of v0.6.0
- New plugin docs for `chocolatey` and `temperature` in all three languages
- Docs updated for the `with_timeout` standard and the optional `timeout_secs` key

## 2026-08-20 — Site quality

- Lint clean: removed unused imports/variables (`page.tsx`, `DocViewer.tsx`) and
  documented the remote-SVG `<img>` exception in `Hero.tsx`
- Added MIT license metadata (`LICENSE`, `"license": "MIT"` in package.json)
- Added local CI scripts (`scripts/ci.sh`, `scripts/ci.ps1` — lint + build)

## 2026-08-14 — Initial site

- Next.js site with landing page: hero, features, modules table, install tabs,
  layout showcase, config builder, plugin section and roadmap
- Documentation in three languages (English, Spanish, German) for the xfetch
  ecosystem: configuration, modules, layouts, customization, plugins,
  extensions, themes, presets, advanced usage and getting-started
- Static export ready for GitHub Pages (`output: "export"`, `basePath: /web`)
- Sitemap and robots.txt
