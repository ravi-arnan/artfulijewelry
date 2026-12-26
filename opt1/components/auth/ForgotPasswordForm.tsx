"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { Loader2 } from "lucide-react";
import { fieldClass } from "./authStyles";

export function ForgotPasswordForm() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [pending, startTransition] = useTransition();

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    startTransition(async () => {
      // Email transport (Resend/SMTP) is not wired yet; guide users safely to support.
      setSent(true);
    });
  }

  if (sent) {
    return (
      <div className="text-center">
        <h2 className="mt-2 font-display text-2xl text-ink">Password reset request</h2>
        <p className="mt-2 text-sm text-ink-soft">
          Automated password reset emails for <strong>{email}</strong> are being
          configured. Please contact{" "}
          <a href="mailto:sales@bali-handmade.com" className="text-gold-deep underline">
            sales@bali-handmade.com
          </a>{" "}
          or use Continue with Google on the sign-in page.
        </p>
        <Link
          href="/login"
          className="mt-6 inline-flex text-sm text-gold-deep hover:underline"
        >
          Back to sign in
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label htmlFor="email" className="mb-1.5 block text-sm text-ink">
          Email
        </label>
        <input
          id="email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          autoComplete="email"
          className={fieldClass}
        />
      </div>

      <button
        type="submit"
        disabled={pending}
        className="inline-flex w-full min-h-[48px] items-center justify-center gap-2 rounded-full bg-espresso px-7 py-3 text-sm font-medium text-paper transition-colors hover:bg-espresso-deep disabled:cursor-not-allowed disabled:opacity-60"
      >
        {pending && <Loader2 className="h-4 w-4 animate-spin" />}
        Request reset link
      </button>
    </form>
  );
}
