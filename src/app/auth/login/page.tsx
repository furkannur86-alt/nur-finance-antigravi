"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      await new Promise((r) => setTimeout(r, 1000));
      // Route based on destination
      router.push("/terminal/pro");
    } catch (err: any) {
      setError(err?.message || "Invalid institutional credentials.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#07090e] text-slate-100 flex flex-col justify-center py-12 sm:px-6 lg:px-8 selection:bg-emerald-500 selection:text-black">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center space-y-3">
        <Link href="/" className="inline-flex items-center gap-2">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-400 to-amber-500 p-0.5 shadow-[0_0_20px_rgba(16,185,129,0.3)]">
            <div className="w-full h-full bg-[#0a0e17] rounded-[10px] flex items-center justify-center font-mono font-black text-emerald-400 text-lg">
              N
            </div>
          </div>
          <span className="font-mono font-black text-xl tracking-wider text-white">
            NUR <span className="text-emerald-400">FINANCE</span>
          </span>
        </Link>
        <h2 className="text-2xl font-extrabold text-white tracking-tight">
          Terminal Sign In
        </h2>
        <p className="text-xs font-mono text-slate-400">
          Enter your <span className="text-emerald-300 font-bold">@nurfinance.com</span> institutional credentials
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md px-4 sm:px-0">
        <div className="bg-[#0b0f19] border border-white/10 p-8 rounded-2xl shadow-2xl space-y-6">
          {error && (
            <div className="p-3 rounded-lg border border-red-500/40 bg-red-500/10 text-red-300 text-xs font-mono">
              ⚠️ {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4 font-mono text-xs">
            <div>
              <label className="block text-slate-400 mb-1">Institutional Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="trader@nurfinance.com"
                className="w-full bg-black/50 border border-white/10 rounded-lg px-3 py-2 text-white placeholder-slate-600 focus:outline-none focus:border-emerald-400"
              />
            </div>

            <div>
              <label className="block text-slate-400 mb-1">Master Password</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full bg-black/50 border border-white/10 rounded-lg px-3 py-2 text-white placeholder-slate-600 focus:outline-none focus:border-emerald-400"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl font-bold bg-gradient-to-r from-emerald-400 to-emerald-500 text-black hover:brightness-110 transition-all shadow-[0_0_20px_rgba(52,211,153,0.3)] disabled:opacity-50 text-sm mt-4"
            >
              {loading ? "Authenticating Session..." : "Sign In & Connect Terminal ➔"}
            </button>
          </form>

          <div className="pt-4 border-t border-white/10 flex items-center justify-between text-xs font-mono text-slate-500">
            <Link href="/auth/register" className="text-emerald-400 hover:text-emerald-300 font-bold">
              New Account Registration
            </Link>
            <Link href="/terminal/free" className="text-slate-400 hover:text-white">
              Launch Free Web Tier
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

