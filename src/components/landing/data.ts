export type Feature = {
  key: string;
  icon: string;
  title: string;
  desc: string;
};

export const FEATURES: Feature[] = [
  {
    key: "sysinfo",
    icon: "sysinfo",
    title: "System information",
    desc: "49 module keys: OS, kernel, CPU (vendor, microcode, topology, caches), GPU, memory, disks, sensors, firmware, PCI, cgroup, virtualization and more.",
  },
  {
    key: "crossplatform",
    icon: "crossplatform",
    title: "Cross-platform",
    desc: "Native probes on Linux, macOS and Windows — one binary, one config, six release targets.",
  },
  {
    key: "layouts",
    icon: "layouts-icon",
    title: "Multiple layouts",
    desc: "16 layouts: classic, right, side-block, tree, section, section-box, custom-x, Pac-Man, box, line, dots, bottom-line, compact, minimal, horizontal and bottom.",
  },
  {
    key: "jsonc",
    icon: "jsonc",
    title: "JSONC config",
    desc: "Full customization via config.jsonc — modules, groups, icons, colors, labels, value templates, themes, logos and hooks.",
  },
  {
    key: "palette",
    icon: "palette-icon",
    title: "Color palette",
    desc: "Built-in ANSI color palette display with square, circle, triangle, and line styles.",
  },
  {
    key: "plugins",
    icon: "plugins-icon",
    title: "Plugin system",
    desc: "20 official plugins plus any executable speaking JSON over stdin/stdout — native or sandboxed WebAssembly guests.",
  },
  {
    key: "logoanim",
    icon: "logoanim",
    title: "Logo animation",
    desc: "Animate ASCII logos with sweep, wave, rainbow, sparkle, breathing, and frame-by-frame styles.",
  },
  {
    key: "nerdfont",
    icon: "nerdfont",
    title: "NERD Font icons",
    desc: "Customizable Nerd Font icons per module. Use emojis, text, or any Unicode glyph.",
  },
  {
    key: "logos",
    icon: "logos-icon",
    title: "ASCII & image logos",
    desc: "ANSI-colored ASCII art plus PNG and JPEG image logos via the Kitty graphics protocol with half-block fallback.",
  },
  {
    key: "layers",
    icon: "layers-icon",
    title: "Layers",
    desc: "Install complete features that run as xfetch <name> — dev, security, git, net and wasm — with opt-in fetch hooks and verified prebuilt artifacts.",
  },
  {
    key: "wasm",
    icon: "wasm-icon",
    title: "WebAssembly guests",
    desc: "Run plugins, effects, extensions, commands and layers as sandboxed .wasm artifacts with deny-by-default capabilities through the optional wasm layer.",
  },
  {
    key: "sharetui",
    icon: "sharetui-icon",
    title: "Share mode & TUI",
    desc: "xfetch --share prints a clean report without logo, icons or colors; xfetch --tui edits config with live preview and preserves JSONC comments.",
  },
];

export const MODULE_CATEGORIES = [
  "All",
  "Hardware",
  "Software",
  "System",
  "Session",
  "Network",
  "Display",
] as const;

export type ModuleCategory = (typeof MODULE_CATEGORIES)[number];

export type ModuleEntry = {
  icon: string;
  name: string;
  desc: string;
  category: Exclude<ModuleCategory, "All">;
};

export const MODULES: ModuleEntry[] = [
  { icon: "os", name: "os", desc: "Operating system name, version and architecture", category: "System" },
  { icon: "kernel", name: "kernel", desc: "Kernel version", category: "System" },
  { icon: "hostname", name: "hostname", desc: "Machine hostname", category: "System" },
  { icon: "host", name: "host", desc: "Alias for hostname", category: "System" },
  { icon: "user", name: "user", desc: "Current username", category: "Session" },
  { icon: "shell", name: "shell", desc: "Login shell (bash, zsh, powershell)", category: "Software" },
  { icon: "terminal-icon", name: "terminal", desc: "Terminal emulator", category: "Software" },
  { icon: "wm", name: "wm", desc: "Window Manager / Desktop Environment", category: "Software" },
  { icon: "cpu", name: "cpu", desc: "CPU model, cores and frequency", category: "Hardware" },
  { icon: "cpu:temp", name: "cpu:temp", desc: "CPU temperature via hwmon/thermal (Linux)", category: "Hardware" },
  { icon: "cpu:power", name: "cpu:power", desc: "CPU package power via RAPL/hwmon (Linux)", category: "Hardware" },
  { icon: "cpu:vendor", name: "cpu:vendor", desc: "CPU vendor and family/model/stepping (Linux, macOS, Windows)", category: "Hardware" },
  { icon: "cpu:microcode", name: "cpu:microcode", desc: "CPU microcode revision (Linux, macOS, Windows)", category: "Hardware" },
  { icon: "cpu:topology", name: "cpu:topology", desc: "CPU sockets, physical cores and threads (Linux, Windows)", category: "Hardware" },
  { icon: "cpu:caches", name: "cpu:caches", desc: "CPU cache levels and sizes (Linux, Windows)", category: "Hardware" },
  { icon: "virtualization", name: "virtualization", desc: "Hypervisor and container detection (Linux, macOS, Windows)", category: "System" },
  { icon: "cgroup", name: "cgroup", desc: "Current cgroup v1/v2 limits, usage and PSI (Linux)", category: "System" },
  { icon: "gpu", name: "gpu", desc: "GPU model(s) — integrated and discrete", category: "Hardware" },
  { icon: "memory", name: "memory", desc: "RAM used / total with percentage", category: "Hardware" },
  { icon: "swap", name: "swap", desc: "Swap usage", category: "Hardware" },
  { icon: "disk", name: "disk", desc: "Disk usage (first disk)", category: "Hardware" },
  { icon: "disk:health", name: "disk:health", desc: "SMART health of the first disk (Linux, Windows)", category: "Hardware" },
  { icon: "disk:io", name: "disk:io", desc: "I/O counters of the first disk (Linux, Windows)", category: "Hardware" },
  { icon: "disk:inodes", name: "disk:inodes", desc: "Inode usage of the first disk (Linux)", category: "Hardware" },
  { icon: "disk:partitions", name: "disk:partitions", desc: "Mounted partitions, filesystems and mount options (Linux, Windows)", category: "Hardware" },
  { icon: "disk:devices", name: "disk:devices", desc: "Physical storage devices, model, size and HDD/SSD (Linux, Windows)", category: "Hardware" },
  { icon: "power_supplies", name: "power_supplies", desc: "Batteries, UPS, mains, USB and wireless power supplies (Linux, macOS, Windows)", category: "Hardware" },
  { icon: "sensors", name: "sensors", desc: "Hardware sensors: temperature, fan, voltage, power, humidity, energy, PWM (Linux, macOS)", category: "Hardware" },
  { icon: "firmware", name: "firmware", desc: "BIOS, board and chassis inventory (Linux, Windows)", category: "Hardware" },
  { icon: "memory:hardware", name: "memory:hardware", desc: "SMBIOS memory modules and populated/empty slots (Linux, Windows)", category: "Hardware" },
  { icon: "pci", name: "pci", desc: "PCI devices with driver, link, NUMA and IOMMU details (Linux, Windows)", category: "Hardware" },
  { icon: "displays", name: "displays", desc: "Connected display inventory and physical size (Linux, Windows)", category: "Display" },
  { icon: "battery", name: "battery", desc: "Battery level and status (charging/discharging)", category: "Hardware" },
  { icon: "uptime", name: "uptime", desc: "System uptime", category: "System" },
  { icon: "packages", name: "packages", desc: "Installed package count across detected managers (pacman, dpkg, rpm, brew, scoop, ...)", category: "Software" },
  { icon: "packages:<manager>", name: "packages:<manager>", desc: "Package count for one manager, e.g. packages:pacman or packages:brew", category: "Software" },
  { icon: "datetime", name: "datetime", desc: "Local date and time", category: "Session" },
  { icon: "local_ip", name: "local_ip", desc: "Local IPv4 address", category: "Network" },
  { icon: "local_ip:v6", name: "local_ip:v6", desc: "Local IPv6 address", category: "Network" },
  { icon: "public_ip", name: "public_ip", desc: "Public IP address (requires network; disable with --offline)", category: "Network" },
  { icon: "interfaces", name: "interfaces", desc: "Network interface summary", category: "Network" },
  { icon: "interfaces:link", name: "interfaces:link", desc: "Link state, speed, duplex, carrier and error counters (Linux, macOS, Windows)", category: "Network" },
  { icon: "neighbors", name: "neighbors", desc: "ARP/NDP neighbour table (Linux, macOS, Windows)", category: "Network" },
  { icon: "dns", name: "dns", desc: "Configured DNS servers (Linux, Windows)", category: "Network" },
  { icon: "wifi", name: "wifi", desc: "Wireless SSID, signal and frequency (Linux, Windows)", category: "Network" },
  { icon: "palette", name: "palette", desc: "ANSI color palette (squares, circles, triangles, lines)", category: "Display" },
  { icon: "header", name: "header", desc: "user@hostname header row", category: "Session" },
  { icon: "sep", name: "sep", desc: "Separator line between module rows", category: "Display" },
  { icon: "plugin:<name>", name: "plugin:<name>", desc: "Lines returned by an info plugin (native or WebAssembly)", category: "Software" },
];

export type LayoutExample = {
  id: string;
  title: string;
  desc: string;
  code: string;
  preview: "default" | "pacman" | "section" | "side-block" | "tree" | "box";
};

export const LAYOUT_EXAMPLES: LayoutExample[] = [
  {
    id: "default",
    title: "Default (Classic)",
    desc: "Logo on the left, info on the right. Clean and familiar.",
    code: '{\n  "layout": null\n}',
    preview: "default",
  },
  {
    id: "pacman",
    title: "Pac-Man",
    desc: "Boxed layout with Pac-Man header and footer. Fun and retro.",
    code: '{\n  "layout": "pacman"\n}',
    preview: "pacman",
  },
  {
    id: "section",
    title: "Section",
    desc: "Grouped modules with clear section headers.",
    code: '{\n  "layout": "section",\n  "modules": [\n    { "type": "group", "title": "Hardware",\n      "modules": ["cpu","gpu","memory"] },\n    { "type": "group", "title": "Software",\n      "modules": ["os","shell"] }\n  ]\n}',
    preview: "section",
  },
  {
    id: "side-block",
    title: "Side Block",
    desc: "Keys and values in separate side-by-side boxes.",
    code: '{\n  "layout": "side-block"\n}',
    preview: "side-block",
  },
  {
    id: "tree",
    title: "Tree",
    desc: "Hierarchical tree with nested groups. Great for organizing.",
    code: '{\n  "layout": "tree",\n  "modules": [\n    { "type": "group", "title": "OS",\n      "modules": ["os","kernel","packages"] },\n    { "type": "group", "title": "PC",\n      "modules": ["cpu","gpu","memory"] }\n  ]\n}',
    preview: "tree",
  },
  {
    id: "box",
    title: "Box",
    desc: "All info enclosed in a rounded box.",
    code: '{\n  "layout": "box"\n}',
    preview: "box",
  },
];

export type InstallTab = { id: string; label: string };
export type InstallLine = { text: string; comment: boolean };
export type InstallContent = Record<string, { lines: InstallLine[] }>;

export const INSTALL_TABS: InstallTab[] = [
  { id: "linux", label: "Linux / macOS" },
  { id: "windows", label: "Windows" },
  { id: "arch", label: "Arch Linux" },
  { id: "xlinux", label: "X Linux" },
  { id: "cargo", label: "Cargo" },
  { id: "source", label: "Build from source" },
];

export const INSTALL_CONTENT: InstallContent = {
  linux: {
    lines: [
      { text: "# One-liner (builds from source; prompts for missing deps)", comment: true },
      {
        text: "curl -fsSL https://raw.githubusercontent.com/xfetch-cli/xfetch/main/install.sh | bash",
        comment: false,
      },
      { text: "", comment: false },
      { text: "# Prebuilt binary (no Rust toolchain)", comment: true },
      {
        text: "curl -fsSL https://raw.githubusercontent.com/xfetch-cli/xfetch/main/install-prebuilt.sh | bash",
        comment: false,
      },
      { text: "", comment: false },
      { text: "# macOS (Homebrew)", comment: true },
      { text: "brew tap xfetch-cli/tap && brew install xfetch", comment: false },
    ],
  },
  windows: {
    lines: [
      { text: "# Official package (WinGet)", comment: true },
      { text: "winget install xfetch", comment: false },
      { text: "", comment: false },
      { text: "# Prebuilt binary (no Rust toolchain)", comment: true },
      {
        text: "irm https://raw.githubusercontent.com/xfetch-cli/xfetch/main/install-prebuilt.ps1 | iex",
        comment: false,
      },
      { text: "", comment: false },
      { text: "# From source (requires Rust)", comment: true },
      {
        text: "irm https://raw.githubusercontent.com/xfetch-cli/xfetch/main/install.ps1 | iex",
        comment: false,
      },
    ],
  },
  source: {
    lines: [
      { text: "# Clone & build manually (Rust 1.98+)", comment: true },
      { text: "git clone https://github.com/xfetch-cli/xfetch.git", comment: false },
      { text: "cd xfetch", comment: false },
      { text: "cargo build --release", comment: false },
      { text: "", comment: false },
      { text: "# Binary → target/release/xfetch", comment: true },
      { text: "cp target/release/xfetch ~/.local/bin/", comment: false },
      { text: "", comment: false },
      { text: "# Generate a starter config", comment: true },
      { text: "xfetch --gen-config", comment: false },
    ],
  },
  arch: {
    lines: [
      { text: "# AUR (precompiled binary)", comment: true },
      { text: "yay -S xfetch-core-bin", comment: false },
      { text: "", comment: false },
      { text: "# AUR (build from source)", comment: true },
      { text: "yay -S xfetch-git", comment: false },
      { text: "", comment: false },
      { text: "# Without an AUR helper", comment: true },
      { text: "git clone https://aur.archlinux.org/xfetch-core-bin.git", comment: false },
      { text: "cd xfetch-core-bin", comment: false },
      { text: "makepkg -si", comment: false },
    ],
  },
  xlinux: {
    lines: [
      { text: "# Official X Linux packages (xpm-aur)", comment: true },
      { text: "xpm-aur -S xfetch-core-bin   # precompiled binary", comment: false },
      { text: "xpm-aur -S xfetch-git        # build from source", comment: false },
    ],
  },
  cargo: {
    lines: [
      { text: "# From crates.io", comment: true },
      { text: "cargo install xfetch-cli", comment: false },
      { text: "", comment: false },
      { text: "# Update an existing install", comment: true },
      { text: "cargo install xfetch-cli --force", comment: false },
    ],
  },
};

export const ALL_MODULES = MODULES.map(({ name, icon }) => ({ value: name, icon }));

export const LAYOUT_OPTIONS = [
  { value: "null", label: "Default (classic)" },
  { value: "side-block", label: "Side Block" },
  { value: "tree", label: "Tree" },
  { value: "section", label: "Section" },
  { value: "section-box", label: "Section Box" },
  { value: "custom-x", label: "Custom-X" },
  { value: "right", label: "Right (logo on the right)" },
  { value: "compact", label: "Compact" },
  { value: "minimal", label: "Minimal" },
  { value: "pacman", label: "Pac-Man" },
  { value: "box", label: "Box" },
  { value: "line", label: "Line" },
  { value: "dots", label: "Dots" },
  { value: "bottom_line", label: "Bottom Line" },
  { value: "horizontal", label: "Horizontal" },
  { value: "bottom", label: "Bottom" },
];

export const DEFAULT_MODULES = [
  "os",
  "kernel",
  "uptime",
  "packages",
  "wm",
  "shell",
  "disk",
  "cpu",
  "gpu",
  "memory",
  "battery",
];

export type PluginEntry = { name: string; desc: string; tags: string[] };

export const PLUGINS: PluginEntry[] = [
  {
    name: "animate-logo",
    desc: "Animates ASCII logos with sweep, wave, rainbow, sparkle, breathing and frame modes.",
    tags: ["logo animation", "sweep", "frame"],
  },
  {
    name: "banner",
    desc: "Prints a Chinese/Japanese proverb banner above or below the ASCII logo; needs a CJK-capable font.",
    tags: ["logo animation", "banner", "CJK"],
  },
  {
    name: "banner-text",
    desc: "Emits text lines from a file or literal argument; works with image logos.",
    tags: ["info", "text", "banner"],
  },
  {
    name: "chocolatey",
    desc: "Counts packages installed via Chocolatey (Windows).",
    tags: ["packages", "Windows", "native"],
  },
  {
    name: "display-resolution",
    desc: "Reports monitor resolution and refresh rate.",
    tags: ["display", "resolution", "native"],
  },
  {
    name: "docker",
    desc: "Displays Docker container statistics from the local Docker CLI.",
    tags: ["containers", "docker", "native"],
  },
  {
    name: "gauges",
    desc: "Renders memory, swap, disk and battery usage as progress bars.",
    tags: ["gauges", "bars", "native"],
  },
  {
    name: "github-stats",
    desc: "Shows GitHub user statistics: stars, repos, pull requests and followers.",
    tags: ["github", "api", "stats"],
  },
  {
    name: "langs",
    desc: "Shows repository or user/org languages with glyphs and brand colors.",
    tags: ["github", "languages", "colors"],
  },
  {
    name: "music-player",
    desc: "Displays the current track from MPD and/or Spotify.",
    tags: ["music", "mpd", "spotify"],
  },
  {
    name: "temperature",
    desc: "CPU/SoC temperature from kernel thermal zones and hwmon (Linux).",
    tags: ["temperature", "hardware", "Linux"],
  },
  {
    name: "theme-detection",
    desc: "Detects and displays current GTK and KDE Plasma theme settings.",
    tags: ["theme", "GTK", "KDE"],
  },
  {
    name: "theme-manager",
    desc: "Browses, searches, installs and inspects themes from the registry.",
    tags: ["themes", "registry", "native"],
  },
  {
    name: "timezone",
    desc: "Displays current time, date and timezone information.",
    tags: ["time", "timezone", "native"],
  },
  {
    name: "user-info",
    desc: "Displays user account information: name, UID, GID, home, shell and groups.",
    tags: ["user", "account", "native"],
  },
  {
    name: "wasm-crypto",
    desc: "Live crypto spot prices fetched through the sandboxed HTTP host call.",
    tags: ["wasm", "crypto", "http"],
  },
  {
    name: "wasm-ip-geo",
    desc: "Public IP, location, network and timezone from ipapi.co (Python component).",
    tags: ["wasm", "geo", "python"],
  },
  {
    name: "wasm-pacman",
    desc: "Repository vs AUR/foreign package counts from the local pacman database (Go).",
    tags: ["wasm", "packages", "go"],
  },
  {
    name: "wasm-proc",
    desc: "Load average, memory usage and uptime read from /proc (freestanding C).",
    tags: ["wasm", "proc", "c"],
  },
  {
    name: "weather",
    desc: "Shows current weather conditions from wttr.in.",
    tags: ["weather", "network", "native"],
  },
];

export type Phase = { title: string; desc: string; status: "done" | "partial" | "planned" };

export const PHASES: Phase[] = [
  {
    title: "Phase 0-3 — Foundation & modules",
    desc: "Core system, module registry, JSONC config, 20+ example configs, install scripts, foundational layouts and documentation.",
    status: "done",
  },
  {
    title: "Phase 4 — Package manager expansion",
    desc: "RPM, APK (Alpine), Nix, Homebrew, Chocolatey, Flatpak, Scoop, xpm/xpm-aur, multi-manager detection and performance optimization.",
    status: "done",
  },
  {
    title: "Phase 5 — Network & connectivity",
    desc: "Local/public IP (with privacy toggle), IPv6, network interfaces, link details, ARP/NDP neighbours, DNS and Wi-Fi probes.",
    status: "done",
  },
  {
    title: "Phase 6 — Enhanced modules",
    desc: "Music player (MPD/Spotify), weather, timezone, user info, display resolution and theme detection.",
    status: "done",
  },
  {
    title: "Phase 7 — Additional layouts",
    desc: "Compact, horizontal, bottom, minimal, section-box, custom-x, right, line, dots and bottom-line layouts; layout preview documentation.",
    status: "done",
  },
  {
    title: "Phase 8 — Performance",
    desc: "Concurrent probes and package scans, caching, selective snapshots, optimized GPU detection, lazy loading, benchmark guides and profiling.",
    status: "done",
  },
  {
    title: "Phase 9 — CI/CD & distribution",
    desc: "GitHub Actions, six release targets, WinGet, Windows self-update (winget/cargo/prebuilt), Homebrew tap, AUR, crates.io, install scripts and changelog automation.",
    status: "done",
  },
  {
    title: "Phase 10 — Community & ecosystem",
    desc: "Themes registry and preview tool, plugin system with config validation, theme manager, contribution process and issue templates.",
    status: "done",
  },
  {
    title: "Phase 11 — Testing & QA",
    desc: "Unit/integration/platform tests, updater tests on Windows CI, cross-platform suite, clippy, rustfmt and coverage.",
    status: "done",
  },
  {
    title: "Phase 12 — Advanced features",
    desc: "Daemon mode, live stats, config hot-reload, conditional modules, theme variables, effects, logo animations, share mode and accessibility.",
    status: "done",
  },
  {
    title: "Phase 13 — Marketing",
    desc: "User manual, project website and developer docs done; video tutorials, blog posts, comparison guide and community channel in progress.",
    status: "partial",
  },
  {
    title: "Phase 14 — CLI & automation",
    desc: "Machine-readable JSON and JSON Schema, runtime overrides, doctor, config backup/restore, completions, man page, command addons, interactive TUI, extended hardware/network probes, routed layers with verified prebuilt artifacts and the optional wasm runtime layer.",
    status: "done",
  },
];

export const INSTALL_AFTER = "$ xfetch\n$ xfetch --version\n$ xfetch --gen-config";

export const PLUGIN_COMMANDS = `# Install from the official catalog
xfetch plugin install animate-logo
xfetch plugin install --all

# WebAssembly plugins need the runtime layer
xfetch install wasm

# Search, list and remove
xfetch plugin search logo
xfetch plugin list
xfetch plugin remove animate-logo`;

export const QUICK_UNINSTALL =
  "curl -fsSL https://raw.githubusercontent.com/xfetch-cli/xfetch/main/uninstall.sh | bash";

export const MANUAL_UNINSTALL = "rm ~/.local/bin/xfetch\nrm -rf ~/.config/xfetch";

export const CUSTOM_CONFIG_COMMAND = "xfetch --config path/to/my_config.jsonc";
