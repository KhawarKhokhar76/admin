import { NextRequest, NextResponse } from "next/server";
import { FieldValue } from "firebase-admin/firestore";
import { adminDb } from "@/lib/firebase-admin";
import { setExtensionProfile } from "@/lib/firestore";
import { getBusinessDatePKT, getBusinessMonthKeyPKT, getBusinessWeekKeyPKT } from "@/lib/time";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      uid, email, displayName, sessionId,
      activeSeconds = 0, entriesTraversed = 0, numbersCopied = 0,
      skippedRows = 0, duplicatesSkipped = 0, failedLookups = 0,
      sheetsLoaded = 0, sheetsExported = 0,
      currentTool, currentSheetName, sheetTotalRows = 0,
      sheetProcessedRows = 0, completionPct = 0, lastAction,
      extensionVersion, startedAt, lastActivityAt, businessDate,
    } = body;

    if (!uid || !email) {
      return NextResponse.json({ error: "uid and email required" }, { status: 400 });
    }

    const activityTs = lastActivityAt ? new Date(lastActivityAt) : new Date();
    const dayKey = businessDate || getBusinessDatePKT(activityTs);
    const weekKey = getBusinessWeekKeyPKT(activityTs);
    const monthKey = getBusinessMonthKeyPKT(activityTs);

    await setExtensionProfile(uid, {
      uid,
      email,
      displayName: displayName || email,
      disabled: false,
      lastSeenAt: new Date().toISOString(),
      currentTool: currentTool || null,
      completionPct: Number(completionPct || 0),
      lastAction: lastAction || null,
      businessDate: dayKey,
      createdAt: FieldValue.serverTimestamp(),
    });

    const payload = {
      uid,
      email,
      displayName: displayName || email,
      activeSeconds: Number(activeSeconds || 0),
      entriesTraversed: Number(entriesTraversed || 0),
      numbersCopied: Number(numbersCopied || 0),
      skippedRows: Number(skippedRows || 0),
      duplicatesSkipped: Number(duplicatesSkipped || 0),
      failedLookups: Number(failedLookups || 0),
      sheetsLoaded: Number(sheetsLoaded || 0),
      sheetsExported: Number(sheetsExported || 0),
      currentTool: currentTool || null,
      currentSheetName: currentSheetName || null,
      sheetTotalRows: Number(sheetTotalRows || 0),
      sheetProcessedRows: Number(sheetProcessedRows || 0),
      completionPct: Number(completionPct || 0),
      lastAction: lastAction || null,
      extensionVersion: extensionVersion || null,
      lastSeenAt: new Date().toISOString(),
      lastActivityAt: activityTs.toISOString(),
      startedAt: startedAt ? new Date(startedAt).toISOString() : null,
      businessDate: dayKey,
      weekKey,
      monthKey,
      updatedAt: FieldValue.serverTimestamp(),
    };

    const batch = adminDb().batch();
    batch.set(adminDb().collection(`aggregates_daily_${dayKey}`).doc(uid), payload, { merge: true });
    batch.set(adminDb().collection(`aggregates_weekly_${weekKey}`).doc(uid), payload, { merge: true });
    batch.set(adminDb().collection(`aggregates_monthly_${monthKey}`).doc(uid), payload, { merge: true });
    if (sessionId) batch.set(adminDb().collection("userSessions").doc(sessionId), { ...payload, sessionId }, { merge: true });
    await batch.commit();

    return NextResponse.json({ ok: true, businessDate: dayKey });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Internal error" }, { status: 500 });
  }
}
