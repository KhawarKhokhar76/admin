import { NextRequest, NextResponse } from "next/server";
import { cookieOptions, signToken } from "@/lib/auth";
import { signInWithFirebase } from "@/lib/firebase-client";
import { getAdminProfile, setAdminProfile } from "@/lib/firestore";

export async function POST(req: NextRequest) {
  try {
    const { email, password } = await req.json();
    if (!email || !password) {
      return NextResponse.json({ error: "Email and password required" }, { status: 400 });
    }

    const authUser = await signInWithFirebase(email, password);
    const profile = await getAdminProfile(authUser.localId);
    if (!profile || !["admin", "superadmin"].includes(profile.role || "")) {
      return NextResponse.json({ error: "Admin access not configured for this account" }, { status: 403 });
    }

    await setAdminProfile(authUser.localId, {
      email: authUser.email,
      name: profile.name || authUser.displayName || authUser.email,
      role: profile.role || "admin",
      lastLoginAt: new Date().toISOString(),
    });

    const token = await signToken({
      sub: authUser.localId,
      email: authUser.email,
      name: profile.name || authUser.displayName || authUser.email,
      role: profile.role || "admin",
    });

    const { name, options } = cookieOptions();
    const res = NextResponse.json({
      ok: true,
      user: {
        id: authUser.localId,
        email: authUser.email,
        name: profile.name || authUser.displayName || authUser.email,
        role: profile.role || "admin",
      },
    });
    res.cookies.set(name, token, options);
    return res;
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || "Login failed" }, { status: 401 });
  }
}
