"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function RegisterPage() {
  const router = useRouter();
  const [selectedTier, setSelectedTier] = useState<"FREE" | "REUTERS_R" | "BLOOMBERG_B">("FREE");
  const [emailPrefix, setEmailPrefix] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [institution, setInstitution] = useState("");
  const [reutersHistoryYears, setReutersHistoryYears] = useState("1");
  const [bloombergHistoryYears, setBloombergHistoryYears] = useState("1");
  const [invitationCode, setInvitationCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    if (!emailPrefix.trim()) {
      setError("Please choose your username for your @nurfinance.com institutional address.");
      setLoading(false);
      return;
    }

    if (password.length < 8) {
      setError("Password must be at least 8 characters long with numbers and symbols.");
      setLoading(false);
      return;
    }

    // Bloomberg & Reuters Access Control Rules from NUR_FINANCE_MASTER.md
    if (selectedTier === "REUTERS_R") {
      if (parseInt(reutersHistoryYears, 10) < 1) {
        setError("ACCESS DENIED: Minimum 1 year active Reuters usage history is NON-NEGOTIABLE.");
        setLoading(false);
        return;
      }
    }

    if (selectedTier === "BLOOMBERG_B") {
      if (parseInt(bloombergHistoryYears, 10) < 1) {
        setError("ACCESS DENIED: Minimum 1 year active Bloomberg usage history is required.");
        setLoading(false);
        return;
      }
      if (!invitationCode.trim()) {
        setError("ACCESS DENIED: Official hand-selected invitation code from NUR Finance leadership is required.");
        setLoading(false);
        return;
      }
    }

    try {
      const fullEmail = `${emailPrefix.trim().toLowerCase()}@nurfinance.com`;
      
      // Simulate account registration & verification
      await new Promise((r) => setTimeout(r, 1200));

      setSuccess(true);
      setTimeout(() => {
        if (selectedTier === "FREE") {
          router.push("/terminal/free");
        } else {
          router.push("/download");
        }
      }, 2000);
    } catch (err: any) {
      setError(err?.message || "Registration failed. Please contact institutional onboarding.");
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
          Institutional Onboarding & Terminal Access
        </h2>
        <p className="text-xs font-mono text-slate-400">
          Obtain your official <span className="text-emerald-300 font-bold">@nurfinance.com</span> credentials
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-xl px-4 sm:px-0">
        <div className="bg-[#0b0f19] border border-white/10 p-8 rounded-2xl shadow-2xl space-y-6">
          {/* Plan Selector */}
          <div>
            <label className="block text-xs font-mono uppercase tracking-wider text-slate-400 mb-2">
              Select Terminal Tier
            </label>
            <div className="grid grid-cols-3 gap-3">
              <button
                type="button"
                onClick={() => setSelectedTier("FREE")}
                className={`p-3.5 rounded-xl border text-left transition-all font-mono ${
                  selectedTier === "FREE"
                    ? "border-emerald-500/80 bg-emerald-500/10 text-white shadow-[0_0_15px_rgba(16,185,129,0.15)]"
                    : "border-white/10 bg-black/40 text-slate-400 hover:border-white/20"
                }`}
              >
                <div className="text-[10px] text-emerald-400 font-bold uppercase">Web Tier</div>
                <div className="text-sm font-bold text-white mt-1">Free</div>
                <div className="text-[9px] text-slate-500 mt-1">Open Access</div>
              </button>

              <button
                type="button"
                onClick={() => setSelectedTier("REUTERS_R")}
                className={`p-3.5 rounded-xl border text-left transition-all font-mono ${
                  selectedTier === "REUTERS_R"
                    ? "border-amber-500/80 bg-amber-500/10 text-white shadow-[0_0_15px_rgba(245,158,11,0.15)]"
                    : "border-white/10 bg-black/40 text-slate-400 hover:border-white/20"
                }`}
              >
                <div className="text-[10px] text-amber-400 font-bold uppercase">NUR R Tier</div>
                <div className="text-sm font-bold text-white mt-1">Reuters Pro</div>
                <div className="text-[9px] text-slate-500 mt-1">1yr History Req.</div>
              </button>

              <button
                type="button"
                onClick={() => setSelectedTier("BLOOMBERG_B")}
                className={`p-3.5 rounded-xl border text-left transition-all font-mono ${
                  selectedTier === "BLOOMBERG_B"
                    ? "border-blue-500/80 bg-blue-500/10 text-white shadow-[0_0_15px_rgba(59,130,246,0.15)]"
                    : "border-white/10 bg-black/40 text-slate-400 hover:border-white/20"
                }`}
              >
                <div className="text-[10px] text-blue-400 font-bold uppercase">NUR B Tier</div>
                <div className="text-sm font-bold text-white mt-1">Bloomberg Pro</div>
                <div className="text-[9px] text-slate-500 mt-1">Invite + History</div>
              </button>
            </div>
          </div>

          {error && (
            <div className="p-3 rounded-lg border border-red-500/40 bg-red-500/10 text-red-300 text-xs font-mono">
              ⚠️ {error}
            </div>
          )}

          {success && (
            <div className="p-3 rounded-lg border border-emerald-500/40 bg-emerald-500/10 text-emerald-300 text-xs font-mono">
              ✅ Account created! Redirecting to your terminal environment...
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4 font-mono text-xs">
            <div>
              <label className="block text-slate-400 mb-1">Full Legal Name / Institutional Representative</label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="e.g. Alexander Croft"
                className="w-full bg-black/50 border border-white/10 rounded-lg px-3 py-2 text-white placeholder-slate-600 focus:outline-none focus:border-emerald-400"
              />
            </div>

            <div>
              <label className="block text-slate-400 mb-1">Institution / Fund / Family Office</label>
              <input
                type="text"
                required
                value={institution}
                onChange={(e) => setInstitution(e.target.value)}
                placeholder="Sovereign Reserve Asset Management"
                className="w-full bg-black/50 border border-white/10 rounded-lg px-3 py-2 text-white placeholder-slate-600 focus:outline-none focus:border-emerald-400"
              />
            </div>

            <div>
              <label className="block text-slate-400 mb-1">Desired Institutional Username</label>
              <div className="flex rounded-lg overflow-hidden border border-white/10 focus-within:border-emerald-400">
                <input
                  type="text"
                  required
                  value={emailPrefix}
                  onChange={(e) => setEmailPrefix(e.target.value)}
                  placeholder="a.croft"
                  className="flex-1 bg-black/50 px-3 py-2 text-white placeholder-slate-600 focus:outline-none"
                />
                <span className="bg-white/5 px-3 py-2 text-slate-400 border-l border-white/10 flex items-center">
                  @nurfinance.com
                </span>
              </div>
            </div>

            <div>
              <label className="block text-slate-400 mb-1">Terminal Master Password</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full bg-black/50 border border-white/10 rounded-lg px-3 py-2 text-white placeholder-slate-600 focus:outline-none focus:border-emerald-400"
              />
            </div>

            {/* Reuters Tier Specific Field */}
            {selectedTier === "REUTERS_R" && (
              <div className="p-3.5 rounded-xl border border-amber-500/30 bg-amber-500/5 space-y-2">
                <div className="text-[11px] font-bold text-amber-300">NUR Finance R Verification (Non-Negotiable)</div>
                <label className="block text-slate-400">Active Reuters Eikon / Workspace Usage History</label>
                <select
                  value={reutersHistoryYears}
                  onChange={(e) => setReutersHistoryYears(e.target.value)}
                  className="w-full bg-black/70 border border-white/10 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-amber-400"
                >
                  <option value="0">Less than 1 year (Ineligible)</option>
                  <option value="1">1 to 3 years active subscription</option>
                  <option value="3">3+ years institutional usage</option>
                </select>
              </div>
            )}

            {/* Bloomberg Tier Specific Field */}
            {selectedTier === "BLOOMBERG_B" && (
              <div className="p-3.5 rounded-xl border border-blue-500/30 bg-blue-500/5 space-y-3">
                <div className="text-[11px] font-bold text-blue-300">NUR Finance B Verification (Strict Dual-Gate)</div>
                <div>
                  <label className="block text-slate-400 mb-1">Bloomberg Professional Service Usage History</label>
                  <select
                    value={bloombergHistoryYears}
                    onChange={(e) => setBloombergHistoryYears(e.target.value)}
                    className="w-full bg-black/70 border border-white/10 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-blue-400"
                  >
                    <option value="0">Less than 1 year (Ineligible)</option>
                    <option value="1">1 to 5 years Bloomberg Terminal history</option>
                    <option value="5">5+ years senior desk / hedge fund history</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">Hand-Selected Invitation Key</label>
                  <input
                    type="text"
                    value={invitationCode}
                    onChange={(e) => setInvitationCode(e.target.value)}
                    placeholder="NUR-INV-XXXX-XXXX"
                    className="w-full bg-black/70 border border-white/10 rounded-lg px-3 py-2 text-white placeholder-slate-600 focus:outline-none focus:border-blue-400"
                  />
                  <span className="text-[9px] text-slate-500 block mt-1">
                    Confirmed invitation from NUR Finance leadership is mandatory.
                  </span>
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl font-bold bg-gradient-to-r from-emerald-400 to-emerald-500 text-black hover:brightness-110 transition-all shadow-[0_0_20px_rgba(52,211,153,0.3)] disabled:opacity-50 text-sm mt-4"
            >
              {loading ? "Verifying Credentials..." : "Complete Registration & Launch ➔"}
            </button>
          </form>

          <div className="pt-4 border-t border-white/10 text-center text-xs font-mono text-slate-500">
            Already have an active credential?{" "}
            <Link href="/auth/login" className="text-emerald-400 hover:text-emerald-300 font-bold">
              Sign In
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

