(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const TOKEN_KEY = "artfuli_admin_token";
  const SEEN_ORDERS_KEY = "artfuli_admin_seen_orders";
  const SEEN_INQUIRIES_KEY = "artfuli_admin_seen_inquiries";

  // =========================================================================
  // FEATURE FLAG: PRODUCT CATALOG ADMIN MODULE
  // Aktif (`true`) dan terhubung langsung ke catalog.html & preview di landing.html
  // =========================================================================
  const CATALOG_ENABLED = true;

  let token = sessionStorage.getItem(TOKEN_KEY) || "";
  let content = null;
  let savedSnapshot = "";
  let view = (window.location.hash === "#orders" || window.location.hash === "#inquiries") ? "orders" : "hero";
  let pendingUploadPath = null;
  let catalogFilterCategory = "all";
  let catalogFilterAlloy = "all";
  let catalogSearchQuery = "";
  let orders = [];
  let ordersFilterStatus = "all";
  let ordersFilterDate = "all";
  let ordersSearchQuery = "";
  let seenOrders = loadSeenOrders();
  let expandedCatalog = new Set();
  let expandedOrders = new Set();
  let ordersAutoExpanded = false;
  let inboxTab = window.location.hash === "#inquiries" ? "inquiries" : "orders";
  let inquiries = [];
  let inquiriesFilterStatus = "all";
  let inquiriesFilterDate = "all";
  let inquiriesSearchQuery = "";
  let seenInquiries = loadSeenSet(SEEN_INQUIRIES_KEY);
  let expandedInquiries = new Set();
  let inquiriesAutoExpanded = false;
  const CHEVRON_SVG = `<svg class="acc-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="6 9 12 15 18 9"/></svg>`;

  function loadSeenSet(key) {
    try {
      const raw = localStorage.getItem(key);
      const parsed = raw ? JSON.parse(raw) : [];
      return new Set(Array.isArray(parsed) ? parsed : []);
    } catch {
      return new Set();
    }
  }

  function loadSeenOrders() {
    return loadSeenSet(SEEN_ORDERS_KEY);
  }

  function saveSeenOrders(seen) {
    try { localStorage.setItem(SEEN_ORDERS_KEY, JSON.stringify([...seen])); } catch {}
  }

  function markOrdersAsSeen() {
    seenOrders = new Set(orders.map((o) => o.orderNumber).filter(Boolean));
    saveSeenOrders(seenOrders);
    syncOrdersBadge();
  }

  function markInquiriesAsSeen() {
    seenInquiries = new Set(inquiries.map((i) => i.id).filter(Boolean));
    try { localStorage.setItem(SEEN_INQUIRIES_KEY, JSON.stringify([...seenInquiries])); } catch {}
    syncOrdersBadge();
  }

  const INQUIRY_STATUS_OPTIONS = [
    { value: "new", label: "New" },
    { value: "reviewed", label: "Reviewed" },
    { value: "contacted", label: "Contacted" },
    { value: "quoted", label: "Quoted" },
    { value: "completed", label: "Completed" },
    { value: "archived", label: "Archived" }
  ];

  const INQUIRY_STATUS_LABEL = Object.fromEntries(INQUIRY_STATUS_OPTIONS.map((o) => [o.value, o.label]));

  const ORDER_STATUS_OPTIONS = [
    { value: "pending_payment", label: "Pending Payment" },
    { value: "paid", label: "Paid" },
    { value: "crafting", label: "In Crafting" },
    { value: "shipped", label: "Shipped" },
    { value: "completed", label: "Completed" },
    { value: "cancelled", label: "Cancelled" }
  ];

  const ORDER_STATUS_LABEL = Object.fromEntries(ORDER_STATUS_OPTIONS.map((o) => [o.value, o.label]));

  const CATALOG_CATEGORIES = [
    { value: "rings", label: "Rings & Bands" },
    { value: "necklaces", label: "Chains & Pendants" },
    { value: "earrings", label: "Sculptural Earrings" },
    { value: "bracelets", label: "Cuffs & Bangles" },
    { value: "mens", label: "Men's Signets" },
    { value: "vermeil", label: "Fine Gold Vermeil" }
  ];

  const CATALOG_STATUSES = [
    { value: "in_stock", label: "In Stock · Ready to Ship" },
    { value: "made_to_order", label: "Made to Order (5–7 Days)" },
    { value: "archival", label: "Archival · Custom Inquiry Only" }
  ];

  const STAGED_CATALOG_ITEMS = [
    {
      sku: "AJ-RNG-014",
      title: "Subak Architectural Signet",
      category: "rings",
      status: "in_stock",
      alloy: "925 Sterling Silver & 18k Gold Vermeil",
      baseWeight: 11.4,
      dimensions: "8.5 mm band width · 2.2 mm wall",
      silverPrice: 165,
      vermeilPrice: 215,
      moq: 1,
      featured: true,
      isNew: false,
      xrfVerified: true,
      image: "images/bench-signet.webp",
      hoverImage: "images/edition-rings.webp",
      description: "Hand-forged in Bali with a solid inner gallery and river-agate burnished bevels."
    },
    {
      sku: "AJ-PND-009",
      title: "Amethyst Druzy & Botanical Collar",
      category: "necklaces",
      status: "in_stock",
      alloy: "925 Sterling Silver & 18k Gold Vermeil",
      baseWeight: 22.8,
      dimensions: "42 cm collar · 28 mm bezel drop",
      silverPrice: 240,
      vermeilPrice: 310,
      moq: 1,
      featured: true,
      isNew: true,
      xrfVerified: true,
      image: "images/bench-pendant.webp",
      hoverImage: "images/edition-pendants.webp",
      description: "Lost-wax botanical collar set with raw crystalline amethyst druzy and solid sterling clasp."
    },
    {
      sku: "AJ-EAR-028",
      title: "Jawan Botanical Drop Earrings",
      category: "earrings",
      status: "in_stock",
      alloy: "925 Sterling Silver & 18k Gold Vermeil",
      baseWeight: 8.6,
      dimensions: "34 mm drop length · 0.9 mm post",
      silverPrice: 145,
      vermeilPrice: 190,
      moq: 1,
      featured: true,
      isNew: false,
      xrfVerified: true,
      image: "images/bench-earrings.webp",
      hoverImage: "images/edition-earrings.webp",
      description: "Sculptural openwork drops with traditional Balinese jawan micro-granulation and hypoallergenic posts."
    },
    {
      sku: "AJ-CUF-004",
      title: "Klotok Heavy Wrist Cuff",
      category: "bracelets",
      status: "made_to_order",
      alloy: "925 Sterling Silver & 18k Gold Vermeil",
      baseWeight: 38.5,
      dimensions: "64 mm inner span · 12 mm profile",
      silverPrice: 320,
      vermeilPrice: 410,
      moq: 1,
      featured: false,
      isNew: false,
      xrfVerified: true,
      image: "images/bench-cuff.webp",
      hoverImage: "images/edition-cuffs.webp",
      description: "Cold-hammered solid ingot wrist cuff tension-forged for structural permanence."
    },
    {
      sku: "AJ-MEN-019",
      title: "Batur Hammered Signet Band",
      category: "mens",
      status: "made_to_order",
      alloy: "925 Sterling Silver & 18k Gold Vermeil",
      baseWeight: 15.2,
      dimensions: "10 mm face · 2.6 mm heavy shank",
      silverPrice: 185,
      vermeilPrice: 245,
      moq: 1,
      featured: false,
      isNew: true,
      xrfVerified: true,
      image: "images/edition-rings.webp",
      hoverImage: "images/bench-signet.webp",
      description: "Weighted architectural signet crafted from dense sterling bullion with satin-brushed shoulders."
    },
    {
      sku: "AJ-VRM-031",
      title: "Uluwatu 18k Vermeil Suite",
      category: "vermeil",
      status: "archival",
      alloy: "18k Gold Vermeil (2.5 µm) over 925 Silver",
      baseWeight: 44.0,
      dimensions: "Collar, cuff & ring archive set",
      silverPrice: 420,
      vermeilPrice: 540,
      moq: 2,
      featured: true,
      isNew: false,
      xrfVerified: true,
      image: "images/lookbook-plate-1.webp",
      hoverImage: "images/lookbook-hero-2.webp",
      description: "Curated ceremonial vermeil pairing featuring heavy 2.5-micron 18k electro-bonding over a recycled 925 core."
    }
  ];

  const VIEWS = {
    hero: {
      crumb: "Website Content / Hero & Banner",
      title: "Hero & Announcement",
      sub: "Edit the top banner, main headline, proof badges, and rotating hero photos.",
      render: renderHero
    },
    collections: {
      crumb: "Website Content / Collections",
      title: "Signature Collections",
      sub: "Manage the featured editions mosaic shown on the landing page.",
      render: renderCollections
    },
    bench: {
      crumb: "Website Content / Assay & Sizing",
      title: "Assay Bench & Sizing",
      sub: "Configure interactive piece weights, metal pricing, and US ring size calibration.",
      render: renderBench
    },
    heritage: {
      crumb: "Website Content / Heritage Story",
      title: "Heritage & Craft Story",
      sub: "Update the Bali workshop narrative, counter numbers, and foundry photography.",
      render: renderHeritage
    },
    assay: {
      crumb: "Website Content / Material Specs",
      title: "XRF & Material Specs",
      sub: "Edit laboratory purity details for 925 Silver, 18k Vermeil, and solder standards.",
      render: renderAssay
    },
    lookbook: {
      crumb: "Website Content / Lookbook",
      title: "Editorial Lookbook",
      sub: "Manage lookbook captions and gallery photography.",
      render: renderLookbook
    },
    bespoke: {
      crumb: "Website Content / Services & Bespoke",
      title: "Services & Bespoke Portfolio",
      sub: "Upload your company's custom CAD & casting examples displayed in the Services / Bespoke section.",
      render: renderBespoke
    },
    guarantee: {
      crumb: "Website Content / Guarantee & Care",
      title: "100-Year Guarantee & Care",
      sub: "Edit warranty promises, ethical sourcing notes, and re-vermeil care info.",
      render: renderGuarantee
    },
    contact: {
      crumb: "Website Content / Contact & Footer",
      title: "Contact & Footer",
      sub: "Update WhatsApp concierge number, inquiry email, social links, and footer text.",
      render: renderContact
    },
    catalog: {
      crumb: "Store & Sales / Product Catalog",
      title: "Product Catalog",
      sub: "Click +/- for quick stock updates, or expand any item to edit prices, details, and photos.",
      render: renderCatalog
    },
    orders: {
      crumb: "Store & Sales / Orders & Inquiries",
      title: "Orders & Inquiries",
      sub: "Track customer orders, update shipping status & tracking numbers, or export CSV.",
      render: renderOrders
    }
  };

  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const get = (p) => p.split(".").reduce((o, k) => (o == null ? o : o[k]), content);
  const set = (p, v) => {
    const keys = p.split(".");
    const last = keys.pop();
    keys.reduce((o, k) => o[k], content)[last] = v;
  };
  const isDirty = () => content && JSON.stringify(content) !== savedSnapshot;

  /* ---------- Field builders ---------- */
  function fText(path, label, opt = {}) {
    const v = opt.value !== undefined ? opt.value : get(path);
    const control = opt.rows
      ? `<textarea data-path="${path}" rows="${opt.rows}">${esc(v)}</textarea>`
      : `<input type="text" data-path="${path}" value="${esc(v)}"${opt.inputmode ? ` inputmode="${opt.inputmode}"` : ""}>`;
    return `<label class="field${opt.wide ? " wide" : ""}"><span class="field-label">${label}</span>${control}${opt.hint ? `<span class="field-hint">${opt.hint}</span>` : ""}</label>`;
  }

  function fNum(path, label, opt = {}) {
    const v = opt.value !== undefined ? opt.value : get(path);
    return `<label class="field${opt.wide ? " wide" : ""}"><span class="field-label">${label}</span><input type="number" data-path="${path}" data-type="number" step="${opt.step || "any"}" min="0" value="${esc(v)}">${opt.hint ? `<span class="field-hint">${opt.hint}</span>` : ""}</label>`;
  }

  function fSelect(path, label, options, opt = {}) {
    const v = opt.value !== undefined ? opt.value : get(path);
    const optsHtml = options.map((o) => `<option value="${esc(o.value)}"${o.value === v ? " selected" : ""}>${esc(o.label)}</option>`).join("");
    return `<label class="field${opt.wide ? " wide" : ""}"><span class="field-label">${label}</span><select data-path="${path}">${optsHtml}</select>${opt.hint ? `<span class="field-hint">${opt.hint}</span>` : ""}</label>`;
  }

  function fCheck(path, label, opt = {}) {
    const checked = opt.value !== undefined ? Boolean(opt.value) : Boolean(get(path));
    return `<label class="check-field"><input type="checkbox" data-path="${path}" data-type="checkbox"${checked ? " checked" : ""}><span>${label}</span></label>`;
  }

  function fImage(path, label, opt = {}) {
    const v = (opt.value !== undefined ? opt.value : get(path)) || "";
    return `<div class="field wide"><span class="field-label">${label}</span>
      <div class="image-row">
        <img class="thumb" src="${esc(v ? "/" + v : "")}" alt="">
        <div class="field-input"><input type="text" data-path="${path}" data-image="1" value="${esc(v)}" aria-label="${label} path"></div>
        <button type="button" class="mini-btn" data-action="upload" data-path="${path}">Upload Photo</button>
      </div></div>`;
  }

  const card = (title, note, body, tools = "") =>
    `<section class="card"><div class="card-head"><div><h3 class="card-title">${title}</h3>${note ? `<p class="card-note">${note}</p>` : ""}</div>${tools}</div>${body}</section>`;

  /* ---------- 1. Hero & Announcement ---------- */
  function renderHero() {
    const facts = get("hero.facts") || [];
    const badgePanels = facts.map((_, i) => `
      <div class="subcard">
        <div class="subcard-head">
          <span class="subcard-title">Proof Badge 0${i + 1}</span>
        </div>
        ${fText(`hero.facts.${i}.title`, `Badge ${i + 1} Headline`)}
        ${fText(`hero.facts.${i}.note`, `Badge ${i + 1} Supporting Detail`, { rows: 2 })}
      </div>`).join("");

    return [
      card("Announcement Bar", "A discreet top ticker bar above the sticky header. Activate for shipping offers or new batch alerts.",
        `<div class="grid-2">${fCheck("announcement.enabled", "Display Top Announcement Bar on Live Storefront")}
          ${fText("announcement.text", "Message Text", { wide: true })}
          ${fText("announcement.linkLabel", "Action Link Label", { hint: "Short CTA text displayed next to the message." })}
          ${fText("announcement.linkUrl", "Action Link Target", { hint: "Page anchor such as #bespoke or external URL." })}</div>`),
      card("Headline & Editorial Copy", "Strict 2-line display headline with supporting craft summary.",
        `<div class="grid-2">${fText("hero.line1", "Headline, Line 1")}${fText("hero.line2", "Headline, Line 2")}
          ${fText("hero.subtext", "Supporting Lead Paragraph", { rows: 3, wide: true, hint: "Recommended length: 15 to 25 words." })}
          ${fText("hero.primaryCta", "Primary Action Button")}${fText("hero.secondaryCta", "Secondary Action Button")}</div>`),
      card("Proof Points (Metallurgy Badges)", "Two certified claims displayed side-by-side beneath the action buttons.",
        `<div class="grid-2">${badgePanels}</div>`),
      renderHeroSlides()
    ].join("");
  }

  const MAX_SLIDES = 6;
  function renderHeroSlides() {
    const slides = get("hero.slides") || [];
    const addBtn = `<div class="card-tools"><button type="button" class="mini-btn mini-btn-accent" data-action="slide-add"${slides.length >= MAX_SLIDES ? " disabled" : ""}>+ Add Slide (${slides.length}/${MAX_SLIDES})</button></div>`;
    const slideItems = slides.map((s, i) => {
      const p = `hero.slides.${i}`;
      const tools = `<div class="card-tools">
        <button type="button" class="mini-btn" data-action="slide-up" data-index="${i}"${i === 0 ? " disabled" : ""}>Move up</button>
        <button type="button" class="mini-btn" data-action="slide-down" data-index="${i}"${i === slides.length - 1 ? " disabled" : ""}>Move down</button>
        <button type="button" class="mini-btn mini-btn-danger" data-action="slide-remove" data-index="${i}"${slides.length <= 1 ? " disabled" : ""}>Remove</button></div>`;
      return `<div class="subcard">
        <div class="subcard-head">
          <span class="subcard-title">Slide 0${i + 1} · ${esc(s.title || "Untitled")}</span>
          ${tools}
        </div>
        <div class="grid-2">
          ${fText(`${p}.title`, "Slide Title")}
          ${fText(`${p}.subtitle`, "Slide Subtitle")}
          ${fImage(`${p}.image`, "Slide Photo")}
        </div>
      </div>`;
    }).join("");

    return card(
      "Hero Carousel",
      `Full-bleed photographs rotating on the right stage of the storefront hero. ${slides.length} of ${MAX_SLIDES} slides active.`,
      `<div class="subcard-stack">${slideItems}</div>`,
      addBtn
    );
  }

  /* ---------- 2. Collections ---------- */
  function renderCollections() {
    const items = get("collections.items") || [];
    const head = card("Collections Overview", "Section title and introductory text for the Signature Collections showcase.",
      `<div class="grid-2">${fText("collections.heading", "Section Title", { wide: true })}${fText("collections.intro", "Introductory Paragraph", { rows: 3, wide: true })}</div>`);
    const cards = items.map((_, i) => {
      const tools = `<div class="card-tools">
        <button type="button" class="mini-btn" data-action="move-up" data-index="${i}"${i === 0 ? " disabled" : ""}>Move up</button>
        <button type="button" class="mini-btn" data-action="move-down" data-index="${i}"${i === items.length - 1 ? " disabled" : ""}>Move down</button></div>`;
      const p = `collections.items.${i}`;
      return card(`${i + 1}. ${esc(items[i].title)}`, `Connected Simulator Key: ${esc(items[i].benchKey)}`,
        `<div class="grid-2">${fText(`${p}.title`, "Edition Title", { hint: "Displayed as the collection card title." })}${fText(`${p}.meta`, "Specification Line", { hint: "E.g.: 48 Archival Designs · 6.4g to 18.2g" })}
          ${fText(`${p}.description`, "Edition Narrative", { rows: 3, wide: true })}${fImage(`${p}.image`, "Edition Photo")}</div>`, tools);
    }).join("");
    return head + cards;
  }

  /* ---------- 3. Assay Bench ---------- */
  function renderBench() {
    const pieces = get("bench.pieces") || {};
    const pieceCards = Object.keys(pieces).map((key) => {
      const p = `bench.pieces.${key}`;
      return card(esc(pieces[key].label), `Internal Piece Code: ${esc(pieces[key].code)} · Key: ${esc(key)}`,
        `<div class="grid-2">${fText(`${p}.label`, "Selector Button Label")}${fText(`${p}.title`, "Display Title")}
          ${fText(`${p}.code`, "Archive Reference Code")}${fText(`${p}.desc`, "Short Silhouette Description")}
          ${fImage(`${p}.img`, "Silhouette Photo")}</div>
         <div class="card-divider">
           <div class="card-divider-label">Weight &amp; Alloy Pricing Matrix</div>
           <div class="grid-3">
             ${fNum(`${p}.baseWeight`, "Base Weight — US 7 (g)", { hint: "Solid metal reference weight." })}
             ${fNum(`${p}.silverPrice`, "925 Sterling Silver (USD)", { hint: "Base retail price in 925 Ag." })}
             ${fNum(`${p}.vermeilPrice`, "18k Gold Vermeil (USD)", { hint: "Base retail price in 18k Au." })}
           </div>
         </div>`);
    }).join("");
    const sizes = get("bench.sizes") || {};
    const rows = Object.keys(sizes).map((k) => `<tr><td class="size-key">US ${esc(k)}</td>
      <td><input type="text" data-path="bench.sizes.${k}.diameter" value="${esc(sizes[k].diameter)}" aria-label="US ${k} diameter"></td>
      <td><input type="text" data-path="bench.sizes.${k}.circumference" value="${esc(sizes[k].circumference)}" aria-label="US ${k} circumference"></td>
      <td><input type="number" step="0.01" min="0.01" data-type="number" data-path="bench.sizes.${k}.weightFactor" value="${esc(sizes[k].weightFactor)}" aria-label="US ${k} weight factor"></td></tr>`).join("");
    const sizeCard = card("Ring Sizer & Weight Calibration Table", "The weight factor scales base gram weight dynamically based on size. US 7 is 1.00.",
      `<div class="table-wrap"><table class="size-table"><thead><tr><th>US Size</th><th>Inner Diameter</th><th>Circumference</th><th>Weight Factor</th></tr></thead><tbody>${rows}</tbody></table></div>`);
    return pieceCards + sizeCard;
  }

  /* ---------- 4. Heritage & Narrative ---------- */
  function renderHeritage() {
    return [
      card("Atelier Metallurgy Story", "Historical narrative celebrating centuries of Balinese silversmithing.",
        `<div class="grid-2">${fText("heritage.heading", "Section Title", { wide: true })}
          ${fText("heritage.subtext", "First Paragraph (Historical Background)", { rows: 3, wide: true })}
          ${fText("heritage.statement", "Atelier Manifesto Blockquote", { rows: 3, wide: true, hint: "Highlighted in the warm stone callout block." })}
          ${fText("heritage.note", "Second Paragraph (Foundry & Ethical Standards)", { rows: 3, wide: true })}</div>`),
      card("Animated Counter Metrics", "Live figures that count up when scrolled into view.",
        `<div class="grid-3">${fNum("heritage.years", "Centuries / Years Figure", { hint: "Target figure (e.g. 100)." })}
          ${fNum("heritage.artisans", "Master Artisans Figure", { hint: "Target figure (e.g. 32)." })}
          ${fNum("heritage.archiveCount", "Archival Catalog Count", { hint: "Target figure (e.g. 4550)." })}</div>`),
      card("Foundry Photography", "Photograph of Balinese brazier smithing.",
        `<div class="grid-2">${fImage("heritage.image", "Artisan Workshop Photo")}${fText("heritage.caption", "Photo Caption", { rows: 2, wide: true })}</div>`)
    ].join("");
  }

  /* ---------- 5. XRF & Assay Specs ---------- */
  function renderAssay() {
    const asy = get("assay") || {};
    return Object.keys(asy).map((key) => {
      const p = `assay.${key}`;
      const titleLabel = key === "silver" ? "925 Sterling Core" :
                         key === "vermeil" ? "18k Gold Vermeil (2.5 µm)" :
                         key === "hypoallergenic" ? "Hypoallergenic Purity" : "Hard Solder Assay";
      return card(titleLabel, `Laboratory Assay Tab Key: ${esc(key)}`,
        `<div class="grid-2">
          ${fText(`${p}.title`, "Specification Title", { wide: true })}
          ${fText(`${p}.desc`, "Technical Description", { rows: 3, wide: true })}
          ${fText(`${p}.method`, "Laboratory Verification Protocol")}
          ${fText(`${p}.status`, "Assay Badge / Certificate Tag Status")}
          ${fText(`${p}.norm`, "Commercial Scrap / Industry Norm Comparison", { rows: 2, wide: true })}
        </div>`);
    }).join("");
  }

  /* ---------- 6. Lookbook Gallery ---------- */
  function renderLookbook() {
    const lb = get("lookbook") || {};
    const head = card("Lookbook Overview", "Section heading and setting note.",
      `<div class="grid-2">${fText("lookbook.heading", "Heading", { wide: true })}${fText("lookbook.intro", "Introductory Note", { rows: 3, wide: true })}</div>`);
    const plates = (lb.plates || []).map((plate, i) => {
      const p = `lookbook.plates.${i}`;
      return card(`Editorial Plate 0${i + 1}: ${esc(plate.title || "Untitled")}`, `Lookbook Triptych Position #${i + 1}`,
        `<div class="grid-2">
          ${fText(`${p}.title`, "Plate Title", { wide: true })}
          ${fText(`${p}.caption`, "Caption / Archive Note", { rows: 2, wide: true })}
          ${fImage(`${p}.image`, "Editorial Photo")}
        </div>`);
    }).join("");
    return head + plates;
  }

  /* ---------- 6b. Services & Bespoke Portfolio ---------- */
  const MAX_BESPOKE_EXAMPLES = 6;
  function ensureBespoke() {
    if (!content.bespoke || typeof content.bespoke !== "object") {
      content.bespoke = {
        heading: "Bespoke 3D CAD and Casting",
        intro: "Beyond our ready-to-wear archive, Artfuli opens its Bali atelier to private collectors and independent jewelry houses worldwide. Send us a sketch, heirloom reference, or technical specification to initiate a custom commission.",
        examples: [
          { image: "images/cad-design.jpg", caption: "Precision 3D CAD geometry with exact stone-seat tolerances." },
          { image: "images/cad-printing.jpg", caption: "Micro-layer castable resin printing for direct silver or gold investment." }
        ]
      };
    }
    if (!Array.isArray(content.bespoke.examples)) content.bespoke.examples = [];
    return content.bespoke;
  }

  function renderBespoke() {
    const bespoke = ensureBespoke();
    const examples = bespoke.examples;
    const head = card(
      "Services Section Header",
      "Heading and description shown on the left side of the Bespoke & Custom Inquiry section on landing.html.",
      `<div class="grid-2">
        ${fText("bespoke.heading", "Section Heading", { wide: true, value: bespoke.heading })}
        ${fText("bespoke.intro", "Introductory Copy", { rows: 3, wide: true, value: bespoke.intro })}
      </div>`
    );

    const addBtn = `<div class="card-tools"><button type="button" class="mini-btn mini-btn-accent" data-action="bespoke-add"${examples.length >= MAX_BESPOKE_EXAMPLES ? " disabled" : ""}>+ Add Example (${examples.length}/${MAX_BESPOKE_EXAMPLES})</button></div>`;
    const itemsHtml = examples.map((ex, i) => {
      const p = `bespoke.examples.${i}`;
      const tools = `<div class="card-tools">
        <button type="button" class="mini-btn" data-action="bespoke-up" data-index="${i}"${i === 0 ? " disabled" : ""}>Move up</button>
        <button type="button" class="mini-btn" data-action="bespoke-down" data-index="${i}"${i === examples.length - 1 ? " disabled" : ""}>Move down</button>
        <button type="button" class="mini-btn mini-btn-danger" data-action="bespoke-remove" data-index="${i}"${examples.length <= 1 ? " disabled" : ""}>Remove</button>
      </div>`;
      return `<div class="subcard">
        <div class="subcard-head">
          <span class="subcard-title">Design Example 0${i + 1}</span>
          ${tools}
        </div>
        <div class="grid-2">
          ${fImage(`${p}.image`, "Company Design / CAD Photo", { value: ex.image })}
          ${fText(`${p}.caption`, "Caption", { rows: 2, wide: true, value: ex.caption })}
        </div>
      </div>`;
    }).join("");

    const galleryCard = card(
      "Design & Casting Examples",
      `Upload your own jewelry CAD renders, wax prints, or finished bespoke pieces. ${examples.length} of ${MAX_BESPOKE_EXAMPLES} examples active.`,
      `<div class="subcard-stack">${itemsHtml}</div>`,
      addBtn
    );

    return head + galleryCard;
  }

  /* ---------- 7. Guarantee & Care ---------- */
  function renderGuarantee() {
    return [
      card("Provenance & Guarantee Header", "Heading and commitment narrative.",
        `<div class="grid-2">${fText("guarantee.headline", "Headline", { wide: true })}${fText("guarantee.subtext", "Lead Supporting Copy", { rows: 3, wide: true })}</div>`),
      card("100-Year Structural Guarantee Banner", "Lead banner displayed in warm bone stone.",
        `<div class="grid-2">${fText("guarantee.warrantyTitle", "Guarantee Title", { wide: true })}${fText("guarantee.warrantyDesc", "Guarantee Terms", { rows: 3, wide: true })}</div>`),
      card("Secondary Commitments (2 Columns)", "Ethical sourcing and vermeil renewal servicing displayed side-by-side.",
        `<div class="grid-2">
          <div class="subcard">
            <div class="subcard-head"><span class="subcard-title">Left Column · Ethical Sourcing</span></div>
            ${fText("guarantee.recycledTitle", "Commitment Title")}
            ${fText("guarantee.recycledDesc", "Commitment Description (Recycled Metals)", { rows: 3 })}
          </div>
          <div class="subcard">
            <div class="subcard-head"><span class="subcard-title">Right Column · Atelier Care</span></div>
            ${fText("guarantee.renewalTitle", "Commitment Title")}
            ${fText("guarantee.renewalDesc", "Commitment Description (Vermeil Renewal)", { rows: 3 })}
          </div>
        </div>`)
    ].join("");
  }

  /* ---------- 8. Contact & Concierge ---------- */
  function renderContact() {
    return [
      card("Direct Client Concierge", "Central atelier contact channels that dynamically update all inquiry and acquisition buttons across the storefront.",
        `<div class="grid-2">
          ${fText("contact.whatsapp", "WhatsApp Concierge Number", { inputmode: "numeric", hint: "Digits only with country code (e.g. 6281234567890)." })}
          ${fText("contact.email", "Official Concierge Email", { hint: "Direct inquiry & checkout email (e.g. sales@bali-handmade.com)." })}
        </div>`),
      card("Social Channels & Atelier Footer", "Official social profiles and copyright line shown in the storefront footer.",
        `<div class="grid-2">
          ${fText("contact.instagram", "Official Instagram URL", { hint: "Full https:// URL to Instagram profile." })}
          ${fText("contact.facebook", "Official Facebook URL", { hint: "Full https:// URL to Facebook page." })}
          ${fText("contact.address", "Atelier Legal / Copyright Line", { wide: true })}
        </div>`)
    ].join("");
  }

  /* ---------- 9. Product Catalog (Staged / Ready for Storefront Catalog) ---------- */
  function getCatalogItems() {
    if (CATALOG_ENABLED) {
      if (!content.catalog) {
        content.catalog = {
          heading: "Atelier Archival Catalog",
          intro: "Every piece is forged to order or dispatched from our Sukawati vault in solid 925 sterling silver and 2.5-micron 18k gold vermeil.",
          items: JSON.parse(JSON.stringify(STAGED_CATALOG_ITEMS))
        };
      }
      return content.catalog.items || [];
    }
    return (content && content.catalog && content.catalog.items) || STAGED_CATALOG_ITEMS;
  }

  function renderCatalog() {
    const items = getCatalogItems();
    const catHeading = (content?.catalog && content.catalog.heading) || "Atelier Archival Catalog";
    const catIntro = (content?.catalog && content.catalog.intro) || "Every piece is forged in our Bali workshop in solid 925 sterling silver and heavy 2.5-micron 18k gold vermeil, verified via XRF spectrometry.";

    const lockBanner = CATALOG_ENABLED ? "" : `
      <aside class="catalog-lock-banner" role="note" aria-label="Module staged notice">
        <div class="catalog-lock-main">
          <div class="catalog-lock-eyebrow">
            <span class="dot-gold"></span>
            <span>Module Status: Dinonaktifkan Sementara (Staged)</span>
          </div>
          <h3 class="catalog-lock-title">Menunggu Halaman Catalog Product di Website Selesai</h3>
          <p class="catalog-lock-desc">
            Antarmuka manajemen <strong>Product Catalog</strong> di bawah ini sudah disiapkan secara lengkap (pencarian SKU, filter kategori, harga 925 Silver &amp; 18k Vermeil, berat gram, MOQ, serta foto multi-sudut), namun saat ini <strong>dikunci (nonaktif)</strong> agar tidak mengubah data sebelum halaman katalog di storefront selesai dibangun. Setelah halaman katalog siap, ubah konstanta <code>CATALOG_ENABLED = true</code> di <code>preview/admin.js</code> untuk mengaktifkan seluruh fitur.
          </p>
        </div>
        <div class="catalog-lock-badge">Locked · Preview Mode</div>
      </aside>`;

    const inStockCount = items.filter((it) => it.status === "in_stock").length;
    const totalStockUnits = items.reduce((sum, it) => sum + Number(it.stock ?? 0), 0);
    const lowStockCount = items.filter((it) => Number(it.stock ?? 0) <= 3).length;
    const outOfStockCount = items.filter((it) => Number(it.stock ?? 0) === 0).length;

    const statsBar = `
      <div class="grid-4">
        <div class="catalog-stat-card">
          <span class="catalog-stat-label">Active SKUs</span>
          <span class="catalog-stat-value">${items.length}</span>
          <span class="catalog-stat-note">${inStockCount} Ready to Ship</span>
        </div>
        <div class="catalog-stat-card is-accent">
          <span class="catalog-stat-label">Vault Stock</span>
          <span class="catalog-stat-value">${totalStockUnits}</span>
          <span class="catalog-stat-note">Total pieces in stock</span>
        </div>
        <div class="catalog-stat-card${lowStockCount > 0 ? " is-warn" : ""}">
          <span class="catalog-stat-label">Low / Out of Stock</span>
          <span class="catalog-stat-value">${lowStockCount}</span>
          <span class="catalog-stat-note">${outOfStockCount} out · ${lowStockCount} at ≤3 pcs</span>
        </div>
        <div class="catalog-stat-card">
          <span class="catalog-stat-label">Storefront Sync</span>
          <span class="catalog-stat-value">${CATALOG_ENABLED ? "Live" : "Staged"}</span>
          <span class="catalog-stat-note">${CATALOG_ENABLED ? "Connected to catalog.html" : "Awaiting catalog page"}</span>
        </div>
      </div>`;

    const categoryFilterOptions = [
      { value: "all", label: `All Categories (${CATALOG_CATEGORIES.length})` },
      ...CATALOG_CATEGORIES
    ].map((o) => `<option value="${esc(o.value)}"${o.value === catalogFilterCategory ? " selected" : ""}>${esc(o.label)}</option>`).join("");

    const alloyFilterOptions = [
      { value: "all", label: "All Alloys" },
      { value: "silver", label: "925 Sterling Silver" },
      { value: "vermeil", label: "18k Gold Vermeil" }
    ].map((o) => `<option value="${esc(o.value)}"${o.value === catalogFilterAlloy ? " selected" : ""}>${esc(o.label)}</option>`).join("");

    const toolbarCard = card(
      "Search & Filter Products",
      "Filter items by keyword, category, or metal — or edit the catalog page header below.",
      `<div class="catalog-toolbar">
        <label class="field">
          <span class="field-label">Search Title or SKU</span>
          <input type="search" id="catalogSearchInput" autocomplete="off" placeholder="e.g. Subak or AJ-RNG-014" value="${esc(catalogSearchQuery)}">
        </label>
        <label class="field">
          <span class="field-label">Category</span>
          <select id="catalogCategoryFilter">${categoryFilterOptions}</select>
        </label>
        <label class="field">
          <span class="field-label">Alloy</span>
          <select id="catalogAlloyFilter">${alloyFilterOptions}</select>
        </label>
        <button type="button" class="btn btn-primary" data-action="catalog-add">+ Add Product</button>
      </div>
      <div class="card-divider">
        <div class="card-divider-label">Catalog Page Header</div>
        <div class="grid-2">
          ${fText("catalog.heading", "Page Title", { value: catHeading })}
          ${fText("catalog.intro", "Short Intro", { value: catIntro })}
        </div>
      </div>`
    );

    const normQ = catalogSearchQuery.trim().toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
    const qTokens = normQ ? normQ.split(/\s+/).filter(Boolean) : [];
    const matchesAdminSearch = (item) => {
      if (!qTokens.length) return true;
      const catLabel = (CATALOG_CATEGORIES.find((c) => c.value === item.category) || {}).label || "";
      const hay = [item.title, item.sku, item.category, catLabel, item.alloy, item.description]
        .join(" ")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, " ");
      return qTokens.every((t) => hay.includes(t));
    };

    const queryMatched = items
      .map((item, idx) => ({ item, idx }))
      .filter(({ item }) => {
        if (catalogFilterAlloy === "silver" && !/925|silver/i.test(String(item.alloy || ""))) return false;
        if (catalogFilterAlloy === "vermeil" && !/vermeil|18k/i.test(String(item.alloy || ""))) return false;
        return matchesAdminSearch(item);
      });

    let visibleItems = queryMatched.filter(
      ({ item }) => catalogFilterCategory === "all" || item.category === catalogFilterCategory
    );
    if (qTokens.length && catalogFilterCategory !== "all" && visibleItems.length === 0 && queryMatched.length > 0) {
      visibleItems = queryMatched;
    }

    const productHeader = `<div class="section-header-row">
      <span class="section-count-label">Showing <strong>${visibleItems.length}</strong> of ${items.length} products</span>
      ${(catalogSearchQuery || catalogFilterCategory !== "all" || catalogFilterAlloy !== "all") ? `<button type="button" class="mini-btn" data-action="catalog-reset-filters">Clear filters</button>` : ""}
    </div>`;

    const productCards = visibleItems.length === 0
      ? `<div class="empty-state">
          <div class="empty-state-title">No matching products</div>
          <p class="empty-state-desc">Try another keyword or clear your active category and alloy filters.</p>
          <button type="button" class="btn btn-secondary btn-sm" data-action="catalog-reset-filters">Clear Filters</button>
        </div>`
      : visibleItems.map(({ item, idx }) => {
      const p = `catalog.items.${idx}`;
      const catLabel = (CATALOG_CATEGORIES.find((c) => c.value === item.category) || {}).label || item.category;
      const isOpen = expandedCatalog.has(String(idx));
      const stockQty = Number(item.stock ?? 0);
      const stockClass = stockQty === 0 ? "is-out" : stockQty <= 3 ? "is-low" : "is-ok";
      const stockText = stockQty === 0 ? "Out of Stock" : stockQty <= 3 ? `Low · ${stockQty} left` : `${stockQty} in stock`;

      return `<section class="acc-card${isOpen ? " is-open" : ""}" data-catalog-card="${idx}">
        <div class="acc-summary">
          <div class="acc-summary-left" role="button" tabindex="0" data-action="catalog-toggle" data-index="${idx}" aria-expanded="${isOpen}">
            <img class="acc-thumb" src="${esc(item.image ? "/" + item.image : "")}" alt="">
            <div class="acc-info">
              <div class="acc-title">${esc(item.title || "Untitled Product")}</div>
              <div class="acc-meta">
                <span class="sku-pill">${esc(item.sku)}</span>
                <span>${esc(catLabel)}</span>
                <span class="stock-pill ${stockClass}">${stockText}</span>
              </div>
            </div>
          </div>
          <div class="acc-summary-right">
            <div class="quick-stock" aria-label="Quick stock adjuster for ${esc(item.sku)}">
              <button type="button" class="quick-stock-btn" data-action="catalog-stock-dec" data-index="${idx}" aria-label="Decrease stock"${stockQty <= 0 ? " disabled" : ""}>−</button>
              <span class="quick-stock-val">${stockQty}</span>
              <button type="button" class="quick-stock-btn" data-action="catalog-stock-inc" data-index="${idx}" aria-label="Increase stock">+</button>
            </div>
            <div class="acc-price-col">
              <div class="acc-price">$${Number(item.silverPrice || 0)}</div>
              <div class="acc-subprice">Vermeil $${Number(item.vermeilPrice || 0)}</div>
            </div>
            <button type="button" class="acc-toggle-pill" style="border: 0;" data-action="catalog-toggle" data-index="${idx}" aria-expanded="${isOpen}">
              <span>${isOpen ? "Close" : "Edit"}</span>
              ${CHEVRON_SVG}
            </button>
          </div>
        </div>

        ${isOpen ? `<div class="acc-body">
          <div class="grid-2">
            ${fText(`${p}.title`, "Product Title", { value: item.title })}
            ${fText(`${p}.sku`, "SKU Code", { value: item.sku })}
            ${fSelect(`${p}.category`, "Category", CATALOG_CATEGORIES, { value: item.category })}
            ${fSelect(`${p}.status`, "Availability Status", CATALOG_STATUSES, { value: item.status })}
            ${fText(`${p}.alloy`, "Metals / Finish", { value: item.alloy })}
            ${fText(`${p}.dimensions`, "Dimensions / Profile", { value: item.dimensions })}
            ${fText(`${p}.description`, "Product Description", { rows: 2, wide: true, value: item.description })}
          </div>

          <div class="card-divider">
            <div class="card-divider-label">Weight, Pricing, Stock &amp; MOQ</div>
            <div class="grid-5">
              ${fNum(`${p}.baseWeight`, "Base Weight (g)", { value: item.baseWeight })}
              ${fNum(`${p}.silverPrice`, "925 Silver (USD)", { value: item.silverPrice })}
              ${fNum(`${p}.vermeilPrice`, "18k Vermeil (USD)", { value: item.vermeilPrice })}
              ${fNum(`${p}.stock`, "Stock (pcs)", { step: "1", value: stockQty })}
              ${fNum(`${p}.moq`, "Min Order (MOQ)", { step: "1", value: item.moq })}
            </div>
          </div>

          <div class="card-divider">
            <div class="card-divider-label">Badges &amp; Photography</div>
            <div class="grid-2">
              <div class="check-grid-3">
                ${fCheck(`${p}.featured`, "Featured", { value: item.featured })}
                ${fCheck(`${p}.isNew`, "New Arrival", { value: item.isNew })}
                ${fCheck(`${p}.xrfVerified`, "XRF Verified", { value: item.xrfVerified })}
              </div>
              ${fImage(`${p}.image`, "Primary Photo", { value: item.image })}
              ${fImage(`${p}.hoverImage`, "Secondary Photo (Hover)", { value: item.hoverImage })}
            </div>
          </div>

          <div class="order-action-footer">
            <div class="order-action-left">
              <button type="button" class="mini-btn" data-action="catalog-up" data-index="${idx}"${idx === 0 ? " disabled" : ""}>Move up</button>
              <button type="button" class="mini-btn" data-action="catalog-down" data-index="${idx}"${idx === items.length - 1 ? " disabled" : ""}>Move down</button>
            </div>
            <button type="button" class="btn-danger-ghost" data-action="catalog-remove" data-index="${idx}"${items.length <= 1 ? " disabled" : ""}>Remove Product</button>
          </div>
        </div>` : ""}
      </section>`;
    }).join("");

    return `
      ${lockBanner}
      <fieldset class="catalog-fieldset"${CATALOG_ENABLED ? "" : " disabled"}>
        ${statsBar}
        ${toolbarCard}
        ${productHeader}
        ${productCards}
      </fieldset>
    `;
  }

  /* ---------- 10. Orders & Inquiries Management ---------- */
  function formatOrderDate(iso) {
    try {
      return new Intl.DateTimeFormat("en-GB", {
        day: "2-digit", month: "short", year: "numeric",
        hour: "2-digit", minute: "2-digit"
      }).format(new Date(iso));
    } catch {
      return String(iso || "—");
    }
  }

  function csvSafe(val) {
    let s = String(val ?? "");
    if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
    return `"${s.replace(/"/g, '""')}"`;
  }

  function inferCourierFromMethod(methodName) {
    const m = String(methodName || "").trim().toLowerCase();
    if (!m) return "";
    if (m.includes("dhl")) return "DHL Express";
    if (m.includes("sicepat")) return "SiCepat Express";
    if (m.includes("ems")) return "EMS Worldwide";
    const hasJne = m.includes("jne");
    const hasJt = m.includes("j&t") || m.includes("jnt");
    if (hasJne && !hasJt) return "JNE";
    if (hasJt && !hasJne) return "J&T";
    return "";
  }

  function exportOrdersCsv() {
    if (!orders.length) return toast("No orders available to export.", "error");
    const headers = [
      "Order Number", "Invoice Number", "Date", "Status",
      "Customer Name", "Email", "Phone", "City", "Country",
      "Shipping Method", "Courier", "Tracking Number", "Payment Method",
      "Items", "Subtotal USD", "Shipping USD", "Grand Total USD", "Notes"
    ];
    const rows = orders.map((o) => [
      o.orderNumber, o.invoiceNumber, o.createdAt, o.status,
      o.customer?.name, o.customer?.email, o.customer?.phone,
      o.shipping?.city, o.shipping?.country, o.shipping?.methodName,
      o.courier || inferCourierFromMethod(o.shipping?.methodName) || "", o.trackingNumber || "", o.paymentMethod,
      (o.items || []).map((i) => `${i.name} [${i.id}] (${i.size}) x${i.qty}`).join(" | "),
      o.subtotal, o.shippingCost, o.grandTotal, o.notes || ""
    ].map(csvSafe).join(","));
    const csv = [headers.map(csvSafe).join(","), ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `artfuli-orders-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast("Orders CSV exported.", "ok");
  }

  const DATE_FILTER_OPTIONS = [
    { value: "all", label: "All Dates" },
    { value: "today", label: "Today" },
    { value: "7d", label: "Last 7 Days" },
    { value: "30d", label: "Last 30 Days" }
  ];

  function matchesDateRange(iso, range) {
    if (!range || range === "all") return true;
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return false;
    const now = new Date();
    if (range === "today") {
      return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth() && d.getDate() === now.getDate();
    }
    const days = range === "7d" ? 7 : range === "30d" ? 30 : 0;
    if (!days) return true;
    return now.getTime() - d.getTime() <= days * 24 * 60 * 60 * 1000;
  }

  function renderDateSelect(id, current) {
    const opts = DATE_FILTER_OPTIONS.map((o) =>
      `<option value="${o.value}"${o.value === current ? " selected" : ""}>${o.label}</option>`
    ).join("");
    return `<label class="field"><select id="${id}" aria-label="Filter by date range">${opts}</select></label>`;
  }

  function formatBytes(bytes) {
    const n = Number(bytes || 0);
    if (n < 1024) return `${n} B`;
    if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
    return `${(n / (1024 * 1024)).toFixed(2)} MB`;
  }

  function getQuickOrderActions(status) {
    if (status === "pending_payment") return [{ status: "paid", label: "Mark Paid" }, { status: "crafting", label: "Start Crafting" }];
    if (status === "paid") return [{ status: "crafting", label: "Start Crafting" }, { status: "shipped", label: "Mark Shipped" }];
    if (status === "crafting") return [{ status: "shipped", label: "Mark Shipped" }];
    if (status === "shipped") return [{ status: "completed", label: "Mark Completed" }];
    return [];
  }

  function renderInboxSubtabs() {
    const unreadOrders = orders.filter((o) => o.orderNumber && !seenOrders.has(o.orderNumber)).length;
    const unreadInq = inquiries.filter((i) => i.id && !seenInquiries.has(i.id)).length;
    return `<div class="inbox-subtabs" role="tablist" aria-label="Orders and Inquiries tabs">
      <button type="button" class="inbox-subtab${inboxTab === "orders" ? " is-active" : ""}" data-action="inbox-tab" data-tab="orders" role="tab" aria-selected="${inboxTab === "orders"}">
        <span>Checkout Orders</span>
        <span class="inbox-subtab-count${unreadOrders > 0 && inboxTab !== "orders" ? " is-unread" : ""}">${unreadOrders > 0 && inboxTab !== "orders" ? `${unreadOrders} New` : orders.length}</span>
      </button>
      <button type="button" class="inbox-subtab${inboxTab === "inquiries" ? " is-active" : ""}" data-action="inbox-tab" data-tab="inquiries" role="tab" aria-selected="${inboxTab === "inquiries"}">
        <span>Custom Inquiries</span>
        <span class="inbox-subtab-count${unreadInq > 0 && inboxTab !== "inquiries" ? " is-unread" : ""}">${unreadInq > 0 && inboxTab !== "inquiries" ? `${unreadInq} New` : inquiries.length}</span>
      </button>
    </div>`;
  }

  function exportInquiriesCsv() {
    if (!inquiries.length) return toast("No inquiries available to export.", "error");
    const headers = [
      "Inquiry ID", "Date", "Status", "Name", "Email", "Phone / WhatsApp",
      "Commission Category", "Target Metal", "Project Notes", "Reference Image", "Source", "Admin Notes"
    ];
    const rows = inquiries.map((i) => [
      i.id, i.createdAt, i.status, i.name, i.email, i.phone,
      i.commissionType, i.metal, i.notes, i.referenceImage || "", i.source, i.adminNotes || ""
    ].map(csvSafe).join(","));
    const csv = [headers.map(csvSafe).join(","), ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `artfuli-inquiries-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast("Inquiries CSV exported.", "ok");
  }

  const markingInquiries = new Set();
  async function markInquiryReviewed(inqId) {
    if (!inqId || !token || markingInquiries.has(inqId)) return;
    const target = inquiries.find((i) => i.id === inqId);
    if (!target || target.status !== "new") return;
    markingInquiries.add(inqId);
    try {
      const { res, data } = await api(`/api/inquiries/${encodeURIComponent(inqId)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "reviewed" })
      });
      if (res.status === 401) return handleExpired();
      if (res.ok && data.inquiry) {
        const idx = inquiries.findIndex((i) => i.id === inqId);
        if (idx >= 0) inquiries[idx] = data.inquiry;
        seenInquiries.add(inqId);
        try { localStorage.setItem(SEEN_INQUIRIES_KEY, JSON.stringify([...seenInquiries])); } catch {}
        syncOrdersBadge();
        if (view === "orders" && inboxTab === "inquiries") render();
      }
    } finally {
      markingInquiries.delete(inqId);
    }
  }

  function renderInquiries() {
    if (!inquiriesAutoExpanded && inquiries.length > 0) {
      const firstId = inquiries[0].id;
      expandedInquiries.add(firstId);
      inquiriesAutoExpanded = true;
      if (inquiries[0].status === "new") setTimeout(() => markInquiryReviewed(firstId), 0);
    }

    const newCount = inquiries.filter((i) => i.status === "new").length;
    const activeCount = inquiries.filter((i) => i.status === "contacted" || i.status === "quoted").length;
    const completedCount = inquiries.filter((i) => i.status === "completed").length;

    const statsBar = `
      <div class="grid-4">
        <div class="catalog-stat-card">
          <span class="catalog-stat-label">Total Inquiries</span>
          <span class="catalog-stat-value">${inquiries.length}</span>
          <span class="catalog-stat-note">Custom commission requests</span>
        </div>
        <div class="catalog-stat-card${newCount > 0 ? " is-warn" : ""}">
          <span class="catalog-stat-label">New Requests</span>
          <span class="catalog-stat-value">${newCount}</span>
          <span class="catalog-stat-note">Awaiting first reply</span>
        </div>
        <div class="catalog-stat-card is-accent">
          <span class="catalog-stat-label">Contacted / Quoted</span>
          <span class="catalog-stat-value">${activeCount}</span>
          <span class="catalog-stat-note">Active consultations</span>
        </div>
        <div class="catalog-stat-card">
          <span class="catalog-stat-label">Completed</span>
          <span class="catalog-stat-value">${completedCount}</span>
          <span class="catalog-stat-note">Closed commissions</span>
        </div>
      </div>`;

    const chipData = [
      { value: "all", label: "All", count: inquiries.length },
      ...INQUIRY_STATUS_OPTIONS.map((opt) => ({
        value: opt.value,
        label: opt.label,
        count: inquiries.filter((i) => i.status === opt.value).length
      }))
    ];
    const chipsHtml = chipData
      .filter((c) => c.value === "all" || c.count > 0 || c.value === inquiriesFilterStatus)
      .map((c) => `<button type="button" class="status-chip${c.value === inquiriesFilterStatus ? " is-active" : ""}" data-action="inquiry-status-chip" data-status="${esc(c.value)}">
        <span>${esc(c.label)}</span>
        <span class="status-chip-count">${c.count}</span>
      </button>`).join("");

    const filterBar = `
      <div class="orders-filter-bar">
        <div class="orders-search-row">
          <label class="field">
            <input type="search" id="inquiriesSearchInput" autocomplete="off" placeholder="Search by INQ-#, name, email, metal, or brief..." aria-label="Search inquiries" value="${esc(inquiriesSearchQuery)}">
          </label>
          ${renderDateSelect("inquiriesDateFilter", inquiriesFilterDate)}
        </div>
        <div class="status-chips" role="tablist" aria-label="Filter inquiries by status">${chipsHtml}</div>
      </div>`;

    const q = inquiriesSearchQuery.trim().toLowerCase();
    const visible = inquiries.filter((i) => {
      if (inquiriesFilterStatus !== "all" && i.status !== inquiriesFilterStatus) return false;
      if (!matchesDateRange(i.createdAt, inquiriesFilterDate)) return false;
      if (!q) return true;
      const hay = [
        i.id, i.name, i.email, i.phone, i.commissionType, i.metal, i.notes, i.adminNotes
      ].join(" ").toLowerCase();
      return hay.includes(q);
    });

    const listHtml = visible.length === 0
      ? `<div class="empty-state">
           <div class="empty-state-title">${inquiries.length === 0 ? "No Custom Inquiries Yet" : "No Matching Inquiries"}</div>
           <p class="empty-state-desc">${inquiries.length === 0 ? "Custom commission briefs submitted from the Bespoke section on landing.html will appear here automatically." : "Try clearing your search, date, or status filter."}</p>
           ${(inquiriesSearchQuery || inquiriesFilterStatus !== "all" || inquiriesFilterDate !== "all") ? `<button type="button" class="btn btn-secondary btn-sm" data-action="inquiry-status-chip" data-status="all">Show All Inquiries</button>` : ""}
         </div>`
      : visible.map((inq) => {
          const inqId = esc(inq.id);
          const isOpen = expandedInquiries.has(inq.id);
          const statusLabel = INQUIRY_STATUS_LABEL[inq.status] || inq.status;
          const statusOpts = INQUIRY_STATUS_OPTIONS.map((opt) =>
            `<option value="${esc(opt.value)}"${opt.value === inq.status ? " selected" : ""}>${esc(opt.label)}</option>`
          ).join("");
          const waDigits = String(inq.phone || "").replace(/\D/g, "");
          const replyText = encodeURIComponent(
            `Hello ${inq.name || ""}, thank you for your custom commission inquiry (${inq.id}) for "${inq.commissionType}" in ${inq.metal}. Our Bali atelier team would love to discuss your project.`
          );
          const mailSubject = encodeURIComponent(`Re: Custom Commission Inquiry ${inq.id} — Artfuli Jewelry`);

          const safeRefImg = /^images\/uploads\/inquiries\/[a-z0-9-]+\.(webp|jpg|jpeg|png)$/.test(String(inq.referenceImage || ""))
            ? inq.referenceImage
            : "";

          const convertedOrd = inq.convertedOrderNumber && orders.some((o) => o.orderNumber === inq.convertedOrderNumber)
            ? inq.convertedOrderNumber
            : "";

          return `<section class="acc-card${isOpen ? " is-open" : ""}" data-inquiry-card="${inqId}">
            <button type="button" class="acc-summary" data-action="inquiry-toggle" data-inquiry="${inqId}" aria-expanded="${isOpen}">
              <div class="acc-summary-left">
                <div class="acc-info">
                  <div class="acc-title">${inqId} · ${esc(inq.name || "Client")}</div>
                  <div class="acc-meta">
                    <span class="order-status-pill is-${esc(inq.status)}">${esc(statusLabel)}</span>
                    <span>${esc(formatOrderDate(inq.createdAt))}</span>
                    <span>${esc(inq.commissionType || "Bespoke")}</span>
                    ${safeRefImg ? `<span class="sku-pill">Has Photo</span>` : ""}
                    ${convertedOrd ? `<span class="sku-pill is-linked">Order: ${esc(convertedOrd)}</span>` : ""}
                  </div>
                </div>
              </div>
              <div class="acc-summary-right">
                <div class="acc-price-col">
                  <div class="acc-subprice">${esc(inq.metal || "")}</div>
                </div>
                <span class="acc-toggle-pill">
                  <span>${isOpen ? "Hide" : "Review"}</span>
                  ${CHEVRON_SVG}
                </span>
              </div>
            </button>

            ${isOpen ? `<div class="acc-body">
              <div class="order-meta-grid">
                <div>
                  <div class="order-meta-label">Client Contact</div>
                  <div><strong>${esc(inq.name || "—")}</strong></div>
                  <div>${esc(inq.email || "—")}</div>
                  <div>${esc(inq.phone || "—")}</div>
                </div>
                <div>
                  <div class="order-meta-label">Commission Specification</div>
                  <div><strong>${esc(inq.commissionType || "—")}</strong></div>
                  <div>Target Metal: ${esc(inq.metal || "—")}</div>
                  <div class="field-hint">Source: ${esc(inq.source || "landing_bespoke")}</div>
                </div>
              </div>

              <div class="inquiry-brief-box">
                <div class="order-meta-label" style="margin-bottom: 6px;">Project Brief &amp; Dimensions</div>
                ${esc(inq.notes || "—")}
              </div>

              ${safeRefImg ? `<div class="inquiry-ref-box">
                <a href="/${esc(safeRefImg)}" target="_blank" rel="noopener noreferrer">
                  <img src="/${esc(safeRefImg)}" alt="Client reference sketch" class="inquiry-ref-thumb">
                </a>
                <div class="inquiry-ref-meta">
                  <div class="order-meta-label" style="margin-bottom: 0;">Client Reference Sketch / Photo</div>
                  <span class="field-hint">${esc(safeRefImg.split("/").pop())}</span>
                  <a href="/${esc(safeRefImg)}" target="_blank" rel="noopener noreferrer" class="mini-btn">Open Full Size ↗</a>
                </div>
              </div>` : ""}

              <div class="card-divider">
                <div class="card-divider-label">Status &amp; Internal Follow-Up Notes</div>
                <div class="inquiry-form-grid">
                  <label class="field">
                    <span class="field-label">Inquiry Status</span>
                    <select data-inq-field="status">${statusOpts}</select>
                  </label>
                  <label class="field">
                    <span class="field-label">Internal Notes (Private to Admin)</span>
                    <textarea data-inq-field="adminNotes" rows="2" placeholder="Quote estimate, CAD progress, or follow-up reminder...">${esc(inq.adminNotes || "")}</textarea>
                  </label>
                </div>

                <div class="order-action-footer">
                  <div class="order-action-left">
                    ${convertedOrd
                      ? `<button type="button" class="mini-btn mini-btn-accent" data-action="inquiry-open-order" data-order="${esc(convertedOrd)}">View Order</button>
                         <a href="invoice.html?order=${encodeURIComponent(convertedOrd)}&amp;source=admin" class="mini-btn" data-action="order-invoice" data-order="${esc(convertedOrd)}">View Invoice</a>`
                      : (inq.status !== "archived" ? `<button type="button" class="mini-btn mini-btn-accent" data-action="inquiry-convert" data-inquiry="${inqId}">Convert to Order</button>` : "")}
                    ${waDigits.length >= 8 ? `<a href="https://wa.me/${waDigits}?text=${replyText}" target="_blank" rel="noopener noreferrer" class="mini-btn">WhatsApp Reply ↗</a>` : ""}
                    ${inq.email ? `<a href="mailto:${encodeURIComponent(inq.email)}?subject=${mailSubject}&body=${replyText}" class="mini-btn">Email Reply ↗</a>` : ""}
                    <button type="button" class="btn-danger-ghost" data-action="inquiry-delete" data-inquiry="${inqId}">Delete Inquiry</button>
                  </div>
                  <button type="button" class="btn btn-primary btn-sm" data-action="inquiry-save" data-inquiry="${inqId}">Save Update</button>
                </div>
              </div>
            </div>` : ""}
          </section>`;
        }).join("");

    return renderInboxSubtabs() + statsBar + filterBar + listHtml;
  }

  function renderOrders() {
    if (inboxTab === "inquiries") return renderInquiries();
    if (!ordersAutoExpanded && orders.length > 0) {
      expandedOrders.add(orders[0].orderNumber);
      ordersAutoExpanded = true;
    }

    const pendingCount = orders.filter((o) => o.status === "pending_payment").length;
    const activeCount = orders.filter((o) => o.status === "paid" || o.status === "crafting").length;
    const revenue = orders
      .filter((o) => o.status !== "cancelled")
      .reduce((sum, o) => sum + Number(o.grandTotal || 0), 0);

    const statsBar = `
      <div class="grid-4">
        <div class="catalog-stat-card">
          <span class="catalog-stat-label">Total Orders</span>
          <span class="catalog-stat-value">${orders.length}</span>
          <span class="catalog-stat-note">Recorded from checkout</span>
        </div>
        <div class="catalog-stat-card${pendingCount > 0 ? " is-warn" : ""}">
          <span class="catalog-stat-label">Pending Payment</span>
          <span class="catalog-stat-value">${pendingCount}</span>
          <span class="catalog-stat-note">Awaiting confirmation</span>
        </div>
        <div class="catalog-stat-card is-accent">
          <span class="catalog-stat-label">Paid / In Crafting</span>
          <span class="catalog-stat-value">${activeCount}</span>
          <span class="catalog-stat-note">Ready to fulfill</span>
        </div>
        <div class="catalog-stat-card">
          <span class="catalog-stat-label">Total Revenue</span>
          <span class="catalog-stat-value">$${revenue.toFixed(0)}</span>
          <span class="catalog-stat-note">Excludes cancelled (USD)</span>
        </div>
      </div>`;

    const chipData = [
      { value: "all", label: "All", count: orders.length },
      ...ORDER_STATUS_OPTIONS.map((opt) => ({
        value: opt.value,
        label: opt.label,
        count: orders.filter((o) => o.status === opt.value).length
      }))
    ];
    const chipsHtml = chipData
      .filter((c) => c.value === "all" || c.count > 0 || c.value === ordersFilterStatus)
      .map((c) => `<button type="button" class="status-chip${c.value === ordersFilterStatus ? " is-active" : ""}" data-action="order-status-chip" data-status="${esc(c.value)}">
        <span>${esc(c.label)}</span>
        <span class="status-chip-count">${c.count}</span>
      </button>`).join("");

    const filterBar = `
      <div class="orders-filter-bar">
        <div class="orders-search-row">
          <label class="field">
            <input type="search" id="ordersSearchInput" autocomplete="off" placeholder="Search by order #, customer name, email, or SKU..." aria-label="Search orders" value="${esc(ordersSearchQuery)}">
          </label>
          ${renderDateSelect("ordersDateFilter", ordersFilterDate)}
        </div>
        <div class="status-chips" role="tablist" aria-label="Filter orders by status">${chipsHtml}</div>
      </div>`;

    const q = ordersSearchQuery.trim().toLowerCase();
    const visibleOrders = orders.filter((o) => {
      if (ordersFilterStatus !== "all" && o.status !== ordersFilterStatus) return false;
      if (!matchesDateRange(o.createdAt, ordersFilterDate)) return false;
      if (!q) return true;
      const hay = [
        o.orderNumber, o.invoiceNumber, o.customer?.name, o.customer?.email,
        o.customer?.phone, o.shipping?.city, o.shipping?.country, o.trackingNumber,
        ...(o.items || []).map((i) => `${i.id} ${i.name}`)
      ].join(" ").toLowerCase();
      return hay.includes(q);
    });

    const listHtml = visibleOrders.length === 0
      ? `<div class="empty-state">
           <div class="empty-state-title">${orders.length === 0 ? "No Orders Yet" : "No Matching Orders"}</div>
           <p class="empty-state-desc">${orders.length === 0 ? "Orders completed on checkout.html will appear here automatically." : "Try clearing your search, date, or status filter."}</p>
           ${(ordersSearchQuery || ordersFilterStatus !== "all" || ordersFilterDate !== "all") ? `<button type="button" class="btn btn-secondary btn-sm" data-action="order-status-chip" data-status="all">Show All Orders</button>` : ""}
         </div>`
      : visibleOrders.map((o) => {
          const ordId = esc(o.orderNumber);
          const isOpen = expandedOrders.has(o.orderNumber);
          const statusLabel = ORDER_STATUS_LABEL[o.status] || o.status;
          const totalItems = (o.items || []).reduce((s, it) => s + Number(it.qty || 1), 0);
          const statusOpts = ORDER_STATUS_OPTIONS.map((opt) =>
            `<option value="${esc(opt.value)}"${opt.value === o.status ? " selected" : ""}>${esc(opt.label)}</option>`
          ).join("");
          const itemRows = (o.items || []).map((it) => `
            <tr>
              <td><strong>${esc(it.name)}</strong><br><span class="field-hint">${esc(it.id)}</span></td>
              <td>${esc(it.alloy)}<br><span class="field-hint">${esc(it.size)}</span></td>
              <td class="num">${it.qty}</td>
              <td class="num">$${Number(it.lineTotal || 0).toFixed(2)}</td>
            </tr>
          `).join("");
          const inferredCourier = inferCourierFromMethod(o.shipping?.methodName);
          const effectiveCourier = o.courier || inferredCourier;
          const isGroupedCourier = !o.courier && !inferredCourier && Boolean(o.shipping?.methodName);
          const courierPlaceholder = isGroupedCourier ? "Enter JNE or J&T" : "e.g. DHL Express / SiCepat";
          const waDigits = String(o.customer?.phone || "").replace(/\D/g, "");
          const waMsg = encodeURIComponent(
            `Hello ${o.customer?.name || ""}, update for your Artfuli Jewelry order ${o.orderNumber}: Status is now "${statusLabel}"${o.trackingNumber ? ` (${effectiveCourier || "Courier"} Tracking: ${o.trackingNumber})` : ""}.`
          );

          return `<section class="acc-card${isOpen ? " is-open" : ""}" data-order-card="${ordId}">
            <button type="button" class="acc-summary" data-action="order-toggle" data-order="${ordId}" aria-expanded="${isOpen}">
              <div class="acc-summary-left">
                <div class="acc-info">
                  <div class="acc-title">${ordId} · ${esc(o.customer?.name || "Customer")}</div>
                  <div class="acc-meta">
                    <span class="order-status-pill is-${esc(o.status)}">${esc(statusLabel)}</span>
                    <span>${esc(formatOrderDate(o.createdAt))}</span>
                    <span>${totalItems} item${totalItems === 1 ? "" : "s"}</span>
                    ${o.shipping?.city ? `<span>${esc(o.shipping.city)}</span>` : ""}
                    ${o.sourceInquiryId ? `<span class="sku-pill is-linked">From ${esc(o.sourceInquiryId)}</span>` : ""}
                  </div>
                </div>
              </div>
              <div class="acc-summary-right">
                <div class="acc-price-col">
                  <div class="acc-price">$${Number(o.grandTotal || 0).toFixed(2)}</div>
                  <div class="acc-subprice">${esc(o.invoiceNumber || "USD")}</div>
                </div>
                <span class="acc-toggle-pill">
                  <span>${isOpen ? "Hide" : "Manage"}</span>
                  ${CHEVRON_SVG}
                </span>
              </div>
            </button>

            ${isOpen ? `<div class="acc-body">
              <div class="order-meta-grid">
                <div>
                  <div class="order-meta-label">Customer</div>
                  <div><strong>${esc(o.customer?.name || "—")}</strong></div>
                  <div>${esc(o.customer?.email || "—")}</div>
                  <div>${esc(o.customer?.phone || "—")}</div>
                </div>
                <div>
                  <div class="order-meta-label">Shipping Address</div>
                  <div>${esc(o.shipping?.address || "—")}</div>
                  <div>${esc(o.shipping?.city || "")}, ${esc(o.shipping?.province || "")} ${esc(o.shipping?.postal || "")}, ${esc(o.shipping?.country || "")}</div>
                  <div class="field-hint">${esc(o.shipping?.methodName || "")} (${o.shippingCost ? `$${Number(o.shippingCost).toFixed(2)} USD` : "Complimentary"})</div>
                </div>
              </div>

              <div class="table-wrap">
                <table class="order-items-table">
                  <thead>
                    <tr><th>Piece &amp; SKU</th><th>Finish &amp; Size</th><th class="num">Qty</th><th class="num">Total</th></tr>
                  </thead>
                  <tbody>${itemRows}</tbody>
                </table>
              </div>

              ${o.notes ? `<div class="order-note-box"><strong>Customer Note:</strong> ${esc(o.notes)}</div>` : ""}

              <div class="card-divider">
                <div class="card-divider-label">Fulfillment &amp; Tracking</div>
                ${(() => {
                  const qActions = getQuickOrderActions(o.status);
                  if (!qActions.length) return "";
                  return `<div class="quick-status-row">
                    <span class="quick-status-label">Quick action:</span>
                    ${qActions.map((qa) => `<button type="button" class="quick-status-btn" data-action="order-quick-status" data-order="${ordId}" data-status="${qa.status}">${esc(qa.label)}</button>`).join("")}
                  </div>`;
                })()}
                <div class="order-fulfillment-grid">
                  <label class="field">
                    <span class="field-label">Order Status</span>
                    <select data-ord-field="status">${statusOpts}</select>
                  </label>
                  <label class="field">
                    <span class="field-label">Actual Courier Used</span>
                    <input type="text" data-ord-field="courier" placeholder="${esc(courierPlaceholder)}" value="${esc(effectiveCourier)}">
                  </label>
                  <label class="field">
                    <span class="field-label">Tracking Number / Resi</span>
                    <input type="text" data-ord-field="trackingNumber" placeholder="Enter tracking number" value="${esc(o.trackingNumber || "")}">
                  </label>
                </div>
                ${o.shipping?.methodName ? `<p class="field-hint" style="margin-top: 8px;">Customer checkout selection: <strong>${esc(o.shipping.methodName)}</strong>${isGroupedCourier ? " — choose the actual courier (e.g. JNE or J&T) when entering tracking." : (!o.courier && inferredCourier ? " (auto-filled; edit only if changed)." : ".")}</p>` : ""}

                <div class="order-action-footer">
                  <div class="order-action-left">
                    <a href="invoice.html?order=${encodeURIComponent(o.orderNumber)}&amp;source=admin" class="mini-btn" data-action="order-invoice" data-order="${ordId}">View Invoice</a>
                    ${waDigits.length >= 8 ? `<a href="https://wa.me/${waDigits}?text=${waMsg}" target="_blank" rel="noopener noreferrer" class="mini-btn">WhatsApp Customer ↗</a>` : ""}
                    <button type="button" class="btn-danger-ghost" data-action="order-delete" data-order="${ordId}">Delete Order</button>
                  </div>
                  <button type="button" class="btn btn-primary btn-sm" data-action="order-save" data-order="${ordId}">Save Update</button>
                </div>
              </div>
            </div>` : ""}
          </section>`;
        }).join("");

    return renderInboxSubtabs() + statsBar + filterBar + listHtml;
  }

  async function loadOrders({ silent = false } = {}) {
    if (!token) return;
    const { res, data } = await api("/api/orders");
    if (res.status === 401) return handleExpired();
    if (res.ok && Array.isArray(data.orders)) {
      orders = data.orders;
      syncOrdersBadge();
      return true;
    }
    if (!silent) toast(data.error || "Could not load orders from server.", "error");
    return false;
  }

  async function loadInquiries({ silent = false } = {}) {
    if (!token) return;
    const { res, data } = await api("/api/inquiries");
    if (res.status === 401) return handleExpired();
    if (res.ok && Array.isArray(data.inquiries)) {
      inquiries = data.inquiries;
      syncOrdersBadge();
      return true;
    }
    if (!silent) toast(data.error || "Could not load inquiries from server.", "error");
    return false;
  }

  function syncOrdersBadge() {
    const badge = $("#ordersNavBadge");
    if (!badge) return;
    const unreadOrders = orders.filter((o) => o.orderNumber && !seenOrders.has(o.orderNumber)).length;
    const unreadInq = inquiries.filter((i) => i.id && !seenInquiries.has(i.id)).length;
    const totalUnread = unreadOrders + unreadInq;
    if (totalUnread > 0) {
      badge.hidden = false;
      badge.textContent = `${totalUnread} New`;
      badge.classList.remove("is-live");
    } else {
      badge.hidden = true;
      badge.textContent = "";
      badge.classList.remove("is-live");
    }
  }

  function syncCatalogBadge() {
    const badge = $("#catalogNavBadge");
    if (!badge) return;
    badge.classList.remove("is-live", "is-warn", "is-danger");
    if (!CATALOG_ENABLED) {
      badge.textContent = "Off";
      badge.title = "Product catalog is disabled";
      return;
    }
    const items = (content && content.catalog && Array.isArray(content.catalog.items)) ? content.catalog.items : [];
    const outCount = items.filter((it) => typeof it.stock === "number" && it.stock <= 0).length;
    const lowCount = items.filter((it) => typeof it.stock === "number" && it.stock > 0 && it.stock <= 3).length;
    if (outCount > 0) {
      badge.textContent = `${outCount} Out`;
      badge.classList.add("is-danger");
      badge.title = `${outCount} out of stock${lowCount > 0 ? `, ${lowCount} low stock (≤3 pcs)` : ""}`;
    } else if (lowCount > 0) {
      badge.textContent = `${lowCount} Low`;
      badge.classList.add("is-warn");
      badge.title = `${lowCount} product${lowCount === 1 ? "" : "s"} low on stock (≤3 pcs)`;
    } else {
      badge.textContent = "Live";
      badge.classList.add("is-live");
      badge.title = "All catalog SKUs are stocked";
    }
  }

  /* ---------- Rendering & State ---------- */
  function render() {
    const v = VIEWS[view] || VIEWS.hero;
    $("#viewCrumb").textContent = v.crumb;
    $("#viewTitle").textContent = v.title;
    $("#viewSub").textContent = v.sub;
    $("#viewBody").innerHTML = v.render();
    document.querySelectorAll(".nav-item").forEach((b) => b.classList.toggle("active", b.dataset.view === view));

    const contentActions = $("#contentActions");
    const ordersActions = $("#ordersActions");
    if (contentActions) contentActions.hidden = view === "orders";
    if (ordersActions) ordersActions.hidden = view !== "orders";

    syncCatalogBadge();
    syncOrdersBadge();

    syncDirty();
  }

  function syncDirty() {
    const d = isDirty();
    $("#dirtyNote").hidden = !d;
    $("#saveBtn").disabled = !d;
    $("#discardBtn").disabled = !d;
    const bar = $("#floatingSaveBar");
    if (bar) bar.hidden = !d || view === "orders";
  }

  let toastTimer;
  function toast(msg, kind = "") {
    const t = $("#toast");
    t.textContent = msg;
    t.className = `toast show ${kind}`;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => (t.className = "toast"), 3200);
  }

  function showLogin(msg = "") {
    $("#console").hidden = true;
    $("#loginScreen").hidden = false;
    $("#loginError").textContent = msg;
    const pwd = $("#loginPassword");
    if (pwd) {
      pwd.value = "";
      pwd.type = "password";
      pwd.focus();
    }
    const eye = $("#eyeIcon");
    if (eye) {
      eye.innerHTML = `<path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>`;
    }
  }

  function showConsole() {
    $("#loginScreen").hidden = true;
    $("#console").hidden = false;
    render();
  }

  async function api(path, opts = {}) {
    let res;
    try {
      res = await fetch(path, { ...opts, headers: { ...(opts.headers || {}), Authorization: `Bearer ${token}` } });
    } catch {
      return { res: { ok: false, status: 0 }, data: { error: "Cannot reach atelier preview server." } };
    }
    let data = {};
    try { data = await res.json(); } catch { /* empty body */ }
    return { res, data };
  }

  async function loadContent() {
    const res = await fetch("/api/content", { cache: "no-store" });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Could not load content");
    content = data;
    savedSnapshot = JSON.stringify(content);
  }

  /* ---------- Events ---------- */
  $("#viewBody").addEventListener("input", (e) => {
    const el = e.target;
    if (el.id === "catalogSearchInput") {
      if (!CATALOG_ENABLED) return;
      catalogSearchQuery = el.value;
      render();
      const input = $("#catalogSearchInput");
      if (input) {
        input.focus();
        input.setSelectionRange(input.value.length, input.value.length);
      }
      return;
    }
    if (el.id === "catalogCategoryFilter") {
      if (!CATALOG_ENABLED) return;
      catalogFilterCategory = el.value;
      render();
      return;
    }
    if (el.id === "catalogAlloyFilter") {
      if (!CATALOG_ENABLED) return;
      catalogFilterAlloy = el.value;
      render();
      return;
    }
    if (el.id === "ordersSearchInput") {
      ordersSearchQuery = el.value;
      render();
      const input = $("#ordersSearchInput");
      if (input) {
        input.focus();
        input.setSelectionRange(input.value.length, input.value.length);
      }
      return;
    }
    if (el.id === "ordersStatusFilter") {
      ordersFilterStatus = el.value;
      render();
      return;
    }
    if (el.id === "ordersDateFilter") {
      ordersFilterDate = el.value;
      render();
      return;
    }
    if (el.id === "inquiriesDateFilter") {
      inquiriesFilterDate = el.value;
      render();
      return;
    }
    if (el.id === "inquiriesSearchInput") {
      inquiriesSearchQuery = el.value;
      render();
      const input = $("#inquiriesSearchInput");
      if (input) {
        input.focus();
        input.setSelectionRange(input.value.length, input.value.length);
      }
      return;
    }

    const path = el.dataset.path;
    if (!path) return;
    if (path.startsWith("catalog.") && !CATALOG_ENABLED) return;

    let v;
    if (el.dataset.type === "checkbox") v = el.checked;
    else if (el.dataset.type === "number") v = el.value === "" ? "" : Number(el.value);
    else v = el.value;
    set(path, v);
    if (el.dataset.image) {
      const img = el.closest(".image-row").querySelector(".thumb");
      img.src = v ? "/" + v : "";
    }
    syncDirty();
  });

  $("#viewBody").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-action]");
    if (!btn) return;
    const action = btn.dataset.action;
    if (action.startsWith("catalog-") && !CATALOG_ENABLED) {
      return toast("Modul Product Catalog masih dinonaktifkan sampai halaman katalog website selesai.", "error");
    }
    if (action === "upload") {
      if (btn.dataset.path && btn.dataset.path.startsWith("catalog.") && !CATALOG_ENABLED) return;
      pendingUploadPath = btn.dataset.path;
      $("#fileInput").value = "";
      $("#fileInput").click();
    } else if (action.startsWith("slide-")) {
      const slides = content.hero.slides = content.hero.slides || [];
      const i = Number(btn.dataset.index);
      if (action === "slide-add" && slides.length < MAX_SLIDES) {
        slides.push({ image: "images/lookbook-hero-1.webp", title: "New slide", subtitle: "" });
      } else if (action === "slide-remove" && slides.length > 1) {
        slides.splice(i, 1);
      } else if (action === "slide-up" || action === "slide-down") {
        const j = action === "slide-up" ? i - 1 : i + 1;
        if (j < 0 || j >= slides.length) return;
        [slides[i], slides[j]] = [slides[j], slides[i]];
      }
      render();
    } else if (action.startsWith("bespoke-")) {
      const examples = ensureBespoke().examples;
      const i = Number(btn.dataset.index);
      if (action === "bespoke-add" && examples.length < MAX_BESPOKE_EXAMPLES) {
        examples.push({ image: "images/cad-design.jpg", caption: "New custom design example." });
      } else if (action === "bespoke-remove" && examples.length > 1) {
        examples.splice(i, 1);
      } else if (action === "bespoke-up" || action === "bespoke-down") {
        const j = action === "bespoke-up" ? i - 1 : i + 1;
        if (j < 0 || j >= examples.length) return;
        [examples[i], examples[j]] = [examples[j], examples[i]];
      }
      render();
    } else if (action === "move-up" || action === "move-down") {
      const i = Number(btn.dataset.index);
      const j = action === "move-up" ? i - 1 : i + 1;
      const items = content.collections.items;
      if (j < 0 || j >= items.length) return;
      [items[i], items[j]] = [items[j], items[i]];
      render();
    } else if (action.startsWith("catalog-")) {
      const items = getCatalogItems();
      const i = Number(btn.dataset.index);
      if (action === "catalog-toggle") {
        const key = String(i);
        if (expandedCatalog.has(key)) expandedCatalog.delete(key);
        else expandedCatalog.add(key);
      } else if (action === "catalog-stock-dec" || action === "catalog-stock-inc") {
        if (!items[i]) return;
        const curr = Number(items[i].stock ?? 0);
        items[i].stock = action === "catalog-stock-inc" ? curr + 1 : Math.max(0, curr - 1);
      } else if (action === "catalog-reset-filters") {
        catalogSearchQuery = "";
        catalogFilterCategory = "all";
        catalogFilterAlloy = "all";
      } else if (action === "catalog-add") {
        items.push({
          sku: `AJ-NEW-00${items.length + 1}`,
          title: "New Atelier Piece",
          category: "rings",
          status: "in_stock",
          alloy: "925 Sterling Silver & 18k Gold Vermeil",
          baseWeight: 10.0,
          dimensions: "6.0 mm profile",
          silverPrice: 150,
          vermeilPrice: 195,
          stock: 10,
          moq: 1,
          featured: false,
          isNew: true,
          xrfVerified: true,
          image: "images/bench-signet.webp",
          hoverImage: "images/edition-rings.webp",
          description: "Handcrafted in our Bali silversmithing workshop."
        });
        expandedCatalog.add(String(items.length - 1));
      } else if (action === "catalog-remove" && items.length > 1) {
        if (!confirm(`Remove "${items[i]?.title || "this product"}" from catalog?`)) return;
        items.splice(i, 1);
        expandedCatalog.clear();
      } else if (action === "catalog-up" || action === "catalog-down") {
        const j = action === "catalog-up" ? i - 1 : i + 1;
        if (j < 0 || j >= items.length) return;
        [items[i], items[j]] = [items[j], items[i]];
        expandedCatalog.clear();
      }
      render();
    } else if (action === "inbox-tab") {
      const next = btn.dataset.tab === "inquiries" ? "inquiries" : "orders";
      inboxTab = next;
      if (next === "orders") {
        loadOrders().then((ok) => {
          if (ok) markOrdersAsSeen();
          render();
        });
      } else {
        loadInquiries().then((ok) => {
          if (ok) markInquiriesAsSeen();
          render();
        });
      }
    } else if (action === "inquiry-toggle") {
      const inqId = btn.dataset.inquiry;
      if (!inqId) return;
      if (expandedInquiries.has(inqId)) {
        expandedInquiries.delete(inqId);
        render();
      } else {
        expandedInquiries.add(inqId);
        render();
        markInquiryReviewed(inqId);
      }
    } else if (action === "inquiry-status-chip") {
      inquiriesFilterStatus = btn.dataset.status || "all";
      if (inquiriesFilterStatus === "all" && btn.classList.contains("btn")) {
        inquiriesSearchQuery = "";
        inquiriesFilterDate = "all";
      }
      render();
    } else if (action === "inquiry-save") {
      const inqId = btn.dataset.inquiry;
      const cardEl = btn.closest("[data-inquiry-card]");
      if (!inqId || !cardEl) return;
      const status = cardEl.querySelector('[data-inq-field="status"]').value;
      const adminNotes = cardEl.querySelector('[data-inq-field="adminNotes"]').value;
      btn.disabled = true;
      api(`/api/inquiries/${encodeURIComponent(inqId)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status, adminNotes })
      }).then(({ res, data }) => {
        if (res.status === 401) return handleExpired();
        if (!res.ok) {
          btn.disabled = false;
          return toast(data.error || "Failed to update inquiry", "error");
        }
        const idx = inquiries.findIndex((i) => i.id === inqId);
        if (idx >= 0) inquiries[idx] = data.inquiry;
        render();
        toast(`Inquiry ${inqId} updated.`, "ok");
      });
    } else if (action === "inquiry-convert") {
      openConvertModal(btn.dataset.inquiry);
    } else if (action === "inquiry-open-order") {
      const ordId = btn.dataset.order;
      if (!ordId) return;
      inboxTab = "orders";
      ordersFilterStatus = "all";
      ordersFilterDate = "all";
      ordersSearchQuery = "";
      expandedOrders.add(ordId);
      render();
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else if (action === "inquiry-delete") {
      const inqId = btn.dataset.inquiry;
      if (!inqId || !confirm(`Delete inquiry ${inqId}?`)) return;
      api(`/api/inquiries/${encodeURIComponent(inqId)}`, { method: "DELETE" }).then(({ res, data }) => {
        if (res.status === 401) return handleExpired();
        if (!res.ok) return toast(data.error || "Failed to delete inquiry", "error");
        inquiries = inquiries.filter((i) => i.id !== inqId);
        render();
        toast(`Inquiry ${inqId} deleted.`, "ok");
      });
    } else if (action === "order-invoice") {
      const ordId = btn.dataset.order;
      const ord = orders.find((o) => o.orderNumber === ordId);
      if (ord) {
        try { localStorage.setItem("artfuli_preview_admin_invoice", JSON.stringify(ord)); } catch {}
      }
      // allow default link navigation to open invoice.html in a new tab
    } else if (action === "order-toggle") {
      const ordId = btn.dataset.order;
      if (!ordId) return;
      if (expandedOrders.has(ordId)) expandedOrders.delete(ordId);
      else expandedOrders.add(ordId);
      render();
    } else if (action === "order-status-chip") {
      ordersFilterStatus = btn.dataset.status || "all";
      if (ordersFilterStatus === "all" && btn.classList.contains("btn")) {
        ordersSearchQuery = "";
        ordersFilterDate = "all";
      }
      render();
    } else if (action === "order-quick-status") {
      const ordId = btn.dataset.order;
      const nextStatus = btn.dataset.status;
      if (!ordId || !nextStatus) return;
      btn.disabled = true;
      api(`/api/orders/${encodeURIComponent(ordId)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus })
      }).then(({ res, data }) => {
        if (res.status === 401) return handleExpired();
        if (!res.ok) {
          btn.disabled = false;
          return toast(data.error || "Failed to update order status", "error");
        }
        const idx = orders.findIndex((o) => o.orderNumber === ordId);
        if (idx >= 0) orders[idx] = data.order;
        render();
        toast(`Order ${ordId} marked as ${ORDER_STATUS_LABEL[nextStatus] || nextStatus}.`, "ok");
      });
    } else if (action === "orders-refresh") {
      loadOrders().then((ok) => {
        if (ok && view === "orders") markOrdersAsSeen();
        render();
        if (ok) toast("Orders refreshed.", "ok");
      });
    } else if (action === "orders-export") {
      exportOrdersCsv();
    } else if (action === "order-save") {
      const ordId = btn.dataset.order;
      const cardEl = btn.closest("[data-order-card]");
      if (!ordId || !cardEl) return;
      const status = cardEl.querySelector('[data-ord-field="status"]').value;
      const courier = cardEl.querySelector('[data-ord-field="courier"]').value;
      const trackingNumber = cardEl.querySelector('[data-ord-field="trackingNumber"]').value;
      btn.disabled = true;
      api(`/api/orders/${encodeURIComponent(ordId)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status, courier, trackingNumber })
      }).then(({ res, data }) => {
        if (res.status === 401) return handleExpired();
        if (!res.ok) {
          btn.disabled = false;
          return toast(data.error || "Failed to update order", "error");
        }
        const idx = orders.findIndex((o) => o.orderNumber === ordId);
        if (idx >= 0) orders[idx] = data.order;
        const adj = data.stockAdjusted;
        const after = adj && !isDirty() ? loadContent().catch(() => {}) : Promise.resolve();
        after.then(() => {
          render();
          if (adj && adj.action === "restored") {
            toast(`Order ${ordId} cancelled — ${adj.units} pcs restored to stock.`, "ok");
          } else if (adj && adj.action === "deducted") {
            toast(`Order ${ordId} reopened — ${adj.units} pcs deducted from stock.`, "ok");
          } else {
            toast(`Order ${ordId} updated.`, "ok");
          }
        });
      });
    } else if (action === "order-delete") {
      const ordId = btn.dataset.order;
      const ord = orders.find((o) => o.orderNumber === ordId);
      if (!ordId || !ord) return;
      const willRestore = !ord.stockRestored && ord.stockDeducted !== false &&
        ord.status !== "cancelled" && ord.status !== "shipped" && ord.status !== "completed";
      const confirmMsg = willRestore
        ? `Delete order ${ordId}? Because it has not been shipped, its item stock will be restored automatically.`
        : `Delete order ${ordId} from preview records? Stock will not be changed.`;
      if (!confirm(confirmMsg)) return;
      api(`/api/orders/${encodeURIComponent(ordId)}`, { method: "DELETE" }).then(({ res, data }) => {
        if (res.status === 401) return handleExpired();
        if (!res.ok) return toast(data.error || "Failed to delete order", "error");
        orders = orders.filter((o) => o.orderNumber !== ordId);
        const after = data.stockRestored && !isDirty() ? loadContent().catch(() => {}) : Promise.resolve();
        after.then(() => {
          render();
          toast(
            data.stockRestored
              ? `Order ${ordId} deleted — ${data.restoredUnits} pcs restored to stock.`
              : `Order ${ordId} deleted.`,
            "ok"
          );
        });
      });
    }
  });

  $("#viewBody").addEventListener("keydown", (e) => {
    if (e.key !== "Enter" && e.key !== " ") return;
    const target = e.target.closest('[role="button"][data-action="catalog-toggle"]');
    if (!target) return;
    e.preventDefault();
    target.click();
  });

  $("#fileInput").addEventListener("change", async (e) => {
    const file = e.target.files[0];
    if (!file || !pendingUploadPath) return;
    toast("Uploading image to atelier assets...");
    const { res, data } = await api("/api/upload", {
      method: "POST",
      headers: { "x-filename": encodeURIComponent(file.name), "Content-Type": "application/octet-stream" },
      body: file
    });
    if (res.status === 401) return handleExpired();
    if (!res.ok) return toast(data.error || "Upload failed", "error");
    set(pendingUploadPath, data.path);
    render();
    toast("Image uploaded. Remember to save changes.", "ok");
  });

  document.querySelectorAll(".nav-item").forEach((b) =>
    b.addEventListener("click", async () => {
      view = b.dataset.view;
      if (view === "orders") {
        const [okOrd, okInq] = await Promise.all([loadOrders(), loadInquiries()]);
        if (inboxTab === "orders" && okOrd) markOrdersAsSeen();
        if (inboxTab === "inquiries" && okInq) markInquiriesAsSeen();
      }
      render();
      window.scrollTo({ top: 0, behavior: "smooth" });
    })
  );

  async function saveChanges() {
    if (!/^\d{8,15}$/.test(String(content.contact.whatsapp || ""))) {
      view = "contact";
      render();
      return toast("WhatsApp number must be digits only with country code (e.g. 6281234567890).", "error");
    }
    const prevCatalog = (() => {
      try {
        const parsed = JSON.parse(savedSnapshot);
        return new Map((parsed.catalog?.items || []).map((it) => [it.sku, it.stock]));
      } catch {
        return new Map();
      }
    })();
    const stockEdits = (content.catalog?.items || [])
      .filter((it) => it && typeof it.sku === "string" && prevCatalog.get(it.sku) !== it.stock)
      .map((it) => it.sku);
    $("#saveBtn").disabled = true;
    const floatingSave = $("#floatingSaveBtn");
    if (floatingSave) floatingSave.disabled = true;
    const { res, data } = await api("/api/content", {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        "X-Preserve-Stock": "1",
        "X-Stock-Edits": stockEdits.join(",")
      },
      body: JSON.stringify(content)
    });
    if (floatingSave) floatingSave.disabled = false;
    if (res.status === 401) return handleExpired();
    if (!res.ok) {
      syncDirty();
      return toast(data.error || "Could not save content", "error");
    }
    if (data && data.stocks && Array.isArray(content.catalog?.items)) {
      for (const it of content.catalog.items) {
        if (it && typeof data.stocks[it.sku] === "number") {
          it.stock = data.stocks[it.sku];
        }
      }
    }
    savedSnapshot = JSON.stringify(content);
    syncDirty();
    if (view === "catalog") render();
    toast("Changes saved and live.", "ok");
  }

  function discardChanges() {
    if (!confirm("Discard all unsaved edits?")) return;
    content = JSON.parse(savedSnapshot);
    render();
  }

  $("#saveBtn").addEventListener("click", saveChanges);
  $("#discardBtn").addEventListener("click", discardChanges);
  const floatingSaveBtn = $("#floatingSaveBtn");
  const floatingDiscardBtn = $("#floatingDiscardBtn");
  if (floatingSaveBtn) floatingSaveBtn.addEventListener("click", saveChanges);
  if (floatingDiscardBtn) floatingDiscardBtn.addEventListener("click", discardChanges);

  const topbarRefreshOrders = $("#topbarRefreshOrders");
  const topbarExportOrders = $("#topbarExportOrders");
  if (topbarRefreshOrders) {
    topbarRefreshOrders.addEventListener("click", () => {
      if (inboxTab === "inquiries") {
        loadInquiries().then((ok) => {
          if (ok && view === "orders") markInquiriesAsSeen();
          render();
          if (ok) toast("Inquiries refreshed.", "ok");
        });
      } else {
        loadOrders().then((ok) => {
          if (ok && view === "orders") markOrdersAsSeen();
          render();
          if (ok) toast("Orders refreshed.", "ok");
        });
      }
    });
  }
  if (topbarExportOrders) {
    topbarExportOrders.addEventListener("click", () => {
      if (inboxTab === "inquiries") exportInquiriesCsv();
      else exportOrdersCsv();
    });
  }

  let convertingInquiryId = "";

  function updateConvertTotals() {
    const qty = Math.max(1, Math.floor(Number($("#convQty")?.value) || 1));
    const unit = Math.max(0, Number($("#convUnitPrice")?.value) || 0);
    const ship = Math.max(0, Number($("#convShippingCost")?.value) || 0);
    const sub = qty * unit;
    if ($("#convSubtotal")) $("#convSubtotal").textContent = `$${sub.toFixed(2)}`;
    if ($("#convShipTotal")) $("#convShipTotal").textContent = `$${ship.toFixed(2)}`;
    if ($("#convGrandTotal")) $("#convGrandTotal").textContent = `$${(sub + ship).toFixed(2)} USD`;
  }

  function openConvertModal(inqId) {
    const inq = inquiries.find((i) => i.id === inqId);
    if (!inq) return;
    convertingInquiryId = inq.id;
    $("#convertInquiryRef").textContent = `${inq.id} · ${inq.name || "Client"}`;
    $("#convItemName").value = inq.commissionType || "Custom Atelier Commission";
    $("#convAlloy").value = inq.metal || "";
    $("#convSize").value = "Custom Spec";
    $("#convQty").value = "1";
    $("#convUnitPrice").value = "";
    $("#convCustomerName").value = inq.name || "";
    $("#convEmail").value = inq.email || "";
    $("#convPhone").value = inq.phone || "";
    $("#convDestination").value = "domestic";
    $("#convAddress").value = "";
    $("#convCity").value = "";
    $("#convProvince").value = "";
    $("#convPostal").value = "";
    $("#convCountry").value = "Indonesia";
    $("#convStatus").value = "pending_payment";
    $("#convPaymentMethod").value = "Atelier Concierge Bank Transfer";
    $("#convShippingMethod").value = "Atelier Custom Insured Delivery";
    $("#convShippingCost").value = "0";
    $("#convNotes").value = inq.notes || "";
    $("#convertError").textContent = "";
    updateConvertTotals();
    $("#convertModal").hidden = false;
    $("#convUnitPrice").focus();
  }

  function closeConvertModal() {
    convertingInquiryId = "";
    const modal = $("#convertModal");
    if (modal) modal.hidden = true;
  }

  const convertModal = $("#convertModal");
  if (convertModal) {
    convertModal.addEventListener("click", (e) => {
      if (e.target === convertModal) closeConvertModal();
    });
    $("#convertCloseBtn").addEventListener("click", closeConvertModal);
    $("#convertCancelBtn").addEventListener("click", closeConvertModal);
    ["#convQty", "#convUnitPrice", "#convShippingCost"].forEach((sel) => {
      const el = $(sel);
      if (el) el.addEventListener("input", updateConvertTotals);
    });
    $("#convDestination").addEventListener("change", (e) => {
      const country = $("#convCountry");
      if (e.target.value === "domestic" && !country.value.trim()) country.value = "Indonesia";
      else if (e.target.value === "international" && country.value.trim().toLowerCase() === "indonesia") country.value = "";
    });
    $("#convertForm").addEventListener("submit", async (e) => {
      e.preventDefault();
      if (!convertingInquiryId) return;
      const errEl = $("#convertError");
      errEl.textContent = "";
      const unitPrice = Number($("#convUnitPrice").value);
      if (!Number.isFinite(unitPrice) || unitPrice <= 0) {
        errEl.textContent = "Please enter an agreed unit price greater than 0 USD.";
        return;
      }
      const btn = $("#convertSubmitBtn");
      btn.disabled = true;
      try {
        const { res, data } = await api(`/api/inquiries/${encodeURIComponent(convertingInquiryId)}/convert`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            itemName: $("#convItemName").value.trim(),
            alloy: $("#convAlloy").value.trim(),
            size: $("#convSize").value.trim(),
            qty: Math.max(1, Math.floor(Number($("#convQty").value) || 1)),
            unitPrice,
            customerName: $("#convCustomerName").value.trim(),
            email: $("#convEmail").value.trim(),
            phone: $("#convPhone").value.trim(),
            destination: $("#convDestination").value,
            address: $("#convAddress").value.trim(),
            city: $("#convCity").value.trim(),
            province: $("#convProvince").value.trim(),
            postal: $("#convPostal").value.trim(),
            country: $("#convCountry").value.trim(),
            status: $("#convStatus").value,
            paymentMethod: $("#convPaymentMethod").value,
            shippingMethod: $("#convShippingMethod").value.trim(),
            shippingCost: Math.max(0, Number($("#convShippingCost").value) || 0),
            notes: $("#convNotes").value.trim()
          })
        });
        if (res.status === 401) return handleExpired();
        if (!res.ok) {
          errEl.textContent = data.error || "Could not convert inquiry to order.";
          return;
        }
        if (data.inquiry) {
          const iIdx = inquiries.findIndex((i) => i.id === data.inquiry.id);
          if (iIdx >= 0) inquiries[iIdx] = data.inquiry;
        }
        if (data.order) {
          orders = [data.order, ...orders.filter((o) => o.orderNumber !== data.order.orderNumber)];
          seenOrders.add(data.order.orderNumber);
          saveSeenOrders(seenOrders);
          expandedOrders.add(data.order.orderNumber);
        }
        closeConvertModal();
        inboxTab = "orders";
        ordersFilterStatus = "all";
        ordersFilterDate = "all";
        ordersSearchQuery = "";
        render();
        toast(`Converted to ${data.order.orderNumber} (${data.order.invoiceNumber}).`, "ok");
      } finally {
        btn.disabled = false;
      }
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !convertModal.hidden) closeConvertModal();
    });
  }

  const cleanupUploadsBtn = $("#cleanupUploadsBtn");
  if (cleanupUploadsBtn) {
    cleanupUploadsBtn.addEventListener("click", async () => {
      cleanupUploadsBtn.disabled = true;
      try {
        const preview = await api("/api/uploads/cleanup", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ dryRun: true })
        });
        if (preview.res.status === 401) return handleExpired();
        if (!preview.res.ok) return toast(preview.data.error || "Could not scan unused uploads.", "error");
        const count = Number(preview.data.count || 0);
        if (count === 0) return toast("All uploaded images are in use. Nothing to clean.", "ok");
        const sizeLabel = formatBytes(preview.data.bytes);
        if (!confirm(`Delete ${count} unused uploaded image${count === 1 ? "" : "s"} (${sizeLabel})? Files uploaded within the last 5 minutes are skipped automatically.`)) return;
        const done = await api("/api/uploads/cleanup", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ dryRun: false })
        });
        if (done.res.status === 401) return handleExpired();
        if (!done.res.ok) return toast(done.data.error || "Cleanup failed.", "error");
        toast(`Cleaned ${done.data.count} unused image${done.data.count === 1 ? "" : "s"} (${formatBytes(done.data.bytes)} freed).`, "ok");
      } finally {
        cleanupUploadsBtn.disabled = false;
      }
    });
  }

  $("#logoutBtn").addEventListener("click", async () => {
    if (isDirty() && !confirm("You have unsaved changes. Sign out anyway?")) return;
    const { res } = await api("/api/logout", { method: "POST" });
    if (!res.ok) {
      alert("Could not end the server session. Sign out again before you leave this browser.");
      return;
    }
    sessionStorage.removeItem(TOKEN_KEY);
    token = "";
    showLogin();
  });

  $("#loginForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    $("#loginSubmit").disabled = true;
    $("#loginError").textContent = "";
    try {
      const res = await fetch("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password: $("#loginPassword").value })
      });
      const data = await res.json();
      if (!res.ok) {
        $("#loginError").textContent = data.error || "Could not sign in";
      } else {
        token = data.token;
        sessionStorage.setItem(TOKEN_KEY, token);
        await loadContent();
        await Promise.all([loadOrders(), loadInquiries()]);
        if (view === "orders") {
          if (inboxTab === "inquiries") markInquiriesAsSeen();
          else markOrdersAsSeen();
        }
        showConsole();
      }
    } catch {
      $("#loginError").textContent = "Cannot reach atelier preview server.";
    }
    $("#loginSubmit").disabled = false;
  });

  const togglePasswordBtn = $("#togglePasswordBtn");
  if (togglePasswordBtn) {
    togglePasswordBtn.addEventListener("click", () => {
      const pwd = $("#loginPassword");
      if (pwd.type === "password") {
        pwd.type = "text";
        $("#eyeIcon").innerHTML = `<path d="M9.88 9.88a3 3 0 1 0 4.24 4.24"/><path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68"/><path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61"/><line x1="2" x2="22" y1="2" y2="22"/>`;
      } else {
        pwd.type = "password";
        $("#eyeIcon").innerHTML = `<path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>`;
      }
    });
  }

  const googleOAuthBtn = $("#googleOAuthBtn");
  if (googleOAuthBtn) {
    googleOAuthBtn.addEventListener("click", () => {
      $("#loginError").textContent =
        "Google SSO is active on the Next.js production backend (/admin/login). For this standalone preview server, please sign in using the password from preview/.env.";
    });
  }

  function handleExpired() {
    sessionStorage.removeItem(TOKEN_KEY);
    token = "";
    showLogin("Your atelier session expired. Please sign in again.");
  }

  document.addEventListener("visibilitychange", async () => {
    if (document.visibilityState !== "visible" || !token || $("#console").hidden) return;
    const prevOrdSig = orders.map((o) => `${o.orderNumber}:${o.status}:${o.updatedAt || ""}`).join("|");
    const prevInqSig = inquiries.map((i) => `${i.id}:${i.status}:${i.updatedAt || ""}`).join("|");
    const [okOrd, okInq] = await Promise.all([loadOrders({ silent: true }), loadInquiries({ silent: true })]);
    const nextOrdSig = orders.map((o) => `${o.orderNumber}:${o.status}:${o.updatedAt || ""}`).join("|");
    const nextInqSig = inquiries.map((i) => `${i.id}:${i.status}:${i.updatedAt || ""}`).join("|");
    const changed = (okOrd && nextOrdSig !== prevOrdSig) || (okInq && nextInqSig !== prevInqSig);
    if (view === "orders" && changed) {
      if (inboxTab === "inquiries" && okInq) markInquiriesAsSeen();
      else if (inboxTab === "orders" && okOrd) markOrdersAsSeen();
      render();
    }
  });

  window.addEventListener("beforeunload", (e) => {
    if (isDirty()) { e.preventDefault(); e.returnValue = ""; }
  });

  /* ---------- Boot ---------- */
  (async () => {
    if (token) {
      const { res } = await api("/api/session");
      if (res.ok) {
        try {
          await loadContent();
          await Promise.all([loadOrders(), loadInquiries()]);
          if (view === "orders") {
            if (inboxTab === "inquiries") markInquiriesAsSeen();
            else markOrdersAsSeen();
          }
          return showConsole();
        } catch {
          showLogin("Could not load content. Sign in again to retry.");
          return;
        }
      }
      sessionStorage.removeItem(TOKEN_KEY);
      token = "";
    }
    showLogin();
  })();
})();
