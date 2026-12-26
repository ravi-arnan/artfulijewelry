export interface MegaMenuLink {
  labelEn: string;
  labelId: string;
  href: string;
}

export interface MegaMenuColumn {
  headingEn: string;
  headingId: string;
  links: MegaMenuLink[];
}

export interface MegaMenuFeature {
  image?: string;
  placeholderLabel: string;
  placeholderSize: string;
  titleEn: string;
  titleId: string;
  ctaEn: string;
  ctaId: string;
  href: string;
}

export interface MegaMenuSection {
  key: string;
  href: string;
  labelEn: string;
  labelId: string;
  columns: MegaMenuColumn[];
  viewAll?: MegaMenuLink;
  features: MegaMenuFeature[];
}

export const MEGA_MENU_SECTIONS: MegaMenuSection[] = [
  {
    key: "jewelry",
    href: "/shop",
    labelEn: "Jewelry",
    labelId: "Perhiasan",
    columns: [
      {
        headingEn: "Shop by Category",
        headingId: "Kategori Utama",
        links: [
          { labelEn: "Rings", labelId: "Cincin", href: "/shop?category=rings" },
          { labelEn: "Bracelets & Cuffs", labelId: "Gelang & Cuff", href: "/shop?category=bracelets" },
          { labelEn: "Pendants & Bails", labelId: "Liontin & Bail", href: "/shop?category=pendants" },
          { labelEn: "Earrings", labelId: "Anting", href: "/shop?category=earrings" },
          { labelEn: "Brooches", labelId: "Bros", href: "/shop?category=brooches" },
          { labelEn: "Charms & Dangles", labelId: "Charm & Dangle", href: "/shop?category=charms" },
        ],
      },
      {
        headingEn: "Components & Findings",
        headingId: "Komponen & Findings",
        links: [
          { labelEn: "Beads", labelId: "Manik-Manik (Beads)", href: "/shop?category=beads" },
          { labelEn: "Caps & Cones", labelId: "Caps & Cones", href: "/shop?category=caps" },
          { labelEn: "Clasps & Toggles", labelId: "Pengait & Toggle", href: "/shop?category=clasps" },
          { labelEn: "Wire & Chains", labelId: "Kawat & Rantai", href: "/shop?category=wire-chains" },
          { labelEn: "Spacers", labelId: "Spacer", href: "/shop?category=spacers" },
          { labelEn: "Findings", labelId: "Findings", href: "/shop?category=findings" },
          { labelEn: "Mountings", labelId: "Mounting", href: "/shop?category=mountings" },
        ],
      },
    ],
    viewAll: { labelEn: "Explore All Jewelry", labelId: "Lihat Semua Perhiasan", href: "/shop" },
    features: [
      {
        image: "/images/mega-jewelry-silver.webp",
        placeholderLabel: "Jewelry Feature 1",
        placeholderSize: "4:5 Editorial",
        titleEn: "925 Sterling Silver Collection",
        titleId: "Koleksi Perak 925",
        ctaEn: "Shop Collection",
        ctaId: "Lihat Koleksi",
        href: "/shop",
      },
      {
        image: "/images/mega-jewelry-gold.webp",
        placeholderLabel: "Jewelry Feature 2",
        placeholderSize: "4:5 Editorial",
        titleEn: "18k Gold Vermeil Editions",
        titleId: "Edisi Emas Vermeil 18k",
        ctaEn: "Explore Vermeil",
        ctaId: "Jelajahi Vermeil",
        href: "/shop?metal=gold",
      },
    ],
  },
  {
    key: "rings",
    href: "/shop?category=rings",
    labelEn: "Rings",
    labelId: "Cincin",
    columns: [
      {
        headingEn: "Ring Styles",
        headingId: "Model Cincin",
        links: [
          { labelEn: "All Rings", labelId: "Semua Cincin", href: "/shop?category=rings" },
          { labelEn: "Signature Signets", labelId: "Cincin Signet Ikonik", href: "#icons" },
          { labelEn: "Mountings", labelId: "Mounting Batu", href: "/shop?category=mountings" },
          { labelEn: "Custom Ring Sizing", labelId: "Penyesuaian Ukuran Kustom", href: "/inquiry" },
        ],
      },
      {
        headingEn: "Craft & Care",
        headingId: "Pengerjaan & Perawatan",
        links: [
          { labelEn: "Laser Engraving", labelId: "Ukiran Laser", href: "/services/laser-engraving" },
          { labelEn: "Micro & Stone Setting", labelId: "Pemasangan Batu", href: "/services/micro-stone-setting" },
          { labelEn: "Gold & Rhodium Plating", labelId: "Pelapisan Emas & Rhodium", href: "/services/gold-rhodium-plating" },
          { labelEn: "Quality Certificate", labelId: "Sertifikat Kualitas", href: "/certificate" },
        ],
      },
    ],
    viewAll: { labelEn: "Browse All Rings", labelId: "Lihat Semua Cincin", href: "/shop?category=rings" },
    features: [
      {
        image: "/images/mega-rings-signets.webp",
        placeholderLabel: "Rings Feature 1",
        placeholderSize: "4:5 Editorial",
        titleEn: "Hand-Carved Signet Rings",
        titleId: "Cincin Signet Ukir Tangan",
        ctaEn: "View Icons",
        ctaId: "Lihat Ikon",
        href: "#icons",
      },
      {
        image: "/images/mega-rings-sizing.webp",
        placeholderLabel: "Rings Feature 2",
        placeholderSize: "4:5 Editorial",
        titleEn: "Private Sizing Consultation",
        titleId: "Konsultasi Ukuran Privat",
        ctaEn: "Book Consultation",
        ctaId: "Jadwalkan Konsultasi",
        href: "#consultation",
      },
    ],
  },
  {
    key: "icons",
    href: "#icons",
    labelEn: "Icons",
    labelId: "Ikon",
    columns: [
      {
        headingEn: "Signature Pieces",
        headingId: "Koleksi Ikonik",
        links: [
          { labelEn: "Filigree Scroll Band", labelId: "Cincin Filigree Scroll", href: "/shop/WDR001SS" },
          { labelEn: "Twisted Cable Filigree Cuff", labelId: "Gelang Cable Filigree", href: "/shop/BRGL102SP" },
          { labelEn: "Tree of Life Pendant", labelId: "Liontin Tree of Life", href: "/shop/PC7142" },
          { labelEn: "Byzantine Chain Bracelet", labelId: "Gelang Rantai Byzantine", href: "/shop/BZ25BR7" },
        ],
      },
      {
        headingEn: "Materials & Finish",
        headingId: "Material & Finishing",
        links: [
          { labelEn: "Solid 925 Sterling Silver", labelId: "Perak Murni 925", href: "/shop?metal=silver" },
          { labelEn: "18k Gold Vermeil (2.5 Micron)", labelId: "Emas Vermeil 18k (2,5 Mikron)", href: "/shop?metal=gold" },
          { labelEn: "Protective Lacquer Finish", labelId: "Lapisan Anti-Kusam", href: "/services/lacquer-plating" },
          { labelEn: "Antique & Sandblasted", labelId: "Finishing Antik & Sandblasted", href: "/services/sandblasting-finishes" },
        ],
      },
    ],
    viewAll: { labelEn: "Discover All Icons", labelId: "Jelajahi Semua Ikon", href: "#icons" },
    features: [
      {
        image: "/images/mega-icons-archive.webp",
        placeholderLabel: "Icons Feature 1",
        placeholderSize: "4:5 Editorial",
        titleEn: "The Artfuli Jewelry Archive",
        titleId: "Arsip Artfuli Jewelry",
        ctaEn: "Explore Archive",
        ctaId: "Lihat Arsip",
        href: "#icons",
      },
      {
        image: "/images/mega-icons-bali.webp",
        placeholderLabel: "Icons Feature 2",
        placeholderSize: "4:5 Editorial",
        titleEn: "Handcrafted in Bali",
        titleId: "Buatan Tangan di Bali",
        ctaEn: "Our Story",
        ctaId: "Tentang Kami",
        href: "/about",
      },
    ],
  },
  {
    key: "services",
    href: "/services",
    labelEn: "Services",
    labelId: "Layanan",
    columns: [
      {
        headingEn: "Design & Production",
        headingId: "Desain & Produksi",
        links: [
          { labelEn: "Jewelry 3D Design", labelId: "Desain Perhiasan 3D", href: "/services/jewelry-3d-design" },
          { labelEn: "High Quality Casting", labelId: "Pengecoran Presisi", href: "/services/high-quality-casting" },
          { labelEn: "Molds for Casting", labelId: "Pembuatan Cetakan Master", href: "/services/molds-for-casting" },
          { labelEn: "Micro & Stone Setting", labelId: "Pemasangan Batu & Pavé", href: "/services/micro-stone-setting" },
        ],
      },
      {
        headingEn: "Finishing & Branding",
        headingId: "Finishing & Branding",
        links: [
          { labelEn: "Gold & Rhodium Plating", labelId: "Pelapisan Emas & Rhodium", href: "/services/gold-rhodium-plating" },
          { labelEn: "Lacquer Plating", labelId: "Pelapisan Lacquer", href: "/services/lacquer-plating" },
          { labelEn: "Laser Engraving", labelId: "Ukiran Laser", href: "/services/laser-engraving" },
          { labelEn: "Sandblasting & Antique", labelId: "Sandblasting & Antik", href: "/services/sandblasting-finishes" },
        ],
      },
    ],
    viewAll: { labelEn: "View All Services", labelId: "Lihat Semua Layanan", href: "/services" },
    features: [
      {
        image: "/images/mega-services.webp",
        placeholderLabel: "Services Feature",
        placeholderSize: "16:10 Editorial",
        titleEn: "Full-Service Workshop in Bali",
        titleId: "Workshop Lengkap di Bali",
        ctaEn: "Explore Services",
        ctaId: "Jelajahi Layanan",
        href: "/services",
      },
    ],
  },
  {
    key: "about",
    href: "/about",
    labelEn: "About",
    labelId: "Tentang",
    columns: [
      {
        headingEn: "Artfuli Jewelry",
        headingId: "Artfuli Jewelry",
        links: [
          { labelEn: "Our Story", labelId: "Kisah Kami", href: "/about" },
          { labelEn: "Quality Certificate", labelId: "Sertifikat Kualitas", href: "/certificate" },
          { labelEn: "Client Testimonials", labelId: "Testimoni Klien", href: "/testimonials" },
          { labelEn: "Services Overview", labelId: "Ringkasan Layanan", href: "/services" },
        ],
      },
      {
        headingEn: "Support & Policies",
        headingId: "Bantuan & Kebijakan",
        links: [
          { labelEn: "Help Center", labelId: "Pusat Bantuan", href: "/help" },
          { labelEn: "Shipping Information", labelId: "Informasi Pengiriman", href: "/shipping" },
          { labelEn: "Terms & Conditions", labelId: "Syarat & Ketentuan", href: "/terms" },
          { labelEn: "Site Map", labelId: "Peta Situs", href: "/sitemap" },
        ],
      },
    ],
    viewAll: { labelEn: "Read About Artfuli Jewelry", labelId: "Tentang Artfuli Jewelry", href: "/about" },
    features: [
      {
        image: "/images/mega-about-craft.webp",
        placeholderLabel: "About Feature 1",
        placeholderSize: "4:5 Editorial",
        titleEn: "Crafted by Hand Since 2004",
        titleId: "Buatan Tangan Sejak 2004",
        ctaEn: "Learn More",
        ctaId: "Pelajari",
        href: "/about",
      },
      {
        image: "/images/mega-about-standards.webp",
        placeholderLabel: "About Feature 2",
        placeholderSize: "4:5 Editorial",
        titleEn: "Verified Sterling Standards",
        titleId: "Standar Perak Terverifikasi",
        ctaEn: "View Certificate",
        ctaId: "Lihat Sertifikat",
        href: "/certificate",
      },
    ],
  },
  {
    key: "custom-orders",
    href: "#consultation",
    labelEn: "Custom Orders",
    labelId: "Pesanan Kustom",
    columns: [
      {
        headingEn: "Start a Project",
        headingId: "Mulai Proyek",
        links: [
          { labelEn: "Private Consultation", labelId: "Konsultasi Privat", href: "#consultation" },
          { labelEn: "Submit Design Inquiry", labelId: "Kirim Brief Desain", href: "/inquiry" },
          { labelEn: "3D CAD Prototyping", labelId: "Prototipe 3D CAD", href: "/services/jewelry-3d-design" },
          { labelEn: "Master Molds", labelId: "Cetakan Master", href: "/services/molds-for-casting" },
        ],
      },
      {
        headingEn: "Brand Finishing",
        headingId: "Finishing Merek",
        links: [
          { labelEn: "Logo & Hallmark Engraving", labelId: "Ukiran Logo & Hallmark", href: "/services/laser-engraving" },
          { labelEn: "Custom Plating & Vermeil", labelId: "Pelapisan & Vermeil Kustom", href: "/services/gold-rhodium-plating" },
          { labelEn: "Anti-Tarnish Coating", labelId: "Lapisan Anti-Kusam", href: "/services/lacquer-plating" },
        ],
      },
    ],
    viewAll: { labelEn: "Open Inquiry Form", labelId: "Buka Form Inquiry", href: "/inquiry" },
    features: [
      {
        image: "/images/mega-custom-orders.webp",
        placeholderLabel: "Custom Orders Feature",
        placeholderSize: "16:10 Editorial",
        titleEn: "From Sketch to Finished Piece",
        titleId: "Dari Sketsa ke Perhiasan Jadi",
        ctaEn: "Start Custom Order",
        ctaId: "Mulai Pesanan Kustom",
        href: "/inquiry",
      },
    ],
  },
  {
    key: "shipping",
    href: "/shipping",
    labelEn: "Shipping",
    labelId: "Pengiriman",
    columns: [
      {
        headingEn: "Delivery Details",
        headingId: "Detail Pengiriman",
        links: [
          { labelEn: "Worldwide Shipping", labelId: "Pengiriman Internasional", href: "/shipping" },
          { labelEn: "Complimentary Over $2,000", labelId: "Gratis di Atas $2,000", href: "/shipping" },
          { labelEn: "DHL & EMS Couriers", labelId: "Kurir DHL & EMS", href: "/shipping" },
          { labelEn: "Order Consultation", labelId: "Konsultasi Pesanan", href: "/inquiry" },
        ],
      },
      {
        headingEn: "Client Care",
        headingId: "Layanan Klien",
        links: [
          { labelEn: "Help & FAQ", labelId: "Bantuan & FAQ", href: "/help" },
          { labelEn: "Quality Certificate", labelId: "Sertifikat Kualitas", href: "/certificate" },
          { labelEn: "Terms & Conditions", labelId: "Syarat & Ketentuan", href: "/terms" },
        ],
      },
    ],
    viewAll: { labelEn: "Shipping Policy", labelId: "Kebijakan Pengiriman", href: "/shipping" },
    features: [
      {
        image: "/images/mega-shipping.webp",
        placeholderLabel: "Shipping Feature",
        placeholderSize: "16:10 Editorial",
        titleEn: "Insured Worldwide Dispatch",
        titleId: "Pengiriman Berasuransi ke Seluruh Dunia",
        ctaEn: "Read Details",
        ctaId: "Baca Detail",
        href: "/shipping",
      },
    ],
  },
];
