"use client";

import { useState, useTransition } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { loginAdminAction } from "@/app/actions/adminAuth";
import { sanitizeNext } from "@/lib/sanitizeNext";

function GoogleGlyph() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A11 11 0 0 0 12 23z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.1a6.6 6.6 0 0 1 0-4.2V7.06H2.18a11 11 0 0 0 0 9.88l3.66-2.84z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84C6.71 7.3 9.14 5.38 12 5.38z"
      />
    </svg>
  );
}

function EyeIcon({ visible }: { visible: boolean }) {
  return visible ? (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
      <path d="M2 12s3.5-6.5 10-6.5S22 12 22 12s-3.5 6.5-10 6.5S2 12 2 12Z" />
      <circle cx="12" cy="12" r="2.8" />
    </svg>
  ) : (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
      <path d="M3 3l18 18" />
      <path d="M10.6 10.6a2.8 2.8 0 0 0 3.8 3.8" />
      <path d="M9.9 5.6A10.6 10.6 0 0 1 12 5.5C18.5 5.5 22 12 22 12a17.6 17.6 0 0 1-3.2 4.1" />
      <path d="M6.4 6.7A17.7 17.7 0 0 0 2 12s3.5 6.5 10 6.5c1.5 0 2.9-.3 4.1-.8" />
    </svg>
  );
}

export function AdminLoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const next = sanitizeNext(searchParams.get("next"), "/admin");

  const oauthError = searchParams.get("error");
  const oauthEmail = searchParams.get("email");

  let initialError: string | null = null;
  if (oauthError === "google_not_configured") {
    initialError =
      "Google SSO requires GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET. Please sign in with your administrator password below.";
  } else if (oauthError === "unauthorized_email") {
    initialError = `Account ${oauthEmail ? `(${oauthEmail})` : ""} is not in the authorized administrator whitelist.`;
  } else if (oauthError === "oauth_failed" || oauthError === "invalid_state") {
    initialError = "Google sign-in was cancelled or failed. Please try again.";
  } else if (oauthError === "oauth_exception") {
    initialError = "Admin session could not be initialized. Check server configuration.";
  }

  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(initialError);
  const [pending, startTransition] = useTransition();

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    startTransition(async () => {
      const res = await loginAdminAction(password);
      if (!res.ok) {
        setError(res.error || "Password administrator salah.");
        return;
      }

      router.push(next);
      router.refresh();
    });
  }

  return (
    <div className="tf-maison tf-auth-shell">
      {/* Left: Calm Artfuli Jewelry Atelier Visual */}
      <div className="tf-auth-visual" aria-hidden="true">
        <div className="tf-auth-frame">
          <img
            src="/images/mega-about-craft.webp"
            alt=""
            className="h-full w-full object-cover"
          />
        </div>
      </div>

      {/* Right: Clean Tiffany-Style Admin Sign In Panel */}
      <div className="tf-auth-panel">
        <div className="tf-auth-topbar">
          <Link
            href="/"
            className="tf-auth-close"
            aria-label="Return to Artfuli Jewelry storefront"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4">
              <line x1="6" y1="6" x2="18" y2="18" />
              <line x1="18" y1="6" x2="6" y2="18" />
            </svg>
          </Link>

          <Link href="/" className="tf-auth-brand" aria-label="Artfuli Jewelry">
            <img src="/images/artfuli-wordmark.png" alt="Artfuli Jewelry" />
          </Link>
        </div>

        <div className="tf-auth-inner">
          <p className="text-[11px] uppercase tracking-[0.22em] text-[#595959]">
            Internal Backoffice
          </p>
          <h1 className="mt-2 font-serif text-[28px] font-normal tracking-tight text-black">
            Admin Console
          </h1>
          <p className="mt-2 text-[13.5px] leading-relaxed text-[#595959]">
            Sign in with an authorized Google account or the administrator password.
          </p>

          <div className="mt-8">
            <a
              href="/api/auth/google"
              className="tf-btn tf-btn-outline tf-auth-google"
            >
              <GoogleGlyph />
              <span>CONTINUE WITH GOOGLE</span>
            </a>
          </div>

          <div className="tf-auth-or">
            <span>or</span>
          </div>

          <form onSubmit={handleSubmit} className="tf-auth-form">
            <div className="tf-auth-field">
              <label htmlFor="admin-password" className="sr-only">
                Administrator password
              </label>
              <input
                id="admin-password"
                name="password"
                type={showPassword ? "text" : "password"}
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Administrator password*"
                className="tf-auth-input has-toggle"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="tf-auth-eye"
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                <EyeIcon visible={showPassword} />
              </button>
            </div>

            {error && (
              <p role="alert" className="tf-auth-error">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={pending}
              className="tf-btn tf-btn-solid tf-auth-submit"
            >
              {pending ? "SIGNING IN..." : "SIGN IN"}
            </button>
          </form>

          <div className="mt-10 flex items-center justify-between text-[12.5px] text-[#595959]">
            <Link href="/" className="tf-auth-forgot">
              Return to storefront
            </Link>
            <a
              href="https://wa.me/6287883992277?text=Hello%20Artfuli%20Jewelry%20Support"
              target="_blank"
              rel="noopener noreferrer"
              className="tf-auth-forgot"
            >
              WhatsApp Support
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
