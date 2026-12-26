import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/adminAuth";
import { sanitizeNext } from "@/lib/sanitizeNext";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const origin =
    (() => {
      const configured =
        process.env.BETTER_AUTH_URL || process.env.NEXT_PUBLIC_SITE_URL;
      if (configured) {
        try {
          return new URL(configured).origin;
        } catch {
          // ignore malformed env
        }
      }
      return url.origin;
    })();

  const next = sanitizeNext(url.searchParams.get("next"), "/");
  const authedAsAdmin = await isAdminAuthenticated();

  if (
    authedAsAdmin &&
    (next === "/" || next === "/account" || next === "/login")
  ) {
    return NextResponse.redirect(new URL("/admin", origin));
  }

  return NextResponse.redirect(new URL(next, origin));
}
