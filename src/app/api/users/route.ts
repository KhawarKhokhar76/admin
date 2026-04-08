import { NextRequest, NextResponse } from "next/server";
import { FieldValue } from "firebase-admin/firestore";
import { getSessionFromRequest } from "@/lib/auth";
import { adminAuth, adminDb } from "@/lib/firebase-admin";
import { listAdminUsers, listExtensionUsers, setAdminProfile, setExtensionProfile } from "@/lib/firestore";
import { getBusinessDatePKT } from "@/lib/time";

export async function GET(req: NextRequest) {
  const session = await getSessionFromRequest(req);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const type = searchParams.get("type") || "extension";
  const search = searchParams.get("search") || "";

  const users = type === "admin"
    ? await listAdminUsers(search)
    : await listExtensionUsers(search, getBusinessDatePKT());

  return NextResponse.json({ users });
}

export async function POST(req: NextRequest) {
  const session = await getSessionFromRequest(req);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const { type } = body;

  if (type === "admin") {
    if (session.role !== "superadmin") {
      return NextResponse.json({ error: "Insufficient permissions" }, { status: 403 });
    }
    const { email, name, password, role } = body;
    if (!email || !name || !password) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }
    const created = await adminAuth().createUser({
      email,
      password,
      displayName: name,
      emailVerified: true,
    });
    await setAdminProfile(created.uid, {
      email,
      name,
      role: role || "admin",
      createdAt: FieldValue.serverTimestamp(),
      lastLoginAt: null,
    });
    return NextResponse.json({ user: { id: created.uid, uid: created.uid, email, name, role: role || "admin" } }, { status: 201 });
  }

  const { email, displayName, password, role, disabled } = body;
  if (!email || !displayName || !password) {
    return NextResponse.json({ error: "Email, display name, and password are required" }, { status: 400 });
  }

  const created = await adminAuth().createUser({
    email,
    password,
    displayName,
    disabled: !!disabled,
    emailVerified: true,
  });
  await setExtensionProfile(created.uid, {
    uid: created.uid,
    email,
    displayName,
    role: role || "user",
    disabled: !!disabled,
    createdAt: FieldValue.serverTimestamp(),
    lastSeenAt: null,
  });

  return NextResponse.json({
    user: { id: created.uid, uid: created.uid, email, displayName, role: role || "user", disabled: !!disabled },
  }, { status: 201 });
}
