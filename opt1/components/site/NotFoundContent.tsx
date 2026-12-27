"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useLanguage } from "@/context/LanguageContext";

const POPULAR_LINKS = [
  { href: "/shop", en: "All Jewelry", id: "Semua Perhiasan" },
  { href: "/shop?category=rings", en: "Rings", id: "Cincin" },
  { href: "/services", en: "Workshop Services", id: "Layanan Workshop" },
  { href: "/track", en: "Track Order", id: "Lacak Pesanan" },
  { href: "/contact", en: "Contact Us", id: "Hubungi Kami" },
];

export function NotFoundContent() {
  const { language } = useLanguage();
  const isId = language === "id";
  const router = useRouter();
  const [query, setQuery] = useState("");

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) {
      router.push("/shop");
      return;
    }
    router.push(`/shop?q=${encodeURIComponent(trimmed)}`);
  }

  return (
    <section className="bg-white px-5 py-24 sm:px-10 lg:py-32">
      <div className="mx-auto max-w-5xl text-center">
        {/* Minimal Hairline Emblem */}
        <svg
          width="48"
          height="48"
          viewBox="0 0 48 48"
          fill="none"
          stroke="currentColor"
          strokeWidth="0.9"
          className="mx-auto text-ink"
          aria-hidden="true"
        >
          <polygon points="14,13 34,13 42,22 24,41 6,22" />
          <line x1="6" y1="22" x2="42" y2="22" />
          <polyline points="14,13 18,22 24,41" />
          <polyline points="34,13 30,22 24,41" />
          <polyline points="18,22 24,13 30,22" />
        </svg>

        <p className="mt-7 text-[11px] font-medium uppercase tracking-[0.26em] text-ink-soft">
          {isId ? "Halaman Tidak Ditemukan · 404" : "Error 404"}
        </p>

        <h1 className="mt-3 font-display text-3xl font-normal tracking-tight text-ink sm:text-[2.75rem] sm:leading-[1.15] lg:whitespace-nowrap lg:text-[3.1rem]">
          {isId
            ? "Maaf, Halaman Ini Tidak Dapat Ditemukan"
            : "We're Sorry, This Page Could Not Be Found"}
        </h1>

        <p className="mx-auto mt-5 max-w-lg text-[14.5px] leading-relaxed text-ink-soft">
          {isId
            ? "Tautan yang Anda buka mungkin telah dipindahkan atau tidak lagi tersedia. Silakan kembali ke beranda atau cari koleksi perhiasan kami."
            : "The link you followed may have moved or is no longer available. Please return home, search our catalog, or explore one of the destinations below."}
        </p>

        {/* Quiet Inline Search */}
        <form
          onSubmit={handleSearch}
          className="mx-auto mt-9 flex max-w-md border border-line bg-paper transition-colors focus-within:border-ink"
        >
          <label htmlFor="not-found-search" className="sr-only">
            {isId ? "Cari koleksi" : "Search catalog"}
          </label>
          <input
            id="not-found-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={
              isId ? "Cari cincin, liontin, manik..." : "Search rings, beads, findings..."
            }
            className="h-12 min-w-0 flex-1 bg-transparent px-4 text-[13.5px] text-ink placeholder:text-ink-soft/70 focus:outline-none"
          />
          <button
            type="submit"
            className="shrink-0 border-l border-line px-5 text-[10.5px] font-medium uppercase tracking-[0.18em] text-ink transition-colors hover:bg-ink hover:text-white"
          >
            {isId ? "Cari" : "Search"}
          </button>
        </form>

        {/* Primary Actions */}
        <div className="mt-9 flex flex-wrap items-center justify-center gap-6">
          <Link href="/" className="tf-btn tf-btn-solid">
            {isId ? "Kembali ke Beranda" : "Return Home"}
          </Link>
          <Link href="/shop" className="tf-btn tf-btn-outline">
            {isId ? "Jelajahi Koleksi" : "Explore Collection"}
          </Link>
        </div>

        {/* Popular Destinations Strip */}
        <div className="mx-auto mt-16 max-w-2xl border-t border-line pt-10">
          <p className="text-[10.5px] font-medium uppercase tracking-[0.22em] text-ink-soft">
            {isId ? "Tautan Populer" : "Popular Destinations"}
          </p>
          <nav
            aria-label={isId ? "Tautan populer" : "Popular destinations"}
            className="mt-5 flex flex-wrap items-center justify-center gap-x-7 gap-y-3"
          >
            {POPULAR_LINKS.map((item) => (
              <Link key={item.href} href={item.href} className="tf-link-underline">
                {isId ? item.id : item.en}
              </Link>
            ))}
          </nav>
        </div>
      </div>
    </section>
  );
}
