import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = process.env.PORT || 3002;

// Minimal .env loader (preview/.env). Keeps the preview server dependency-free.
const envPath = path.join(__dirname, ".env");
if (fs.existsSync(envPath)) {
  for (const line of fs.readFileSync(envPath, "utf8").split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/);
    if (m && process.env[m[1]] === undefined) process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
  }
}
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "";

const CONTENT_FILE = path.join(__dirname, "data", "content.json");
const ORDERS_FILE = path.join(__dirname, "data", "orders.json");
const INQUIRIES_FILE = path.join(__dirname, "data", "inquiries.json");
const UPLOAD_DIR = path.join(__dirname, "images", "uploads");
const ORDER_STATUSES = new Set(["pending_payment", "paid", "crafting", "shipped", "completed", "cancelled"]);
const INQUIRY_STATUSES = new Set(["new", "reviewed", "contacted", "quoted", "completed", "archived"]);
const SHIPPING_RATES = {
  domestic: {
    jne_reg: { name: "JNE / J&T Insured Regular", eta: "2-4 business days · Indonesia", cost: 0 },
    sicepat_exp: { name: "SiCepat Express Priority", eta: "1-2 business days · Insured Vault Courier", cost: 8 }
  },
  international: {
    ems_std: { name: "EMS Worldwide Insured Standard", eta: "7-14 business days · Tracked", cost: 0 },
    dhl_exp: { name: "DHL Express Priority Air", eta: "3-6 business days · Full Door-to-Door Insurance", cost: 25 }
  }
};

let dataLock = Promise.resolve();
function withDataLock(fn) {
  const next = dataLock.then(fn, fn);
  dataLock = next.catch(() => {});
  return next;
}

function generateUniqueId(prefix, existingSet) {
  const day = new Date().toISOString().slice(0, 10).replace(/-/g, "");
  for (let i = 0; i < 50; i++) {
    const candidate = `${prefix}-${day}-${Math.floor(1000 + Math.random() * 9000)}`;
    if (!existingSet.has(candidate)) return candidate;
  }
  return `${prefix}-${day}-${String(Date.now()).slice(-4)}`;
}

function resolveShippingRate(ship) {
  const dest = ship?.destination === "international" ? "international" : "domestic";
  const table = SHIPPING_RATES[dest];
  const byId = ship?.id && table[String(ship.id)];
  if (byId) return { destination: dest, ...byId };
  const name = String(ship?.methodName || "").trim().toLowerCase();
  if (name.includes("dhl")) return { destination: "international", ...SHIPPING_RATES.international.dhl_exp };
  if (name.includes("sicepat")) return { destination: "domestic", ...SHIPPING_RATES.domestic.sicepat_exp };
  if (name.includes("ems")) return { destination: "international", ...SHIPPING_RATES.international.ems_std };
  return { destination: dest, ...(dest === "international" ? table.ems_std : table.jne_reg) };
}

function loadInquiries() {
  try {
    if (!fs.existsSync(INQUIRIES_FILE)) return [];
    const parsed = JSON.parse(fs.readFileSync(INQUIRIES_FILE, "utf8"));
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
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

function aggregateOrderQty(orderItems) {
  const map = new Map();
  for (const oi of orderItems || []) {
    const sku = String(oi.id || "").trim();
    const qty = Math.max(0, Math.floor(Number(oi.qty) || 0));
    if (!sku || qty <= 0) continue;
    map.set(sku, (map.get(sku) || 0) + qty);
  }
  return map;
}

function findStockShortages(content, orderItems) {
  const catalogItems = (content && content.catalog && Array.isArray(content.catalog.items))
    ? content.catalog.items
    : [];
  const qtyBySku = aggregateOrderQty(orderItems);
  const shortages = [];
  for (const [sku, requested] of qtyBySku.entries()) {
    const prod = catalogItems.find((p) => p.sku === sku);
    if (!prod || typeof prod.stock !== "number") continue;
    if (requested > prod.stock) {
      shortages.push({
        sku,
        title: prod.title || sku,
        requested,
        available: Math.max(0, prod.stock)
      });
    }
  }
  return shortages;
}

function formatShortageMessage(shortages) {
  return shortages.map((s) =>
    s.available === 0
      ? `${s.title} (${s.sku}) is out of stock`
      : `${s.title} (${s.sku}): requested ${s.requested}, only ${s.available} left in stock`
  ).join("; ");
}

function applyStockDelta(content, orderItems, sign) {
  const catalogItems = (content && content.catalog && Array.isArray(content.catalog.items))
    ? content.catalog.items
    : [];
  let changed = false;
  let units = 0;
  for (const [sku, qty] of aggregateOrderQty(orderItems).entries()) {
    const prod = catalogItems.find((p) => p.sku === sku);
    if (prod && typeof prod.stock === "number") {
      const next = Math.max(0, prod.stock + sign * qty);
      if (next !== prod.stock) {
        prod.stock = next;
        changed = true;
      }
      units += qty;
    }
  }
  return { changed, units };
}

function loadOrders() {
  try {
    if (!fs.existsSync(ORDERS_FILE)) return [];
    const parsed = JSON.parse(fs.readFileSync(ORDERS_FILE, "utf8"));
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeJsonAtomic(filePath, data) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  if (fs.existsSync(filePath)) fs.copyFileSync(filePath, filePath.replace(/\.json$/, ".backup.json"));
  const tmp = filePath + ".tmp";
  fs.writeFileSync(tmp, JSON.stringify(data, null, 2) + "\n");
  fs.renameSync(tmp, filePath);
}
const MAX_JSON_BYTES = 1024 * 1024;
const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;
const UPLOAD_EXT = new Set([".webp", ".jpg", ".jpeg", ".png"]);

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".mjs": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".webp": "image/webp",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
};

const sessions = new Map(); // token -> expiry (ms)
const SESSION_MS = 8 * 60 * 60 * 1000;
const loginAttempts = new Map(); // ip -> { count, resetAt }
const trackAttempts = new Map(); // ip -> { count, resetAt }
const inquiryAttempts = new Map(); // ip -> { count, resetAt }
const inquiryUploadAttempts = new Map(); // ip -> { count, resetAt }
const INQUIRY_UPLOAD_DIR = path.join(UPLOAD_DIR, "inquiries");
const SAFE_INQUIRY_IMG_RE = /^images\/uploads\/inquiries\/[a-z0-9-]+\.(webp|jpg|jpeg|png)$/;

async function saveValidatedImageUpload(req, targetDir, urlPrefix) {
  const rawName = decodeURIComponent(String(req.headers["x-filename"] || ""));
  const ext = path.extname(rawName).toLowerCase();
  if (!UPLOAD_EXT.has(ext)) return { status: 415, error: "Only .webp, .jpg, .jpeg, .png are allowed" };
  let buf;
  try { buf = await readBody(req, MAX_UPLOAD_BYTES); }
  catch { return { status: 413, error: "File is larger than 5 MB" }; }
  if (buf.length < 12) return { status: 415, error: "Corrupted image file" };
  const isImage =
    (ext === ".png" && buf.slice(0, 4).toString("hex") === "89504e47") ||
    ((ext === ".jpg" || ext === ".jpeg") && buf.slice(0, 3).toString("hex") === "ffd8ff") ||
    (ext === ".webp" && buf.slice(0, 4).toString() === "RIFF" && buf.slice(8, 12).toString() === "WEBP");
  if (!isImage) return { status: 415, error: "File content does not match its extension" };
  const base = path.basename(rawName, ext).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 48) || "image";
  const name = `${base}-${Date.now().toString(36)}-${crypto.randomBytes(2).toString("hex")}${ext}`;
  fs.mkdirSync(targetDir, { recursive: true });
  fs.writeFileSync(path.join(targetDir, name), buf);
  return { status: 200, path: `${urlPrefix}/${name}` };
}

function sendJson(res, status, body) {
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" });
  res.end(JSON.stringify(body));
}

function readBody(req, limit) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    req.on("data", (c) => {
      size += c.length;
      if (size > limit) {
        chunks.length = 0;
        reject(new Error("too_large"));
        return;
      }
      chunks.push(c);
    });
    req.on("end", () => resolve(Buffer.concat(chunks)));
    req.on("error", reject);
  });
}

function isAuthed(req) {
  const h = req.headers.authorization || "";
  const token = h.startsWith("Bearer ") ? h.slice(7) : "";
  const exp = sessions.get(token);
  if (!exp) return false;
  if (exp < Date.now()) {
    sessions.delete(token);
    return false;
  }
  return true;
}

function safeEqual(a, b) {
  const ha = crypto.createHash("sha256").update(a).digest();
  const hb = crypto.createHash("sha256").update(b).digest();
  return crypto.timingSafeEqual(ha, hb);
}

function validateContent(c) {
  const isObj = (v) => v && typeof v === "object" && !Array.isArray(v);
  if (!isObj(c)) return "Content must be an object";
  for (const k of ["announcement", "hero", "collections", "bench", "contact"]) {
    if (!isObj(c[k])) return `Missing section: ${k}`;
  }
  if (!Array.isArray(c.collections.items)) return "collections.items must be a list";
  if (!Array.isArray(c.hero.facts)) return "hero.facts must be a list";
  if (!isObj(c.bench.pieces) || !isObj(c.bench.sizes)) return "bench.pieces and bench.sizes are required";
  for (const [key, p] of Object.entries(c.bench.pieces)) {
    for (const f of ["baseWeight", "silverPrice", "vermeilPrice"]) {
      if (typeof p[f] !== "number" || !isFinite(p[f]) || p[f] < 0) return `bench.pieces.${key}.${f} must be a non-negative number`;
    }
  }
  for (const [key, s] of Object.entries(c.bench.sizes)) {
    if (typeof s.weightFactor !== "number" || !isFinite(s.weightFactor) || s.weightFactor <= 0) return `bench.sizes.${key}.weightFactor must be a positive number`;
  }
  if (c.hero.slides !== undefined) {
    if (!Array.isArray(c.hero.slides) || c.hero.slides.length < 1 || c.hero.slides.length > 6) return "hero.slides must contain 1 to 6 slides";
    for (const [i, s] of c.hero.slides.entries()) {
      if (!isObj(s) || typeof s.image !== "string" || !s.image.trim()) return `hero.slides.${i}.image is required`;
      if (typeof s.title !== "string" || typeof s.subtitle !== "string") return `hero.slides.${i} title and subtitle must be text`;
    }
  }
  if (c.catalog !== undefined) {
    if (!isObj(c.catalog) || !Array.isArray(c.catalog.items)) return "catalog.items must be a list";
    for (const [i, item] of c.catalog.items.entries()) {
      if (!isObj(item) || typeof item.sku !== "string" || !item.sku.trim()) return `catalog.items.${i}.sku is required`;
      if (typeof item.title !== "string" || !item.title.trim()) return `catalog.items.${i}.title is required`;
      for (const f of ["baseWeight", "silverPrice", "vermeilPrice", "moq"]) {
        if (typeof item[f] !== "number" || !isFinite(item[f]) || item[f] < 0) return `catalog.items.${i}.${f} must be a non-negative number`;
      }
      if (item.stock !== undefined && (typeof item.stock !== "number" || !isFinite(item.stock) || item.stock < 0)) {
        return `catalog.items.${i}.stock must be a non-negative number`;
      }
    }
  }
  if (c.bespoke !== undefined) {
    if (!isObj(c.bespoke)) return "bespoke must be an object";
    if (c.bespoke.examples !== undefined) {
      if (!Array.isArray(c.bespoke.examples) || c.bespoke.examples.length < 1 || c.bespoke.examples.length > 6) {
        return "bespoke.examples must contain 1 to 6 design items";
      }
      for (const [i, ex] of c.bespoke.examples.entries()) {
        if (!isObj(ex) || typeof ex.image !== "string" || !ex.image.trim()) return `bespoke.examples.${i}.image is required`;
        if (typeof ex.caption !== "string") return `bespoke.examples.${i}.caption must be text`;
      }
    }
  }
  if (!/^\d{8,15}$/.test(String(c.contact.whatsapp || ""))) return "WhatsApp must be digits only with country code (8 to 15 digits)";
  return null;
}

async function handleApi(req, res, pathname) {
  if (pathname === "/api/content" && req.method === "GET") {
    try {
      return sendJson(res, 200, JSON.parse(fs.readFileSync(CONTENT_FILE, "utf8")));
    } catch {
      return sendJson(res, 500, { error: "Content file unreadable" });
    }
  }

  if (pathname === "/api/login" && req.method === "POST") {
    if (!ADMIN_PASSWORD) return sendJson(res, 503, { error: "ADMIN_PASSWORD is not set in preview/.env" });
    const ip = req.socket.remoteAddress || "local";
    const now = Date.now();
    let rec = loginAttempts.get(ip);
    if (!rec || rec.resetAt < now) {
      rec = { count: 0, resetAt: now + 15 * 60 * 1000 };
      loginAttempts.set(ip, rec);
    }
    if (rec.count >= 8) return sendJson(res, 429, { error: "Too many attempts. Try again in a few minutes." });
    rec.count += 1;
    let body;
    try { body = JSON.parse((await readBody(req, 4096)).toString("utf8")); } catch { return sendJson(res, 400, { error: "Bad request" }); }
    if (typeof body.password !== "string" || !safeEqual(body.password, ADMIN_PASSWORD)) {
      return sendJson(res, 401, { error: "Incorrect password" });
    }
    loginAttempts.delete(ip);
    const token = crypto.randomBytes(32).toString("hex");
    sessions.set(token, Date.now() + SESSION_MS);
    return sendJson(res, 200, { token });
  }

  if (pathname === "/api/logout" && req.method === "POST") {
    const h = req.headers.authorization || "";
    sessions.delete(h.startsWith("Bearer ") ? h.slice(7) : "");
    return sendJson(res, 200, { ok: true });
  }

  if (pathname === "/api/session" && req.method === "GET") {
    return sendJson(res, isAuthed(req) ? 200 : 401, { ok: isAuthed(req) });
  }

  if (pathname === "/api/content" && req.method === "PUT") {
    if (!isAuthed(req)) return sendJson(res, 401, { error: "Unauthorized" });
    let content;
    try { content = JSON.parse((await readBody(req, MAX_JSON_BYTES)).toString("utf8")); }
    catch (e) { return sendJson(res, e.message === "too_large" ? 413 : 400, { error: "Invalid JSON body" }); }
    const problem = validateContent(content);
    if (problem) return sendJson(res, 422, { error: problem });
    const preserveStock = req.headers["x-preserve-stock"] === "1";
    const editedSkus = new Set(
      String(req.headers["x-stock-edits"] || "")
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean)
    );
    let currentStocks = null;
    try {
      await withDataLock(async () => {
        if (preserveStock && fs.existsSync(CONTENT_FILE) && Array.isArray(content.catalog?.items)) {
          const existing = JSON.parse(fs.readFileSync(CONTENT_FILE, "utf8"));
          const stockMap = new Map();
          for (const it of existing.catalog?.items || []) {
            if (it && typeof it.sku === "string" && typeof it.stock === "number") {
              stockMap.set(it.sku, it.stock);
            }
          }
          for (const it of content.catalog.items) {
            if (!editedSkus.has(it.sku) && stockMap.has(it.sku)) {
              it.stock = stockMap.get(it.sku);
            }
          }
        }
        writeJsonAtomic(CONTENT_FILE, content);
        if (Array.isArray(content.catalog?.items)) {
          currentStocks = Object.fromEntries(
            content.catalog.items
              .filter((it) => it && typeof it.sku === "string" && typeof it.stock === "number")
              .map((it) => [it.sku, it.stock])
          );
        }
      });
    } catch {
      return sendJson(res, 500, { error: "Could not write content file" });
    }
    return sendJson(res, 200, { ok: true, stocks: currentStocks });
  }

  /* Orders API: POST is public (checkout submission); GET/PATCH/DELETE require admin auth */
  if (pathname === "/api/orders" && req.method === "GET") {
    if (!isAuthed(req)) return sendJson(res, 401, { error: "Unauthorized" });
    const orders = loadOrders().sort((a, b) => String(b.createdAt || "").localeCompare(String(a.createdAt || "")));
    return sendJson(res, 200, { orders });
  }

  if (pathname === "/api/orders" && req.method === "POST") {
    let body;
    try { body = JSON.parse((await readBody(req, 256 * 1024)).toString("utf8")); }
    catch (e) { return sendJson(res, e.message === "too_large" ? 413 : 400, { error: "Invalid JSON body" }); }

    if (!body || typeof body !== "object") return sendJson(res, 422, { error: "Invalid order payload" });
    const cust = body.customer || {};
    const ship = body.shipping || {};
    if (!String(cust.name || "").trim() || !String(cust.email || "").trim() || !String(cust.phone || "").trim()) {
      return sendJson(res, 422, { error: "Customer name, email, and phone are required" });
    }
    if (!Array.isArray(body.items) || body.items.length === 0) {
      return sendJson(res, 422, { error: "Order must include at least one item" });
    }

    const shippingInfo = resolveShippingRate(ship);
    let result;
    try {
      result = await withDataLock(async () => {
        const content = JSON.parse(fs.readFileSync(CONTENT_FILE, "utf8"));
        const catalogItems = Array.isArray(content.catalog?.items) ? content.catalog.items : [];
        const catalogBySku = new Map(catalogItems.map((p) => [p.sku, p]));

        const items = [];
        let totalWeightGrams = 0;
        for (const it of body.items) {
          const sku = String(it?.id || "").trim();
          const prod = catalogBySku.get(sku);
          if (!prod) {
            return { status: 422, body: { error: `Unknown product SKU: ${sku || "(empty)"}` } };
          }
          const qty = Math.max(1, Math.floor(Number(it.qty) || 1));
          const alloy = String(it.alloy || "").trim() || "Solid 925 Sterling Silver";
          const isVermeil = /vermeil|18k|gold/i.test(alloy);
          const unitPrice = Number(isVermeil ? prod.vermeilPrice : prod.silverPrice);
          if (!Number.isFinite(unitPrice) || unitPrice < 0) {
            return { status: 422, body: { error: `Invalid catalog price for SKU: ${sku}` } };
          }
          totalWeightGrams += (Number(prod.baseWeight) || 0) * qty;
          items.push({
            id: prod.sku,
            name: String(prod.title || it.name || prod.sku).trim(),
            alloy,
            size: String(it.size || "").trim().slice(0, 60),
            qty,
            unitPrice,
            lineTotal: Number((qty * unitPrice).toFixed(2))
          });
        }

        const shortages = findStockShortages(content, items);
        if (shortages.length > 0) {
          return {
            status: 409,
            body: {
              error: `Insufficient stock: ${formatShortageMessage(shortages)}.`,
              code: "insufficient_stock",
              shortages
            }
          };
        }

        const orders = loadOrders();
        const existingNumbers = new Set(orders.map((o) => o.orderNumber));
        const orderNumber = generateUniqueId("ORD", existingNumbers);
        const subtotal = Number(items.reduce((s, it) => s + it.lineTotal, 0).toFixed(2));
        const shippingCost = shippingInfo.cost;

        const order = {
          orderNumber,
          invoiceNumber: orderNumber.replace("ORD-", "INV-"),
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          status: "pending_payment",
          currency: "USD",
          customer: {
            name: String(cust.name).trim().slice(0, 120),
            email: String(cust.email).trim().slice(0, 160),
            phone: String(cust.phone).trim().slice(0, 40)
          },
          shipping: {
            destination: shippingInfo.destination,
            address: String(ship.address || "").trim().slice(0, 400),
            city: String(ship.city || "").trim().slice(0, 100),
            province: String(ship.province || "").trim().slice(0, 100),
            postal: String(ship.postal || "").trim().slice(0, 30),
            country: String(ship.country || "").trim().slice(0, 80),
            methodName: shippingInfo.name,
            eta: shippingInfo.eta,
            cost: shippingCost
          },
          paymentMethod: String(body.paymentMethod || "").trim().slice(0, 120),
          notes: String(body.notes || "").trim().slice(0, 1000),
          courier: inferCourierFromMethod(shippingInfo.name),
          trackingNumber: "",
          totalWeightGrams: Number(totalWeightGrams.toFixed(1)),
          items,
          subtotal,
          shippingCost,
          grandTotal: Number((subtotal + shippingCost).toFixed(2)),
          stockDeducted: true,
          stockRestored: false
        };

        const { changed } = applyStockDelta(content, order.items, -1);
        orders.unshift(order);
        if (changed) writeJsonAtomic(CONTENT_FILE, content);
        writeJsonAtomic(ORDERS_FILE, orders);
        return { status: 201, body: { ok: true, order } };
      });
    } catch {
      return sendJson(res, 500, { error: "Could not save order" });
    }
    return sendJson(res, result.status, result.body);
  }

  /* Public order tracking lookup (requires exact Order # + matching email) */
  if (pathname === "/api/orders/track" && req.method === "POST") {
    const ip = req.socket.remoteAddress || "local";
    const now = Date.now();
    let rec = trackAttempts.get(ip);
    if (!rec || rec.resetAt < now) {
      rec = { count: 0, resetAt: now + 15 * 60 * 1000 };
      trackAttempts.set(ip, rec);
    }
    if (rec.count >= 25) return sendJson(res, 429, { error: "Too many lookup attempts. Please wait a few minutes." });
    rec.count += 1;

    let body;
    try { body = JSON.parse((await readBody(req, 4096)).toString("utf8")); }
    catch { return sendJson(res, 400, { error: "Invalid request" }); }

    const orderNumber = String(body?.orderNumber || "").trim().toUpperCase();
    const email = String(body?.email || "").trim().toLowerCase();
    if (!/^ORD-\d{8}-\d{4}$/.test(orderNumber) || !email) {
      return sendJson(res, 422, { error: "Please enter a valid Order Number (e.g. ORD-20261223-1234) and email address." });
    }

    const found = loadOrders().find((o) =>
      String(o.orderNumber || "").toUpperCase() === orderNumber &&
      safeEqual(String(o.customer?.email || "").trim().toLowerCase(), email)
    );
    if (!found) {
      return sendJson(res, 404, { error: "No order found matching that Order Number and email address." });
    }

    const { stockDeducted, stockRestored, stockRestoredAt, ...safeOrder } = found;
    return sendJson(res, 200, { ok: true, order: safeOrder });
  }

  const orderMatch = pathname.match(/^\/api\/orders\/(ORD-\d{8}-\d{4})$/);
  if (orderMatch && req.method === "GET") {
    if (!isAuthed(req)) return sendJson(res, 401, { error: "Unauthorized" });
    const target = loadOrders().find((o) => o.orderNumber === orderMatch[1]);
    if (!target) return sendJson(res, 404, { error: "Order not found" });
    return sendJson(res, 200, { ok: true, order: target });
  }

  if (orderMatch && req.method === "PATCH") {
    if (!isAuthed(req)) return sendJson(res, 401, { error: "Unauthorized" });
    let body;
    try { body = JSON.parse((await readBody(req, 16 * 1024)).toString("utf8")); }
    catch { return sendJson(res, 400, { error: "Invalid JSON body" }); }

    let result;
    try {
      result = await withDataLock(async () => {
        const orders = loadOrders();
        const target = orders.find((o) => o.orderNumber === orderMatch[1]);
        if (!target) return { status: 404, body: { error: "Order not found" } };

        const prevStatus = target.status;
        let nextStatus = prevStatus;
        if (body.status !== undefined) {
          if (!ORDER_STATUSES.has(body.status)) return { status: 422, body: { error: "Invalid order status" } };
          nextStatus = body.status;
        }

        let stockAdjusted = null;
        if (prevStatus !== "cancelled" && nextStatus === "cancelled" && !target.stockRestored && target.stockDeducted !== false) {
          const content = JSON.parse(fs.readFileSync(CONTENT_FILE, "utf8"));
          const { changed, units } = applyStockDelta(content, target.items, 1);
          if (changed) writeJsonAtomic(CONTENT_FILE, content);
          target.stockRestored = true;
          target.stockRestoredAt = new Date().toISOString();
          if (units > 0) stockAdjusted = { action: "restored", units };
        } else if (prevStatus === "cancelled" && nextStatus !== "cancelled" && target.stockRestored) {
          const content = JSON.parse(fs.readFileSync(CONTENT_FILE, "utf8"));
          const shortages = findStockShortages(content, target.items);
          if (shortages.length > 0) {
            return {
              status: 409,
              body: {
                error: `Cannot reopen order — insufficient stock: ${formatShortageMessage(shortages)}.`,
                code: "insufficient_stock",
                shortages
              }
            };
          }
          const { changed, units } = applyStockDelta(content, target.items, -1);
          if (changed) writeJsonAtomic(CONTENT_FILE, content);
          target.stockRestored = false;
          target.stockDeducted = true;
          delete target.stockRestoredAt;
          if (units > 0) stockAdjusted = { action: "deducted", units };
        }

        target.status = nextStatus;
        if (body.courier !== undefined) target.courier = String(body.courier || "").trim().slice(0, 80);
        if (body.trackingNumber !== undefined) target.trackingNumber = String(body.trackingNumber || "").trim().slice(0, 80);
        target.updatedAt = new Date().toISOString();

        writeJsonAtomic(ORDERS_FILE, orders);
        return { status: 200, body: { ok: true, order: target, stockAdjusted } };
      });
    } catch {
      return sendJson(res, 500, { error: "Could not update order" });
    }
    return sendJson(res, result.status, result.body);
  }

  if (orderMatch && req.method === "DELETE") {
    if (!isAuthed(req)) return sendJson(res, 401, { error: "Unauthorized" });
    let result;
    try {
      result = await withDataLock(async () => {
        const orders = loadOrders();
        const target = orders.find((o) => o.orderNumber === orderMatch[1]);
        if (!target) return { status: 404, body: { error: "Order not found" } };
        const next = orders.filter((o) => o.orderNumber !== orderMatch[1]);

        const shouldRestore = !target.stockRestored && target.stockDeducted !== false &&
          target.status !== "cancelled" && target.status !== "shipped" && target.status !== "completed";
        let restoredUnits = 0;

        if (shouldRestore) {
          const content = JSON.parse(fs.readFileSync(CONTENT_FILE, "utf8"));
          const { changed, units } = applyStockDelta(content, target.items, 1);
          if (changed) writeJsonAtomic(CONTENT_FILE, content);
          restoredUnits = units;
        }
        writeJsonAtomic(ORDERS_FILE, next);
        return { status: 200, body: { ok: true, stockRestored: restoredUnits > 0, restoredUnits } };
      });
    } catch {
      return sendJson(res, 500, { error: "Could not delete order" });
    }
    return sendJson(res, result.status, result.body);
  }

  /* Public customer reference sketch/photo upload for custom inquiries */
  if (pathname === "/api/inquiries/upload" && req.method === "POST") {
    const ip = req.socket.remoteAddress || "local";
    const now = Date.now();
    let rec = inquiryUploadAttempts.get(ip);
    if (!rec || rec.resetAt < now) {
      rec = { count: 0, resetAt: now + 15 * 60 * 1000 };
      inquiryUploadAttempts.set(ip, rec);
    }
    if (rec.count >= 15) return sendJson(res, 429, { error: "Too many uploads. Please wait a few minutes." });
    rec.count += 1;

    const result = await saveValidatedImageUpload(req, INQUIRY_UPLOAD_DIR, "images/uploads/inquiries");
    if (result.error) return sendJson(res, result.status, { error: result.error });
    return sendJson(res, 200, { path: result.path });
  }

  /* Custom Commission / Inquiry API: POST is public; GET/PATCH/DELETE require admin auth */
  if (pathname === "/api/inquiries" && req.method === "GET") {
    if (!isAuthed(req)) return sendJson(res, 401, { error: "Unauthorized" });
    const inquiries = loadInquiries().sort((a, b) => String(b.createdAt || "").localeCompare(String(a.createdAt || "")));
    return sendJson(res, 200, { inquiries });
  }

  if (pathname === "/api/inquiries" && req.method === "POST") {
    const ip = req.socket.remoteAddress || "local";
    const now = Date.now();
    let rec = inquiryAttempts.get(ip);
    if (!rec || rec.resetAt < now) {
      rec = { count: 0, resetAt: now + 15 * 60 * 1000 };
      inquiryAttempts.set(ip, rec);
    }
    if (rec.count >= 20) return sendJson(res, 429, { error: "Too many inquiry submissions. Please wait a few minutes." });
    rec.count += 1;

    let body;
    try { body = JSON.parse((await readBody(req, 64 * 1024)).toString("utf8")); }
    catch (e) { return sendJson(res, e.message === "too_large" ? 413 : 400, { error: "Invalid JSON body" }); }

    const name = String(body?.name || "").trim().slice(0, 120);
    const email = String(body?.email || "").trim().slice(0, 160);
    const phone = String(body?.phone || "").trim().slice(0, 40);
    const commissionType = String(body?.commissionType || "").trim().slice(0, 160);
    const metal = String(body?.metal || "").trim().slice(0, 160);
    const notes = String(body?.notes || "").trim().slice(0, 2000);
    const source = String(body?.source || "landing_bespoke").trim().slice(0, 60);
    const rawRefImg = String(body?.referenceImage || "").trim();
    const referenceImage = SAFE_INQUIRY_IMG_RE.test(rawRefImg) ? rawRefImg : "";

    if (!name) return sendJson(res, 422, { error: "Please enter your name." });
    if (!email && !phone) return sendJson(res, 422, { error: "Please provide at least an email address or WhatsApp number." });
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return sendJson(res, 422, { error: "Please enter a valid email address." });
    if (!notes) return sendJson(res, 422, { error: "Please include brief project details or dimensions." });

    let inquiry;
    try {
      inquiry = await withDataLock(async () => {
        const inquiries = loadInquiries();
        const existingIds = new Set(inquiries.map((i) => i.id));
        const id = generateUniqueId("INQ", existingIds);
        const rec = {
          id,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          status: "new",
          name,
          email,
          phone,
          commissionType: commissionType || "Bespoke Commission",
          metal: metal || "Not specified",
          notes,
          referenceImage,
          source,
          adminNotes: ""
        };
        inquiries.unshift(rec);
        writeJsonAtomic(INQUIRIES_FILE, inquiries);
        return rec;
      });
    } catch {
      return sendJson(res, 500, { error: "Could not save inquiry" });
    }
    return sendJson(res, 201, { ok: true, inquiry });
  }

  const inquiryMatch = pathname.match(/^\/api\/inquiries\/(INQ-\d{8}-\d{4})$/);
  if (inquiryMatch && req.method === "PATCH") {
    if (!isAuthed(req)) return sendJson(res, 401, { error: "Unauthorized" });
    let body;
    try { body = JSON.parse((await readBody(req, 16 * 1024)).toString("utf8")); }
    catch { return sendJson(res, 400, { error: "Invalid JSON body" }); }

    const inquiries = loadInquiries();
    const target = inquiries.find((i) => i.id === inquiryMatch[1]);
    if (!target) return sendJson(res, 404, { error: "Inquiry not found" });

    if (body.status !== undefined) {
      if (!INQUIRY_STATUSES.has(body.status)) return sendJson(res, 422, { error: "Invalid inquiry status" });
      target.status = body.status;
    }
    if (body.adminNotes !== undefined) {
      target.adminNotes = String(body.adminNotes || "").trim().slice(0, 2000);
    }
    target.updatedAt = new Date().toISOString();

    try { writeJsonAtomic(INQUIRIES_FILE, inquiries); }
    catch { return sendJson(res, 500, { error: "Could not update inquiry" }); }
    return sendJson(res, 200, { ok: true, inquiry: target });
  }

  const convertMatch = pathname.match(/^\/api\/inquiries\/(INQ-\d{8}-\d{4})\/convert$/);
  if (convertMatch && req.method === "POST") {
    if (!isAuthed(req)) return sendJson(res, 401, { error: "Unauthorized" });
    let body;
    try { body = JSON.parse((await readBody(req, 32 * 1024)).toString("utf8")); }
    catch { return sendJson(res, 400, { error: "Invalid JSON body" }); }

    const itemName = String(body?.itemName || "").trim().slice(0, 160);
    const alloy = String(body?.alloy || "").trim().slice(0, 160);
    const size = String(body?.size || "Custom Spec").trim().slice(0, 80);
    const qty = Math.max(1, Math.floor(Number(body?.qty) || 1));
    const unitPrice = Number(body?.unitPrice);
    const shippingCost = Math.max(0, Number(body?.shippingCost) || 0);
    const destination = body?.destination === "international" ? "international" : "domestic";
    const shippingMethod = String(body?.shippingMethod || "Atelier Custom Insured Delivery").trim().slice(0, 120);
    const paymentMethod = String(body?.paymentMethod || "Atelier Concierge Bank Transfer").trim().slice(0, 120);
    const allowedInitStatuses = new Set(["pending_payment", "paid", "crafting"]);
    const initStatus = allowedInitStatuses.has(body?.status) ? body.status : "pending_payment";

    if (!Number.isFinite(unitPrice) || unitPrice <= 0) {
      return sendJson(res, 422, { error: "Agreed unit price must be greater than 0 USD." });
    }
    if (!Number.isFinite(shippingCost) || shippingCost < 0) {
      return sendJson(res, 422, { error: "Shipping cost cannot be negative." });
    }

    let result;
    try {
      result = await withDataLock(async () => {
        const inquiries = loadInquiries();
        const target = inquiries.find((i) => i.id === convertMatch[1]);
        if (!target) return { status: 404, body: { error: "Inquiry not found" } };

        const orders = loadOrders();
        if (target.convertedOrderNumber && orders.some((o) => o.orderNumber === target.convertedOrderNumber)) {
          return {
            status: 409,
            body: { error: `This inquiry was already converted to order ${target.convertedOrderNumber}.` }
          };
        }

        const custEmail = String(body?.email ?? target.email ?? "").trim().slice(0, 160);
        const custPhone = String(body?.phone ?? target.phone ?? "").trim().slice(0, 40);
        if (custEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(custEmail)) {
          return { status: 422, body: { error: "Please enter a valid customer email address." } };
        }
        if (!custEmail && !custPhone) {
          return { status: 422, body: { error: "At least an email address or phone number is required." } };
        }

        const existingIds = new Set(orders.map((o) => o.orderNumber));
        const orderNumber = generateUniqueId("ORD", existingIds);
        const nowIso = new Date().toISOString();
        const lineTotal = Number((qty * unitPrice).toFixed(2));
        const order = {
          orderNumber,
          invoiceNumber: orderNumber.replace("ORD-", "INV-"),
          createdAt: nowIso,
          updatedAt: nowIso,
          status: initStatus,
          currency: "USD",
          sourceInquiryId: target.id,
          stockDeducted: false,
          stockRestored: false,
          customer: {
            name: String(body?.customerName || target.name || "Custom Client").trim().slice(0, 120),
            email: custEmail,
            phone: custPhone
          },
          shipping: {
            destination,
            address: String(body?.address || "").trim().slice(0, 400),
            city: String(body?.city || "").trim().slice(0, 100),
            province: String(body?.province || "").trim().slice(0, 100),
            postal: String(body?.postal || "").trim().slice(0, 30),
            country: String(body?.country || (destination === "domestic" ? "Indonesia" : "")).trim().slice(0, 80),
            methodName: shippingMethod,
            eta: destination === "domestic" ? "Custom lead time · Indonesia" : "Custom lead time · Worldwide",
            cost: shippingCost
          },
          paymentMethod,
          notes: String(body?.notes ?? target.notes ?? "").trim().slice(0, 1000),
          courier: inferCourierFromMethod(shippingMethod),
          trackingNumber: "",
          totalWeightGrams: Math.max(0, Number(body?.totalWeightGrams) || 0),
          items: [
            {
              id: target.id,
              name: itemName || target.commissionType || "Custom Atelier Commission",
              alloy: alloy || target.metal || "Custom Alloy",
              size: size || "Custom Spec",
              qty,
              unitPrice: Number(unitPrice.toFixed(2)),
              lineTotal
            }
          ],
          subtotal: lineTotal,
          shippingCost,
          grandTotal: Number((lineTotal + shippingCost).toFixed(2))
        };

        orders.unshift(order);
        target.status = "completed";
        target.convertedOrderNumber = order.orderNumber;
        target.convertedAt = nowIso;
        target.updatedAt = nowIso;

        writeJsonAtomic(ORDERS_FILE, orders);
        writeJsonAtomic(INQUIRIES_FILE, inquiries);
        return { status: 201, body: { ok: true, order, inquiry: target } };
      });
    } catch {
      return sendJson(res, 500, { error: "Could not convert inquiry to order" });
    }
    return sendJson(res, result.status, result.body);
  }

  if (inquiryMatch && req.method === "DELETE") {
    if (!isAuthed(req)) return sendJson(res, 401, { error: "Unauthorized" });
    const inquiries = loadInquiries();
    const target = inquiries.find((i) => i.id === inquiryMatch[1]);
    if (!target) return sendJson(res, 404, { error: "Inquiry not found" });
    const next = inquiries.filter((i) => i.id !== inquiryMatch[1]);
    try {
      writeJsonAtomic(INQUIRIES_FILE, next);
      if (target.referenceImage && SAFE_INQUIRY_IMG_RE.test(target.referenceImage)) {
        const imgFile = path.join(__dirname, target.referenceImage);
        if (fs.existsSync(imgFile)) fs.unlinkSync(imgFile);
      }
    }
    catch { return sendJson(res, 500, { error: "Could not delete inquiry" }); }
    return sendJson(res, 200, { ok: true });
  }

  if (pathname === "/api/upload" && req.method === "POST") {
    if (!isAuthed(req)) return sendJson(res, 401, { error: "Unauthorized" });
    const result = await saveValidatedImageUpload(req, UPLOAD_DIR, "images/uploads");
    if (result.error) return sendJson(res, result.status, { error: result.error });
    return sendJson(res, 200, { path: result.path });
  }

  /* Admin cleanup for orphaned upload files not referenced in content.json or inquiries.json */
  if (pathname === "/api/uploads/cleanup" && req.method === "POST") {
    if (!isAuthed(req)) return sendJson(res, 401, { error: "Unauthorized" });
    let body = {};
    try {
      const raw = (await readBody(req, 4096)).toString("utf8").trim();
      if (raw) body = JSON.parse(raw);
    } catch {
      return sendJson(res, 400, { error: "Invalid JSON body" });
    }
    const dryRun = Boolean(body.dryRun);
    const graceMs = 5 * 60 * 1000;
    const now = Date.now();

    const referenced = new Set();
    const collectRefs = (val) => {
      if (typeof val === "string") {
        const clean = val.trim().replace(/^\/+/, "").replace(/\\/g, "/");
        if (clean.startsWith("images/uploads/")) referenced.add(clean);
      } else if (Array.isArray(val)) {
        val.forEach(collectRefs);
      } else if (val && typeof val === "object") {
        Object.values(val).forEach(collectRefs);
      }
    };

    try {
      if (fs.existsSync(CONTENT_FILE)) collectRefs(JSON.parse(fs.readFileSync(CONTENT_FILE, "utf8")));
      collectRefs(loadInquiries());
      collectRefs(loadOrders());

      const scanTargets = [
        { dir: UPLOAD_DIR, prefix: "images/uploads" },
        { dir: INQUIRY_UPLOAD_DIR, prefix: "images/uploads/inquiries" }
      ];
      const orphans = [];
      let totalBytes = 0;

      for (const { dir, prefix } of scanTargets) {
        if (!fs.existsSync(dir)) continue;
        for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
          if (!entry.isFile() || entry.name.startsWith(".")) continue;
          const relPath = `${prefix}/${entry.name}`;
          if (referenced.has(relPath)) continue;
          const absPath = path.join(dir, entry.name);
          const stat = fs.statSync(absPath);
          if (now - stat.mtimeMs < graceMs) continue;
          orphans.push({ relPath, absPath, size: stat.size });
          totalBytes += stat.size;
        }
      }

      if (!dryRun) {
        for (const f of orphans) {
          if (fs.existsSync(f.absPath)) fs.unlinkSync(f.absPath);
        }
      }
      return sendJson(res, 200, {
        ok: true,
        dryRun,
        count: orphans.length,
        bytes: totalBytes,
        files: orphans.map((f) => f.relPath)
      });
    } catch {
      return sendJson(res, 500, { error: "Could not scan or clean unused uploads" });
    }
  }

  return sendJson(res, 404, { error: "Not found" });
}

const server = http.createServer(async (req, res) => {
  const parsedUrl = new URL(req.url, `http://${req.headers.host}`);
  let pathname;
  try { pathname = decodeURIComponent(parsedUrl.pathname); } catch { res.writeHead(400); res.end("Bad request"); return; }

  if (pathname.startsWith("/api/")) {
    try { return await handleApi(req, res, pathname); }
    catch { return sendJson(res, 500, { error: "Server error" }); }
  }

  if (pathname === "/") pathname = "/landing.html";
  if (pathname === "/admin") pathname = "/admin.html";
  if (pathname === "/catalog") pathname = "/catalog.html";
  if (pathname === "/checkout") pathname = "/checkout.html";
  if (pathname === "/invoice") pathname = "/invoice.html";
  if (pathname === "/track") pathname = "/track.html";

  const safePath = path.normalize(pathname).replace(/^(\.\.[\/\\])+/, "").replace(/^\/+/, "");
  let filePath;
  const isAllowedRoot = safePath.startsWith("old/") || safePath.startsWith("assets/");
  if (isAllowedRoot) {
    filePath = path.join(__dirname, "..", safePath);
  } else {
    filePath = path.join(__dirname, safePath);
  }

  const baseDir = isAllowedRoot ? path.resolve(__dirname, "..") : __dirname;
  const rel = path.relative(baseDir, filePath);
  const blocked =
    rel.startsWith("..") ||
    path.isAbsolute(rel) ||
    rel.split(path.sep).some((seg) => seg.startsWith(".")) ||
    rel === "server.mjs" ||
    rel === path.join("data", "orders.json") ||
    rel === path.join("data", "inquiries.json") ||
    rel.endsWith(".backup.json") ||
    rel.endsWith(".env");

  fs.stat(filePath, (err, stats) => {
    if (blocked || err || !stats.isFile()) {
      res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
      res.end(`404 Not Found: ${pathname}`);
      return;
    }

    const ext = path.extname(filePath).toLowerCase();
    const contentType = MIME_TYPES[ext] || "application/octet-stream";

    res.writeHead(200, {
      "Content-Type": contentType,
      "Cache-Control": "no-cache",
    });

    const stream = fs.createReadStream(filePath);
    stream.on("error", () => res.destroy());
    stream.pipe(res);
  });
});

server.listen(PORT, "127.0.0.1", () => {
  console.log(`Artfuli Jewelry Preview Server running on http://localhost:${PORT}`);
  console.log(`Admin panel: http://localhost:${PORT}/admin ${ADMIN_PASSWORD ? "" : "(set ADMIN_PASSWORD in preview/.env to enable login)"}`);
});
