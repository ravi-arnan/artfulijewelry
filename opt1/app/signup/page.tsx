import type { Metadata } from "next";
import { Suspense } from "react";
import { MaisonAuthPage } from "@/components/auth/MaisonAuthPage";

export const metadata: Metadata = {
  title: "Create an Account",
  description: "Create an Artfuli Jewelry account for faster checkout and order history.",
  robots: { index: false },
};

export default function SignupPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-white" />}>
      <MaisonAuthPage initialMode="signup" />
    </Suspense>
  );
}
