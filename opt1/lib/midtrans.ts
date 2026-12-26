import crypto from "node:crypto";

export interface MidtransConfig {
  serverKey: string;
  signatureKey: string;
  clientKey: string;
  isProduction: boolean;
  snapApiUrl: string;
  snapScriptUrl: string;
}

export function getMidtransConfig(): MidtransConfig | null {
  const serverKey = process.env.MIDTRANS_SERVER_KEY?.trim() || "";
  const signatureKey = process.env.MIDTRANS_SIGNATURE_KEY?.trim() || "";
  const clientKey =
    process.env.NEXT_PUBLIC_MIDTRANS_CLIENT_KEY?.trim() ||
    process.env.MIDTRANS_CLIENT_KEY?.trim() ||
    "";
  const isProduction = process.env.MIDTRANS_IS_PRODUCTION === "true";

  if (!serverKey) return null;

  return {
    serverKey,
    signatureKey,
    clientKey,
    isProduction,
    snapApiUrl: isProduction
      ? "https://app.midtrans.com/snap/v1/transactions"
      : "https://app.sandbox.midtrans.com/snap/v1/transactions",
    snapScriptUrl: isProduction
      ? "https://app.midtrans.com/snap/snap.js"
      : "https://app.sandbox.midtrans.com/snap/snap.js",
  };
}

export function generateOrderNumber(now = new Date()): string {
  const y = now.getUTCFullYear();
  const m = String(now.getUTCMonth() + 1).padStart(2, "0");
  const d = String(now.getUTCDate()).padStart(2, "0");
  const suffix = crypto.randomBytes(2).toString("hex").toUpperCase();
  return `ORD-${y}${m}${d}-${suffix}`;
}

export function verifyMidtransSignature(params: {
  orderId: string;
  statusCode: string;
  grossAmount: string;
  serverKey: string;
  signatureKey: string;
}): boolean {
  const { orderId, statusCode, grossAmount, serverKey, signatureKey } = params;
  if (!orderId || !statusCode || !grossAmount || !serverKey || !signatureKey) {
    return false;
  }

  const expected = crypto
    .createHash("sha512")
    .update(`${orderId}${statusCode}${grossAmount}${serverKey}`)
    .digest("hex");

  const bufA = Buffer.from(expected, "utf8");
  const bufB = Buffer.from(signatureKey.trim().toLowerCase(), "utf8");
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export type MappedOrderStatus = "pending" | "paid" | "cancelled" | "expired";

export function mapMidtransStatus(
  transactionStatus: string,
  fraudStatus?: string | null,
): MappedOrderStatus {
  const tx = (transactionStatus || "").toLowerCase();
  const fraud = (fraudStatus || "").toLowerCase();

  if (tx === "capture") {
    return fraud === "challenge" ? "pending" : "paid";
  }
  if (tx === "settlement") return "paid";
  if (tx === "pending") return "pending";
  if (tx === "expire") return "expired";
  if (tx === "deny" || tx === "cancel" || tx === "failure") return "cancelled";
  return "pending";
}

export interface SnapTransactionRequest {
  transaction_details: {
    order_id: string;
    gross_amount: number;
  };
  item_details?: {
    id: string;
    price: number;
    quantity: number;
    name: string;
  }[];
  customer_details?: {
    first_name: string;
    email: string;
    phone: string;
    shipping_address?: {
      first_name: string;
      phone: string;
      address: string;
      city: string;
      postal_code: string;
      country_code?: string;
    };
  };
  callbacks?: {
    finish?: string;
  };
}

export interface SnapTransactionResponse {
  token: string;
  redirect_url: string;
}

export async function createSnapTransaction(
  payload: SnapTransactionRequest,
  config?: MidtransConfig,
): Promise<{ ok: true; data: SnapTransactionResponse } | { ok: false; error: string }> {
  const resolved = config ?? getMidtransConfig();
  if (!resolved) {
    return { ok: false, error: "Midtrans is not configured on the server." };
  }

  const authHeader = `Basic ${Buffer.from(`${resolved.serverKey}:`).toString("base64")}`;

  try {
    const res = await fetch(resolved.snapApiUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        Authorization: authHeader,
      },
      body: JSON.stringify(payload),
    });

    const data = (await res.json().catch(() => ({}))) as {
      token?: string;
      redirect_url?: string;
      error_messages?: string[];
    };

    if (!res.ok || !data.token || !data.redirect_url) {
      const msg =
        Array.isArray(data.error_messages) && data.error_messages.length > 0
          ? data.error_messages.join(", ")
          : `Midtrans error (${res.status})`;
      return { ok: false, error: msg };
    }

    return {
      ok: true,
      data: { token: data.token, redirect_url: data.redirect_url },
    };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Could not reach Midtrans.",
    };
  }
}
