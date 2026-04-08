import { getSessionFromCookies } from "@/lib/auth";
import DashboardClient from "./DashboardClient";

export default async function DashboardPage() {
  const session = await getSessionFromCookies();
  return <DashboardClient adminName={session?.name ?? ""} />;
}
