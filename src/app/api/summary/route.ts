import { NextRequest, NextResponse } from "next/server";
import { getSessionFromRequest } from "@/lib/auth";
import { adminDb } from "@/lib/firebase-admin";
import { getBusinessDatePKT, getBusinessMonthKeyPKT, getBusinessWeekKeyPKT } from "@/lib/time";

export async function GET(req: NextRequest) {
  const session = await getSessionFromRequest(req);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const period = searchParams.get("period") || "daily";
  const userId = searchParams.get("userId") || "";
  const date = searchParams.get("date") || getBusinessDatePKT();
  const week = searchParams.get("week") || getBusinessWeekKeyPKT();
  const month = searchParams.get("month") || getBusinessMonthKeyPKT();
  const collection = period === "weekly" ? `aggregates_weekly_${week}` : period === "monthly" ? `aggregates_monthly_${month}` : `aggregates_daily_${date}`;
  const snap = await adminDb().collection(collection).get().catch(() => null);
  const rows = (snap?.docs || [])
    .map((doc) => ({ id: doc.id, userId: doc.id, ...doc.data(), periodKey: period === "weekly" ? week : period === "monthly" ? month : date }))
    .filter((row: any) => !userId || row.userId === userId)
    .sort((a: any, b: any) => Number(b.activeSeconds || 0) - Number(a.activeSeconds || 0));
  return NextResponse.json({ rows });
}
