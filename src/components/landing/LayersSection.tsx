import type { CSSProperties } from "react";
import Link from "next/link";
import { IconGithub } from "@/components/Icons";
import CommandBlock from "./CommandBlock";
import SectionHeader from "./SectionHeader";
import { REPO_URL } from "./links";

const CATALOG_REPO = "https://github.com/xfetch-layers/catalog";
const LAYER_SDK_URL = "https://github.com/xfetch-cli/api/blob/main/docs/layer-sdk.md";

const LAYER_COMMANDS = `# Install from the routed catalog (prebuilt when available)
xfetch layer install dev

# Commands ship with the layer
xfetch dev project doctor
xfetch git --short
xfetch net summary
xfetch security inventory --help

# Optional WebAssembly guest runtime layer
xfetch install wasm
xfetch wasm inspect ./plugin.wasm`;

type LayerName = "catalog" | "dev" | "git" | "net" | "security" | "wasm";

type LayerEntry = {
  name: Exclude<LayerName, "catalog">;
  role: string;
  desc: string;
  commands: readonly string[];
};

const LAYERS: readonly LayerEntry[] = [
  {
    name: "dev",
    role: "Project workflow",
    desc: "Project and tool detection, docs review, release checks, summaries and test runners.",
    commands: ["project", "tools", "review", "release", "summary", "check"],
  },
  {
    name: "security",
    role: "Offline assurance",
    desc: "Offline inventory, OpenSSH-signed reports, snapshot comparison and file metadata.",
    commands: ["inventory", "reports", "metadata"],
  },
  {
    name: "git",
    role: "Repository insight",
    desc: "Repository state, branches, tags, history, hygiene and multi-repo workspaces.",
    commands: ["state", "history", "hygiene", "workspaces"],
  },
  {
    name: "net",
    role: "Local network toolkit",
    desc: "Consolidated local network snapshot: interfaces, routes, neighbours, ports, DNS, traffic, firewall, wireless, review and reports.",
    commands: ["summary", "interfaces", "routes", "neighbors", "ports", "dns", "traffic", "review"],
  },
  {
    name: "wasm",
    role: "WebAssembly guest runtime",
    desc: "Sandboxed wasmtime runtime and tooling for .wasm plugins, effects, extensions, commands and layers, with manifest-declared capabilities and deny-by-default limits.",
    commands: ["inspect", "run", "wit"],
  },
];

const GLYPHS: Record<LayerName, React.ReactNode> = {
  catalog: (
    <>
      <circle cx="6" cy="18.5" r="2.5" />
      <circle cx="18" cy="5.5" r="2.5" />
      <path d="M6 16V9.5A4.5 4.5 0 0 1 10.5 5H13" />
      <path d="M11 2l2.5 3L11 8" />
    </>
  ),
  dev: (
    <>
      <polyline points="9 7 4 12 9 17" />
      <polyline points="15 7 20 12 15 17" />
      <path d="M13.5 4.5l-3 15" />
    </>
  ),
  git: (
    <>
      <line x1="6" y1="3.5" x2="6" y2="15" />
      <circle cx="18" cy="6" r="2.5" />
      <circle cx="6" cy="18" r="2.5" />
      <path d="M18 8.5a9 9 0 0 1-9 9" />
    </>
  ),
  security: (
    <>
      <path d="M12 21.5s7.5-3.7 7.5-9.5V5.5L12 2.5l-7.5 3V12c0 5.8 7.5 9.5 7.5 9.5z" />
      <path d="M9 11.6l2.1 2.1L15.4 9.5" />
    </>
  ),
  net: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18" />
      <path d="M12 3a14 14 0 0 1 0 18 14 14 0 0 1 0-18z" />
    </>
  ),
  wasm: (
    <>
      <rect x="7" y="7" width="10" height="10" rx="1.5" />
      <path d="M10 3v4M14 3v4M10 17v4M14 17v4M3 10h4M3 14h4M17 10h4M17 14h4" />
    </>
  ),
};

function LayerGlyph({ name }: { name: LayerName }) {
  return (
    <svg
      width="19"
      height="19"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {GLYPHS[name]}
    </svg>
  );
}

export default function LayersSection() {
  return (
    <section id="layers" className="xf-section" aria-labelledby="layers-title">
      <div className="xf-container">
        <SectionHeader
          id="layers-title"
          eyebrow="Compose"
          title="Layers"
          lead="Layers are complete, installable features invoked directly as xfetch <name>. They can add top-level commands and opt-in fetch hooks while keeping the core fetch fast. Installs prefer verified prebuilt native artifacts, and the optional wasm layer adds WebAssembly guests."
        />

        <div className="xf-layers">
          <article
            className="xf-layer-catalog"
            data-reveal
            aria-labelledby="layers-catalog-title"
          >
            <div className="xf-layer-catalog-head">
              <span className="xf-layer-icon" aria-hidden="true">
                <LayerGlyph name="catalog" />
              </span>
              <div className="xf-layer-catalog-copy">
                <p className="xf-mini-label">Central routing catalog</p>
                <h3 id="layers-catalog-title">
                  <code>xfetch-layers/catalog</code>
                </h3>
                <p className="xf-layer-catalog-desc">
                  Bare layer names resolve in route order. <strong>dev</strong> is always first,
                  followed by security, git, net and wasm; a route that cannot be fetched is
                  reported and skipped.
                </p>
              </div>
            </div>

            <div className="xf-layer-catalog-route">
              <p className="xf-mini-label">Route order</p>
              <ol className="xf-layer-route" aria-label="Catalog route order">
                <li className="is-first">
                  <span className="xf-layer-route-num" aria-hidden="true">
                    01
                  </span>
                  <code>dev</code>
                  <span className="xf-layer-route-tag">first</span>
                </li>
                <li>
                  <span className="xf-layer-route-num" aria-hidden="true">
                    02
                  </span>
                  <code>security</code>
                </li>
                <li>
                  <span className="xf-layer-route-num" aria-hidden="true">
                    03
                  </span>
                  <code>git</code>
                </li>
                <li>
                  <span className="xf-layer-route-num" aria-hidden="true">
                    04
                  </span>
                  <code>net</code>
                </li>
                <li>
                  <span className="xf-layer-route-num" aria-hidden="true">
                    05
                  </span>
                  <code>wasm</code>
                </li>
              </ol>
              <a
                className="xf-layer-catalog-repo"
                href={CATALOG_REPO}
                target="_blank"
                rel="noopener noreferrer"
              >
                <IconGithub size={14} />
                <span>catalog repo</span>
              </a>
            </div>
          </article>

          <div className="xf-layers-grid">
            <div className="xf-layer-cards">
              {LAYERS.map((layer, index) => (
                <article
                  key={layer.name}
                  className="xf-layer-card"
                  data-reveal
                  style={{ "--reveal-delay": `${Math.min(index, 6) * 45}ms` } as CSSProperties}
                >
                  <div className="xf-layer-card-head">
                    <span className="xf-layer-icon" aria-hidden="true">
                      <LayerGlyph name={layer.name} />
                    </span>
                    <div className="xf-layer-card-title">
                      <p className="xf-mini-label">{layer.role}</p>
                      <h3>
                        <code>{layer.name}</code>
                      </h3>
                    </div>
                  </div>
                  <p className="xf-layer-desc">{layer.desc}</p>
                  <ul
                    className="xf-tag-list"
                    role="list"
                    aria-label={`${layer.name} layer commands`}
                  >
                    {layer.commands.map((command) => (
                      <li key={command}>{command}</li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>

            <aside
              className="xf-layers-side"
              data-reveal
              style={{ "--reveal-delay": "90ms" } as CSSProperties}
              aria-label="Layer commands and documentation"
            >
              <CommandBlock code={LAYER_COMMANDS} label="install & invoke" />

              <div className="xf-layers-actions">
                <Link className="xf-btn xf-btn--primary" href="/docs/en/layers">
                  Explore layer docs
                  <svg
                    width="15"
                    height="15"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M5 12h14M13 6l6 6-6 6" />
                  </svg>
                </Link>
                <Link className="xf-btn xf-btn--ghost" href="/docs/en/layers/authoring/overview">
                  Layer authoring
                </Link>
              </div>

              <div className="xf-layers-links">
                <a
                  className="xf-layers-repo"
                  href={LAYER_SDK_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <IconGithub size={14} />
                  <span>Layer SDK</span>
                  <span className="xf-layers-repo-tag">repo</span>
                </a>
                <a
                  className="xf-layers-repo"
                  href={REPO_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <IconGithub size={14} />
                  <span>xfetch core</span>
                  <span className="xf-layers-repo-tag">repo</span>
                </a>
                <a
                  className="xf-layers-repo"
                  href="https://github.com/xfetch-layers/net"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <IconGithub size={14} />
                  <span>net layer</span>
                  <span className="xf-layers-repo-tag">repo</span>
                </a>
                <a
                  className="xf-layers-repo"
                  href="https://github.com/xfetch-layers/wasm"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <IconGithub size={14} />
                  <span>wasm layer</span>
                  <span className="xf-layers-repo-tag">repo</span>
                </a>
              </div>

              <p className="xf-layers-note">
                Installs and updates prefer verified prebuilt native artifacts; use{" "}
                <code>--prebuilt</code> to require one or <code>--source</code> to compile. Fetch
                hooks are opt-in: add the layer under <code>layers</code> in{" "}
                <code>config.jsonc</code> and list <code>pre_fetch</code> or{" "}
                <code>post_render</code>. The optional WebAssembly runtime installs with{" "}
                <code>xfetch install wasm</code>.
              </p>
            </aside>
          </div>
        </div>
      </div>
    </section>
  );
}
