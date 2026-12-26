import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { setAdminSession } from "@/lib/adminAuth";
import { auth } from "@/lib/auth";

function getCanonicalOrigin(request: Request): string {
  const configured =
    process.env.BETTER_AUTH_URL || process.env.NEXT_PUBLIC_SITE_URL;
  if (configured) {
    try {
      return new URL(configured).origin;
    } catch {
      // ignore malformed env
    }
  }
  return new URL(request.url).origin;
}

function timingSafeEquals(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export async function GET(request: Request) {
  const cookieStore = await cookies();
  const savedState = cookieStore.get("google_oauth_state")?.value;

  // Delegate customer Google OAuth callbacks to Better Auth when no admin OAuth cookie is set.
  if (!savedState) {
    return auth.handler(request);
  }

  // Always clear admin OAuth state cookie immediately so cancelled attempts never block customer login.
  cookieStore.delete("google_oauth_state");

  const origin = getCanonicalOrigin(request);
  const { searchParams } = new URL(request.url);
  const code = searchParams.get("code");
  const state = searchParams.get("state");
  const errorParam = searchParams.get("error");

  if (errorParam || !code || !state) {
    return NextResponse.redirect(
      new URL("/admin/login?error=oauth_failed", origin),
    );
  }

  if (!timingSafeEquals(savedState, state)) {
    return NextResponse.redirect(
      new URL("/admin/login?error=invalid_state", origin),
    );
  }

  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;

  if (!clientId || !clientSecret) {
    return NextResponse.redirect(
      new URL("/admin/login?error=google_not_configured", origin),
    );
  }

  const redirectUri = `${origin}/api/auth/callback/google`;

  try {
    const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: redirectUri,
        grant_type: "authorization_code",
      }),
    });

    if (!tokenRes.ok) {
      console.error("Google token exchange error:", tokenRes.status);
      return NextResponse.redirect(
        new URL("/admin/login?error=token_exchange_failed", origin),
      );
    }

    const tokenData = (await tokenRes.json()) as { access_token?: string };
    const accessToken = tokenData.access_token;
    if (!accessToken) {
      return NextResponse.redirect(
        new URL("/admin/login?error=token_exchange_failed", origin),
      );
    }

    const userRes = await fetch("https://www.googleapis.com/oauth2/v3/userinfo", {
      headers: { Authorization: `Bearer ${accessToken}` },
    });

    if (!userRes.ok) {
      return NextResponse.redirect(
        new URL("/admin/login?error=userinfo_failed", origin),
      );
    }

    const userData = (await userRes.json()) as {
      email?: string;
      email_verified?: boolean;
    };
    const userEmail = (userData.email || "").toLowerCase().trim();

    if (!userEmail || userData.email_verified !== true) {
      return NextResponse.redirect(
        new URL("/admin/login?error=unauthorized_email", origin),
      );
    }

    const allowedEmails = new Set(
      (process.env.ADMIN_EMAILS || "")
        .split(",")
        .map((e) => e.trim().toLowerCase())
        .filter(Boolean),
    );

    if (!allowedEmails.has(userEmail)) {
      console.warn(`Unauthorized Google login attempt from: ${userEmail}`);
      return NextResponse.redirect(
        new URL(
          `/admin/login?error=unauthorized_email&email=${encodeURIComponent(userEmail)}`,
          origin,
        ),
      );
    }

    await setAdminSession();
    return NextResponse.redirect(new URL("/admin", origin));
  } catch (err) {
    console.error("Google OAuth error:", err);
    return NextResponse.redirect(
      new URL("/admin/login?error=oauth_exception", origin),
    );
  }
}
