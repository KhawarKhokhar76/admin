"use client";

import { useEffect, useMemo, useState } from "react";

type Tab = "extension" | "admin";
type User = any;

const emptyForm = { email: "", name: "", displayName: "", password: "", role: "user", disabled: false };
const panelClass = "rounded-2xl border border-white/7 bg-[color:var(--color-surface)]";
const thClass = "bg-[color:var(--color-bg)] px-4 py-2.5 text-left text-[11px] font-bold uppercase tracking-[0.06em] text-[color:var(--color-text-3)]";
const tdClass = "border-b border-white/7 px-4 py-3 align-middle";
const inputClass = "w-full rounded-[9px] border border-white/7 bg-[color:var(--color-bg)] px-3.5 py-2.5 text-sm text-[color:var(--color-text)] outline-none transition focus:border-[color:var(--color-primary)] focus:ring-3 focus:ring-[color:var(--color-primary-glow)]";

export default function UsersClient() {
  const [tab, setTab] = useState<Tab>("extension");
  const [users, setUsers] = useState<User[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<User | null>(null);
  const [form, setForm] = useState<any>(emptyForm);
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState<string | null>(null);
  const [toggling, setToggling] = useState<string | null>(null);

  const title = useMemo(() => editing ? `Edit ${tab === "admin" ? "Admin" : "Extension User"}` : `Add ${tab === "admin" ? "Admin" : "Extension User"}`, [editing, tab]);

  async function loadUsers(nextSearch = search, nextTab = tab) {
    setLoading(true);
    try {
      const res = await fetch(`/api/users?type=${nextTab}&search=${encodeURIComponent(nextSearch)}`);
      const data = await res.json();
      setUsers(data.users || []);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadUsers();
  }, [tab]);

  function openCreate() {
    setEditing(null);
    setForm(tab === "admin" ? { ...emptyForm, role: "admin" } : { ...emptyForm, role: "user" });
    setFormError("");
    setShowModal(true);
  }

  function openEdit(user: User) {
    setEditing(user);
    setForm(tab === "admin"
      ? { email: user.email || "", name: user.name || "", password: "", role: user.role || "admin" }
      : { email: user.email || "", displayName: user.displayName || "", password: "", role: user.role || "user", disabled: !!user.disabled });
    setFormError("");
    setShowModal(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setFormError("");
    try {
      const payload: any = { type: tab, ...form };
      if (tab === "admin") {
        if (!payload.email || !payload.name || (!editing && !payload.password)) throw new Error("Email, name, and password are required.");
      } else {
        if (!payload.email || !payload.displayName || (!editing && !payload.password)) throw new Error("Email, display name, and password are required.");
      }
      const res = await fetch(editing ? `/api/users/${editing.id}` : "/api/users", {
        method: editing ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Save failed");
      setShowModal(false);
      await loadUsers();
    } catch (err: any) {
      setFormError(err.message || "Save failed");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Delete this user?")) return;
    setDeleting(id);
    try {
      const res = await fetch(`/api/users/${id}?type=${tab}`, { method: "DELETE" });
      if (res.ok) await loadUsers();
    } finally {
      setDeleting(null);
    }
  }

  async function handleToggle(id: string, disabled: boolean) {
    setToggling(id);
    try {
      const res = await fetch(`/api/users/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: "extension", disabled: !disabled }),
      });
      if (res.ok) await loadUsers();
    } finally {
      setToggling(null);
    }
  }

  return (
    <div className="flex w-full max-w-none flex-col gap-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-3xl font-extrabold tracking-[-0.03em] text-[color:var(--color-text)]">User Management</h1>
          <p className="mt-1 text-sm text-[color:var(--color-text-2)]">Firebase Auth + Firestore powered admin and extension users.</p>
        </div>
        <button className="self-start rounded-[9px] bg-[color:var(--color-primary)] px-4.5 py-2.5 text-sm font-bold text-white shadow-[0_4px_16px_rgba(59,130,246,0.3)] transition hover:-translate-y-px hover:bg-[color:var(--color-primary-dark)]" onClick={openCreate}>Add {tab === "admin" ? "Admin" : "User"}</button>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex gap-0.5 rounded-[10px] border border-white/7 bg-[color:var(--color-surface)] p-1">
          <button className={`rounded-[7px] px-4 py-2 text-sm font-semibold transition ${tab === "extension" ? "bg-[color:var(--color-primary)] text-white" : "text-[color:var(--color-text-2)] hover:text-[color:var(--color-text)]"}`} onClick={() => setTab("extension")}>Extension Users</button>
          <button className={`rounded-[7px] px-4 py-2 text-sm font-semibold transition ${tab === "admin" ? "bg-[color:var(--color-primary)] text-white" : "text-[color:var(--color-text-2)] hover:text-[color:var(--color-text)]"}`} onClick={() => setTab("admin")}>Admin Users</button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by name or email" className="w-[260px] max-w-full rounded-[9px] border border-white/7 bg-[color:var(--color-surface)] px-3.5 py-2.5 text-sm text-[color:var(--color-text)] outline-none transition placeholder:text-[color:var(--color-text-3)] focus:border-[color:var(--color-primary)]" />
          <button className="rounded-[9px] border border-white/12 bg-[color:var(--color-surface)] px-3.5 py-2.5 text-sm font-semibold text-[color:var(--color-text-2)] transition hover:border-[color:var(--color-primary)] hover:text-[color:var(--color-text)]" onClick={() => loadUsers(search, tab)}>Search</button>
        </div>
      </div>

      <div className={`${panelClass} overflow-hidden`}>
        {loading ? (
          <div className="px-6 py-14 text-center text-sm text-[color:var(--color-text-3)]">Loading...</div>
        ) : tab === "extension" ? (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead><tr><th className={thClass}>User</th><th className={thClass}>Role</th><th className={thClass}>Status</th><th className={thClass}>Today</th><th className={thClass}>Last Seen</th><th className={thClass}>Actions</th></tr></thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id} className={`transition hover:bg-white/[0.015] ${u.disabled ? "opacity-50" : ""}`}>
                    <td className={tdClass}><div className="flex items-center gap-2.5"><div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-[color:var(--color-primary)] to-[color:var(--color-accent)] text-sm font-extrabold text-white">{(u.displayName || u.email || "?")[0]?.toUpperCase()}</div><div><div className="text-sm font-semibold text-[color:var(--color-text)]">{u.displayName}</div><div className="text-[11px] text-[color:var(--color-text-3)]">{u.email}</div></div></div></td>
                    <td className={tdClass}><span className={`rounded-full px-2.5 py-1 text-[11px] font-bold capitalize ${u.role === "admin" ? "bg-[color:var(--color-primary-glow)] text-[color:var(--color-primary)]" : "bg-white/6 text-[color:var(--color-text-2)]"}`}>{u.role}</span></td>
                    <td className={tdClass}><span className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${u.disabled ? "bg-red-500/15 text-[color:var(--color-danger)]" : "bg-green-500/15 text-[color:var(--color-success)]"}`}>{u.disabled ? "Disabled" : "Active"}</span></td>
                    <td className={`${tdClass} text-sm text-[color:var(--color-text)]`}>{u.todayEntries || 0} entries · {Math.round((u.todaySeconds || 0) / 60)}m</td>
                    <td className={`${tdClass} text-sm text-[color:var(--color-text-2)]`}>{u.lastSeenAt ? new Date(u.lastSeenAt).toLocaleString() : "Never"}</td>
                    <td className={tdClass}><div className="flex flex-wrap gap-1.5"><button className="rounded-md border border-white/7 px-2.5 py-1.5 text-[11px] font-bold text-[color:var(--color-text-2)] transition hover:border-white/15 hover:text-[color:var(--color-text)]" onClick={() => openEdit(u)}>Edit</button><button className={`rounded-md border px-2.5 py-1.5 text-[11px] font-bold transition ${u.disabled ? "border-green-500/30 bg-green-500/6 text-[color:var(--color-success)] hover:bg-green-500/12" : "border-amber-500/30 bg-amber-500/6 text-[color:var(--color-warning)] hover:bg-amber-500/12"}`} onClick={() => handleToggle(u.id, !!u.disabled)}>{toggling === u.id ? "..." : u.disabled ? "Enable" : "Disable"}</button><button className="rounded-md border border-red-500/30 bg-red-500/6 px-2.5 py-1.5 text-[11px] font-bold text-[color:var(--color-danger)] transition hover:bg-red-500/12" onClick={() => handleDelete(u.id)}>{deleting === u.id ? "..." : "Delete"}</button></div></td>
                  </tr>
                ))}
                {users.length === 0 && <tr><td colSpan={6} className="px-4 py-12 text-center text-sm text-[color:var(--color-text-3)]">No extension users found.</td></tr>}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead><tr><th className={thClass}>Admin</th><th className={thClass}>Role</th><th className={thClass}>Created</th><th className={thClass}>Last Login</th><th className={thClass}>Actions</th></tr></thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id} className="transition hover:bg-white/[0.015]">
                    <td className={tdClass}><div className="flex items-center gap-2.5"><div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-[color:var(--color-primary)] to-[color:var(--color-accent)] text-sm font-extrabold text-white">{(u.name || u.email || "?")[0]?.toUpperCase()}</div><div><div className="text-sm font-semibold text-[color:var(--color-text)]">{u.name}</div><div className="text-[11px] text-[color:var(--color-text-3)]">{u.email}</div></div></div></td>
                    <td className={tdClass}><span className={`rounded-full px-2.5 py-1 text-[11px] font-bold capitalize ${u.role === "superadmin" ? "bg-amber-500/15 text-[color:var(--color-warning)]" : "bg-[color:var(--color-primary-glow)] text-[color:var(--color-primary)]"}`}>{u.role}</span></td>
                    <td className={`${tdClass} text-sm text-[color:var(--color-text)]`}>{u.createdAt ? new Date(u.createdAt).toLocaleDateString() : "-"}</td>
                    <td className={`${tdClass} text-sm text-[color:var(--color-text-2)]`}>{u.lastLoginAt ? new Date(u.lastLoginAt).toLocaleString() : "Never"}</td>
                    <td className={tdClass}><div className="flex flex-wrap gap-1.5"><button className="rounded-md border border-white/7 px-2.5 py-1.5 text-[11px] font-bold text-[color:var(--color-text-2)] transition hover:border-white/15 hover:text-[color:var(--color-text)]" onClick={() => openEdit(u)}>Edit</button><button className="rounded-md border border-red-500/30 bg-red-500/6 px-2.5 py-1.5 text-[11px] font-bold text-[color:var(--color-danger)] transition hover:bg-red-500/12" onClick={() => handleDelete(u.id)}>{deleting === u.id ? "..." : "Delete"}</button></div></td>
                  </tr>
                ))}
                {users.length === 0 && <tr><td colSpan={5} className="px-4 py-12 text-center text-sm text-[color:var(--color-text-3)]">No admin users found.</td></tr>}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showModal && (
        <div className="fixed inset-0 z-100 flex items-center justify-center bg-black/70 p-6 backdrop-blur-sm" onClick={(e) => e.target === e.currentTarget && setShowModal(false)}>
          <div className="w-full max-w-[440px] rounded-2xl border border-white/12 bg-[color:var(--color-surface)] shadow-[0_24px_80px_rgba(0,0,0,0.6)]">
            <div className="flex items-center justify-between border-b border-white/7 px-6 py-5"><h2 className="text-base font-extrabold text-[color:var(--color-text)]">{title}</h2><button className="rounded-md px-2 py-1 text-xl leading-none text-[color:var(--color-text-3)] transition hover:text-[color:var(--color-text)]" onClick={() => setShowModal(false)}>x</button></div>
            <form onSubmit={handleSubmit} className="flex flex-col gap-4 p-6">
              <div className="flex flex-col gap-1.5"><label className="text-[11px] font-bold uppercase tracking-[0.06em] text-[color:var(--color-text-2)]">Email</label><input className={inputClass} type="email" value={form.email || ""} onChange={(e) => setForm((f: any) => ({ ...f, email: e.target.value }))} required /></div>
              {tab === "admin" ? <>
                <div className="flex flex-col gap-1.5"><label className="text-[11px] font-bold uppercase tracking-[0.06em] text-[color:var(--color-text-2)]">Name</label><input className={inputClass} type="text" value={form.name || ""} onChange={(e) => setForm((f: any) => ({ ...f, name: e.target.value }))} required /></div>
                <div className="flex flex-col gap-1.5"><label className="text-[11px] font-bold uppercase tracking-[0.06em] text-[color:var(--color-text-2)]">{editing ? "New Password (optional)" : "Password"}</label><input className={inputClass} type="password" value={form.password || ""} minLength={8} onChange={(e) => setForm((f: any) => ({ ...f, password: e.target.value }))} required={!editing} /></div>
                <div className="flex flex-col gap-1.5"><label className="text-[11px] font-bold uppercase tracking-[0.06em] text-[color:var(--color-text-2)]">Role</label><select className={inputClass} value={form.role || "admin"} onChange={(e) => setForm((f: any) => ({ ...f, role: e.target.value }))}><option value="admin">Admin</option><option value="superadmin">Super Admin</option></select></div>
              </> : <>
                <div className="flex flex-col gap-1.5"><label className="text-[11px] font-bold uppercase tracking-[0.06em] text-[color:var(--color-text-2)]">Display Name</label><input className={inputClass} type="text" value={form.displayName || ""} onChange={(e) => setForm((f: any) => ({ ...f, displayName: e.target.value }))} required /></div>
                <div className="flex flex-col gap-1.5"><label className="text-[11px] font-bold uppercase tracking-[0.06em] text-[color:var(--color-text-2)]">{editing ? "New Password (optional)" : "Password"}</label><input className={inputClass} type="password" value={form.password || ""} minLength={8} onChange={(e) => setForm((f: any) => ({ ...f, password: e.target.value }))} required={!editing} /></div>
                <div className="flex flex-col gap-1.5"><label className="text-[11px] font-bold uppercase tracking-[0.06em] text-[color:var(--color-text-2)]">Role</label><select className={inputClass} value={form.role || "user"} onChange={(e) => setForm((f: any) => ({ ...f, role: e.target.value }))}><option value="user">User</option><option value="admin">Admin</option></select></div>
                <label className="flex items-center gap-2 text-sm text-[color:var(--color-text-2)]"><input type="checkbox" checked={!!form.disabled} onChange={(e) => setForm((f: any) => ({ ...f, disabled: e.target.checked }))} />Disabled</label>
              </>}
              {formError && <div className="rounded-lg border border-red-500/30 bg-red-500/10 px-3.5 py-2.5 text-sm text-red-300">{formError}</div>}
              <div className="flex gap-2.5 pt-1"><button type="button" className="flex-1 rounded-[9px] border border-white/12 px-3 py-2.5 text-sm font-semibold text-[color:var(--color-text-2)] transition hover:text-[color:var(--color-text)]" onClick={() => setShowModal(false)}>Cancel</button><button type="submit" className="flex-1 rounded-[9px] bg-[color:var(--color-primary)] px-3 py-2.5 text-sm font-bold text-white transition hover:bg-[color:var(--color-primary-dark)] disabled:cursor-not-allowed disabled:opacity-60" disabled={saving}>{saving ? "Saving..." : editing ? "Update" : "Create"}</button></div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
