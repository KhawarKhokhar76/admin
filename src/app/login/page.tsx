"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Login failed");
        return;
      }
      router.push("/dashboard");
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[color:var(--color-bg)] px-6 py-10">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:48px_48px]" />
        <div className="absolute -left-52 -top-52 h-[38rem] w-[38rem] rounded-full bg-[radial-gradient(circle,rgba(59,130,246,0.15)_0%,transparent_70%)]" />
        <div className="absolute -bottom-40 -right-40 h-[32rem] w-[32rem] rounded-full bg-[radial-gradient(circle,rgba(124,58,237,0.12)_0%,transparent_70%)]" />
      </div>
      <div className="relative z-10 flex w-full max-w-sm flex-col items-center gap-2 rounded-2xl border border-white/12 bg-[color:var(--color-surface)] px-10 py-10 shadow-[0_24px_80px_rgba(0,0,0,0.5)]">
        <div className="mb-1">
          <svg width="36" height="36" viewBox="0 0 36 36" fill="none">
            <rect width="36" height="36" rx="10" fill="url(#lg)" />
            <path d="M10 26L18 10L26 26" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M13 21H23" stroke="white" strokeWidth="2.5" strokeLinecap="round" />
            <defs>
              <linearGradient id="lg" x1="0" y1="0" x2="36" y2="36" gradientUnits="userSpaceOnUse">
                <stop stopColor="#3b82f6" />
                <stop offset="1" stopColor="#7c3aed" />
              </linearGradient>
            </defs>
          </svg>
        </div>
        <h1 className="text-[22px] font-extrabold tracking-[-0.02em] text-[color:var(--color-text)]">Lead Mining</h1>
        <p className="mb-2 text-center text-sm text-[color:var(--color-text-2)]">Admin Panel - Sign in to continue</p>
        <form onSubmit={handleSubmit} className="mt-2 flex w-full flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold uppercase tracking-[0.06em] text-[color:var(--color-text-2)]">Email Address</label>
            <input className="w-full rounded-[10px] border border-white/7 bg-[color:var(--color-bg)] px-3.5 py-2.5 text-sm text-[color:var(--color-text)] outline-none transition placeholder:text-[color:var(--color-text-3)] focus:border-[color:var(--color-primary)] focus:ring-3 focus:ring-[color:var(--color-primary-glow)]" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="admin@company.com" autoComplete="email" required />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold uppercase tracking-[0.06em] text-[color:var(--color-text-2)]">Password</label>
            <input className="w-full rounded-[10px] border border-white/7 bg-[color:var(--color-bg)] px-3.5 py-2.5 text-sm text-[color:var(--color-text)] outline-none transition placeholder:text-[color:var(--color-text-3)] focus:border-[color:var(--color-primary)] focus:ring-3 focus:ring-[color:var(--color-primary-glow)]" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="........" autoComplete="current-password" required />
          </div>
          {error && <div className="rounded-lg border border-red-500/30 bg-red-500/10 px-3.5 py-2.5 text-center text-sm text-red-300">{error}</div>}
          <button type="submit" className="mt-1 flex w-full items-center justify-center gap-2 rounded-[10px] bg-gradient-to-br from-[color:var(--color-primary)] to-[color:var(--color-accent)] px-3 py-3 text-sm font-bold text-white shadow-[0_4px_20px_rgba(59,130,246,0.35)] transition hover:-translate-y-px hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60" disabled={loading}>
            {loading ? <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" /> : null}
            {loading ? "Signing in..." : "Sign In"}
          </button>
        </form>
        <p className="mt-1 text-center text-xs text-[color:var(--color-text-3)]">Admin access only. Contact your superadmin for credentials.</p>
      </div>
    </div>
  );
}
