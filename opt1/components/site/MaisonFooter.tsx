"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useLanguage } from "@/context/LanguageContext";
import { useCurrency } from "@/context/CurrencyContext";

const WHATSAPP_NUMBER = "6287883992277";
const SALES_EMAIL = "info@artfulijewelry.id";

export function MaisonFooter() {
  const { language, toggleLanguage } = useLanguage();
  const { currency, toggleCurrency } = useCurrency();
  const isId = language === "id";
  const [newsEmail, setNewsEmail] = useState("");

  const handleNewsletter = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsEmail.trim()) return;
    const subject = encodeURIComponent("Newsletter Subscription - Artfuli Jewelry");
    const body = encodeURIComponent(
      `Hello Artfuli Jewelry Atelier,\n\nPlease subscribe ${newsEmail.trim()} to atelier updates and new editions.`,
    );
    window.location.href = `mailto:${SALES_EMAIL}?subject=${subject}&body=${body}`;
    setNewsEmail("");
  };

  return (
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
              <li><Link href="/#consultation">{isId ? "Jadwalkan Konsultasi" : "Book An Appointment"}</Link></li>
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
  );
}
