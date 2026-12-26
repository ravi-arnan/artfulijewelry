"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { logoutAdminAction } from "@/app/actions/adminAuth";

export function AdminShell({ children }: { children: React.ReactNode }) {
  const { user, signOut } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  async function handleSignOut() {
    try {
      await signOut();
    } catch {
      // ignore
    }
    await logoutAdminAction();
    router.push("/admin/login");
    router.refresh();
  }

  if (pathname === "/admin/login") {
    return <main className="min-h-screen w-full bg-white">{children}</main>;
  }

  const isDashboard = pathname === "/admin";
  const isOrders = pathname?.startsWith("/admin/orders") ?? false;
  const isProducts = pathname?.startsWith("/admin/products") ?? false;

  return (
    <div className="tf-maison flex min-h-screen w-full flex-col bg-paper text-ink">
      <header className="sticky top-0 z-40 border-b border-line bg-white">
        <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-4 px-5 sm:px-10">
          <div className="flex min-w-0 items-center gap-6 sm:gap-10">
            <Link
              href="/admin"
              className="flex shrink-0 items-center gap-3"
              aria-label="Artfuli Jewelry Admin Console"
            >
              <img
                src="/images/artfuli-emblem.png"
                alt=""
                className="h-7 w-7 object-contain"
              />
              <img
                src="/images/artfuli-wordmark.png"
                alt="Artfuli Jewelry"
                className="hidden h-6 w-auto object-contain sm:block"
              />
              <span className="border border-line px-2 py-0.5 text-[10px] font-medium uppercase tracking-[0.2em] text-ink-soft">
                Admin
              </span>
            </Link>

            <nav className="flex items-center gap-6" aria-label="Admin navigation">
              <Link
                href="/admin"
                className={`flex h-16 items-center border-b-2 text-[11px] font-medium uppercase tracking-[0.16em] transition-colors ${
                  isDashboard
                    ? "border-ink text-ink"
                    : "border-transparent text-ink-soft hover:text-ink"
                }`}
              >
                Dashboard
              </Link>
              <Link
                href="/admin/orders"
                className={`flex h-16 items-center border-b-2 text-[11px] font-medium uppercase tracking-[0.16em] transition-colors ${
                  isOrders
                    ? "border-ink text-ink"
                    : "border-transparent text-ink-soft hover:text-ink"
                }`}
              >
                Orders
              </Link>
              <Link
                href="/admin/products"
                className={`flex h-16 items-center border-b-2 text-[11px] font-medium uppercase tracking-[0.16em] transition-colors ${
                  isProducts
                    ? "border-ink text-ink"
                    : "border-transparent text-ink-soft hover:text-ink"
                }`}
              >
                Products
              </Link>
            </nav>
          </div>

          <div className="flex shrink-0 items-center gap-4 sm:gap-6">
            <Link
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.14em] text-ink-soft transition-colors hover:text-ink"
            >
              <span className="hidden sm:inline">View Store</span>
              <svg
                width="13"
                height="13"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.4"
                aria-hidden="true"
              >
                <line x1="7" y1="17" x2="17" y2="7" />
                <polyline points="8 7 17 7 17 16" />
              </svg>
            </Link>

            {user?.email && (
              <span className="hidden max-w-[15rem] truncate text-[12px] text-ink-soft md:inline">
                {user.email}
              </span>
            )}

            <button
              type="button"
              onClick={handleSignOut}
              className="border border-ink px-4 py-2 text-[10.5px] font-medium uppercase tracking-[0.16em] text-ink transition-colors hover:bg-ink hover:text-white"
            >
              Sign Out
            </button>
          </div>
        </div>
      </header>

      <main
        id="content"
        className="mx-auto w-full max-w-[1440px] flex-1 px-5 py-12 sm:px-10 lg:py-14"
      >
        {children}
      </main>

      <footer className="border-t border-line bg-paper-deep px-5 py-6 text-center text-[11px] uppercase tracking-[0.16em] text-ink-soft">
        Artfuli Jewelry Backoffice · Internal Use Only
      </footer>
    </div>
  );
}
