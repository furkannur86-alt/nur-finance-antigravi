"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  isSupabaseConfigured,
  signIn,
  signInWithGoogle,
  signInWithMagicLink,
} from "@/lib/auth/supabase-auth";
import { LEGAL_ENTITY } from "@/lib/config/legalEntity";

export default function LoginPage() {
  const router = useRouter();
  const configured = isSupabaseConfigured();
  const [authMode, setAuthMode] = useState<"password" | "magic">("password");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [magicSent, setMagicSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setMagicSent(false);

    if (!configured) {
      setError("Supabase authentication is not configured on this environment (NEXT_PUBLIC_SUPABASE_URL / ANON_KEY missing).");
      return;
    }

    setLoading(true);
    try {
      if (authMode === "magic") {
        const { error: magicErr } = await signInWithMagicLink(email.trim());
        if (magicErr) throw magicErr;
        setMagicSent(true);
      } else {
        const { error: signInErr } = await signIn(email.trim(), password);
        if (signInErr) throw signInErr;
        router.push("/terminal");
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Authentication failed.");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setError(null);
    if (!configured) {
      setError("Supabase OAuth is not configured on this environment.");
      return;
    }
    const { error: oauthErr } = await signInWithGoogle();
    if (oauthErr) setError(oauthErr.message);
  };

  return (
    <div className="min-h-dvh overflow-x-hidden bg-[#07090e] text-slate-100 flex flex-col justify-center py-12 sm:px-6 lg:px-8 selection:bg-emerald-500 selection:text-black">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center space-y-3 px-4">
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
        <h1 className="text-2xl font-extrabold text-white tracking-tight">
          Terminal Sign In
        </h1>
        <p className="text-xs font-mono text-slate-400">
          Sign in to {LEGAL_ENTITY.brandName} with your account email, Magic Link, or Google
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md px-4 sm:px-0">
        <div className="bg-[#0b0f19] border border-white/10 p-6 sm:p-8 rounded-2xl shadow-2xl space-y-5">
          {!configured && (
            <div className="p-3 rounded-lg border border-amber-500/40 bg-amber-500/10 text-amber-200 text-xs font-mono">
              Supabase env vars pending. Configure NEXT_PUBLIC_SUPABASE_URL &amp; NEXT_PUBLIC_SUPABASE_ANON_KEY to enable live login, or explore{" "}
              <Link href="/terminal" className="underline text-emerald-300 font-bold">
                Observer Terminal Preview
              </Link>
              .
            </div>
          )}

          {error && (
            <div className="p-3 rounded-lg border border-red-500/40 bg-red-500/10 text-red-300 text-xs font-mono">
              ⚠️ {error}
            </div>
          )}

          {magicSent && (
            <div className="p-3 rounded-lg border border-emerald-500/40 bg-emerald-500/10 text-emerald-300 text-xs font-mono">
              ✅ Magic Link sent to {email}. Check your inbox to open the terminal.
            </div>
          )}

          <div className="grid grid-cols-2 gap-1.5 p-1 rounded-lg bg-black/50 border border-white/10 text-xs font-mono">
            <button
              type="button"
              onClick={() => setAuthMode("password")}
              className={`py-1.5 rounded font-bold transition ${
                authMode === "password" ? "bg-emerald-500 text-black" : "text-slate-400 hover:text-white"
              }`}
            >
              Password
            </button>
            <button
              type="button"
              onClick={() => setAuthMode("magic")}
              className={`py-1.5 rounded font-bold transition ${
                authMode === "magic" ? "bg-emerald-500 text-black" : "text-slate-400 hover:text-white"
              }`}
            >
              Magic Link
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4 font-mono text-xs">
            <div>
              <label className="block text-slate-400 mb-1">Email Address</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="analyst@company.com"
                className="w-full bg-black/50 border border-white/10 rounded-lg px-3 py-2 text-white placeholder-slate-600 focus:outline-none focus:border-emerald-400"
              />
            </div>

            {authMode === "password" && (
              <div>
                <label className="block text-slate-400 mb-1">Password</label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full bg-black/50 border border-white/10 rounded-lg px-3 py-2 text-white placeholder-slate-600 focus:outline-none focus:border-emerald-400"
                />
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-black font-bold uppercase tracking-wider transition"
            >
              {loading
                ? "Authenticating..."
                : authMode === "magic"
                ? "Send Magic Link"
                : "Sign In to Terminal"}
            </button>
          </form>

          <button
            type="button"
            onClick={handleGoogleLogin}
            className="w-full py-2.5 rounded-xl border border-white/15 bg-white/5 hover:bg-white/10 text-xs font-mono font-semibold text-white transition"
          >
            Continue with Google OAuth
          </button>

          <div className="pt-2 border-t border-white/10 flex items-center justify-between text-xs font-mono text-slate-400">
            <Link href="/auth/register" className="text-emerald-400 hover:underline">
              Create Observer Account →
            </Link>
            <Link href="/pricing" className="hover:text-white underline">
              View Tiers
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
