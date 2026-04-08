"use client";

import { useCallback, useEffect, useState } from "react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

function fmtTime(s: number) {
  if (!s) return "0m";
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  return h > 0 ? `${h}h ${m}m` : `${m}m`;
}

type Period = "daily" | "weekly" | "monthly";

function getWeekKey(ts = Date.now()) {
  const d = new Date(ts);
  const utc = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
  const day = utc.getUTCDay() || 7;
  utc.setUTCDate(utc.getUTCDate() + 4 - day);
  const yearStart = new Date(Date.UTC(utc.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil((((utc.getTime() - yearStart.getTime()) / 86400000) + 1) / 7);
  return `${utc.getUTCFullYear()}-W${String(weekNo).padStart(2, "0")}`;
}

const panelClass = "rounded-2xl border border-white/7 bg-[color:var(--color-surface)]";
const controlClass = "rounded-[9px] border border-white/7 bg-[color:var(--color-surface)] px-3 py-2 text-sm text-[color:var(--color-text)] outline-none transition focus:border-[color:var(--color-primary)]";
const thClass = "bg-[color:var(--color-bg)] px-4 py-2.5 text-left text-[11px] font-bold uppercase tracking-[0.06em] text-[color:var(--color-text-3)]";
const tdClass = "border-b border-white/7 px-4 py-3 align-middle";

export default function SummaryClient() {
  const [period, setPeriod] = useState<Period>("daily");
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [week, setWeek] = useState(getWeekKey());
  const [month, setMonth] = useState(new Date().toISOString().slice(0, 7));
  const [rows, setRows] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [userId, setUserId] = useState("");
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams({ period });
    if (period === "daily") params.set("date", date);
    else if (period === "weekly") params.set("week", week);
    else params.set("month", month);
    if (userId) params.set("userId", userId);
    const res = await fetch(`/api/summary?${params}`);
    if (res.ok) {
      const d = await res.json();
      setRows(d.rows);
    }
    setLoading(false);
  }, [period, date, week, month, userId]);

  useEffect(() => {
    fetch("/api/users?type=extension").then((r) => r.json()).then((d) => setUsers(d.users || []));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const totals = rows.reduce((acc, r) => ({
    activeSeconds: acc.activeSeconds + r.activeSeconds,
    entriesTraversed: acc.entriesTraversed + r.entriesTraversed,
    numbersCopied: acc.numbersCopied + r.numbersCopied,
    duplicatesSkipped: acc.duplicatesSkipped + r.duplicatesSkipped,
    failedLookups: acc.failedLookups + r.failedLookups,
  }), { activeSeconds: 0, entriesTraversed: 0, numbersCopied: 0, duplicatesSkipped: 0, failedLookups: 0 });

  const chartData = rows.slice(0, 10).map((r) => ({
    name: r.displayName?.split(" ")[0] || r.email.split("@")[0],
    hours: Math.round((r.activeSeconds / 3600) * 10) / 10,
    entries: r.entriesTraversed,
  }));

  return (
    <div className="flex max-w-full flex-col gap-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-3xl font-extrabold tracking-[-0.03em] text-[color:var(--color-text)]">Activity Summary</h1>
          <p className="mt-1 text-sm text-[color:var(--color-text-2)]">Daily summaries use one Pakistan business day: 6:00 AM to next 6:00 AM</p>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex gap-0.5 rounded-[10px] border border-white/7 bg-[color:var(--color-surface)] p-1">
          {(["daily", "weekly", "monthly"] as Period[]).map((p) => (
            <button key={p} className={`rounded-[7px] px-4 py-2 text-sm font-semibold transition ${period === p ? "bg-[color:var(--color-primary)] text-white" : "text-[color:var(--color-text-2)] hover:text-[color:var(--color-text)]"}`} onClick={() => setPeriod(p)}>
              {p.charAt(0).toUpperCase() + p.slice(1)}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {period === "daily" && <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className={controlClass} />}
          {period === "weekly" && <input type="week" value={week.replace("W", "W")} onChange={(e) => setWeek(e.target.value)} className={controlClass} />}
          {period === "monthly" && <input type="month" value={month} onChange={(e) => setMonth(e.target.value)} className={controlClass} />}
          <select value={userId} onChange={(e) => setUserId(e.target.value)} className={`${controlClass} min-w-[220px]`}>
            <option value="">All Users</option>
            {users.map((u) => <option key={u.id} value={u.id}>{u.displayName} ({u.email})</option>)}
          </select>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-5">
        {[
          { label: "Total Active Time", value: fmtTime(totals.activeSeconds), color: "var(--color-primary)" },
          { label: "Entries Traversed", value: totals.entriesTraversed.toLocaleString(), color: "var(--color-success)" },
          { label: "Numbers Copied", value: totals.numbersCopied.toLocaleString(), color: "var(--color-info)" },
          { label: "Duplicates Skipped", value: totals.duplicatesSkipped.toLocaleString(), color: "var(--color-warning)" },
          { label: "Failed Lookups", value: totals.failedLookups.toLocaleString(), color: "var(--color-danger)" },
        ].map((item) => (
          <div key={item.label} className={`${panelClass} p-[18px]`}>
            <div className="text-[24px] leading-none font-extrabold tracking-[-0.03em]" style={{ color: item.color }}>{item.value}</div>
            <div className="mt-1.5 text-[11px] font-semibold uppercase tracking-[0.05em] text-[color:var(--color-text-2)]">{item.label}</div>
          </div>
        ))}
      </div>

      {rows.length > 1 && (
        <div className={`${panelClass} p-5`}>
          <div className="mb-4"><h3 className="text-sm font-bold text-[color:var(--color-text)]">Active Hours by User</h3></div>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={chartData} margin={{ top: 4, right: 4, bottom: 0, left: -20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
              <XAxis dataKey="name" tick={{ fill: "#475569", fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: "#475569", fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ background: "#0d1422", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 8, color: "#f1f5f9", fontSize: 12 }} />
              <Bar dataKey="hours" fill="#3b82f6" radius={[4, 4, 0, 0]} name="Hours" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      <div className={`${panelClass} overflow-hidden`}>
        {loading ? (
          <div className="flex items-center justify-center gap-3 px-6 py-16 text-[color:var(--color-text-2)]"><div className="h-[18px] w-[18px] animate-spin rounded-full border-2 border-white/10 border-t-[color:var(--color-primary)]" /><span>Loading summary...</span></div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead><tr><th className={thClass}>#</th><th className={thClass}>User</th><th className={thClass}>Active Time</th><th className={thClass}>Entries</th><th className={thClass}>Copied</th><th className={thClass}>Dups Skipped</th><th className={thClass}>Failed</th><th className={thClass}>Sheets Loaded</th></tr></thead>
              <tbody>
                {rows.map((r, i) => (
                  <tr key={r.id} className="transition hover:bg-white/[0.015]">
                    <td className={`${tdClass} w-8 text-sm font-extrabold text-[color:var(--color-text-3)]`}>{i + 1}</td>
                    <td className={tdClass}><div className="flex items-center gap-2.5"><div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-[color:var(--color-primary)] to-[color:var(--color-accent)] text-sm font-extrabold text-white">{(r.displayName || r.email)[0].toUpperCase()}</div><div><div className="text-sm font-semibold text-[color:var(--color-text)]">{r.displayName}</div><div className="text-[11px] text-[color:var(--color-text-3)]">{r.email}</div></div></div></td>
                    <td className={tdClass}><div className="flex min-w-[100px] flex-col gap-1"><span className="font-mono text-sm font-semibold text-[color:var(--color-primary)]">{fmtTime(r.activeSeconds)}</span><div className="h-[3px] overflow-hidden rounded bg-white/6"><div className="h-full rounded bg-gradient-to-r from-[color:var(--color-primary)] to-[color:var(--color-accent)] transition-[width] duration-500 ease-out" style={{ width: `${Math.min(100, (r.activeSeconds / Math.max((totals.activeSeconds / rows.length) * 2, 1)) * 100)}%` }} /></div></div></td>
                    <td className={`${tdClass} font-mono text-sm text-[color:var(--color-text)]`}>{r.entriesTraversed.toLocaleString()}</td>
                    <td className={`${tdClass} font-mono text-sm text-[color:var(--color-text)]`}>{r.numbersCopied.toLocaleString()}</td>
                    <td className={`${tdClass} font-mono text-sm text-[color:var(--color-text)]`}>{r.duplicatesSkipped.toLocaleString()}</td>
                    <td className={`${tdClass} font-mono text-sm ${r.failedLookups > 0 ? "text-[color:var(--color-danger)]" : "text-[color:var(--color-text)]"}`}>{r.failedLookups}</td>
                    <td className={`${tdClass} font-mono text-sm text-[color:var(--color-text)]`}>{r.sheetsLoaded}</td>
                  </tr>
                ))}
                {rows.length === 0 && <tr><td colSpan={8} className="px-4 py-12 text-center text-sm text-[color:var(--color-text-3)]">No activity data for this period</td></tr>}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
