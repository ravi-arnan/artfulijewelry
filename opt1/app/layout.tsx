import type { Metadata } from "next";
import { Cormorant_Garamond, Fraunces, Inter } from "next/font/google";
import "./globals.css";
import "./landing.css";
import { AuthProvider } from "@/context/AuthContext";
import { InquiryProvider } from "@/context/InquiryContext";
import { LanguageProvider } from "@/context/LanguageContext";
import { CurrencyProvider } from "@/context/CurrencyContext";
import { JsonLd } from "@/components/seo/JsonLd";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { BRAND, CONTACT } from "@/lib/data";

const SITE_URL = "https://artfulijewelry.id";

const organizationLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${SITE_URL}/#organization`,
      name: "Artfuli Jewelry",
      url: SITE_URL,
      logo: `${SITE_URL}/icon.png`,
      email: "info@artfulijewelry.id",
      slogan: "Handcrafted Balinese Fine Jewelry & Metallurgy",
      foundingDate: "2004",
      sameAs: [
        "https://www.instagram.com/artfulijewelry/",
        "https://www.facebook.com/balihandmade",
      ],
      contactPoint: [
        {
          "@type": "ContactPoint",
          contactType: "Customer Support & Concierge",
          email: "info@artfulijewelry.id",
          telephone: "+62-878-8399-2277",
        },
      ],
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      url: SITE_URL,
      name: "Artfuli Jewelry",
      publisher: { "@id": `${SITE_URL}/#organization` },
    },
  ],
};

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  axes: ["opsz", "SOFT", "WONK"],
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const cormorantGaramond = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  style: ["normal", "italic"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://artfulijewelry.id"),
  title: {
    default: "Artfuli Jewelry | Fine Silver & Gold Vermeil Workshop, Bali",
    template: "%s | Artfuli Jewelry",
  },
  description:
    "Handcrafted 925 sterling silver and 18k gold vermeil jewelry crafted by master silversmiths in Bali since 2004. Certified XRF metallurgy.",
  keywords: [
    "Artfuli Jewelry",
    "Bali silver jewelry",
    "Balinese metallurgy",
    "925 sterling silver handmade",
    "18k gold vermeil Bali",
    "artisan silver rings",
    "Bali silversmiths",
    "wholesale Balinese jewelry",
  ],
  openGraph: {
    title: "Artfuli Jewelry | Fine Silver & Gold Vermeil Workshop, Bali",
    description:
      "Handcrafted 925 sterling silver and 18k gold vermeil jewelry crafted by master silversmiths in Bali since 2004.",
    type: "website",
    locale: "en_US",
    url: "https://artfulijewelry.id",
    siteName: "Artfuli Jewelry",
  },
  twitter: {
    card: "summary_large_image",
    title: "Artfuli Jewelry | Fine Silver & Gold Vermeil Workshop, Bali",
    description:
      "Handcrafted 925 sterling silver and 18k gold vermeil jewelry crafted by master silversmiths in Bali since 2004.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${fraunces.variable} ${inter.variable} ${cormorantGaramond.variable} h-full antialiased`}
    >
      <body className="min-h-full w-full flex flex-col">
        <JsonLd data={organizationLd} />
        <AuthProvider>
          <CurrencyProvider>
            <LanguageProvider>
              <InquiryProvider>{children}</InquiryProvider>
            </LanguageProvider>
          </CurrencyProvider>
        </AuthProvider>
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
