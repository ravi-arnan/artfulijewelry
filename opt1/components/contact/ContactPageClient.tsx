"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useLanguage } from "@/context/LanguageContext";
import { CONTACT, BRAND } from "@/lib/data";

const PRIMARY_WA = CONTACT.whatsapp[0].href;
const PRIMARY_EMAIL = CONTACT.emails[0].address;

function EnvelopeIcon() {
  return (
    <svg width="40" height="40" viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="0.95" aria-hidden="true">
      <rect x="6" y="11" width="36" height="26" />
      <path d="M6 12l18 14L42 12" />
      <circle cx="24" cy="26" r="3" />
    </svg>
  );
}

function ChatIcon() {
  return (
    <svg width="40" height="40" viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="0.95" aria-hidden="true">
      <path d="M8 11h32v22H20l-9 7v-7H8V11Z" />
      <line x1="16" y1="19" x2="32" y2="19" />
      <line x1="16" y1="25" x2="26" y2="25" />
    </svg>
  );
}

function StudioIcon() {
  return (
    <svg width="40" height="40" viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="0.95" aria-hidden="true">
      <polygon points="24,6 40,18 33,40 15,40 8,18" />
      <line x1="8" y1="18" x2="40" y2="18" />
      <polyline points="17,18 24,40 31,18" />
      <polyline points="17,18 24,6 31,18" />
    </svg>
  );
}

export function ContactPageClient() {
  const { language } = useLanguage();
  const isId = language === "id";

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [topic, setTopic] = useState("General Inquiry");
  const [message, setMessage] = useState("");

  const waHref = useMemo(() => {
    const text = [
      "Hello Artfuli Jewelry Atelier,",
      "",
      `Name: ${name || "-"}`,
      `Email: ${email || "-"}`,
      `Topic: ${topic}`,
      "",
      message || "(Please share your question or project details)",
    ].join("\n");
    return `${PRIMARY_WA}?text=${encodeURIComponent(text)}`;
  }, [name, email, topic, message]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const subject = encodeURIComponent(`${topic} - ${name || "Artfuli Client"}`);
    const body = encodeURIComponent(
      [
        `Name: ${name}`,
        `Email: ${email}`,
        `Topic: ${topic}`,
        "",
        message,
      ].join("\n"),
    );
    window.location.href = `mailto:${PRIMARY_EMAIL}?subject=${subject}&body=${body}`;
  };

  return (
    <div className="bg-paper">
      {/* 1. Split Editorial Hero */}
      <section className="grid border-b border-line bg-paper lg:grid-cols-2">
        <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#0f1616] lg:aspect-auto lg:min-h-[420px]">
          <img
            src="/images/banner-contact.webp"
            alt="Artfuli Jewelry concierge flat-lay with sterling silver rings, navy velvet tray, brass caliper, and cream envelope on dark slate"
            className="h-full w-full object-cover"
          />
        </div>
        <div className="flex flex-col items-center justify-center px-6 py-16 text-center sm:px-12 lg:px-20 lg:py-20">
          <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-ink-soft">
            {isId ? "Layanan Klien" : "Client Care"}
          </p>
          <h1 className="mt-3 font-display text-4xl font-normal tracking-tight text-ink sm:text-[3.25rem] sm:leading-[1.08]">
            {isId ? "Hubungi Kami" : "Contact Us"}
          </h1>
          <p className="mt-4 max-w-md text-[14.5px] leading-relaxed text-ink-soft">
            {isId
              ? "Tim workshop kami siap membantu pertanyaan produk, pesanan grosir, pengiriman internasional, maupun proyek kustom."
              : "Our studio team is available to assist with catalog questions, wholesale quotes, international shipping, and custom manufacturing."}
          </p>
        </div>
      </section>

      {/* 2. Three Direct Contact Pillars */}
      <section className="mx-auto max-w-[1200px] px-6 py-16 lg:py-20">
        <div className="grid gap-12 text-center md:grid-cols-3 md:gap-8">
          <div className="flex flex-col items-center">
            <div className="text-ink">
              <ChatIcon />
            </div>
            <h2 className="mt-5 font-display text-[1.5rem] font-normal text-ink">
              WhatsApp &amp; Telegram
            </h2>
            <p className="mt-2 max-w-[30ch] text-[13.5px] leading-relaxed text-ink-soft">
              {isId
                ? "Respon cepat langsung dari tim studio di Bali."
                : "Fast, direct replies from our studio team in Bali."}
            </p>
            <div className="mt-5 flex flex-col gap-2 text-[13px]">
              {CONTACT.whatsapp.map((wa) => (
                <a
                  key={wa.href}
                  href={wa.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-ink underline underline-offset-4 transition-opacity hover:opacity-65"
                >
                  {wa.label}: {wa.number}
                </a>
              ))}
            </div>
          </div>

          <div className="flex flex-col items-center">
            <div className="text-ink">
              <EnvelopeIcon />
            </div>
            <h2 className="mt-5 font-display text-[1.5rem] font-normal text-ink">
              Email
            </h2>
            <p className="mt-2 max-w-[30ch] text-[13.5px] leading-relaxed text-ink-soft">
              {isId
                ? "Kirim detail desain, CAD file, atau permintaan penawaran resmi."
                : "Send design briefs, CAD files, or formal quote requests."}
            </p>
            <div className="mt-5 flex flex-col gap-2 text-[13px]">
              <a
                href={`mailto:${PRIMARY_EMAIL}`}
                className="text-ink underline underline-offset-4 transition-opacity hover:opacity-65"
              >
                {PRIMARY_EMAIL}
              </a>
              <span className="text-ink-soft">Instagram: {BRAND.instagram}</span>
            </div>
          </div>

          <div className="flex flex-col items-center">
            <div className="text-ink">
              <StudioIcon />
            </div>
            <h2 className="mt-5 font-display text-[1.5rem] font-normal text-ink">
              {isId ? "Pesanan Grosir & Kustom" : "Wholesale & Custom"}
            </h2>
            <p className="mt-2 max-w-[30ch] text-[13.5px] leading-relaxed text-ink-soft">
              {isId
                ? "Siapkan daftar SKU Anda untuk penawaran cepat atau lihat panduan lengkap."
                : "Review your saved SKU list or explore our ordering FAQ."}
            </p>
            <div className="mt-5 flex flex-col gap-2 text-[13px]">
              <Link
                href="/inquiry"
                className="text-ink underline underline-offset-4 transition-opacity hover:opacity-65"
              >
                {isId ? "Buka Daftar Inquiry" : "Open Inquiry Bag"}
              </Link>
              <Link
                href="/help"
                className="text-ink underline underline-offset-4 transition-opacity hover:opacity-65"
              >
                {isId ? "Bantuan & FAQ" : "Help & FAQ"}
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Direct Message Form */}
      <section className="border-t border-line bg-paper-deep px-6 py-16 lg:py-20">
        <div className="tf-consult">
          <div className="tf-section-head">
            <h2 className="tf-serif-title">
              {isId ? "Kirim Pesan" : "Send a Message"}
            </h2>
            <p className="tf-section-sub">
              {isId
                ? "Isi form di bawah untuk membuka draft email ke info@artfulijewelry.id atau pesan WhatsApp langsung."
                : "Complete the form below to open a formatted email draft to info@artfulijewelry.id or a direct WhatsApp message."}
            </p>
          </div>

          <form className="tf-form" onSubmit={handleSubmit}>
            <div className="tf-form-row">
              <div className="tf-field">
                <label htmlFor="contact-name">{isId ? "Nama Lengkap" : "Full Name"}</label>
                <input
                  id="contact-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={isId ? "Nama Anda" : "Your name"}
                />
              </div>
              <div className="tf-field">
                <label htmlFor="contact-email">Email</label>
                <input
                  id="contact-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                />
              </div>
            </div>

            <div className="tf-field">
              <label htmlFor="contact-topic">{isId ? "Topik" : "Topic"}</label>
              <select
                id="contact-topic"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
              >
                <option value="General Inquiry">
                  {isId ? "Pertanyaan Umum" : "General Inquiry"}
                </option>
                <option value="Wholesale Order">
                  {isId ? "Pesanan Grosir" : "Wholesale Order"}
                </option>
                <option value="Custom Design / 3D CAD">
                  {isId ? "Desain Kustom / 3D CAD" : "Custom Design / 3D CAD"}
                </option>
                <option value="Shipping & Tracking">
                  {isId ? "Pengiriman & Pelacakan" : "Shipping & Tracking"}
                </option>
              </select>
            </div>

            <div className="tf-field">
              <label htmlFor="contact-message">{isId ? "Pesan" : "Message"}</label>
              <textarea
                id="contact-message"
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder={
                  isId
                    ? "Ceritakan pertanyaan, kode SKU, atau kebutuhan proyek Anda..."
                    : "Share your question, SKU codes, or project requirements..."
                }
              />
            </div>

            <div className="tf-form-actions">
              <button type="submit" className="tf-btn tf-btn-solid">
                {isId ? "Kirim Draft Email" : "Send Email Draft"}
              </button>
              <a
                href={waHref}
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
  );
}
