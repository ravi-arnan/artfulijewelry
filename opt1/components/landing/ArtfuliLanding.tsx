"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useLanguage } from "@/context/LanguageContext";
import { useCurrency } from "@/context/CurrencyContext";
import { useAuth } from "@/context/AuthContext";
import { SkipLink } from "@/components/site/SkipLink";
import { MEGA_MENU_SECTIONS } from "./megaMenuData";

type AlloyKey = "silver" | "vermeil";

interface BagItem {
  id: string;
  name: string;
  alloy: string;
  size: string;
  priceUsd: number;
  priceIdr: number;
  qty: number;
  img: string;
}

interface IconicPiece {
  id: string;
  sku: string;
  collection: string;
  nameEn: string;
  nameId: string;
  image: string;
  photo?: string;
  silverUsd: number;
  vermeilUsd: number;
  defaultSize: string;
}

const CATEGORIES: {
  key: string;
  labelEn: string;
  labelId: string;
  photo?: string;
  href: string;
}[] = [
  {
    key: "rings",
    labelEn: "Rings",
    labelId: "Cincin",
    photo: "/images/cat-rings.webp",
    href: "/shop?category=rings",
  },
  {
    key: "cuffs",
    labelEn: "Bracelets & Cuffs",
    labelId: "Gelang & Cuff",
    photo: "/images/cat-cuffs.webp",
    href: "/shop?category=bracelets",
  },
  {
    key: "pendants",
    labelEn: "Necklaces & Pendants",
    labelId: "Kalung & Liontin",
    photo: "/images/cat-pendants.webp",
    href: "/shop?category=pendants",
  },
  {
    key: "earrings",
    labelEn: "Earrings",
    labelId: "Anting",
    photo: "/images/cat-earrings.webp",
    href: "/shop?category=earrings",
  },
];

const ICONIC_PIECES: IconicPiece[] = [
  {
    id: "wdr001ss",
    sku: "WDR001SS",
    collection: "Artfuli Signature",
    nameEn: "Filigree Scroll Band",
    nameId: "Cincin Filigree Scroll",
    image: "/products/WDR001SS.jpg",
    photo: "/images/icon-wdr001ss.webp",
    silverUsd: 165,
    vermeilUsd: 215,
    defaultSize: "US 7",
  },
  {
    id: "brgl102sp",
    sku: "BRGL102SP",
    collection: "Artfuli Archive",
    nameEn: "Twisted Cable Filigree Cuff",
    nameId: "Gelang Cable Filigree",
    image: "/products/BRGL102X2.jpg",
    photo: "/images/icon-brgl102sp.webp",
    silverUsd: 245,
    vermeilUsd: 315,
    defaultSize: "Standard",
  },
  {
    id: "brs07",
    sku: "BRS07",
    collection: "Bali Editions",
    nameEn: "Engraved Oval Link Bracelet",
    nameId: "Gelang Rantai Oval Ukir",
    image: "/products/BRS07.jpg",
    photo: "/images/icon-brs07.webp",
    silverUsd: 280,
    vermeilUsd: 355,
    defaultSize: "19 cm",
  },
  {
    id: "pc7142",
    sku: "PC7142",
    collection: "Artfuli Signature",
    nameEn: "Tree of Life Pendant",
    nameId: "Liontin Tree of Life",
    image: "/products/PC7142.jpg",
    photo: "/images/icon-pc7142.webp",
    silverUsd: 120,
    vermeilUsd: 165,
    defaultSize: "42 cm",
  },
  {
    id: "bsr08",
    sku: "BSR08",
    collection: "Artfuli Archive",
    nameEn: "Granulated Scroll Cuff",
    nameId: "Cuff Sulur & Granulasi",
    image: "/products/BRS08.jpg",
    photo: "/images/icon-bsr08.webp",
    silverUsd: 320,
    vermeilUsd: 410,
    defaultSize: "Standard",
  },
  {
    id: "bz25br7",
    sku: "BZ25BR7",
    collection: "Bali Editions",
    nameEn: "Byzantine Chain Bracelet",
    nameId: "Gelang Rantai Byzantine",
    image: "/products/BR7.jpg",
    photo: "/images/icon-bz25br7.webp",
    silverUsd: 295,
    vermeilUsd: 375,
    defaultSize: "19 cm",
  },
  {
    id: "br12",
    sku: "BR12",
    collection: "Artfuli Archive",
    nameEn: "Woven Box Link Bracelet",
    nameId: "Gelang Anyam Kotak Perak",
    image: "/products/BR12D_BR.jpg",
    photo: "/images/icon-br12.webp",
    silverUsd: 265,
    vermeilUsd: 340,
    defaultSize: "19 cm",
  },
  {
    id: "pb103",
    sku: "PB103",
    collection: "Artfuli Signature",
    nameEn: "Heart Prayer Box Locket",
    nameId: "Liontin Prayer Box Hati",
    image: "/products/PB103X.jpg",
    photo: "/images/icon-pb103.webp",
    silverUsd: 110,
    vermeilUsd: 150,
    defaultSize: "42 cm",
  },
  {
    id: "pc7143",
    sku: "PC7143",
    collection: "Bali Editions",
    nameEn: "Heart Tree of Life Pendant",
    nameId: "Liontin Heart Tree of Life",
    image: "/products/PC7143.jpg",
    photo: "/images/icon-pc7143.webp",
    silverUsd: 125,
    vermeilUsd: 170,
    defaultSize: "42 cm",
  },
  {
    id: "up116",
    sku: "UP116",
    collection: "Artfuli Signature",
    nameEn: "Red Druzy Bezel Pendant",
    nameId: "Liontin Druzy Merah",
    image: "/products/UP116.jpg",
    photo: "/images/icon-up116.webp",
    silverUsd: 175,
    vermeilUsd: 225,
    defaultSize: "45 cm",
  },
];

const USD_TO_IDR = 16000;
const WHATSAPP_NUMBER = "6287883992277";
const SALES_EMAIL = "info@artfulijewelry.id";
const BAG_STORAGE_KEY = "artfuli_maison_bag";

function PhotoPlaceholder({
  label,
  size,
  tone = "light",
}: {
  label: string;
  size?: string;
  tone?: "light" | "dark" | "thumb";
}) {
  const cls =
    tone === "dark"
      ? "tf-ph is-dark"
      : tone === "thumb"
        ? "tf-ph is-thumb"
        : "tf-ph";
  return (
    <div className={cls} aria-label={label}>
      <span className="tf-ph-label">{label}</span>
      {size && tone !== "thumb" ? <span className="tf-ph-size">{size}</span> : null}
    </div>
  );
}

export function ArtfuliLanding() {
  const { language, toggleLanguage } = useLanguage();
  const { currency, toggleCurrency, resolvePrice, formatPrice } = useCurrency();
  const { user } = useAuth();
  const isId = language === "id";

  const rootRef = useRef<HTMLDivElement>(null);
  const heroVideoRef = useRef<HTMLVideoElement>(null);
  const sliderRef = useRef<HTMLDivElement>(null);
  const closeMenuTimerRef = useRef<number | null>(null);
  const [sliderProgress, setSliderProgress] = useState(0);
  const [sliderThumbPct, setSliderThumbPct] = useState(40);
  const [sliderCanPrev, setSliderCanPrev] = useState(false);
  const [sliderCanNext, setSliderCanNext] = useState(true);
  const [bagOpen, setBagOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeMenu, setActiveMenu] = useState<string | null>(null);
  const [renderedMenuKey, setRenderedMenuKey] = useState<string>(MEGA_MENU_SECTIONS[0].key);
  const [menuShift, setMenuShift] = useState(0);
  const [videoPlaying, setVideoPlaying] = useState(true);
  const [hasHeroVideo, setHasHeroVideo] = useState(true);
  const [headerSolid, setHeaderSolid] = useState(false);
  const [headerHidden, setHeaderHidden] = useState(false);
  const [scrolledDown, setScrolledDown] = useState(false);
  const [announceOpen, setAnnounceOpen] = useState(true);
  const [bag, setBag] = useState<BagItem[]>([]);
  const [bagHydrated, setBagHydrated] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  // Private consultation form state
  const [inqName, setInqName] = useState("");
  const [inqEmail, setInqEmail] = useState("");
  const [inqMetal, setInqMetal] = useState("925 Sterling Silver");
  const [inqNotes, setInqNotes] = useState("");
  const [newsEmail, setNewsEmail] = useState("");

  useEffect(() => {
    try {
      const raw = localStorage.getItem(BAG_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) setBag(parsed);
      }
    } catch {
      // ignore storage errors
    } finally {
      setBagHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!bagHydrated) return;
    try {
      localStorage.setItem(BAG_STORAGE_KEY, JSON.stringify(bag));
    } catch {
      // ignore storage errors
    }
  }, [bag, bagHydrated]);

  useEffect(() => {
    if (!toast) return;
    const id = window.setTimeout(() => setToast(null), 2600);
    return () => window.clearTimeout(id);
  }, [toast]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setActiveMenu(null);
        setBagOpen(false);
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      if (closeMenuTimerRef.current) window.clearTimeout(closeMenuTimerRef.current);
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

  // Drive transparent-to-solid header & curtain scroll-overlap hero fade
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let rafId = 0;
    let lastY = Math.max(0, window.scrollY);
    const onScroll = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        const y = Math.max(0, window.scrollY);
        const solidThreshold = Math.max(80, window.innerHeight * 0.72);
        const hideThreshold = 140;
        setHeaderSolid(y >= solidThreshold);
        setScrolledDown(y > 40);

        const delta = y - lastY;
        if (y <= hideThreshold) {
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

        if (!reduced) {
          const range = Math.max(480, window.innerHeight * 0.82);
          const progress = Math.min(1, Math.max(0, y / range));
          root.style.setProperty("--hero-progress", progress.toFixed(3));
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

  // Set calm cinematic playback speed once hero video mounts & respect reduced motion
  useEffect(() => {
    const vid = heroVideoRef.current;
    if (!vid) return;
    vid.playbackRate = 0.9;
    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      vid.pause();
      setVideoPlaying(false);
    }
  }, []);

  // Track horizontal slider scroll progress & arrow states
  useEffect(() => {
    const el = sliderRef.current;
    if (!el) return;
    let rafId = 0;

    const syncSlider = () => {
      const maxScroll = Math.max(0, el.scrollWidth - el.clientWidth);
      const thumb = el.scrollWidth > 0 ? Math.min(100, Math.max(18, (el.clientWidth / el.scrollWidth) * 100)) : 100;
      const ratio = maxScroll > 0 ? Math.min(1, Math.max(0, el.scrollLeft / maxScroll)) : 0;
      setSliderThumbPct(thumb);
      setSliderProgress(ratio);
      setSliderCanPrev(el.scrollLeft > 4);
      setSliderCanNext(maxScroll > 4 && el.scrollLeft < maxScroll - 4);
    };

    const onScroll = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(syncSlider);
    };

    syncSlider();
    el.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", syncSlider);
    return () => {
      cancelAnimationFrame(rafId);
      el.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", syncSlider);
    };
  }, []);

  const scrollIconsBy = (dir: -1 | 1) => {
    const el = sliderRef.current;
    if (!el) return;
    const styles = window.getComputedStyle(el);
    const gap = parseFloat(styles.columnGap || styles.gap || "24") || 24;
    const pageStep = el.clientWidth + gap;
    const maxScroll = Math.max(0, el.scrollWidth - el.clientWidth);
    const target = Math.min(maxScroll, Math.max(0, el.scrollLeft + dir * pageStep));
    el.scrollTo({ left: target, behavior: "smooth" });
  };

  const handleSliderTrackClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = sliderRef.current;
    if (!el) return;
    const maxScroll = Math.max(0, el.scrollWidth - el.clientWidth);
    if (maxScroll <= 0) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const clickRatio = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
    el.scrollTo({ left: clickRatio * maxScroll, behavior: "smooth" });
  };

  const toggleHeroPlayback = () => {
    const vid = heroVideoRef.current;
    if (vid && hasHeroVideo) {
      if (vid.paused) {
        vid.play().catch(() => {});
        setVideoPlaying(true);
      } else {
        vid.pause();
        setVideoPlaying(false);
      }
      return;
    }
    setVideoPlaying((prev) => !prev);
  };

  const addToBag = (piece: IconicPiece) => {
    const unitUsd = piece.silverUsd;
    const itemName = isId ? piece.nameId : piece.nameEn;
    const defaultAlloy = "925 Sterling Silver";
    setBag((prev) => {
      const idx = prev.findIndex(
        (x) => x.id === piece.sku && x.alloy === defaultAlloy && x.size === piece.defaultSize
      );
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = { ...next[idx], qty: next[idx].qty + 1 };
        return next;
      }
      return [
        ...prev,
        {
          id: piece.sku,
          name: itemName,
          alloy: defaultAlloy,
          size: piece.defaultSize,
          priceUsd: unitUsd,
          priceIdr: unitUsd * USD_TO_IDR,
          qty: 1,
          img: piece.photo || piece.image,
        },
      ];
    });
    setToast(isId ? `${itemName} ditambahkan` : `${itemName} added to bag`);
    setBagOpen(true);
  };

  const updateQty = (index: number, delta: number) => {
    setBag((prev) => {
      const next = [...prev];
      const item = next[index];
      if (!item) return prev;
      const qty = item.qty + delta;
      if (qty <= 0) next.splice(index, 1);
      else next[index] = { ...item, qty };
      return next;
    });
  };

  const bagCount = useMemo(() => bag.reduce((sum, x) => sum + x.qty, 0), [bag]);
  const bagSubtotal = useMemo(() => {
    const raw = bag.reduce(
      (sum, x) => sum + (currency === "IDR" ? x.priceIdr : x.priceUsd) * x.qty,
      0
    );
    return formatPrice(raw);
  }, [bag, currency, formatPrice]);

  const buildOrderMessage = () => {
    const lines = bag.map(
      (it, idx) =>
        `${idx + 1}. ${it.name} (${it.alloy}, ${it.size}) x${it.qty} = ${
          resolvePrice({
            priceUsd: it.priceUsd * it.qty,
            priceIdr: it.priceIdr * it.qty,
          }).formatted
        }`
    );
    return [
      "Hello Artfuli Jewelry Atelier,",
      "I would like to place an order for:",
      "",
      ...lines,
      "",
      `Estimated subtotal: ${bagSubtotal}`,
      "Please advise on casting lead time and shipping.",
    ].join("\n");
  };

  const buildInquiryMessage = () =>
    [
      "Hello Artfuli Jewelry Atelier,",
      "",
      `Name: ${inqName || "-"}`,
      `Email: ${inqEmail || "-"}`,
      `Preferred Metal: ${inqMetal}`,
      "",
      "Consultation Details:",
      inqNotes || "(Please share dimensions, references, or quantity)",
    ].join("\n");

  const handleInquiryMail = (e: React.FormEvent) => {
    e.preventDefault();
    const subject = encodeURIComponent(`Private Consultation: ${inqName || "Client"}`);
    const body = encodeURIComponent(buildInquiryMessage());
    window.location.href = `mailto:${SALES_EMAIL}?subject=${subject}&body=${body}`;
    setToast(isId ? "Membuka draft email" : "Opening email draft");
  };

  const handleNewsletter = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsEmail.trim()) return;
    const subject = encodeURIComponent("Newsletter Subscription - Artfuli Jewelry");
    const body = encodeURIComponent(
      `Hello Artfuli Jewelry Atelier,\n\nPlease subscribe ${newsEmail.trim()} to atelier updates and new editions.`
    );
    window.location.href = `mailto:${SALES_EMAIL}?subject=${subject}&body=${body}`;
    setNewsEmail("");
    setToast(isId ? "Membuka draft langganan..." : "Opening subscription draft...");
  };

  const bagWaHref = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(buildOrderMessage())}`;
  const bagMailHref = `mailto:${SALES_EMAIL}?subject=${encodeURIComponent(
    "Order Inquiry - Artfuli Jewelry"
  )}&body=${encodeURIComponent(buildOrderMessage())}`;
  const inquiryWaHref = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
    buildInquiryMessage()
  )}`;

  const navLinks = MEGA_MENU_SECTIONS.map((section) => ({
    key: section.key,
    href: section.href,
    label: isId ? section.labelId : section.labelEn,
  }));

  const isMenuOpen = activeMenu !== null;
  const renderedMenuSection = useMemo(
    () =>
      MEGA_MENU_SECTIONS.find((s) => s.key === renderedMenuKey) ??
      MEGA_MENU_SECTIONS[0],
    [renderedMenuKey]
  );

  return (
    <div className="tf-maison" ref={rootRef}>
      <SkipLink />
      <div
        className={`tf-mega-backdrop${isMenuOpen ? " is-open" : ""}`}
        onClick={closeMenuNow}
        aria-hidden="true"
      />

      {/* Fixed Transparent-over-Hero -> Solid-White Chrome */}
      <div
        className={`tf-chrome${headerSolid ? " is-solid" : ""}${scrolledDown ? " is-scrolled" : ""}${
          isMenuOpen ? " is-menu-open" : ""
        }${headerHidden && !bagOpen && !mobileMenuOpen && !isMenuOpen ? " is-hidden" : ""}`}
        onMouseEnter={clearCloseMenuTimer}
        onMouseLeave={scheduleCloseMenu}
      >
        {/* Announcement Strip */}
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

        {/* Classic Two-Row Flagship Header -> Single-Row Compact on Scroll */}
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
                  src="/images/artfuli-wordmark-white.png"
                  alt="Artfuli Jewelry"
                  className="tf-logo-wordmark is-light"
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
                    aria-controls="tf-mega-shell"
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

              <button
                type="button"
                className="tf-util-btn tf-bag-btn"
                onClick={() => setBagOpen(true)}
                aria-label={
                  isId
                    ? `Buka tas belanja (${bagCount} item)`
                    : `Open shopping bag (${bagCount} items)`
                }
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.35">
                  <path d="M6 8h12l1 12H5L6 8Z" />
                  <path d="M9 8V6a3 3 0 0 1 6 0v2" />
                </svg>
                {bagCount > 0 && <span className="tf-bag-badge">{bagCount}</span>}
              </button>
            </div>
          </div>
        </header>

        {/* Full-Width Flagship Mega Menu (Desktop) */}
        <div
          id="tf-mega-shell"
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
                              <Link href={link.href} onClick={closeMenuNow}>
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
                      href={renderedMenuSection.viewAll.href}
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
                      href={feat.href}
                      className="tf-mega-feature-card"
                      style={{ ["--mega-delay" as string]: `${170 + idx * 90}ms` }}
                      onClick={closeMenuNow}
                    >
                      <div
                        className={`tf-mega-feature-media${
                          renderedMenuSection.features.length === 1 ? " is-wide" : ""
                        }`}
                      >
                        {feat.image ? (
                          <img
                            src={feat.image}
                            alt={isId ? feat.titleId : feat.titleEn}
                            className="tf-mega-feature-img"
                          />
                        ) : (
                          <PhotoPlaceholder
                            label={feat.placeholderLabel}
                            size={feat.placeholderSize}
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

      <main id="content">
        {/* 1. Full-Bleed Sticky Video Hero */}
        <section className="tf-hero" aria-label="Featured Campaign">
          {!hasHeroVideo && (
            <div
              className="tf-hero-video-ph"
              style={{ animationPlayState: videoPlaying ? "running" : "paused" }}
            >
              <span className="tf-ph-label">
                {isId ? "Video Hero Campaign" : "Hero Campaign Video"}
              </span>
              <span className="tf-ph-size">
                1280 × 720 · MP4 (/public/videos/hero-campaign.mp4)
              </span>
            </div>
          )}

          <video
            ref={heroVideoRef}
            className="tf-hero-video"
            src="/videos/hero-campaign.mp4"
            poster="/videos/hero-poster.webp"
            autoPlay
            muted
            loop
            playsInline
            preload="metadata"
            onLoadedData={() => {
              setHasHeroVideo(true);
              if (heroVideoRef.current) heroVideoRef.current.playbackRate = 0.9;
            }}
            onError={() => setHasHeroVideo(false)}
          />

          <div className="tf-hero-scrim" aria-hidden="true" />
          <div className="tf-hero-dim" aria-hidden="true" />

          <div className="tf-hero-overlay">
            <h1 className="tf-hero-title">
              {isId ? "Ikon Bali" : "Icons of Bali"}
            </h1>
            <div className="tf-hero-actions">
              <Link href="/shop" className="tf-btn tf-btn-light">
                {isId ? "Jelajahi Koleksi" : "Shop the Collection"}
              </Link>
              <a href="#consultation" className="tf-btn tf-btn-light-outline">
                {isId ? "Konsultasi Kustom" : "Private Consultation"}
              </a>
            </div>
          </div>

          <button
            type="button"
            className="tf-hero-control"
            onClick={toggleHeroPlayback}
            aria-label={videoPlaying ? "Pause background video" : "Play background video"}
            title={videoPlaying ? "Pause" : "Play"}
          >
            {videoPlaying ? (
              <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <rect x="6" y="4" width="4" height="16" />
                <rect x="14" y="4" width="4" height="16" />
              </svg>
            ) : (
              <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <polygon points="6,4 20,12 6,20" />
              </svg>
            )}
          </button>
        </section>

        {/* Curtain Wrapper: slides smoothly over the sticky hero on scroll */}
        <div className="tf-content-curtain">
        {/* 2. Shop by Category (4-Column Square Grid) */}
        <section className="tf-section" id="categories" aria-labelledby="cat-heading">
          <div className="tf-section-head">
            <h2 className="tf-serif-title" id="cat-heading">
              {isId ? "Belanja Berdasarkan Kategori" : "Shop by Category"}
            </h2>
            <p className="tf-section-sub">
              {isId
                ? "Desain abadi yang dikerjakan langsung dari bengkel perak kami di Bali."
                : "Timeless silhouettes cast and finished inside our Bali workshop."}
            </p>
          </div>

          <div className="tf-cat-grid">
            {CATEGORIES.map((cat) => (
              <Link href={cat.href} className="tf-cat-card" key={cat.key}>
                <div className="tf-cat-media">
                  {cat.photo ? (
                    <img
                      src={cat.photo}
                      alt={isId ? cat.labelId : cat.labelEn}
                      className="tf-cat-img"
                    />
                  ) : (
                    <PhotoPlaceholder
                      label={isId ? cat.labelId : cat.labelEn}
                      size="800 × 800"
                    />
                  )}
                </div>
                <span className="tf-cat-label">{isId ? cat.labelId : cat.labelEn}</span>
              </Link>
            ))}
          </div>
        </section>

        {/* 3. Split Editorial Campaign 1 */}
        <section className="tf-split" aria-labelledby="silver-heading">
          <div className="tf-split-media">
            <img
              src="/images/editorial-silver-925.webp"
              alt={isId ? "Keindahan Perak 925" : "The Art of 925 Silver"}
              className="tf-split-img"
            />
          </div>
          <div className="tf-split-body">
            <h2 className="tf-serif-title" id="silver-heading">
              {isId ? "Keindahan Perak 925" : "The Art of 925 Silver"}
            </h2>
            <p className="tf-split-copy">
              {isId
                ? "Setiap perhiasan dibuat menggunakan perak murni 925 terverifikasi dan proses finishing tangan yang teliti, menghadirkan bobot serta kilau yang bertahan lintas generasi."
                : "Each piece is cast in verified solid 925 sterling silver and finished by hand, bringing balanced weight, crisp hallmarking, and enduring luster to everyday form."}
            </p>
            <div className="tf-split-actions">
              <Link href="/certificate" className="tf-link-underline">
                {isId ? "Lihat Standar Logam" : "Learn More"}
              </Link>
            </div>
          </div>
        </section>

        {/* 4. Featured Icons Horizontal Slider */}
        <section className="tf-section tf-icons-section" id="icons" aria-labelledby="icons-heading">
          <div className="tf-section-head">
            <h2 className="tf-serif-title" id="icons-heading">
              {isId ? "Desain Ikonik" : "Iconic Designs"}
            </h2>
            <p className="tf-section-sub">
              {isId
                ? "Siluet khas Bali yang dikerjakan langsung dari perak murni 925."
                : "Signature Balinese silhouettes handcrafted in solid 925 sterling silver."}
            </p>
          </div>

          <div className="tf-slider-wrap">
            <div className="tf-product-slider" ref={sliderRef}>
              {ICONIC_PIECES.map((piece) => {
                const usd = piece.silverUsd;
                const price = resolvePrice({ priceUsd: usd, priceIdr: usd * USD_TO_IDR });
                const pieceTitle = isId ? piece.nameId : piece.nameEn;
                return (
                  <article className="tf-product-card" key={piece.id}>
                    <div className="tf-product-media">
                      <Link href={`/shop/${piece.sku}`} className="block h-full w-full" aria-label={pieceTitle}>
                        {piece.photo ? (
                          <img
                            src={piece.photo}
                            alt={pieceTitle}
                            className="tf-product-img"
                          />
                        ) : (
                          <PhotoPlaceholder
                            label={pieceTitle}
                            size="800 × 800"
                          />
                        )}
                      </Link>
                      <button
                        type="button"
                        className="tf-quick-add"
                        onClick={() => addToBag(piece)}
                      >
                        {isId ? "Tambah ke Tas" : "Add to Bag"}
                      </button>
                    </div>
                    <div className="tf-product-meta">
                      <p className="tf-product-collection">{piece.collection}</p>
                      <h3 className="tf-product-name">
                        <Link href={`/shop/${piece.sku}`} style={{ color: "inherit", textDecoration: "none" }}>
                          {pieceTitle}
                        </Link>
                      </h3>
                      <p className="tf-product-price">{price.formatted}</p>
                    </div>
                  </article>
                );
              })}
            </div>

            <div className="tf-slider-controls" aria-label={isId ? "Kontrol slider produk" : "Product slider controls"}>
              <button
                type="button"
                className="tf-slider-arrow"
                onClick={() => scrollIconsBy(-1)}
                disabled={!sliderCanPrev}
                aria-label={isId ? "Geser ke kiri" : "Previous designs"}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.35">
                  <polyline points="15 18 9 12 15 6" />
                </svg>
              </button>

              <div
                className="tf-slider-track"
                onClick={handleSliderTrackClick}
                role="presentation"
              >
                <span
                  className="tf-slider-thumb"
                  style={{
                    width: `${sliderThumbPct}%`,
                    left: `${sliderProgress * (100 - sliderThumbPct)}%`,
                  }}
                />
              </div>

              <button
                type="button"
                className="tf-slider-arrow"
                onClick={() => scrollIconsBy(1)}
                disabled={!sliderCanNext}
                aria-label={isId ? "Geser ke kanan" : "Next designs"}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.35">
                  <polyline points="9 18 15 12 9 6" />
                </svg>
              </button>
            </div>
          </div>
        </section>

        {/* 5. Full-Width Heritage Banner */}
        <section className="tf-banner" aria-labelledby="heritage-banner-heading">
          <img
            src="/images/banner-workshop.webp"
            alt={isId ? "Workshop perak Artfuli Jewelry di Bali" : "Artfuli Jewelry Bali silversmith workshop"}
          />
          <div className="tf-banner-scrim" aria-hidden="true" />
          <div className="tf-banner-content">
            <h2 className="tf-banner-title" id="heritage-banner-heading">
              {isId ? "Warisan Bali Sejak 2004" : "Handcrafted in Bali"}
            </h2>
            <p className="tf-banner-copy">
              {isId
                ? "Perpaduan keahlian pengrajin perak Bali dan presisi casting modern untuk kolektor maupun merek internasional."
                : "Pairing generations of Balinese silversmithing with modern casting discipline for collectors and international houses."}
            </p>
            <Link href="/about" className="tf-btn tf-btn-light-outline">
              {isId ? "Tentang Kami" : "About Us"}
            </Link>
          </div>
        </section>

        {/* 6. Split Editorial Campaign 2 (Reversed) */}
        <section className="tf-split is-reverse" aria-labelledby="custom-orders-split-heading">
          <div className="tf-split-body">
            <h2 className="tf-serif-title" id="custom-orders-split-heading">
              {isId ? "Pesanan Kustom & Desain 3D" : "Custom Orders & 3D Casting"}
            </h2>
            <p className="tf-split-copy">
              {isId
                ? "Dari sketsa tangan ke pemodelan CAD 3D, cetak resin, casting vakum, hingga pelapisan emas vermeil 18k. Setiap master cetakan disimpan aman untuk produksi ulang."
                : "From initial sketch to 3D CAD modeling, resin prototyping, vacuum casting, and 18k gold vermeil plating. Master molds are archived for repeatable runs."}
            </p>
            <div className="tf-split-actions">
              <a href="#consultation" className="tf-btn tf-btn-outline">
                {isId ? "Jadwalkan Konsultasi" : "Book a Consultation"}
              </a>
              <Link href="/services" className="tf-link-underline">
                {isId ? "Lihat Layanan" : "View Services"}
              </Link>
            </div>
          </div>
          <div className="tf-split-media">
            <img
              src="/images/editorial-custom-3d.webp"
              alt={isId ? "Sketsa, lilin prototipe, dan cincin perak kustom" : "Ring sketch, wax prototype, and finished custom silver signet"}
              className="tf-split-img"
            />
          </div>
        </section>

        {/* 7. Two-Column Editorial Tiles */}
        <section className="tf-section" aria-label="Material and Shipping highlights">
          <div className="tf-duo-grid">
            <article className="tf-duo-card">
              <div className="tf-duo-media">
                <img
                  src="/images/duo-gold-vermeil.webp"
                  alt={isId ? "Perhiasan emas vermeil 18k" : "18k gold vermeil cuff and dome ring"}
                />
              </div>
              <h3 className="tf-duo-title">
                {isId ? "Emas Vermeil 18k" : "18k Gold Vermeil"}
              </h3>
              <p className="tf-duo-copy">
                {isId
                  ? "Lapisan emas 18k setebal 2,5 mikron di atas perak murni 925 untuk kehangatan warna yang awet."
                  : "Heavy 2.5 micron 18k gold electroplated over solid sterling silver for lasting warmth and depth."}
              </p>
              <Link href="/certificate" className="tf-link-underline">
                {isId ? "Panduan Material" : "Explore Metal Guide"}
              </Link>
            </article>

            <article className="tf-duo-card">
              <div className="tf-duo-media">
                <img
                  src="/images/duo-delivery.webp"
                  alt={isId ? "Kemasan perhiasan turquoise dan kantong beludru" : "Turquoise jewelry gift box and navy travel pouch"}
                />
              </div>
              <h3 className="tf-duo-title">
                {isId ? "Pengiriman Global Berasuransi" : "Insured Global Delivery"}
              </h3>
              <p className="tf-duo-copy">
                {isId
                  ? "Dikirim aman dengan DHL Express dan EMS Worldwide lengkap dengan pelacakan dari Bali ke seluruh dunia."
                  : "Tracked door-to-door delivery from Bali via DHL Express and EMS Worldwide with full transit insurance."}
              </p>
              <Link href="/shipping" className="tf-link-underline">
                {isId ? "Detail Pengiriman" : "Shipping Details"}
              </Link>
            </article>
          </div>
        </section>

        {/* 8. The Artfuli Jewelry Experience (3-Column Pillars) */}
        <section className="tf-experience-wrap" aria-labelledby="exp-heading">
          <div className="tf-section">
            <div className="tf-section-head">
              <h2 className="tf-serif-title" id="exp-heading">
                {isId ? "Pengalaman Artfuli Jewelry" : "The Artfuli Jewelry Experience"}
              </h2>
            </div>

            <div className="tf-experience-grid">
              <div className="tf-exp-item">
                <svg
                  className="tf-exp-icon is-diamond"
                  viewBox="0 0 48 48"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="0.95"
                  strokeLinecap="square"
                  strokeLinejoin="miter"
                  aria-hidden="true"
                >
                  <defs>
                    <clipPath id="tf-diamond-clip">
                      <polygon points="15,10 33,10 42,20 24,40 6,20" />
                    </clipPath>
                    <linearGradient id="tf-diamond-sheen" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="rgba(129, 216, 208, 0)" />
                      <stop offset="42%" stopColor="rgba(129, 216, 208, 0)" />
                      <stop offset="50%" stopColor="rgba(255, 255, 255, 0.92)" />
                      <stop offset="58%" stopColor="rgba(129, 216, 208, 0.45)" />
                      <stop offset="100%" stopColor="rgba(129, 216, 208, 0)" />
                    </linearGradient>
                  </defs>
                  <polygon points="15,10 33,10 42,20 24,40 6,20" />
                  <line x1="6" y1="20" x2="42" y2="20" />
                  <polyline points="15,10 17,20 24,40" />
                  <polyline points="33,10 31,20 24,40" />
                  <polyline points="15,10 24,20 33,10" />
                  <g clipPath="url(#tf-diamond-clip)" stroke="none">
                    <rect
                      className="tf-diamond-sweep"
                      x="-26"
                      y="2"
                      width="36"
                      height="46"
                      fill="url(#tf-diamond-sheen)"
                    />
                  </g>
                  <path
                    className="tf-diamond-spark is-a"
                    d="M39 7 L39.8 10.2 L43 11 L39.8 11.8 L39 15 L38.2 11.8 L35 11 L38.2 10.2 Z"
                    fill="#81d8d0"
                    stroke="none"
                  />
                  <path
                    className="tf-diamond-spark is-b"
                    d="M9 6 L9.5 8 L11.5 8.5 L9.5 9 L9 11 L8.5 9 L6.5 8.5 L8.5 8 Z"
                    fill="#1d6b66"
                    stroke="none"
                  />
                </svg>
                <h3 className="tf-exp-title">
                  {isId ? "Uji Kemurnian XRF" : "Verified 925 & 18k Assay"}
                </h3>
                <p className="tf-exp-copy">
                  {isId
                    ? "Kadar perak 925 dan emas vermeil 18k terverifikasi kualitasnya."
                    : "Verified 925 sterling silver and 2.5 micron 18k gold vermeil."}
                </p>
              </div>

              <div className="tf-exp-item">
                <svg
                  className="tf-exp-icon is-envelope"
                  viewBox="0 0 48 48"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="0.95"
                  strokeLinecap="square"
                  strokeLinejoin="miter"
                  aria-hidden="true"
                >
                  {/* Open flap */}
                  <polygon
                    className="tf-exp-flap-open"
                    points="6,13 24,2 42,13"
                    fill="var(--maison-surface)"
                  />
                  {/* Envelope body */}
                  <rect x="6" y="13" width="36" height="24" fill="var(--maison-surface)" />
                  <polyline points="6,37 21,25 27,25 42,37" fill="none" />
                  {/* Closed top flap */}
                  <polygon
                    className="tf-exp-flap-closed"
                    points="6,13 24,26 42,13"
                    fill="var(--maison-surface)"
                  />
                </svg>
                <h3 className="tf-exp-title">
                  {isId ? "Konsultasi Pribadi" : "Dedicated Concierge"}
                </h3>
                <p className="tf-exp-copy">
                  {isId
                    ? "Diskusi langsung via WhatsApp atau email untuk pesanan kustom."
                    : "Direct studio support via WhatsApp or email for custom orders."}
                </p>
              </div>

              <div className="tf-exp-item">
                <svg
                  className="tf-exp-icon is-gift"
                  viewBox="0 0 48 48"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="0.95"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <rect x="9" y="21" width="30" height="20" />
                  <line x1="21.5" y1="21" x2="21.5" y2="41" />
                  <line x1="26.5" y1="21" x2="26.5" y2="41" />
                  <g className="tf-exp-lid">
                    <rect x="6.5" y="15.5" width="35" height="5.5" fill="var(--maison-surface)" />
                    <line x1="21.5" y1="15.5" x2="21.5" y2="21" />
                    <line x1="26.5" y1="15.5" x2="26.5" y2="21" />
                    <path d="M24 15.5 C20 8, 12 9.5, 14 14 C15.2 16.5, 20.5 15.5, 24 15.5 Z" />
                    <path d="M24 15.5 C28 8, 36 9.5, 34 14 C32.8 16.5, 27.5 15.5, 24 15.5 Z" />
                  </g>
                </svg>
                <h3 className="tf-exp-title">
                  {isId ? "Kirim ke Seluruh Dunia" : "Worldwide Insured Shipping"}
                </h3>
                <p className="tf-exp-copy">
                  {isId
                    ? "Pengiriman DHL Express dan EMS berasuransi ke seluruh dunia."
                    : "Tracked, insured DHL Express and EMS delivery worldwide."}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* 9. Private Consultation Form */}
        <section className="tf-section" id="consultation" aria-labelledby="consult-heading">
          <div className="tf-consult">
            <div className="tf-section-head">
              <h2 className="tf-serif-title" id="consult-heading">
                {isId ? "Konsultasi Pribadi" : "Private Consultation"}
              </h2>
              <p className="tf-section-sub">
                {isId
                  ? "Bagikan referensi desain, ukuran, atau kebutuhan produksi. Sistem akan menyiapkan draft email atau WhatsApp langsung ke tim kami."
                  : "Share your design idea, sizing, or production inquiry. Submitting opens a formatted email or WhatsApp draft directly to our studio."}
              </p>
            </div>

            <form className="tf-form" onSubmit={handleInquiryMail}>
              <div className="tf-form-row">
                <div className="tf-field">
                  <label htmlFor="tf-name">{isId ? "Nama Lengkap" : "Full Name"}</label>
                  <input
                    id="tf-name"
                    type="text"
                    required
                    value={inqName}
                    onChange={(e) => setInqName(e.target.value)}
                    placeholder={isId ? "Nama Anda" : "Your name"}
                  />
                </div>
                <div className="tf-field">
                  <label htmlFor="tf-email">Email</label>
                  <input
                    id="tf-email"
                    type="email"
                    required
                    value={inqEmail}
                    onChange={(e) => setInqEmail(e.target.value)}
                    placeholder="you@example.com"
                  />
                </div>
              </div>

              <div className="tf-field">
                <label htmlFor="tf-metal">{isId ? "Pilihan Logam" : "Preferred Metal"}</label>
                <select
                  id="tf-metal"
                  value={inqMetal}
                  onChange={(e) => setInqMetal(e.target.value)}
                >
                  <option value="925 Sterling Silver">925 Sterling Silver</option>
                  <option value="18k Gold Vermeil (2.5 micron)">18k Gold Vermeil (2.5 micron)</option>
                  <option value="Brass / Bronze">Brass / Bronze</option>
                </select>
              </div>

              <div className="tf-field">
                <label htmlFor="tf-notes">{isId ? "Detail Permintaan" : "Project Details"}</label>
                <textarea
                  id="tf-notes"
                  required
                  value={inqNotes}
                  onChange={(e) => setInqNotes(e.target.value)}
                  placeholder={
                    isId
                      ? "Jenis perhiasan, ukuran, batu, atau estimasi jumlah..."
                      : "Piece type, ring size, stone notes, or estimated quantity..."
                  }
                />
              </div>

              <div className="tf-form-actions">
                <button type="submit" className="tf-btn tf-btn-solid">
                  {isId ? "Kirim Draft Email" : "Send Email Draft"}
                </button>
                <a
                  href={inquiryWaHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="tf-btn tf-btn-outline"
                >
                  {isId ? "Hubungi WhatsApp" : "Chat via WhatsApp"}
                </a>
              </div>
            </form>
          </div>
        </section>
        </div>
      </main>

      {/* 10. Tiffany-Inspired Dark Silk Flagship Footer */}
      <footer className="tf-footer">
        <img
          src="/images/ornament-corner-tl.webp?v=2"
          alt=""
          aria-hidden="true"
          className="tf-footer-ornament is-tl"
        />
        <img
          src="/images/ornament-corner-br.webp?v=2"
          alt=""
          aria-hidden="true"
          className="tf-footer-ornament is-br"
        />
        <div className="tf-footer-wrap">
          <div className="tf-footer-newsletter">
            <h2 className="tf-footer-news-title">
              {isId ? "Kabar Terbaru dari Artfuli Jewelry" : "Latest from Artfuli Jewelry"}
            </h2>
            <form className="tf-footer-news-form" onSubmit={handleNewsletter}>
              <input
                type="email"
                required
                className="tf-footer-news-input"
                placeholder="EMAIL"
                aria-label="Email address"
                value={newsEmail}
                onChange={(e) => setNewsEmail(e.target.value)}
              />
              <button type="submit" className="tf-footer-news-btn">
                {isId ? "DAFTAR" : "SIGN UP"}
              </button>
            </form>
          </div>

          <div className="tf-footer-inner">
            <div className="tf-footer-col">
              <h4>{isId ? "DUKUNGAN" : "SUPPORT"}</h4>
              <ul>
                <li><Link href="/track">{isId ? "Lacak Pesanan" : "Track Your Order"}</Link></li>
                <li><Link href="/contact">{isId ? "Hubungi Kami" : "Contact Us"}</Link></li>
                <li><a href="#consultation">{isId ? "Jadwalkan Konsultasi" : "Book An Appointment"}</a></li>
                <li><Link href="/help">{isId ? "Pertanyaan Umum" : "Frequently Asked Questions"}</Link></li>
                <li><Link href="/shipping">{isId ? "Pengiriman & Asuransi" : "Shipping & Return Policy"}</Link></li>
                <li><Link href="/sitemap">{isId ? "Indeks Situs" : "Site Index"}</Link></li>
                <li><Link href="/certificate">{isId ? "Standar Logam" : "Metal Purity Guide"}</Link></li>
              </ul>
            </div>

            <div className="tf-footer-col">
              <h4>{isId ? "LAYANAN" : "SERVICES"}</h4>
              <ul>
                <li><Link href="/services/jewelry-3d-design">{isId ? "Desain 3D CAD" : "Jewelry 3D Design"}</Link></li>
                <li><Link href="/services/high-quality-casting">{isId ? "Casting Berkualitas" : "High Quality Casting"}</Link></li>
                <li><Link href="/services/molds-for-casting">{isId ? "Master Cetakan" : "Molds for Casting"}</Link></li>
                <li><Link href="/services/gold-rhodium-plating">{isId ? "Plating Emas & Rhodium" : "Gold & Rhodium Plating"}</Link></li>
                <li><Link href="/inquiry">{isId ? "Akun Grosir" : "Business Accounts"}</Link></li>
                <li><Link href="/services">{isId ? "Semua Layanan" : "All Workshop Services"}</Link></li>
              </ul>
            </div>

            <div className="tf-footer-col">
              <h4>{isId ? "TENTANG" : "ABOUT"}</h4>
              <ul>
                <li><Link href="/about">{isId ? "Tentang Kami" : "About Us"}</Link></li>
                <li><Link href="/certificate">{isId ? "Jaminan XRF 925" : "Craftsmanship & Assay"}</Link></li>
                <li><Link href="/testimonials">{isId ? "Testimoni" : "Client Stories"}</Link></li>
                <li><Link href="/admin/login">Admin Console</Link></li>
              </ul>
            </div>

            <div className="tf-footer-col">
              <h4>LEGAL</h4>
              <ul>
                <li><Link href="/terms">{isId ? "Kebijakan Privasi" : "Privacy Policy"}</Link></li>
                <li><Link href="/terms">{isId ? "Syarat & Ketentuan" : "Terms & Conditions"}</Link></li>
                <li><Link href="/shipping">{isId ? "Ketentuan Asuransi" : "Transit Insurance Policy"}</Link></li>
                <li><Link href="/certificate">{isId ? "Transparansi Material" : "Material Transparency"}</Link></li>
                <li><Link href="/help">{isId ? "Perawatan Perhiasan" : "Product Care"}</Link></li>
              </ul>
            </div>
          </div>

          <div className="tf-footer-bottom">
            <div className="tf-footer-meta-left">
              <span>© Artfuli Jewelry 2026</span>
              <button type="button" className="tf-footer-loc-btn" onClick={toggleLanguage}>
                {isId ? "Bahasa: " : "Language: "}
                <span>{language === "en" ? "English" : "Indonesia"}</span>
              </button>
              <button type="button" className="tf-footer-loc-btn" onClick={toggleCurrency}>
                {isId ? "Mata Uang: " : "Currency: "}
                <span>{currency}</span>
              </button>
            </div>

            <Link href="/" className="tf-footer-monogram" aria-label="Artfuli Jewelry Home">
              <img
                src="/images/artfuli-wordmark-white.png"
                alt="Artfuli Jewelry"
                className="tf-footer-wordmark"
              />
            </Link>

            <div className="tf-footer-socials">
              <a href="https://www.instagram.com/artfulijewelry/" target="_blank" rel="noopener noreferrer">
                Instagram
              </a>
              <a href={`https://wa.me/${WHATSAPP_NUMBER}`} target="_blank" rel="noopener noreferrer">
                WhatsApp
              </a>
              <a href="https://www.facebook.com/balihandmade" target="_blank" rel="noopener noreferrer">
                Facebook
              </a>
              <a href={`mailto:${SALES_EMAIL}`}>Email</a>
            </div>
          </div>
        </div>
      </footer>

      {/* Mobile Navigation Drawer */}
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
              <span className="tf-wordmark">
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
              </span>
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

      {/* Shopping Bag Slide-Over Drawer */}
      {bagOpen && (
        <div
          className="tf-drawer-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={isId ? "Tas belanja" : "Shopping bag"}
          onClick={(e) => {
            if (e.target === e.currentTarget) setBagOpen(false);
          }}
        >
          <div className="tf-drawer-panel">
            <div className="tf-drawer-head">
              <h2 className="tf-drawer-title">
                {isId ? `Tas (${bagCount})` : `Shopping Bag (${bagCount})`}
              </h2>
              <button
                type="button"
                className="tf-util-btn"
                onClick={() => setBagOpen(false)}
              >
                {isId ? "Tutup" : "Close"}
              </button>
            </div>

            <div className="tf-drawer-items">
              {bag.length === 0 ? (
                <p style={{ color: "var(--maison-ink-muted)", fontSize: 13.5 }}>
                  {isId
                    ? "Tas Anda masih kosong. Pilih salah satu karya di bagian Desain Ikonik."
                    : "Your shopping bag is currently empty. Add a piece from Iconic Designs."}
                </p>
              ) : (
                bag.map((item, idx) => (
                  <div className="tf-drawer-item" key={`${item.id}-${item.alloy}-${item.size}`}>
                    {item.img ? (
                      <img
                        src={item.img}
                        alt={item.name}
                        width={80}
                        height={80}
                        style={{
                          width: 80,
                          height: 80,
                          objectFit: "contain",
                          background: "#ffffff",
                          border: "1px solid #eceae6",
                        }}
                      />
                    ) : (
                      <PhotoPlaceholder label={item.name} tone="thumb" />
                    )}
                    <div>
                      <p className="tf-drawer-item-name">{item.name}</p>
                      <p className="tf-drawer-item-spec">
                        {item.alloy} / {item.size}
                      </p>
                      <div className="tf-drawer-qty-row">
                        <div className="tf-qty-group">
                          <button
                            type="button"
                            className="tf-qty-btn"
                            onClick={() => updateQty(idx, -1)}
                            aria-label="Decrease quantity"
                          >
                            -
                          </button>
                          <span className="tf-qty-val">{item.qty}</span>
                          <button
                            type="button"
                            className="tf-qty-btn"
                            onClick={() => updateQty(idx, 1)}
                            aria-label="Increase quantity"
                          >
                            +
                          </button>
                        </div>
                        <span style={{ fontSize: 13, fontWeight: 500 }}>
                          {
                            resolvePrice({
                              priceUsd: item.priceUsd * item.qty,
                              priceIdr: item.priceIdr * item.qty,
                            }).formatted
                          }
                        </span>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {bag.length > 0 && (
              <div className="tf-drawer-foot">
                <div className="tf-drawer-subtotal">
                  <span>{isId ? "Subtotal" : "Estimated Subtotal"}</span>
                  <span>{bagSubtotal}</span>
                </div>
                <a
                  href={bagWaHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="tf-btn tf-btn-solid"
                >
                  {isId ? "Pesan via WhatsApp" : "Order via WhatsApp"}
                </a>
                <a href={bagMailHref} className="tf-btn tf-btn-outline">
                  {isId ? "Pesan via Email" : "Order via Email"}
                </a>
              </div>
            )}
          </div>
        </div>
      )}

      {toast && (
        <div className="tf-toast" role="status" aria-live="polite">
          {toast}
        </div>
      )}
    </div>
  );
}
