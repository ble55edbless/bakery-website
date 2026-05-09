import { NextRequest, NextResponse } from "next/server";
import { fetchPayment, isTrustedYooKassaIp, verifyWebhookSecret } from "@/lib/yookassa";
import { getOrder, updateOrderStatusByPaymentId } from "@/lib/orders";
import { sendOrderToTelegram } from "@/lib/telegram";
import { env } from "@/lib/env";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const noStore = { "Cache-Control": "no-store" };

const getClientIp = (req: NextRequest): string | null => {
  const xff = req.headers.get("x-forwarded-for");
  if (xff) return xff.split(",")[0]!.trim();
  const real = req.headers.get("x-real-ip");
  if (real) return real.trim();
  return null;
};

type WebhookEvent = {
  event: string;
  object: {
    id: string;
    status: string;
    paid?: boolean;
    metadata?: Record<string, string>;
  };
};

export async function POST(req: NextRequest) {
  const secretHeader =
    req.headers.get("x-yookassa-secret") ??
    req.headers.get("x-webhook-secret") ??
    null;

  const ip = getClientIp(req);
  const ipTrusted = isTrustedYooKassaIp(ip);
  const secretTrusted = env.yookassaWebhookSecret ? verifyWebhookSecret(secretHeader) : false;

  if (!ipTrusted && !secretTrusted) {
    return NextResponse.json({ ok: false, error: "Untrusted source" }, { status: 401, headers: noStore });
  }

  let event: WebhookEvent;
  try {
    event = (await req.json()) as WebhookEvent;
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid JSON" }, { status: 400, headers: noStore });
  }

  if (!event?.object?.id || !event?.event) {
    return NextResponse.json({ ok: false, error: "Invalid event" }, { status: 400, headers: noStore });
  }

  let confirmedStatus = event.object.status;
  try {
    const fresh = await fetchPayment(event.object.id);
    confirmedStatus = fresh.status;
  } catch (err) {
    console.warn("Webhook: failed to fetch payment for verification:", err);
  }

  let mappedStatus: "succeeded" | "canceled" | "pending" = "pending";
  if (confirmedStatus === "succeeded") mappedStatus = "succeeded";
  else if (confirmedStatus === "canceled") mappedStatus = "canceled";

  const updated = updateOrderStatusByPaymentId(event.object.id, mappedStatus);
  if (updated) {
    const order = getOrder(updated.orderId);
    if (order) {
      await sendOrderToTelegram({
        orderId: order.orderId,
        paymentId: order.paymentId,
        customerName: order.customer.name,
        phone: order.customer.phone,
        email: order.customer.email,
        comment: order.customer.comment,
        delivery: order.delivery.type,
        address: order.delivery.address,
        totalRub: order.totalRub,
        items: order.items.map((i) => ({ name: i.name, qty: i.qty, price: i.price })),
        status: mappedStatus,
      });
    }
  }

  return NextResponse.json({ ok: true }, { headers: noStore });
}
