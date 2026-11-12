import { headers } from "next/headers";
import Link from "next/link";

export const revalidate = 30;

interface ProbeResult {
  ok: boolean;
  latency_ms: number;
  detail?: string;
}

interface HealthResponse {
  timestamp: string;
  total_ms: number;
  summary: {
    total: number;
    healthy: number;
    degraded: number;
    overall: "green" | "yellow" | "red";
  };
  services: Record<string, ProbeResult>;
}

async function fetchHealth(): Promise<HealthResponse | null> {
  try {
    const h = await headers();
    const host = h.get("host") ?? "localhost:3000";
    const proto = h.get("x-forwarded-proto") ?? "http";
    const r = await fetch(`${proto}://${host}/api/system-health`, { cache: "no-store" });
    if (!r.ok) return null;
    return (await r.json()) as HealthResponse;
  } catch {
    return null;
  }
}

const OVERALL_COLORS: Record<string, string> = {
  green: "bg-emerald-500 text-black",
  yellow: "bg-amber-500 text-black",
  red: "bg-red-600 text-white",
};

export default async function StatusPage() {
  const health = await fetchHealth();

  if (!health) {
    return (
      <main className="min-h-screen bg-black text-neutral-200 p-8">
        <h1 className="text-2xl font-mono mb-4">NUR Finance / status</h1>
        <p className="text-red-400">System health endpoint unreachable.</p>
      </main>
    );
  }

  const { summary, services } = health;
  const rows = Object.entries(services).map(([name, r]) => ({ name, ...r }));

  return (
    <main className="min-h-dvh bg-black text-neutral-200 p-4 sm:p-8 font-mono">
      <div className="max-w-5xl mx-auto">
        <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-neutral-400 mb-4">
          <Link href="/" className="text-emerald-400 hover:underline">
            &larr; NUR Finance Home
          </Link>
          <div className="flex items-center gap-4">
            <Link href="/pricing" className="hover:text-white underline">
              Pricing
            </Link>
            <Link href="/about" className="hover:text-white underline">
              About
            </Link>
            <Link href="/terminal" className="text-emerald-400 hover:underline font-bold">
              Terminal →
            </Link>
          </div>
        </div>
        <header className="flex flex-wrap items-baseline justify-between gap-3 mb-6 pb-4 border-b border-neutral-800">
          <h1 className="text-2xl">NUR Finance · system status</h1>
          <span
            className={`px-3 py-1 rounded text-sm font-semibold ${OVERALL_COLORS[summary.overall]}`}
          >
            {summary.overall.toUpperCase()} · {summary.healthy}/{summary.total}
          </span>
        </header>

        <div className="text-xs text-neutral-500 mb-4">
          checked {health.timestamp.replace("T", " ").slice(0, 19)} UTC · aggregate {health.total_ms} ms
        </div>

      <table className="w-full text-sm border-collapse">
        <thead>
          <tr className="text-left text-neutral-500 border-b border-neutral-800">
            <th className="py-2 pr-4">service</th>
            <th className="py-2 pr-4">status</th>
            <th className="py-2 pr-4 text-right">latency</th>
            <th className="py-2">detail</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.name} className="border-b border-neutral-900 hover:bg-neutral-950">
              <td className="py-2 pr-4">{r.name}</td>
              <td className="py-2 pr-4">
                <span
                  className={`inline-block w-2 h-2 rounded-full mr-2 ${
                    r.ok ? "bg-emerald-500" : "bg-red-500"
                  }`}
                />
                {r.ok ? "up" : "down"}
              </td>
              <td className="py-2 pr-4 text-right text-neutral-400">{r.latency_ms} ms</td>
              <td className={`py-2 ${r.ok ? "text-neutral-400" : "text-red-400"}`}>
                {r.detail ?? "—"}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <footer className="mt-8 text-xs text-neutral-600">
        auto-refresh via revalidate=30 · raw JSON:{" "}
        <a className="underline" href="/api/system-health">
          /api/system-health
        </a>
      </footer>
      </div>
    </main>
  );
}
