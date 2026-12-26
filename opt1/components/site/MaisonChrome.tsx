"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useLanguage } from "@/context/LanguageContext";
import { useCurrency } from "@/context/CurrencyContext";
import { useAuth } from "@/context/AuthContext";
import { useInquiry } from "@/context/InquiryContext";
import { MEGA_MENU_SECTIONS } from "@/components/landing/megaMenuData";

function resolveHref(href: string): string {
  return href.startsWith("#") ? `/${href}` : href;
}

export function MaisonChrome() {
  const { language, toggleLanguage } = useLanguage();
  const { currency, toggleCurrency } = useCurrency();
  const { user } = useAuth();
  const { itemCount } = useInquiry();
  const isId = language === "id";

  const closeMenuTimerRef = useRef<number | null>(null);
  const [announceOpen, setAnnounceOpen] = useState(true);
  const [scrolledDown, setScrolledDown] = useState(false);
  const [headerHidden, setHeaderHidden] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeMenu, setActiveMenu] = useState<string | null>(null);
  const [renderedMenuKey, setRenderedMenuKey] = useState<string>(
    MEGA_MENU_SECTIONS[0].key,
  );
  const [menuShift, setMenuShift] = useState(0);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setActiveMenu(null);
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      if (closeMenuTimerRef.current) window.clearTimeout(closeMenuTimerRef.current);
    };
  }, []);

  useEffect(() => {
    let rafId = 0;
    let lastY = Math.max(0, window.scrollY);
    const onScroll = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        const y = Math.max(0, window.scrollY);
        setScrolledDown(y > 40);
        const delta = y - lastY;
        if (y <= 140) {
          setHeaderHidden(false);
          lastY = y;
        } else if (delta > 8) {
          setHeaderHidden(true);
          setActiveMenu(null);
          lastY = y;
        } else if (delta < -6) {
          setHeaderHidden(false);
          lastY = y;
        }
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  const clearCloseMenuTimer = () => {
    if (closeMenuTimerRef.current) {
      window.clearTimeout(closeMenuTimerRef.current);
      closeMenuTimerRef.current = null;
    }
  };

  const openMenu = (key: string) => {
    clearCloseMenuTimer();
    if (activeMenu === null) {
      setMenuShift(0);
    } else if (key !== activeMenu) {
      const prevIdx = MEGA_MENU_SECTIONS.findIndex((s) => s.key === activeMenu);
      const nextIdx = MEGA_MENU_SECTIONS.findIndex((s) => s.key === key);
      setMenuShift(nextIdx > prevIdx ? 12 : -12);
    }
    setRenderedMenuKey(key);
    setActiveMenu(key);
  };

  const scheduleCloseMenu = () => {
    clearCloseMenuTimer();
    closeMenuTimerRef.current = window.setTimeout(() => {
      setActiveMenu(null);
    }, 200);
  };

  const closeMenuNow = () => {
    clearCloseMenuTimer();
    setActiveMenu(null);
  };

  const navLinks = MEGA_MENU_SECTIONS.map((section) => ({
    key: section.key,
    href: resolveHref(section.href),
    label: isId ? section.labelId : section.labelEn,
  }));

  const isMenuOpen = activeMenu !== null;
  const renderedMenuSection = useMemo(
    () =>
      MEGA_MENU_SECTIONS.find((s) => s.key === renderedMenuKey) ??
      MEGA_MENU_SECTIONS[0],
    [renderedMenuKey],
  );

  return (
    <>
      <div
        className={`tf-mega-backdrop${isMenuOpen ? " is-open" : ""}`}
        onClick={closeMenuNow}
        aria-hidden="true"
      />

      <div
        className={`tf-chrome is-solid is-always-solid${scrolledDown ? " is-scrolled" : ""}${
          isMenuOpen ? " is-menu-open" : ""
        }${headerHidden && !mobileMenuOpen && !isMenuOpen ? " is-hidden" : ""}`}
        onMouseEnter={clearCloseMenuTimer}
        onMouseLeave={scheduleCloseMenu}
      >
        {announceOpen && (
          <div className="tf-announce">
            <span>
              {isId
                ? "Pengiriman internasional berasuransi gratis untuk pesanan di atas $2,000."
                : "Complimentary Insured Worldwide Shipping on Orders Over $2,000."}
            </span>
            <Link href="/shipping">{isId ? "Pelajari" : "Learn More"}</Link>
            <button
              type="button"
              className="tf-announce-close"
              onClick={() => setAnnounceOpen(false)}
              aria-label={isId ? "Tutup pengumuman" : "Dismiss announcement"}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <line x1="6" y1="6" x2="18" y2="18" />
                <line x1="18" y1="6" x2="6" y2="18" />
              </svg>
            </button>
          </div>
        )}

        <header className="tf-header">
          <div className="tf-header-inner">
            <div className="tf-header-left">
              <button
                type="button"
                className="tf-mobile-menu-btn"
                onClick={() => setMobileMenuOpen(true)}
                aria-label="Open menu"
              >
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.25">
                  <line x1="3" y1="7" x2="21" y2="7" />
                  <line x1="3" y1="12" x2="21" y2="12" />
                  <line x1="3" y1="17" x2="21" y2="17" />
                </svg>
              </button>

              <Link
                href="/"
                className="tf-scrolled-emblem tf-desktop-only"
                aria-label="Artfuli Jewelry"
              >
                <img src="/images/artfuli-emblem.png" alt="Artfuli emblem" />
              </Link>

              <Link href="/shop" className="tf-util-link tf-desktop-only" aria-label="Search catalog">
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.35">
                  <circle cx="11" cy="11" r="7" />
                  <line x1="16.5" y1="16.5" x2="21" y2="21" />
                </svg>
                <span>{isId ? "Cari" : "Search"}</span>
              </Link>

              <button
                type="button"
                className="tf-util-btn tf-desktop-only"
                onClick={toggleLanguage}
                aria-label="Toggle language"
              >
                {language === "en" ? "EN / ID" : "ID / EN"}
              </button>

              <button
                type="button"
                className="tf-util-btn tf-desktop-only"
                onClick={toggleCurrency}
                aria-label="Toggle currency"
              >
                {currency}
              </button>
            </div>

            <div className="tf-header-center">
              <Link href="/" className="tf-wordmark" aria-label="Artfuli Jewelry">
                <img
                  src="/images/artfuli-emblem.png"
                  alt="Artfuli emblem"
                  className="tf-logo-emblem"
                />
                <img
                  src="/images/artfuli-wordmark.png"
                  alt="Artfuli Jewelry"
                  className="tf-logo-wordmark is-dark"
                />
              </Link>

              <nav className="tf-header-nav" aria-label="Primary navigation">
                {navLinks.map((item) => (
                  <Link
                    key={item.key}
                    href={item.href}
                    className={activeMenu === item.key ? "is-active" : undefined}
                    aria-expanded={activeMenu === item.key}
                    aria-controls="tf-sub-mega-shell"
                    onMouseEnter={() => openMenu(item.key)}
                    onFocus={() => openMenu(item.key)}
                    onClick={closeMenuNow}
                  >
                    {item.label}
                  </Link>
                ))}
              </nav>
            </div>

            <div className="tf-header-right">
              <Link href="/contact" className="tf-util-link tf-desktop-only">
                {isId ? "Hubungi Kami" : "Contact Us"}
              </Link>

              <Link
                href={user ? "/account" : "/login"}
                className="tf-util-link tf-desktop-only"
                aria-label={user ? (isId ? "Akun Saya" : "My Account") : isId ? "Masuk" : "Sign In"}
              >
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.35">
                  <circle cx="12" cy="8" r="4" />
                  <path d="M5 20c0-3.8 3.1-6 7-6s7 2.2 7 6" />
                </svg>
              </Link>

              <Link
                href="/inquiry"
                className="tf-util-link tf-bag-btn"
                aria-label={
                  isId
                    ? `Daftar inquiry (${itemCount} item)`
                    : `Inquiry bag (${itemCount} items)`
                }
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.35">
                  <path d="M6 8h12l1 12H5L6 8Z" />
                  <path d="M9 8V6a3 3 0 0 1 6 0v2" />
                </svg>
                {itemCount > 0 && <span className="tf-bag-badge">{itemCount}</span>}
              </Link>
            </div>
          </div>
        </header>

        <div
          id="tf-sub-mega-shell"
          className={`tf-mega-shell${isMenuOpen ? " is-open" : ""}`}
          role="region"
          aria-label={isId ? renderedMenuSection.labelId : renderedMenuSection.labelEn}
          aria-hidden={!isMenuOpen}
          inert={!isMenuOpen}
          onMouseEnter={clearCloseMenuTimer}
        >
          <div className="tf-mega-shell-clip">
            <div className="tf-mega-panel">
              <div
                className="tf-mega-inner"
                key={renderedMenuSection.key}
                style={{ ["--mega-shift" as string]: `${menuShift}px` }}
              >
                <div className="tf-mega-links-wrap">
                  <div className="tf-mega-columns">
                    {renderedMenuSection.columns.map((col, idx) => (
                      <div
                        key={col.headingEn}
                        className="tf-mega-col"
                        style={{ ["--mega-delay" as string]: `${90 + idx * 75}ms` }}
                      >
                        <p className="tf-mega-heading">
                          {isId ? col.headingId : col.headingEn}
                        </p>
                        <ul className="tf-mega-list">
                          {col.links.map((link) => (
                            <li key={link.labelEn}>
                              <Link href={resolveHref(link.href)} onClick={closeMenuNow}>
                                {isId ? link.labelId : link.labelEn}
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>

                  {renderedMenuSection.viewAll && (
                    <Link
                      href={resolveHref(renderedMenuSection.viewAll.href)}
                      className="tf-mega-view-all"
                      onClick={closeMenuNow}
                    >
                      <span>
                        {isId
                          ? renderedMenuSection.viewAll.labelId
                          : renderedMenuSection.viewAll.labelEn}
                      </span>
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4">
                        <line x1="5" y1="12" x2="19" y2="12" />
                        <polyline points="13 6 19 12 13 18" />
                      </svg>
                    </Link>
                  )}
                </div>

                <div
                  className={`tf-mega-features${
                    renderedMenuSection.features.length === 1 ? " is-single" : ""
                  }`}
                >
                  {renderedMenuSection.features.map((feat, idx) => (
                    <Link
                      key={feat.titleEn}
                      href={resolveHref(feat.href)}
                      className="tf-mega-feature-card"
                      style={{ ["--mega-delay" as string]: `${170 + idx * 90}ms` }}
                      onClick={closeMenuNow}
                    >
                      <div
                        className={`tf-mega-feature-media${
                          renderedMenuSection.features.length === 1 ? " is-wide" : ""
                        }`}
                      >
                        {feat.image && (
                          <img
                            src={feat.image}
                            alt={isId ? feat.titleId : feat.titleEn}
                            className="tf-mega-feature-img"
                          />
                        )}
                      </div>
                      <p className="tf-mega-feature-title">
                        {isId ? feat.titleId : feat.titleEn}
                      </p>
                      <span className="tf-mega-feature-cta">
                        {isId ? feat.ctaId : feat.ctaEn}
                      </span>
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {mobileMenuOpen && (
        <div
          className="tf-mobile-drawer"
          role="dialog"
          aria-modal="true"
          aria-label="Navigation menu"
          onClick={(e) => {
            if (e.target === e.currentTarget) setMobileMenuOpen(false);
          }}
        >
          <div className="tf-mobile-panel">
            <div className="tf-mobile-panel-head">
              <Link href="/" className="tf-wordmark" onClick={() => setMobileMenuOpen(false)}>
                <img
                  src="/images/artfuli-emblem.png"
                  alt="Artfuli emblem"
                  className="tf-logo-emblem"
                />
                <img
                  src="/images/artfuli-wordmark.png"
                  alt="Artfuli Jewelry"
                  className="tf-logo-wordmark"
                />
              </Link>
              <button
                type="button"
                className="tf-util-btn"
                onClick={() => setMobileMenuOpen(false)}
              >
                {isId ? "Tutup" : "Close"}
              </button>
            </div>
            <nav className="tf-mobile-links">
              <Link href="/shop" onClick={() => setMobileMenuOpen(false)}>
                {isId ? "Cari Katalog" : "Search Catalog"}
              </Link>
              {navLinks.map((item) => (
                <Link
                  key={item.label}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                >
                  {item.label}
                </Link>
              ))}
              <Link href="/contact" onClick={() => setMobileMenuOpen(false)}>
                {isId ? "Hubungi Kami" : "Contact Us"}
              </Link>
              <Link
                href={user ? "/account" : "/login"}
                onClick={() => setMobileMenuOpen(false)}
              >
                {user ? (isId ? "Akun Saya" : "My Account") : isId ? "Masuk / Daftar" : "Sign In"}
              </Link>
              <Link href="/admin/login" onClick={() => setMobileMenuOpen(false)}>
                Admin
              </Link>
            </nav>
            <div style={{ display: "flex", gap: 12, marginTop: "auto" }}>
              <button type="button" className="tf-alloy-btn" onClick={toggleLanguage}>
                {language.toUpperCase()}
              </button>
              <button type="button" className="tf-alloy-btn" onClick={toggleCurrency}>
                {currency}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
