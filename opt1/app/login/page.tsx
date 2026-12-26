import type { Metadata } from "next";
import { Suspense } from "react";
import { MaisonAuthPage } from "@/components/auth/MaisonAuthPage";

export const metadata: Metadata = {
  title: "Sign In",
  description: "Sign in to your Artfuli Jewelry account to manage orders and inquiries.",
  robots: { index: false },
};

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-white" />}>
      <MaisonAuthPage initialMode="signin" />
    </Suspense>
  );
}
