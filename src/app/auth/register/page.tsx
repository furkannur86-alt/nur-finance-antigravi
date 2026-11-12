"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { isSupabaseConfigured, signInWithGoogle, signUp } from "@/lib/auth/supabase-auth";
import { LEGAL_ENTITY } from "@/lib/config/legalEntity";

export default function RegisterPage() {
  const router = useRouter();
  const configured = isSupabaseConfigured();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!configured) {
      setError("Supabase authentication is not configured on this environment (NEXT_PUBLIC_SUPABASE_URL / ANON_KEY missing).");
      return;
    }

    if (password.length < 8) {
      setError("Password must be at least 8 characters long.");
      return;
    }

    setLoading(true);
    try {
      const { error: signUpErr } = await signUp(email.trim(), password, fullName.trim());
      if (signUpErr) throw signUpErr;
      setSuccess(true);
      setTimeout(() => {
        router.push("/terminal");
      }, 1500);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Registration failed.");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignUp = async () => {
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
          Create Your {LEGAL_ENTITY.brandName} Account
        </h1>
        <p className="text-xs font-mono text-slate-400">
          Start free on the Observer Tier (€0) — upgrade anytime via Stripe EUR/USD SaaS billing
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md px-4 sm:px-0">
        <div className="bg-[#0b0f19] border border-white/10 p-6 sm:p-8 rounded-2xl shadow-2xl space-y-5">
          {!configured && (
            <div className="p-3 rounded-lg border border-amber-500/40 bg-amber-500/10 text-amber-200 text-xs font-mono">
              Supabase env vars pending. Explore the{" "}
              <Link href="/terminal" className="underline text-emerald-300 font-bold">
                Observer Terminal
              </Link>{" "}
              or{" "}
              <Link href="/pricing" className="underline text-emerald-300 font-bold">
                Pricing Plans
              </Link>
              .
            </div>
          )}

          {error && (
            <div className="p-3 rounded-lg border border-red-500/40 bg-red-500/10 text-red-300 text-xs font-mono">
              ⚠️ {error}
            </div>
          )}

          {success && (
            <div className="p-3 rounded-lg border border-emerald-500/40 bg-emerald-500/10 text-emerald-300 text-xs font-mono">
              ✅ Account created! Check your email to verify, redirecting to terminal...
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4 font-mono text-xs">
            <div>
              <label className="block text-slate-400 mb-1">Full Name</label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Ada Lovelace"
                className="w-full bg-black/50 border border-white/10 rounded-lg px-3 py-2 text-white placeholder-slate-600 focus:outline-none focus:border-emerald-400"
              />
            </div>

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

            <div>
              <label className="block text-slate-400 mb-1">Password (min 8 chars)</label>
              <input
                type="password"
                required
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full bg-black/50 border border-white/10 rounded-lg px-3 py-2 text-white placeholder-slate-600 focus:outline-none focus:border-emerald-400"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-black font-bold uppercase tracking-wider transition"
            >
              {loading ? "Creating Account..." : "Create Free Observer Account"}
            </button>
          </form>

          <button
            type="button"
            onClick={handleGoogleSignUp}
            className="w-full py-2.5 rounded-xl border border-white/15 bg-white/5 hover:bg-white/10 text-xs font-mono font-semibold text-white transition"
          >
            Sign up with Google OAuth
          </button>

          <div className="pt-2 border-t border-white/10 flex items-center justify-between text-xs font-mono text-slate-400">
            <Link href="/auth/login" className="text-emerald-400 hover:underline">
              Already registered? Sign In
            </Link>
            <Link href="/legal/privacy" className="hover:text-white underline">
              Privacy Policy
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
