"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

const navItems = [
  {
    href: "/dashboard",
    label: "Dashboard",
    icon: (
      <svg viewBox="0 0 20 20" fill="currentColor">
        <path d="M2 10a8 8 0 1116 0A8 8 0 012 10zm8-3a1 1 0 00-.867.5 1 1 0 11-1.731-1A3 3 0 0113 10a3 3 0 01-6 0 1 1 0 102 0 1 1 0 011-1 1 1 0 001-1z" />
      </svg>
    ),
  },
  {
    href: "/summary",
    label: "Summary",
    icon: (
      <svg viewBox="0 0 20 20" fill="currentColor">
        <path d="M2 11a1 1 0 011-1h2a1 1 0 011 1v5a1 1 0 01-1 1H3a1 1 0 01-1-1v-5zm6-4a1 1 0 011-1h2a1 1 0 011 1v9a1 1 0 01-1 1H9a1 1 0 01-1-1V7zm6-3a1 1 0 011-1h2a1 1 0 011 1v12a1 1 0 01-1 1h-2a1 1 0 01-1-1V4z" />
      </svg>
    ),
  },
  {
    href: "/users",
    label: "Users",
    icon: (
      <svg viewBox="0 0 20 20" fill="currentColor">
        <path d="M9 6a3 3 0 11-6 0 3 3 0 016 0zm8 0a3 3 0 11-6 0 3 3 0 016 0zM8.01 16.016c-.42.046-.828.156-1.225.317a1 1 0 00-.59.983l.013.144a1 1 0 001 .9h5.59a1 1 0 001-.9l.013-.144a1 1 0 00-.59-.983 6.003 6.003 0 00-5.211-.317zm6.99-.016a4 4 0 00-4-4H6a4 4 0 00-4 4v1a2 2 0 002 2h12a2 2 0 002-2v-1z" />
      </svg>
    ),
  },
];

export default function Sidebar({ user }: { user: { name: string; email: string; role: string } }) {
  const pathname = usePathname();
  const router = useRouter();

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  function initials(name: string) {
    return name
      .split(" ")
      .map((word) => word[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  }

  return (
    <aside className="sticky top-0 flex h-screen w-60 shrink-0 flex-col overflow-y-auto border-r border-white/7 bg-[color:var(--color-surface)] px-3 py-5 max-md:h-auto max-md:w-full max-md:border-b max-md:border-r-0">
      <div className="mb-4 flex items-center gap-3 border-b border-white/7 px-2 pb-5">
        <svg width="28" height="28" viewBox="0 0 36 36" fill="none">
          <rect width="36" height="36" rx="9" fill="url(#sl)" />
          <path d="M10 26L18 10L26 26" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M13 21H23" stroke="white" strokeWidth="2.5" strokeLinecap="round" />
          <defs>
            <linearGradient id="sl" x1="0" y1="0" x2="36" y2="36" gradientUnits="userSpaceOnUse">
              <stop stopColor="#3b82f6" />
              <stop offset="1" stopColor="#7c3aed" />
            </linearGradient>
          </defs>
        </svg>
        <div className="flex flex-col">
          <span className="text-sm font-extrabold tracking-[-0.02em] text-[color:var(--color-text)]">Lead Mining</span>
          <span className="text-[10px] font-medium text-[color:var(--color-text-3)]">Admin Panel</span>
        </div>
      </div>

      <nav className="flex flex-1 flex-col gap-0.5">
        <div className="mb-1 px-2 text-[10px] font-bold uppercase tracking-[0.1em] text-[color:var(--color-text-3)]">Navigation</div>
        {navItems.map((item) => {
          const active = pathname === item.href || (item.href !== "/dashboard" && pathname.startsWith(item.href));
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-2.5 rounded-lg px-2.5 py-2.5 text-sm font-medium transition ${
                active
                  ? "bg-[color:var(--color-primary-glow)] text-[color:var(--color-primary)]"
                  : "text-[color:var(--color-text-2)] hover:bg-white/5 hover:text-[color:var(--color-text)]"
              }`}
            >
              <span className="h-4 w-4 shrink-0">{item.icon}</span>
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="mt-4 flex items-center gap-2 border-t border-white/7 pt-3">
        <div className="flex min-w-0 flex-1 items-center gap-2">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-[color:var(--color-primary)] to-[color:var(--color-accent)] text-xs font-extrabold text-white">
            {initials(user.name)}
          </div>
          <div className="flex min-w-0 flex-col">
            <span className="truncate text-xs font-semibold text-[color:var(--color-text)]">{user.name}</span>
            <span className="text-[10px] capitalize text-[color:var(--color-text-3)]">{user.role}</span>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-white/7 text-[color:var(--color-text-3)] transition hover:border-red-500/40 hover:bg-red-500/10 hover:text-[color:var(--color-danger)]"
          title="Sign out"
        >
          <svg viewBox="0 0 20 20" fill="currentColor" width="16" height="16">
            <path
              fillRule="evenodd"
              d="M3 3a1 1 0 00-1 1v12a1 1 0 001 1h7a1 1 0 110 2H3a3 3 0 01-3-3V4a3 3 0 013-3h7a1 1 0 010 2H3zm13.293 4.293a1 1 0 011.414 1.414L15.414 11H9a1 1 0 110-2h6.414l-2.707-2.707a1 1 0 010-1.414z"
              clipRule="evenodd"
            />
          </svg>
        </button>
      </div>
    </aside>
  );
}
