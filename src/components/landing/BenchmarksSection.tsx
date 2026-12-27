import Link from "next/link";
import type { CSSProperties } from "react";
import {
  BENCHMARK_MEASURED_VERSION,
  BENCHMARK_PLATFORMS,
  type BenchmarkWorkload,
} from "./benchmarks-data";
import { REPO_URL } from "./links";
import SectionHeader from "./SectionHeader";

const base = process.env.NEXT_PUBLIC_BASE_PATH || "";

const BENCHMARK_SHOTS = [
  {
    src: "benchmark-cat.webp",
    width: 1200,
    height: 637,
    alt: "xfetch --benchmark terminal capture with a cat image logo and classic layout, showing Parallel probes 0.004s and Total 0.004s",
    caption: "Image logo · classic layout — 0.004s parallel / 0.004s total",
  },
  {
    src: "benchmark-anime.webp",
    width: 1200,
    height: 828,
    alt: "xfetch --benchmark terminal capture with an anime image logo and grouped Hardware, Software and Session sections, showing 0.004s timings",
    caption: "Section layout · grouped modules — 0.004s parallel / 0.004s total",
  },
  {
    src: "benchmark-landscape.webp",
    width: 1200,
    height: 828,
    alt: "xfetch --benchmark terminal capture with a landscape image logo and framed grouped sections, showing Parallel probes 0.003s and Total 0.004s",
    caption: "Framed groups · palette row — 0.003s parallel / 0.004s total",
  },
  {
    src: "benchmark-wave.webp",
    width: 1200,
    height: 828,
    alt: "xfetch --benchmark terminal capture with a wave image logo and a single boxed info column, showing Parallel probes 0.002s and Total 0.003s",
    caption: "Box layout · image logo — 0.002s parallel / 0.003s total",
  },
  {
    src: "benchmark-light.webp",
    width: 1200,
    height: 828,
    alt: "xfetch --benchmark terminal capture in a light theme with a manga image logo and framed icon-keyed modules, showing 0.003s parallel and 0.004s total",
    caption: "Light theme · framed icon keys — 0.003s parallel / 0.004s total",
  },
];

type SpeedTone = "faster" | "slower" | "parity";

function speedLabel(workload: BenchmarkWorkload): { text: string; tone: SpeedTone } {
  const ratio = workload.xfetch / workload.fastfetch;
  if (ratio <= 0.9) {
    return {
      text: `${(workload.fastfetch / workload.xfetch).toFixed(1)}x faster`,
      tone: "faster",
    };
  }
  if (ratio >= 1.1) {
    return { text: `${ratio.toFixed(2)}x slower`, tone: "slower" };
  }
  return { text: "near parity", tone: "parity" };
}

export default function BenchmarksSection() {
  return (
    <section id="benchmarks" className="xf-section" aria-labelledby="benchmarks-title">
      <div className="xf-container">
        <SectionHeader
          id="benchmarks-title"
          eyebrow="Performance"
          title="Benchmarks"
          lead="Process-start medians against fastfetch on macOS, Windows and X Linux. Default output is up to 6.0x faster on macOS and 2.6x faster on X Linux; Windows is near parity."
        />

        <div className="xf-bench-grid">
          {BENCHMARK_PLATFORMS.map((platform, index) => (
            <article
              key={platform.id}
              className="xf-bench-card"
              data-reveal
              style={{ "--reveal-delay": `${Math.min(index, 3) * 55}ms` } as CSSProperties}
            >
              <header className="xf-bench-head">
                <p className="xf-bench-kicker">{platform.kicker}</p>
                <h3>{platform.name}</h3>
                <p className="xf-bench-env">{platform.environment}</p>
              </header>

              <div className="xf-bench-table-wrap">
                <table className="xf-bench-table">
                  <caption className="xf-sr-only">
                    xfetch versus fastfetch median latency in milliseconds on {platform.kicker},{" "}
                    {platform.name}
                  </caption>
                  <thead>
                    <tr>
                      <th scope="col">Workload</th>
                      <th scope="col" className="xf-bench-num">
                        xfetch<span className="xf-bench-unit">ms</span>
                      </th>
                      <th scope="col" className="xf-bench-num">
                        fastfetch<span className="xf-bench-unit">ms</span>
                      </th>
                      <th scope="col" className="xf-bench-num">
                        Ratio
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {platform.workloads.map((workload) => {
                      const ratio = workload.xfetch / workload.fastfetch;
                      const speed = speedLabel(workload);
                      return (
                        <tr key={workload.id}>
                          <th scope="row">{workload.label}</th>
                          <td className="xf-bench-ms is-xfetch">{workload.xfetch.toFixed(2)}</td>
                          <td className="xf-bench-ms">{workload.fastfetch.toFixed(2)}</td>
                          <td className="xf-bench-num">
                            <span className={`xf-bench-ratio is-${speed.tone}`}>
                              <strong>{ratio.toFixed(2)}x</strong>
                              <span className="xf-bench-speed">{speed.text}</span>
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              <dl className="xf-bench-meta">
                <div>
                  <dt>RSS (Default JSON)</dt>
                  <dd>{platform.rss}</dd>
                </div>
                <div>
                  <dt>Release binary</dt>
                  <dd>{platform.binary}</dd>
                </div>
                <div>
                  <dt>Human-output rank</dt>
                  <dd>{platform.rank}</dd>
                </div>
              </dl>
            </article>
          ))}
        </div>

        <div className="xf-bench-shots" data-reveal>
          <div className="xf-bench-shots-head">
            <div>
              <p className="xf-mini-label">Captured runs</p>
              <h3>
                Real <code>xfetch --benchmark</code> output
              </h3>
            </div>
            <p className="xf-bench-shots-lead">
              Five live captures on X Linux across different logos, layouts and themes. Each
              capture prints the internal parallel probe and total collection timings underneath
              the fetch.
            </p>
          </div>

          <ul className="xf-bench-shot-grid" role="list">
            {BENCHMARK_SHOTS.map((shot) => (
              <li key={shot.src} className="xf-bench-shot">
                <figure>
                  <a
                    className="xf-bench-shot-media"
                    href={`${base}/benchmarks/${shot.src}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Open full screenshot: ${shot.caption}`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element -- local static screenshot; dimensions reserved and lazy-loaded */}
                    <img
                      src={`${base}/benchmarks/${shot.src}`}
                      alt={shot.alt}
                      width={shot.width}
                      height={shot.height}
                      loading="lazy"
                      decoding="async"
                    />
                  </a>
                  <figcaption>{shot.caption}</figcaption>
                </figure>
              </li>
            ))}
          </ul>
        </div>

        <div className="xf-bench-foot" data-reveal>
          <p className="xf-bench-note">
            Medians in milliseconds; JSON workloads use 30 runs with 3 warm-ups and fastfetch runs
            with <code>--logo none</code>. Rank compares default human-output medians across all
            tools tested. Measured binaries: xfetch {BENCHMARK_MEASURED_VERSION}. Compare ratios,
            not absolute milliseconds, across machines.
          </p>
          <div className="xf-bench-links">
            <Link className="xf-bench-link" href="/docs/en/benchmarks">
              Full benchmark tables
              <span aria-hidden="true">→</span>
            </Link>
            <a
              className="xf-bench-link"
              href={`${REPO_URL}/tree/main/scripts`}
              target="_blank"
              rel="noopener noreferrer"
            >
              Benchmark scripts
              <span aria-hidden="true">↗</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
