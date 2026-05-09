import crypto from "node:crypto";
import { env, isYooKassaConfigured } from "@/lib/env";

const YOOKASSA_API = "https://api.yookassa.ru/v3";

export type YooKassaPaymentInput = {
  amountRub: number;
  description: string;
  orderId: string;
  customerEmail: string;
  returnUrl: string;
  receiptItems?: Array<{
    description: string;
    quantity: string;
    amount: { value: string; currency: "RUB" };
    vat_code: number;
  }>;
};

export type YooKassaPayment = {
  id: string;
  status: string;
  paid: boolean;
  amount: { value: string; currency: string };
  confirmation?: { type: string; confirmation_url?: string };
  metadata?: Record<string, string>;
};

const formatAmount = (rub: number): string => rub.toFixed(2);

const authHeader = () =>
  "Basic " + Buffer.from(`${env.yookassaShopId}:${env.yookassaSecretKey}`).toString("base64");

export const createPayment = async (input: YooKassaPaymentInput): Promise<YooKassaPayment> => {
  if (!isYooKassaConfigured()) {
    throw new Error("YooKassa is not configured (YOOKASSA_SHOP_ID/SECRET_KEY missing)");
  }
  const idempotencyKey = crypto.randomUUID();
  const body = {
    amount: { value: formatAmount(input.amountRub), currency: "RUB" },
    capture: true,
    description: input.description.slice(0, 128),
    confirmation: {
      type: "redirect",
      return_url: input.returnUrl,
    },
    metadata: { orderId: input.orderId },
    receipt: input.receiptItems
      ? {
          customer: { email: input.customerEmail },
          items: input.receiptItems,
        }
      : undefined,
  };
  const res = await fetch(`${YOOKASSA_API}/payments`, {
    method: "POST",
    headers: {
      Authorization: authHeader(),
      "Idempotence-Key": idempotencyKey,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
    cache: "no-store",
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`YooKassa create payment failed: ${res.status} ${text}`);
  }
  return (await res.json()) as YooKassaPayment;
};

export const fetchPayment = async (paymentId: string): Promise<YooKassaPayment> => {
  const res = await fetch(`${YOOKASSA_API}/payments/${paymentId}`, {
    headers: { Authorization: authHeader() },
    cache: "no-store",
  });
  if (!res.ok) {
    throw new Error(`YooKassa fetch payment failed: ${res.status}`);
  }
  return (await res.json()) as YooKassaPayment;
};

const TRUSTED_IP_RANGES = [
  // YooKassa documented webhook IP ranges
  "185.71.76.0/27",
  "185.71.77.0/27",
  "77.75.153.0/25",
  "77.75.156.11/32",
  "77.75.156.35/32",
  "77.75.154.128/25",
  "2a02:5180::/32",
];

const ipv4ToInt = (ip: string): number =>
  ip.split(".").reduce((acc, octet) => (acc << 8) + Number(octet), 0) >>> 0;

const ipInCidr = (ip: string, cidr: string): boolean => {
  if (!ip || !cidr.includes("/")) return false;
  const [range, maskStr] = cidr.split("/");
  if (range.includes(":") || ip.includes(":")) {
    return false;
  }
  const mask = Number(maskStr);
  if (!Number.isFinite(mask) || mask < 0 || mask > 32) return false;
  const ipInt = ipv4ToInt(ip);
  const rangeInt = ipv4ToInt(range);
  const shift = 32 - mask;
  return shift === 32
    ? true
    : (ipInt >>> shift) === (rangeInt >>> shift);
};

export const isTrustedYooKassaIp = (ip: string | null | undefined): boolean => {
  if (!ip) return false;
  const normalized = ip.replace(/^::ffff:/, "");
  return TRUSTED_IP_RANGES.some((cidr) => ipInCidr(normalized, cidr));
};

export const verifyWebhookSecret = (provided: string | null | undefined): boolean => {
  if (!env.yookassaWebhookSecret) return false;
  if (!provided) return false;
  const a = Buffer.from(provided);
  const b = Buffer.from(env.yookassaWebhookSecret);
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
};
