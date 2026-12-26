import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { db, user, session, account, verification } from "./db";
import { escapeHtml, sendEmail } from "./email";

const googleClientId = process.env.GOOGLE_CLIENT_ID;
const googleClientSecret = process.env.GOOGLE_CLIENT_SECRET;
const isProd = process.env.NODE_ENV === "production";

const trustedOrigins = [
  "https://artfulijewelry.id",
  "https://www.artfulijewelry.id",
  ...(!isProd ? ["http://localhost:3000"] : []),
];

export const auth = betterAuth({
  database: drizzleAdapter(db, {
    provider: "sqlite",
    schema: {
      user,
      session,
      account,
      verification,
    },
  }),
  basePath: "/api/auth",
  secret: process.env.BETTER_AUTH_SECRET,
  baseURL:
    process.env.BETTER_AUTH_URL ||
    process.env.NEXT_PUBLIC_SITE_URL ||
    (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "http://localhost:3000"),
  trustedOrigins,
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8,
    async sendResetPassword({ user: targetUser, url }) {
      const safeName = escapeHtml(targetUser.name || "there");
      const safeUrl = escapeHtml(url);
      await sendEmail({
        to: targetUser.email,
        subject: "Reset your Artfuli Jewelry password",
        text: [
          `Hello ${targetUser.name || "there"},`,
          "",
          "We received a request to reset the password for your Artfuli Jewelry account.",
          "Open the link below to choose a new password:",
          url,
          "",
          "If you did not request this, you can safely ignore this email.",
          "",
          "Artfuli Jewelry",
          "https://artfulijewelry.id",
        ].join("\n"),
        html: `
          <div style="font-family:Inter,Arial,sans-serif;color:#111111;max-width:520px;margin:0 auto;padding:32px 24px;line-height:1.6;">
            <p style="font-size:12px;letter-spacing:0.18em;text-transform:uppercase;color:#595959;margin:0 0 16px;">Artfuli Jewelry</p>
            <h1 style="font-family:Georgia,serif;font-weight:400;font-size:24px;margin:0 0 16px;">Reset your password</h1>
            <p style="margin:0 0 16px;">Hello ${safeName},</p>
            <p style="margin:0 0 24px;">We received a request to reset the password for your Artfuli Jewelry account. Use the button below to set a new password.</p>
            <p style="margin:0 0 24px;">
              <a href="${safeUrl}" style="display:inline-block;background:#000000;color:#ffffff;text-decoration:none;font-size:12px;letter-spacing:0.14em;text-transform:uppercase;padding:14px 28px;">Reset Password</a>
            </p>
            <p style="font-size:13px;color:#595959;margin:0 0 8px;">Or copy this link into your browser:</p>
            <p style="font-size:12px;color:#595959;word-break:break-all;margin:0 0 24px;">${safeUrl}</p>
            <p style="font-size:12px;color:#595959;margin:0;">If you did not request this, you can safely ignore this email.</p>
          </div>
        `,
      });
    },
  },
  user: {
    additionalFields: {
      company: {
        type: "string",
        required: false,
      },
    },
  },
  socialProviders:
    googleClientId && googleClientSecret
      ? {
          google: {
            clientId: googleClientId,
            clientSecret: googleClientSecret,
            prompt: "select_account",
          },
        }
      : {},
});
