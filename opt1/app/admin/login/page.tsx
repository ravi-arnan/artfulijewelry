import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { isAdminAuthenticated } from "@/lib/adminAuth";
import { AdminLoginForm } from "@/components/admin/AdminLoginForm";
import { sanitizeNext } from "@/lib/sanitizeNext";

export const metadata: Metadata = {
  title: "Admin Login · Artfuli Jewelry",
  description: "Administrator login portal for Artfuli Jewelry atelier backoffice.",
  robots: { index: false, follow: false },
};

export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const rawNext = (await searchParams).next;
  const next = sanitizeNext(rawNext, "/admin");

  const isAuthenticated = await isAdminAuthenticated();
  if (isAuthenticated) {
    redirect(next);
  }

  return (
    <Suspense
      fallback={
        <div className="min-h-screen w-full bg-paper animate-pulse" />
      }
    >
      <AdminLoginForm />
    </Suspense>
  );
}
