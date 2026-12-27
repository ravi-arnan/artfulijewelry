"use client";

import { useState } from "react";
import Link from "next/link";
import { useLanguage } from "@/context/LanguageContext";
import { SignOutButton } from "@/components/auth/SignOutButton";
import {
  OrderHistory,
  type AccountOrder,
} from "@/components/account/OrderHistory";
import {
  InquiryHistory,
  type AccountInquiry,
} from "@/components/account/InquiryHistory";
import { CONTACT } from "@/lib/data";

type AccountTab = "overview" | "orders" | "inquiries" | "profile";

interface AccountProfile {
  name: string;
  email: string;
  company: string | null;
  memberSince: string;
}

interface AccountDashboardProps {
  profile: AccountProfile;
  orders: AccountOrder[];
  inquiries: AccountInquiry[];
}

function firstName(fullName: string, email: string): string {
  const trimmed = (fullName || "").trim();
  if (trimmed) {
    return trimmed.split(/\s+/)[0];
  }
  const local = (email || "").split("@")[0];
  return local || "Member";
}

export function AccountDashboard({
  profile,
  orders,
  inquiries,
}: AccountDashboardProps) {
  const { language } = useLanguage();
  const isId = language === "id";
  const [activeTab, setActiveTab] = useState<AccountTab>("overview");

  const greetingName = firstName(profile.name, profile.email);
  const openInquiries = inquiries.filter((i) => i.status === "new").length;
  const activeOrders = orders.filter(
    (o) =>
      o.status === "pending" ||
      o.status === "paid" ||
      o.status === "processing" ||
      o.status === "shipped",
  ).length;

  const navItems: { id: AccountTab; label: string; count?: number }[] = [
    { id: "overview", label: isId ? "Ringkasan" : "Account Overview" },
    { id: "orders", label: isId ? "Pesanan" : "Orders", count: orders.length },
    {
      id: "inquiries",
      label: isId ? "Permintaan Quote" : "Inquiries",
      count: inquiries.length,
    },
    { id: "profile", label: isId ? "Profil" : "Profile Details" },
  ];

  const profileRows = [
    { label: isId ? "Nama" : "Name", value: profile.name || (isId ? "Belum diisi" : "Not set") },
    { label: "Email", value: profile.email || "Unknown" },
    {
      label: isId ? "Perusahaan" : "Company",
      value: profile.company || (isId ? "Belum diisi" : "Not set"),
    },
    {
      label: isId ? "Anggota Sejak" : "Member Since",
      value: profile.memberSince,
    },
  ];

  return (
    <div className="bg-white">
      {/* Tiffany-style Clean Greeting Bar */}
      <header className="border-b border-line bg-white">
        <div className="mx-auto flex max-w-[1320px] flex-wrap items-end justify-between gap-6 px-5 py-12 sm:px-10 lg:py-16">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-ink-soft">
              {isId ? "Akun Saya" : "My Account"}
            </p>
            <h1 className="mt-2.5 font-display text-4xl font-normal tracking-tight text-ink sm:text-[3rem] sm:leading-[1.08]">
              {isId ? `Selamat Datang, ${greetingName}` : `Welcome, ${greetingName}`}
            </h1>
            <p className="mt-2.5 text-[14px] text-ink-soft">{profile.email}</p>
          </div>

          <div className="flex items-center gap-6">
            <Link href="/track" className="tf-link-underline">
              {isId ? "Lacak Pesanan" : "Track Order"}
            </Link>
            <SignOutButton />
          </div>
        </div>
      </header>

      {/* Two-Column Editorial Workspace */}
      <div className="mx-auto grid max-w-[1320px] gap-10 px-5 py-12 sm:px-10 lg:grid-cols-[240px_1fr] lg:gap-16 lg:py-16">
        {/* Left Navigation (Horizontal Tabs on Mobile) */}
        <aside className="lg:border-r lg:border-line lg:pr-8">
          <nav
            aria-label={isId ? "Menu akun" : "Account navigation"}
            className="flex gap-6 overflow-x-auto border-b border-line pb-3 lg:flex-col lg:gap-1 lg:overflow-visible lg:border-b-0 lg:pb-0"
          >
            {navItems.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  aria-current={active ? "page" : undefined}
                  className={`flex shrink-0 items-center justify-between gap-3 py-2 text-left text-[12px] uppercase tracking-[0.15em] transition-colors lg:border-l-2 lg:py-3 lg:pl-4 lg:pr-2 ${
                    active
                      ? "border-b-2 border-ink font-medium text-ink lg:border-b-0 lg:border-l-ink"
                      : "border-b-2 border-transparent text-ink-soft hover:text-ink lg:border-b-0 lg:border-l-transparent"
                  }`}
                >
                  <span>{item.label}</span>
                  {typeof item.count === "number" && (
                    <span
                      className={`text-[11px] tabular-nums ${
                        active ? "text-ink" : "text-ink-soft/75"
                      }`}
                    >
                      {item.count}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          <div className="mt-8 hidden space-y-3 border-t border-line pt-7 lg:block">
            <p className="px-4 text-[10px] font-medium uppercase tracking-[0.22em] text-ink-soft/80">
              {isId ? "Pintasan" : "Shortcuts"}
            </p>
            <ul className="space-y-1">
              <li>
                <Link
                  href="/inquiry"
                  className="block px-4 py-2 text-[13px] text-ink-soft transition-colors hover:text-ink"
                >
                  {isId ? "Tas Belanja" : "Shopping Bag"}
                </Link>
              </li>
              <li>
                <Link
                  href="/track"
                  className="block px-4 py-2 text-[13px] text-ink-soft transition-colors hover:text-ink"
                >
                  {isId ? "Lacak Pengiriman" : "Track Your Order"}
                </Link>
              </li>
              <li>
                <Link
                  href="/shop"
                  className="block px-4 py-2 text-[13px] text-ink-soft transition-colors hover:text-ink"
                >
                  {isId ? "Katalog Koleksi" : "Explore Collection"}
                </Link>
              </li>
              <li>
                <Link
                  href="/contact"
                  className="block px-4 py-2 text-[13px] text-ink-soft transition-colors hover:text-ink"
                >
                  {isId ? "Hubungi Studio" : "Client Care"}
                </Link>
              </li>
            </ul>
          </div>
        </aside>

        {/* Main Content Panel */}
        <div className="min-w-0">
          {activeTab === "overview" && (
            <div className="space-y-14">
              {/* 2x2 Tiffany-style Hairline Overview Grid */}
              <div className="grid border-l border-t border-line sm:grid-cols-2">
                <section className="flex flex-col justify-between border-b border-r border-line bg-paper p-8 sm:p-9">
                  <div>
                    <div className="flex items-center justify-between text-ink-soft">
                      <p className="text-[10.5px] font-medium uppercase tracking-[0.2em]">
                        {isId ? "Pesanan Saya" : "My Orders"}
                      </p>
                      <svg
                        width="18"
                        height="18"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.25"
                        aria-hidden="true"
                      >
                        <path d="M6 8h12l1 12H5L6 8Z" />
                        <path d="M9 8V6a3 3 0 0 1 6 0v2" />
                      </svg>
                    </div>
                    <p className="mt-5 font-display text-4xl font-light tabular-nums text-ink">
                      {orders.length}
                    </p>
                    <p className="mt-2 text-[13.5px] leading-relaxed text-ink-soft">
                      {activeOrders > 0
                        ? isId
                          ? `${activeOrders} pesanan sedang diproses atau dalam pengiriman.`
                          : `${activeOrders} active order${activeOrders === 1 ? "" : "s"} in progress or transit.`
                        : isId
                          ? "Lihat status pembayaran Midtrans dan nomor resi pengiriman."
                          : "Review Midtrans payments and live courier tracking."}
                    </p>
                  </div>
                  <div className="mt-7 flex flex-wrap items-center gap-6">
                    <button
                      type="button"
                      onClick={() => setActiveTab("orders")}
                      className="tf-link-underline"
                    >
                      {isId ? "Lihat Pesanan" : "View Orders"}
                    </button>
                    <Link href="/track" className="text-[11px] uppercase tracking-[0.14em] text-ink-soft hover:text-ink">
                      {isId ? "Lacak" : "Track"}
                    </Link>
                  </div>
                </section>

                <section className="flex flex-col justify-between border-b border-r border-line bg-paper p-8 sm:p-9">
                  <div>
                    <div className="flex items-center justify-between text-ink-soft">
                      <p className="text-[10.5px] font-medium uppercase tracking-[0.2em]">
                        {isId ? "Permintaan Quote" : "Wholesale Inquiries"}
                      </p>
                      <svg
                        width="18"
                        height="18"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.25"
                        aria-hidden="true"
                      >
                        <rect x="4" y="6" width="16" height="12" />
                        <polyline points="4 6 12 13 20 6" />
                      </svg>
                    </div>
                    <p className="mt-5 font-display text-4xl font-light tabular-nums text-ink">
                      {inquiries.length}
                    </p>
                    <p className="mt-2 text-[13.5px] leading-relaxed text-ink-soft">
                      {openInquiries > 0
                        ? isId
                          ? `${openInquiries} permintaan sedang ditinjau tim studio kami.`
                          : `${openInquiries} inquiry awaiting studio review.`
                        : isId
                          ? "Pantau daftar quote kustom dan grosir yang pernah diajukan."
                          : "Track custom CAD and wholesale quotes submitted while signed in."}
                    </p>
                  </div>
                  <div className="mt-7 flex flex-wrap items-center gap-6">
                    <button
                      type="button"
                      onClick={() => setActiveTab("inquiries")}
                      className="tf-link-underline"
                    >
                      {isId ? "Lihat Inquiries" : "View Inquiries"}
                    </button>
                    <Link href="/inquiry" className="text-[11px] uppercase tracking-[0.14em] text-ink-soft hover:text-ink">
                      {isId ? "Tas Belanja" : "Bag"}
                    </Link>
                  </div>
                </section>

                <section className="flex flex-col justify-between border-b border-r border-line bg-paper p-8 sm:p-9">
                  <div>
                    <div className="flex items-center justify-between text-ink-soft">
                      <p className="text-[10.5px] font-medium uppercase tracking-[0.2em]">
                        {isId ? "Profil Saya" : "My Profile"}
                      </p>
                      <svg
                        width="18"
                        height="18"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.25"
                        aria-hidden="true"
                      >
                        <circle cx="12" cy="8" r="4" />
                        <path d="M5 20c0-3.5 3.1-6 7-6s7 2.5 7 6" />
                      </svg>
                    </div>
                    <p className="mt-5 font-display text-2xl font-normal text-ink">
                      {profile.name || greetingName}
                    </p>
                    <p className="mt-1.5 text-[13.5px] text-ink-soft">
                      {profile.company || (isId ? "Akun Personal" : "Personal Account")}
                    </p>
                    <p className="mt-1 text-[12.5px] text-ink-soft/85">
                      {isId
                        ? `Anggota sejak ${profile.memberSince}`
                        : `Member since ${profile.memberSince}`}
                    </p>
                  </div>
                  <div className="mt-7">
                    <button
                      type="button"
                      onClick={() => setActiveTab("profile")}
                      className="tf-link-underline"
                    >
                      {isId ? "Kelola Profil" : "View Profile"}
                    </button>
                  </div>
                </section>

                <section className="flex flex-col justify-between border-b border-r border-line bg-paper-deep p-8 sm:p-9">
                  <div>
                    <div className="flex items-center justify-between text-ink-soft">
                      <p className="text-[10.5px] font-medium uppercase tracking-[0.2em]">
                        {isId ? "Layanan Klien" : "Client Care"}
                      </p>
                      <svg
                        width="18"
                        height="18"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.25"
                        aria-hidden="true"
                      >
                        <path d="M12 3l7 3v6c0 5-3.5 8-7 9-3.5-1-7-4-7-9V6l7-3Z" />
                      </svg>
                    </div>
                    <p className="mt-5 font-display text-2xl font-normal text-ink">
                      {isId ? "Dukungan Studio Bali" : "Bali Studio Concierge"}
                    </p>
                    <p className="mt-2 text-[13.5px] leading-relaxed text-ink-soft">
                      {isId
                        ? "Konsultasi ukuran, finishing emas vermeil 18k, dan pengiriman DHL / EMS."
                        : "Sizing guidance, 18k gold vermeil finishes, and tracked DHL / EMS delivery."}
                    </p>
                  </div>
                  <div className="mt-7 flex flex-wrap items-center gap-6">
                    <a
                      href={CONTACT.whatsapp[0].href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="tf-link-underline"
                    >
                      WhatsApp Studio
                    </a>
                    <Link href="/contact" className="text-[11px] uppercase tracking-[0.14em] text-ink-soft hover:text-ink">
                      {isId ? "Kontak" : "Contact"}
                    </Link>
                  </div>
                </section>
              </div>

              {/* Recent Activity Previews */}
              {orders.length > 0 && (
                <div>
                  <div className="mb-5 flex items-end justify-between gap-4 border-b border-line pb-3">
                    <h2 className="font-display text-2xl font-normal text-ink">
                      {isId ? "Pesanan Terbaru" : "Recent Orders"}
                    </h2>
                    <button
                      type="button"
                      onClick={() => setActiveTab("orders")}
                      className="tf-link-underline"
                    >
                      {isId ? "Lihat Semua" : "View All"}
                    </button>
                  </div>
                  <OrderHistory orders={orders.slice(0, 2)} />
                </div>
              )}

              {inquiries.length > 0 && (
                <div>
                  <div className="mb-5 flex items-end justify-between gap-4 border-b border-line pb-3">
                    <h2 className="font-display text-2xl font-normal text-ink">
                      {isId ? "Permintaan Terbaru" : "Recent Inquiries"}
                    </h2>
                    <button
                      type="button"
                      onClick={() => setActiveTab("inquiries")}
                      className="tf-link-underline"
                    >
                      {isId ? "Lihat Semua" : "View All"}
                    </button>
                  </div>
                  <InquiryHistory inquiries={inquiries.slice(0, 2)} />
                </div>
              )}
            </div>
          )}

          {activeTab === "orders" && (
            <div>
              <div className="mb-6 flex flex-wrap items-end justify-between gap-4 border-b border-line pb-4">
                <div>
                  <h2 className="font-display text-3xl font-normal text-ink">
                    {isId ? "Riwayat Pesanan" : "Order History"}
                  </h2>
                  <p className="mt-1.5 text-[13.5px] text-ink-soft">
                    {isId
                      ? `Pesanan yang dibuat menggunakan ${profile.email}.`
                      : `Orders placed with ${profile.email}.`}
                  </p>
                </div>
                <Link href="/track" className="tf-link-underline">
                  {isId ? "Lacak Nomor Pesanan" : "Track by Order Number"}
                </Link>
              </div>
              <OrderHistory orders={orders} />
            </div>
          )}

          {activeTab === "inquiries" && (
            <div>
              <div className="mb-6 flex flex-wrap items-end justify-between gap-4 border-b border-line pb-4">
                <div>
                  <h2 className="font-display text-3xl font-normal text-ink">
                    {isId ? "Permintaan Quote" : "Wholesale Inquiries"}
                  </h2>
                  <p className="mt-1.5 text-[13.5px] text-ink-soft">
                    {isId
                      ? "Daftar permintaan penawaran yang dikirim saat login."
                      : "Quote requests submitted while signed in."}
                  </p>
                </div>
                <Link href="/inquiry" className="tf-link-underline">
                  {isId ? "Buka Tas Belanja" : "Open Shopping Bag"}
                </Link>
              </div>
              <InquiryHistory inquiries={inquiries} />
            </div>
          )}

          {activeTab === "profile" && (
            <div>
              <div className="border-b border-line pb-4">
                <h2 className="font-display text-3xl font-normal text-ink">
                  {isId ? "Detail Profil" : "Profile Details"}
                </h2>
                <p className="mt-1.5 text-[13.5px] text-ink-soft">
                  {isId
                    ? "Informasi akun terdaftar untuk pesanan dan komunikasi studio."
                    : "Your registered details used for orders and studio correspondence."}
                </p>
              </div>

              <dl className="divide-y divide-line border-b border-line">
                {profileRows.map((row) => (
                  <div
                    key={row.label}
                    className="grid gap-1.5 py-5 sm:grid-cols-[180px_1fr] sm:items-center sm:gap-6"
                  >
                    <dt className="text-[11px] font-medium uppercase tracking-[0.18em] text-ink-soft">
                      {row.label}
                    </dt>
                    <dd className="text-[14.5px] text-ink">{row.value}</dd>
                  </div>
                ))}
              </dl>

              <div className="mt-10 flex flex-wrap items-center gap-6">
                <Link href="/forgot-password" className="tf-btn tf-btn-outline">
                  {isId ? "Reset Password" : "Change Password"}
                </Link>
                <SignOutButton />
              </div>
            </div>
          )}

          {/* Editorial Assistance Strip */}
          <div className="mt-16 flex flex-wrap items-center justify-between gap-6 border-t border-line pt-8">
            <p className="max-w-lg text-[13.5px] leading-relaxed text-ink-soft">
              {isId
                ? "Butuh bantuan pesanan atau penyesuaian kustom? Email tim kami di "
                : "Need help with an order or custom request? Email our studio at "}
              <a
                href={`mailto:${CONTACT.emails[0].address}`}
                className="text-ink underline underline-offset-4 hover:opacity-65"
              >
                {CONTACT.emails[0].address}
              </a>
              .
            </p>
            <Link href="/shop" className="tf-link-underline">
              {isId ? "Jelajahi Koleksi" : "Explore Collection"}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
