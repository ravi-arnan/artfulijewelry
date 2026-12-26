"use client";

import React, { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { useLanguage } from "@/context/LanguageContext";
import { sanitizeNext } from "@/lib/sanitizeNext";

type AuthMode = "signin" | "signup";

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

export function MaisonAuthPage({ initialMode = "signin" }: { initialMode?: AuthMode }) {
  const router = useRouter();
  const params = useSearchParams();
  const { language } = useLanguage();
  const isId = language === "id";

  const next = sanitizeNext(params.get("next"), "/");
  const oauthFailed = params.get("error") === "oauth";

  const [mode, setMode] = useState<AuthMode>(initialMode);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [company, setCompany] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(
    oauthFailed
      ? isId
        ? "Login Google belum selesai. Silakan coba lagi."
        : "Google sign-in did not complete. Please try again."
      : null,
  );
  const [checkEmail, setCheckEmail] = useState(false);
  const [googlePending, setGooglePending] = useState(false);
  const [pending, startTransition] = useTransition();

  const switchMode = (target: AuthMode) => {
    setMode(target);
    setError(null);
    setCheckEmail(false);
    setShowPassword(false);
  };

  const handleGoogleSignIn = async () => {
    setError(null);
    setGooglePending(true);
    const { error: oauthError } = await authClient.signIn.social({
      provider: "google",
      callbackURL: `/api/auth/post-login?next=${encodeURIComponent(next)}`,
    });
    if (oauthError) {
      setError(oauthError.message || "Google sign-in failed.");
      setGooglePending(false);
    }
  };

  const handleSignIn = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    startTransition(async () => {
      const { error: signInError } = await authClient.signIn.email({
        email,
        password,
      });
      if (signInError) {
        setError(signInError.message || "Invalid email or password.");
        return;
      }
      window.location.assign(
        `/api/auth/post-login?next=${encodeURIComponent(next)}`,
      );
    });
  };

  const handleSignUp = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    if (password.length < 8) {
      setError(
        isId
          ? "Password minimal 8 karakter."
          : "Password must be at least 8 characters.",
      );
      return;
    }
    startTransition(async () => {
      const fallbackName = email.split("@")[0] || "Guest";
      const payload = {
        email,
        password,
        name: name.trim() || fallbackName,
        company: company.trim() || undefined,
      } as Parameters<typeof authClient.signUp.email>[0];
      const { error: signUpError } = await authClient.signUp.email(payload);
      if (signUpError) {
        setError(signUpError.message || "Could not create account.");
        return;
      }
      router.push(next);
      router.refresh();
    });
  };

  return (
    <div className="tf-maison tf-auth-shell">
      {/* Left: Calm Editorial Portrait */}
      <div className="tf-auth-visual" aria-hidden="true">
        <div className="tf-auth-frame">
          <img
            src="/images/auth-editorial.webp"
            alt=""
            style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
          />
        </div>
      </div>

      {/* Right: Clean Tiffany-Style Sign In / Create Account Panel */}
      <div className="tf-auth-panel">
        <div className="tf-auth-topbar">
          <Link
            href="/"
            className="tf-auth-close"
            aria-label={isId ? "Kembali ke beranda" : "Close and return home"}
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
          {/* Underline Tabs */}
          <div className="tf-auth-tabs" role="tablist" aria-label="Authentication mode">
            <button
              type="button"
              role="tab"
              aria-selected={mode === "signin"}
              className={`tf-auth-tab${mode === "signin" ? " is-active" : ""}`}
              onClick={() => switchMode("signin")}
            >
              {isId ? "Masuk" : "Sign In"}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === "signup"}
              className={`tf-auth-tab${mode === "signup" ? " is-active" : ""}`}
              onClick={() => switchMode("signup")}
            >
              {isId ? "Buat Akun" : "Create an account"}
            </button>
          </div>

          {checkEmail ? (
            <div className="tf-auth-confirm">
              <h1 className="tf-auth-subheading">
                {isId ? "Periksa email Anda" : "Confirm your email"}
              </h1>
              <p className="tf-auth-note">
                {isId
                  ? `Kami telah mengirim tautan konfirmasi ke ${email}. Klik tautan tersebut untuk mengaktifkan akun Artfuli Jewelry Anda.`
                  : `We sent a confirmation link to ${email}. Click it to activate your Artfuli Jewelry account, then sign in.`}
              </p>
              <button
                type="button"
                className="tf-btn tf-btn-outline tf-auth-submit"
                onClick={() => switchMode("signin")}
              >
                {isId ? "Kembali ke Masuk" : "Back to Sign In"}
              </button>
            </div>
          ) : mode === "signin" ? (
            <>
              <h1 className="sr-only">
                {isId ? "Masuk ke Artfuli Jewelry" : "Sign in to Artfuli Jewelry"}
              </h1>
              <form onSubmit={handleSignIn} className="tf-auth-form">
                <div className="tf-auth-field">
                  <label htmlFor="auth-email" className="sr-only">
                    {isId ? "Alamat email" : "Email address"}
                  </label>
                  <input
                    id="auth-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={isId ? "Alamat email*" : "Email address*"}
                    required
                    autoComplete="email"
                    className="tf-auth-input"
                  />
                </div>

                <div className="tf-auth-field">
                  <label htmlFor="auth-password" className="sr-only">
                    {isId ? "Kata sandi" : "Password"}
                  </label>
                  <input
                    id="auth-password"
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={isId ? "Kata sandi*" : "Password*"}
                    required
                    autoComplete="current-password"
                    className="tf-auth-input has-toggle"
                  />
                  <button
                    type="button"
                    className="tf-auth-eye"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    <EyeIcon visible={showPassword} />
                  </button>
                </div>

                <div className="tf-auth-forgot-row">
                  <Link href="/forgot-password" className="tf-auth-forgot">
                    {isId ? "Lupa kata sandi" : "Forgot password"}
                  </Link>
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
                  {pending
                    ? isId
                      ? "MEMPROSES..."
                      : "SIGNING IN..."
                    : isId
                      ? "MASUK"
                      : "SIGN IN"}
                </button>

                <p className="tf-auth-required">
                  {isId ? "*Kolom wajib diisi" : "*Required Fields"}
                </p>
              </form>

              <div className="tf-auth-or">
                <span>{isId ? "atau" : "or"}</span>
              </div>

              <button
                type="button"
                className="tf-btn tf-btn-outline tf-auth-google"
                onClick={handleGoogleSignIn}
                disabled={googlePending}
              >
                <GoogleGlyph />
                <span>
                  {googlePending
                    ? isId
                      ? "MENGHUBUNGKAN..."
                      : "CONNECTING..."
                    : isId
                      ? "LANJUTKAN DENGAN GOOGLE"
                      : "CONTINUE WITH GOOGLE"}
                </span>
              </button>

              <div className="tf-auth-promo">
                <h2 className="tf-auth-subheading">
                  {isId ? "Buat Akun" : "Create an Account"}
                </h2>
                <ul className="tf-auth-perks">
                  <li>{isId ? "Checkout Lebih Cepat" : "Faster Checkout"}</li>
                  <li>
                    {isId
                      ? "Simpan Alamat & Daftar Favorit"
                      : "View saved addresses & inquiries"}
                  </li>
                  <li>
                    {isId ? "Akses Riwayat Pesanan" : "Access your order history"}
                  </li>
                  <li>
                    {isId
                      ? "Terima Kabar Terbaru Koleksi"
                      : "Receive email communications"}
                  </li>
                </ul>
                <button
                  type="button"
                  className="tf-btn tf-btn-outline tf-auth-submit"
                  onClick={() => switchMode("signup")}
                >
                  {isId ? "BUAT AKUN" : "CREATE AN ACCOUNT"}
                </button>
              </div>
            </>
          ) : (
            <>
              <h1 className="sr-only">
                {isId ? "Buat Akun Artfuli Jewelry" : "Create an Artfuli Jewelry account"}
              </h1>
              <form onSubmit={handleSignUp} className="tf-auth-form">
                <div className="tf-auth-field">
                  <label htmlFor="signup-name" className="sr-only">
                    {isId ? "Nama lengkap" : "Full name"}
                  </label>
                  <input
                    id="signup-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={isId ? "Nama lengkap*" : "Full name*"}
                    required
                    autoComplete="name"
                    className="tf-auth-input"
                  />
                </div>

                <div className="tf-auth-field">
                  <label htmlFor="signup-company" className="sr-only">
                    {isId ? "Nama brand atau perusahaan" : "Company"}
                  </label>
                  <input
                    id="signup-company"
                    type="text"
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    placeholder={isId ? "Nama brand / perusahaan (opsional)" : "Company (optional)"}
                    autoComplete="organization"
                    className="tf-auth-input"
                  />
                </div>

                <div className="tf-auth-field">
                  <label htmlFor="signup-email" className="sr-only">
                    {isId ? "Alamat email" : "Email address"}
                  </label>
                  <input
                    id="signup-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={isId ? "Alamat email*" : "Email address*"}
                    required
                    autoComplete="email"
                    className="tf-auth-input"
                  />
                </div>

                <div className="tf-auth-field">
                  <label htmlFor="signup-password" className="sr-only">
                    {isId ? "Kata sandi" : "Password"}
                  </label>
                  <input
                    id="signup-password"
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={isId ? "Kata sandi (minimal 8 karakter)*" : "Password (min. 8 characters)*"}
                    required
                    minLength={8}
                    autoComplete="new-password"
                    className="tf-auth-input has-toggle"
                  />
                  <button
                    type="button"
                    className="tf-auth-eye"
                    onClick={() => setShowPassword((prev) => !prev)}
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
                  {pending
                    ? isId
                      ? "MEMBUAT AKUN..."
                      : "CREATING ACCOUNT..."
                    : isId
                      ? "BUAT AKUN"
                      : "CREATE AN ACCOUNT"}
                </button>

                <p className="tf-auth-required">
                  {isId ? "*Kolom wajib diisi" : "*Required Fields"}
                </p>
              </form>

              <div className="tf-auth-or">
                <span>{isId ? "atau" : "or"}</span>
              </div>

              <button
                type="button"
                className="tf-btn tf-btn-outline tf-auth-google"
                onClick={handleGoogleSignIn}
                disabled={googlePending}
              >
                <GoogleGlyph />
                <span>
                  {googlePending
                    ? isId
                      ? "MENGHUBUNGKAN..."
                      : "CONNECTING..."
                    : isId
                      ? "DAFTAR DENGAN GOOGLE"
                      : "CONTINUE WITH GOOGLE"}
                </span>
              </button>

              <p className="tf-auth-switch-note">
                {isId ? "Sudah punya akun? " : "Already have an account? "}
                <button
                  type="button"
                  className="tf-auth-forgot"
                  onClick={() => switchMode("signin")}
                >
                  {isId ? "Masuk" : "Sign In"}
                </button>
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
