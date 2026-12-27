export type BenchmarkWorkloadId =
  | "default-json"
  | "default-human"
  | "light-json"
  | "hardware-json"
  | "version";

export interface BenchmarkWorkload {
  id: BenchmarkWorkloadId;
  label: string;
  xfetch: number;
  fastfetch: number;
}

export interface BenchmarkPlatform {
  id: "macos" | "windows" | "linux";
  kicker: string;
  name: string;
  environment: string;
  rss: string;
  binary: string;
  rank: string;
  workloads: BenchmarkWorkload[];
}

export const BENCHMARK_MEASURED_VERSION = "1.0.7";

export const BENCHMARK_PLATFORMS: BenchmarkPlatform[] = [
  {
    id: "macos",
    kicker: "macOS 27.3 (26C62)",
    name: "Apple M4",
    environment: "10 cores · 16 GiB · 2026-12-25",
    rss: "11.9 MiB",
    binary: "11.32 MB",
    rank: "2nd of 7 tools",
    workloads: [
      { id: "default-json", label: "Default JSON", xfetch: 7.49, fastfetch: 44.65 },
      { id: "default-human", label: "Default human output", xfetch: 12.48, fastfetch: 45.83 },
      { id: "light-json", label: "Light JSON (12 modules)", xfetch: 5.19, fastfetch: 35.03 },
      { id: "hardware-json", label: "Hardware JSON (10 modules)", xfetch: 7.38, fastfetch: 16.07 },
      { id: "version", label: "--version", xfetch: 4.43, fastfetch: 4.56 },
    ],
  },
  {
    id: "windows",
    kicker: "Windows 11 Pro (26300)",
    name: "x86_64 · QEMU VM",
    environment: "8 cores / 16 threads · 32 GiB · 2026-12-25",
    rss: "11.6 MiB",
    binary: "10.26 MB",
    rank: "3rd of 9 tools",
    workloads: [
      { id: "default-json", label: "Default JSON", xfetch: 45.9, fastfetch: 48.04 },
      { id: "default-human", label: "Default human output", xfetch: 45.85, fastfetch: 47.05 },
      { id: "light-json", label: "Light JSON (12 modules)", xfetch: 44.87, fastfetch: 43.55 },
      { id: "hardware-json", label: "Hardware JSON (10 modules)", xfetch: 64.52, fastfetch: 41.55 },
      { id: "version", label: "--version", xfetch: 39.78, fastfetch: 32.9 },
    ],
  },
  {
    id: "linux",
    kicker: "X Linux (rolling)",
    name: "x86_64",
    environment: "Intel Core i7-14650HX · 24 threads · 93.89 GiB",
    rss: "10.0 MiB",
    binary: "14.26 MB",
    rank: "2nd of 7 tools",
    workloads: [
      { id: "default-json", label: "Default JSON", xfetch: 8.54, fastfetch: 22.02 },
      { id: "default-human", label: "Default human output", xfetch: 9.18, fastfetch: 18.78 },
      { id: "light-json", label: "Light JSON (12 modules)", xfetch: 8.74, fastfetch: 6.64 },
      { id: "hardware-json", label: "Hardware JSON (10 modules)", xfetch: 18.92, fastfetch: 15.23 },
      { id: "version", label: "--version", xfetch: 2.17, fastfetch: 2.02 },
    ],
  },
];
