import { cookies, headers } from "next/headers";
import {
  ADMIN_COOKIE_NAME,
  createAdminToken,
  verifyAdminToken,
  verifyAdminPassword,
  getAdminPassword,
  getAdminSessionSecret,
  isAdminEmail,
} from "./adminToken";
import { auth } from "./auth";

export {
  ADMIN_COOKIE_NAME,
  createAdminToken,
  verifyAdminToken,
  verifyAdminPassword,
  getAdminPassword,
  getAdminSessionSecret,
  isAdminEmail,
};

export async function setAdminSession(): Promise<void> {
  const cookieStore = await cookies();
  const token = createAdminToken();
  cookieStore.set(ADMIN_COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 8 * 60 * 60,
  });
}

export async function clearAdminSession(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(ADMIN_COOKIE_NAME);
}

export async function isAdminAuthenticated(): Promise<boolean> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
    if (verifyAdminToken(token)) return true;

    const session = await auth.api.getSession({ headers: await headers() });
    if (
      session?.user?.emailVerified === true &&
      isAdminEmail(session.user.email)
    ) {
      return true;
    }
    return false;
  } catch {
    return false;
  }
}
