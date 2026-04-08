import { NextRequest, NextResponse } from "next/server";
import { getSessionFromRequest } from "@/lib/auth";
import { adminDb } from "@/lib/firebase-admin";
import { getBusinessDatePKT, getBusinessMonthKeyPKT } from "@/lib/time";
import { toIso } from "@/lib/firestore";

export async function GET(req: NextRequest) {
  const session = await getSessionFromRequest(req);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const today = getBusinessDatePKT();
  const monthKey = getBusinessMonthKeyPKT();
  const [usersSnap, dailySnap, monthlySnap, recentSnap] = await Promise.all([
    adminDb().collection("extensionUsers").get(),
    adminDb().collection(`aggregates_daily_${today}`).get(),
    adminDb().collection(`aggregates_monthly_${monthKey}`).get(),
    adminDb().collection("userSessions").orderBy("lastSeenAt", "desc").limit(8).get().catch(async () => adminDb().collection("userSessions").limit(8).get()),
  ]);

  const activeUsers = dailySnap.docs.map((d) => ({ id: d.id, ...d.data() }));
  const topUsers = [...activeUsers].sort((a: any, b: any) => Number(b.activeSeconds || 0) - Number(a.activeSeconds || 0)).slice(0, 5);
  const todayTotals = activeUsers.reduce((acc: any, row: any) => ({
    activeSeconds: acc.activeSeconds + Number(row.activeSeconds || 0),
    entriesTraversed: acc.entriesTraversed + Number(row.entriesTraversed || 0),
    numbersCopied: acc.numbersCopied + Number(row.numbersCopied || 0),
  }), { activeSeconds: 0, entriesTraversed: 0, numbersCopied: 0 });
  const monthTotals = monthlySnap.docs.reduce((acc: any, doc: any) => {
    const row = doc.data();
    acc.activeSeconds += Number(row.activeSeconds || 0);
    acc.entriesTraversed += Number(row.entriesTraversed || 0);
    acc.numbersCopied += Number(row.numbersCopied || 0);
    return acc;
  }, { activeSeconds: 0, entriesTraversed: 0, numbersCopied: 0 });

  const chartData = [] as any[];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setUTCDate(d.getUTCDate() - i);
    const key = getBusinessDatePKT(d);
    const snap = await adminDb().collection(`aggregates_daily_${key}`).get().catch(() => null);
    const totals = (snap?.docs || []).reduce((acc: any, doc: any) => {
      const row = doc.data();
      acc.activeSeconds += Number(row.activeSeconds || 0);
      acc.entriesTraversed += Number(row.entriesTraversed || 0);
      return acc;
    }, { activeSeconds: 0, entriesTraversed: 0 });
    chartData.push({ date: key.slice(5), activeHours: Math.round((totals.activeSeconds / 3600) * 10) / 10, entries: totals.entriesTraversed });
  }

  return NextResponse.json({
    stats: {
      totalUsers: usersSnap.docs.filter((d) => !d.data().disabled).length,
      activeUsersToday: activeUsers.length,
      todayActiveSeconds: todayTotals.activeSeconds,
      todayEntries: todayTotals.entriesTraversed,
      todayCopied: todayTotals.numbersCopied,
      monthActiveSeconds: monthTotals.activeSeconds,
      monthEntries: monthTotals.entriesTraversed,
    },
    recentSessions: recentSnap.docs.map((doc) => {
      const row: any = doc.data();
      return {
        id: doc.id,
        email: row.email,
        displayName: row.displayName,
        lastSeenAt: row.lastSeenAt || toIso(row.updatedAt),
        activeSeconds: Number(row.activeSeconds || 0),
        currentTool: row.currentTool || null,
        completionPct: Number(row.completionPct || 0),
        lastAction: row.lastAction || null,
      };
    }),
    topUsers,
    chartData,
  });
}
