"use client";

import { useCallback, useEffect, useState } from "react";
import { Area, AreaChart, Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

function fmtTime(s: number) {
  if (!s) return "0m";
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  return h > 0 ? `${h}h ${m}m` : `${m}m`;
}

function timeAgo(d: string | Date) {
  const diff = Date.now() - new Date(d).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

const cardClass = "rounded-2xl border border-white/7 bg-[color:var(--color-surface)]";
const tableHeaderClass = "bg-[color:var(--color-bg)] px-4 py-2.5 text-left text-[11px] font-bold uppercase tracking-[0.06em] text-[color:var(--color-text-3)]";
const tableCellClass = "border-b border-white/7 px-4 py-3 align-middle";

function StatCard({ label, value, sub, color, icon }: any) {
  return (
    <div className={`${cardClass} flex flex-col gap-2 p-5 transition hover:border-white/12`}>
      <div className="flex items-center gap-2.5">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg" style={{ background: `${color}20`, color }}>{icon}</span>
        <span className="text-xs font-semibold uppercase tracking-[0.05em] text-[color:var(--color-text-2)]">{label}</span>
      </div>
      <div className="text-[28px] leading-none font-extrabold tracking-[-0.03em] text-[color:var(--color-text)]">{value}</div>
      {sub && <div className="text-xs text-[color:var(--color-text-3)]">{sub}</div>}
    </div>
  );
}

export default function DashboardClient({ adminName }: { adminName: string }) {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    const res = await fetch("/api/dashboard");
    if (res.ok) setData(await res.json());
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
    const t = setInterval(load, 30000);
    return () => clearInterval(t);
  }, [load]);

  const s = data?.stats;

  return (
    <div className="flex max-w-full flex-col gap-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
        <div>
          <h1 className="text-3xl font-extrabold tracking-[-0.03em] text-[color:var(--color-text)]">Dashboard</h1>
          <p className="mt-1 text-sm text-[color:var(--color-text-2)]">Welcome back, {adminName} - here&apos;s what&apos;s happening today.</p>
        </div>
        <button onClick={load} className="inline-flex items-center gap-1.5 self-start rounded-lg border border-white/12 bg-[color:var(--color-surface)] px-3.5 py-2 text-xs font-semibold text-[color:var(--color-text-2)] transition hover:border-[color:var(--color-primary)] hover:text-[color:var(--color-text)]">
          <svg viewBox="0 0 20 20" fill="currentColor" width="14" height="14"><path fillRule="evenodd" d="M4 2a1 1 0 011 1v2.101a7.002 7.002 0 0111.601 2.566 1 1 0 11-1.885.666A5.002 5.002 0 005.999 7H9a1 1 0 010 2H4a1 1 0 01-1-1V3a1 1 0 011-1zm.008 9.057a1 1 0 011.276.61A5.002 5.002 0 0014.001 13H11a1 1 0 110-2h5a1 1 0 011 1v5a1 1 0 11-2 0v-2.101a7.002 7.002 0 01-11.601-2.566 1 1 0 01.61-1.276z" clipRule="evenodd" /></svg>
          Refresh
        </button>
      </div>

      {loading ? (
        <div className="flex justify-center gap-3 py-16 text-[color:var(--color-text-2)]"><div className="h-5 w-5 animate-spin rounded-full border-2 border-white/10 border-t-[color:var(--color-primary)]" /><span>Loading dashboard...</span></div>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard label="Total Users" value={s?.totalUsers ?? 0} sub="Extension accounts" color="var(--color-primary)" icon={<svg viewBox="0 0 20 20" fill="currentColor" width="16" height="16"><path d="M9 6a3 3 0 11-6 0 3 3 0 016 0zm8 0a3 3 0 11-6 0 3 3 0 016 0zM8.01 16.016c-.42.046-.828.156-1.225.317a1 1 0 00-.59.983l.013.144a1 1 0 001 .9h5.59a1 1 0 001-.9l.013-.144a1 1 0 00-.59-.983 6.003 6.003 0 00-5.211-.317zm6.99-.016a4 4 0 00-4-4H6a4 4 0 00-4 4v1a2 2 0 002 2h12a2 2 0 002-2v-1z" /></svg>} />
            <StatCard label="Active Today" value={s?.activeUsersToday ?? 0} sub="Users with sessions" color="var(--color-success)" icon={<svg viewBox="0 0 20 20" fill="currentColor" width="16" height="16"><circle cx="10" cy="10" r="8" /></svg>} />
            <StatCard label="Today's Active Time" value={fmtTime(s?.todayActiveSeconds ?? 0)} sub={`${s?.todayEntries ?? 0} entries traversed`} color="var(--color-warning)" icon={<svg viewBox="0 0 20 20" fill="currentColor" width="16" height="16"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd" /></svg>} />
            <StatCard label="Month Active Time" value={fmtTime(s?.monthActiveSeconds ?? 0)} sub={`${s?.monthEntries ?? 0} entries this month`} color="var(--color-accent)" icon={<svg viewBox="0 0 20 20" fill="currentColor" width="16" height="16"><path d="M2 11a1 1 0 011-1h2a1 1 0 011 1v5a1 1 0 01-1 1H3a1 1 0 01-1-1v-5zm6-4a1 1 0 011-1h2a1 1 0 011 1v9a1 1 0 01-1 1H9a1 1 0 01-1-1V7zm6-3a1 1 0 011-1h2a1 1 0 011 1v12a1 1 0 01-1 1h-2a1 1 0 01-1-1V4z" /></svg>} />
          </div>

          <div className="grid gap-4 xl:grid-cols-2">
            <div className={`${cardClass} p-5`}>
              <div className="mb-4"><h3 className="text-sm font-bold text-[color:var(--color-text)]">Active Hours - Last 7 Days</h3></div>
              <ResponsiveContainer width="100%" height={200}>
                <AreaChart data={data?.chartData ?? []} margin={{ top: 4, right: 4, bottom: 0, left: -20 }}>
                  <defs><linearGradient id="gHours" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} /><stop offset="95%" stopColor="#3b82f6" stopOpacity={0} /></linearGradient></defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                  <XAxis dataKey="date" tick={{ fill: "#475569", fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: "#475569", fontSize: 11 }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={{ background: "#0d1422", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 8, color: "#f1f5f9", fontSize: 12 }} />
                  <Area type="monotone" dataKey="activeHours" stroke="#3b82f6" strokeWidth={2} fill="url(#gHours)" name="Hours" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
            <div className={`${cardClass} p-5`}>
              <div className="mb-4"><h3 className="text-sm font-bold text-[color:var(--color-text)]">Entries - Last 7 Days</h3></div>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={data?.chartData ?? []} margin={{ top: 4, right: 4, bottom: 0, left: -20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                  <XAxis dataKey="date" tick={{ fill: "#475569", fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: "#475569", fontSize: 11 }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={{ background: "#0d1422", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 8, color: "#f1f5f9", fontSize: 12 }} />
                  <Bar dataKey="entries" fill="#8b5cf6" radius={[4, 4, 0, 0]} name="Entries" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="grid gap-4 xl:grid-cols-[1.6fr_minmax(0,1fr)]">
            <div className={`${cardClass} overflow-hidden`}>
              <div className="border-b border-white/7 px-5 py-4"><h3 className="text-sm font-bold text-[color:var(--color-text)]">Recent Sessions</h3></div>
              <div className="overflow-x-auto">
                <table className="w-full border-collapse">
                  <thead><tr><th className={tableHeaderClass}>User</th><th className={tableHeaderClass}>Tool</th><th className={tableHeaderClass}>Active Time</th><th className={tableHeaderClass}>Last Seen</th><th className={tableHeaderClass}>Status</th></tr></thead>
                  <tbody>
                    {(data?.recentSessions ?? []).map((session: any) => (
                      <tr key={session.id} className="transition hover:bg-white/[0.02]">
                        <td className={tableCellClass}><div className="flex items-center gap-2.5"><div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-[7px] bg-gradient-to-br from-[color:var(--color-primary)] to-[color:var(--color-accent)] text-[11px] font-extrabold text-white">{(session.displayName || session.email)[0].toUpperCase()}</div><div><div className="text-sm font-semibold text-[color:var(--color-text)]">{session.displayName}</div><div className="text-[11px] text-[color:var(--color-text-3)]">{session.email}</div></div></div></td>
                        <td className={tableCellClass}><span className="rounded bg-[color:var(--color-primary-glow)] px-1.5 py-0.5 font-mono text-[10px] font-bold text-[color:var(--color-primary)]">{session.currentTool === "truepeoplesearch" ? "TPS" : "OC"}</span></td>
                        <td className={`${tableCellClass} font-mono text-xs text-[color:var(--color-text)]`}>{fmtTime(session.activeSeconds)}</td>
                        <td className={`${tableCellClass} text-xs text-[color:var(--color-text-3)]`}>{timeAgo(session.lastSeenAt)}</td>
                        <td className={tableCellClass}><span className={`rounded-full px-2 py-0.5 text-[10px] font-bold capitalize ${session.lastAction === "idle" ? "bg-white/6 text-[color:var(--color-text-3)]" : "bg-green-500/15 text-[color:var(--color-success)]"}`}>{session.lastAction || "idle"}</span></td>
                      </tr>
                    ))}
                    {(data?.recentSessions ?? []).length === 0 && <tr><td colSpan={5} className="px-4 py-8 text-center text-sm text-[color:var(--color-text-3)]">No sessions yet</td></tr>}
                  </tbody>
                </table>
              </div>
            </div>
            <div className={`${cardClass} overflow-hidden`}>
              <div className="border-b border-white/7 px-5 py-4"><h3 className="text-sm font-bold text-[color:var(--color-text)]">Top Users Today</h3></div>
              <div className="py-2">
                {(data?.topUsers ?? []).map((user: any, i: number) => (
                  <div key={user.userId} className="flex items-center gap-3 px-5 py-2.5 transition hover:bg-white/[0.02]">
                    <span className="w-5 text-center text-xs font-extrabold text-[color:var(--color-text-3)]">{i + 1}</span>
                    <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-[7px] bg-gradient-to-br from-[color:var(--color-primary)] to-[color:var(--color-accent)] text-[11px] font-extrabold text-white">{(user.displayName || user.email)[0].toUpperCase()}</div>
                    <div className="min-w-0 flex-1"><div className="text-sm font-semibold text-[color:var(--color-text)]">{user.displayName}</div><div className="text-[11px] text-[color:var(--color-text-3)]">{user.entriesTraversed} entries</div></div>
                    <div className="font-mono text-xs font-semibold text-[color:var(--color-primary)]">{fmtTime(user.activeSeconds)}</div>
                  </div>
                ))}
                {(data?.topUsers ?? []).length === 0 && <div className="px-4 py-8 text-center text-sm text-[color:var(--color-text-3)]">No activity today yet</div>}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
