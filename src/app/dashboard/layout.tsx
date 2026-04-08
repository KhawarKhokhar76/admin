import { redirect } from "next/navigation";
import { getSessionFromCookies } from "@/lib/auth";
import Sidebar from "@/components/layout/Sidebar";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await getSessionFromCookies();
  if (!session) redirect("/login");

  return (
    <div className="flex min-h-screen bg-[color:var(--color-bg)] max-md:flex-col">
      <Sidebar user={{ name: session.name, email: session.email, role: session.role }} />
      <main className="flex-1 overflow-x-hidden overflow-y-auto bg-[color:var(--color-bg)] p-4 md:p-8">{children}</main>
    </div>
  );
}
