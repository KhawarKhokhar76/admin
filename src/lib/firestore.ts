import { FieldValue, Timestamp } from "firebase-admin/firestore";
import { adminDb } from "./firebase-admin";

export type AdminUserRow = {
  id: string;
  uid: string;
  email: string;
  name: string;
  role: string;
  createdAt: string | null;
  lastLoginAt: string | null;
};

export type ExtensionUserRow = {
  id: string;
  uid: string;
  email: string;
  displayName: string;
  role: string;
  disabled: boolean;
  createdAt: string | null;
  lastSeenAt: string | null;
  todaySeconds?: number;
  todayEntries?: number;
};

export function toIso(value: any): string | null {
  if (!value) return null;
  if (typeof value === "string") return value;
  if (value instanceof Date) return value.toISOString();
  if (value instanceof Timestamp) return value.toDate().toISOString();
  if (typeof value.toDate === "function") return value.toDate().toISOString();
  return null;
}

export async function getAdminProfile(uid: string): Promise<Record<string, any> | null> {
  const snap = await adminDb().collection("adminUsers").doc(uid).get();
  return snap.exists ? { id: snap.id, ...(snap.data() || {}) } : null;
}

export async function setAdminProfile(uid: string, data: Record<string, any>) {
  await adminDb().collection("adminUsers").doc(uid).set({
    ...data,
    updatedAt: FieldValue.serverTimestamp(),
  }, { merge: true });
}

export async function setExtensionProfile(uid: string, data: Record<string, any>) {
  await adminDb().collection("extensionUsers").doc(uid).set({
    ...data,
    updatedAt: FieldValue.serverTimestamp(),
  }, { merge: true });
}

export async function listAdminUsers(search = ""): Promise<AdminUserRow[]> {
  const snap = await adminDb().collection("adminUsers").get();
  const rows = snap.docs.map((doc) => {
    const data = doc.data();
    return {
      id: doc.id,
      uid: doc.id,
      email: data.email || "",
      name: data.name || "",
      role: data.role || "admin",
      createdAt: toIso(data.createdAt),
      lastLoginAt: toIso(data.lastLoginAt),
    };
  });
  const q = search.trim().toLowerCase();
  return rows
    .filter((row) => !q || row.email.toLowerCase().includes(q) || row.name.toLowerCase().includes(q))
    .sort((a, b) => (b.createdAt || "").localeCompare(a.createdAt || ""));
}

export async function listExtensionUsers(search = "", todayKey?: string): Promise<ExtensionUserRow[]> {
  const [usersSnap, dailySnap] = await Promise.all([
    adminDb().collection("extensionUsers").get(),
    todayKey ? adminDb().collection(`aggregates_daily_${todayKey}`).get().catch(() => null) : Promise.resolve(null as any),
  ]);

  const todayMap = new Map<string, any>();
  if (dailySnap?.docs) {
    for (const doc of dailySnap.docs) {
      todayMap.set(doc.id, doc.data());
    }
  }

  const rows = usersSnap.docs.map((doc) => {
    const data = doc.data();
    const day = todayMap.get(doc.id) || {};
    return {
      id: doc.id,
      uid: doc.id,
      email: data.email || "",
      displayName: data.displayName || data.email || "",
      role: data.role || "user",
      disabled: !!data.disabled,
      createdAt: toIso(data.createdAt),
      lastSeenAt: toIso(data.lastSeenAt),
      todaySeconds: Number(day.activeSeconds || 0),
      todayEntries: Number(day.entriesTraversed || 0),
    };
  });

  const q = search.trim().toLowerCase();
  return rows
    .filter((row) => !q || row.email.toLowerCase().includes(q) || row.displayName.toLowerCase().includes(q))
    .sort((a, b) => (b.createdAt || "").localeCompare(a.createdAt || ""));
}
