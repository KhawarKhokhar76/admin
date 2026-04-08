import { NextRequest, NextResponse } from "next/server";
import { getSessionFromRequest } from "@/lib/auth";
import { adminAuth, adminDb } from "@/lib/firebase-admin";
import { setAdminProfile, setExtensionProfile } from "@/lib/firestore";

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getSessionFromRequest(req);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const body = await req.json();
  const { type } = body;

  if (type === "admin") {
    if (session.role !== "superadmin") {
      return NextResponse.json({ error: "Insufficient permissions" }, { status: 403 });
    }
    const updates: any = {};
    if (body.email) updates.email = body.email;
    if (body.name) updates.displayName = body.name;
    if (body.password) updates.password = body.password;
    if (Object.keys(updates).length) await adminAuth().updateUser(id, updates);
    await setAdminProfile(id, {
      ...(body.email ? { email: body.email } : {}),
      ...(body.name ? { name: body.name } : {}),
      ...(body.role ? { role: body.role } : {}),
    });
    return NextResponse.json({ user: { id, uid: id, email: body.email, name: body.name, role: body.role } });
  }

  const updates: any = {};
  if (body.email) updates.email = body.email;
  if (body.displayName) updates.displayName = body.displayName;
  if (body.password) updates.password = body.password;
  if (body.disabled !== undefined) updates.disabled = !!body.disabled;
  if (Object.keys(updates).length) await adminAuth().updateUser(id, updates);
  await setExtensionProfile(id, {
    ...(body.email ? { email: body.email } : {}),
    ...(body.displayName ? { displayName: body.displayName } : {}),
    ...(body.role ? { role: body.role } : {}),
    ...(body.disabled !== undefined ? { disabled: !!body.disabled } : {}),
  });
  return NextResponse.json({ user: { id, uid: id, ...body } });
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getSessionFromRequest(req);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const { searchParams } = new URL(req.url);
  const type = searchParams.get("type") || "extension";

  if (type === "admin") {
    if (session.role !== "superadmin") {
      return NextResponse.json({ error: "Insufficient permissions" }, { status: 403 });
    }
    if (id === session.sub) {
      return NextResponse.json({ error: "Cannot delete yourself" }, { status: 400 });
    }
    await adminDb().collection("adminUsers").doc(id).delete();
  } else {
    await adminDb().collection("extensionUsers").doc(id).delete();
  }

  await adminAuth().deleteUser(id);
  return NextResponse.json({ ok: true });
}
