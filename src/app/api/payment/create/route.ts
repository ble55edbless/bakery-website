import { NextRequest, NextResponse } from "next/server";
import { checkoutSchema } from "@/lib/validation";
import { getMenu } from "@/lib/menu";
import { createPayment } from "@/lib/yookassa";
import { createOrder, setOrderPaymentId } from "@/lib/orders";
import { sendOrderToTelegram } from "@/lib/telegram";
import { env, isYooKassaConfigured } from "@/lib/env";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const noStore = {
  "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate",
  Pragma: "no-cache",
};

export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid JSON" }, { status: 400, headers: noStore });
  }
  const parsed = checkoutSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: parsed.error.issues[0]?.message ?? "Validation error" },
      { status: 400, headers: noStore },
    );
  }
  const input = parsed.data;

  const menu = await getMenu();
  const itemMap = new Map(menu.items.map((i) => [i.id, i]));
  const orderItems: Array<{ id: string; name: string; price: number; qty: number }> = [];
  for (const line of input.items) {
    const product = itemMap.get(line.id);
    if (!product) {
      return NextResponse.json({ ok: false, error: `Товар ${line.id} не найден` }, { status: 400, headers: noStore });
    }
    if (!product.available) {
      return NextResponse.json(
        { ok: false, error: `Товар "${product.name}" недоступен` },
        { status: 400, headers: noStore },
      );
    }
    orderItems.push({ id: product.id, name: product.name, price: product.price, qty: line.qty });
  }
  const totalRub = orderItems.reduce((sum, i) => sum + i.price * i.qty, 0);
  if (totalRub <= 0) {
    return NextResponse.json({ ok: false, error: "Сумма заказа равна нулю" }, { status: 400, headers: noStore });
  }

  const order = createOrder({
    totalRub,
    items: orderItems,
    customer: {
      name: input.name,
      phone: input.phone,
      email: input.email,
      comment: input.comment,
    },
    delivery: { type: input.delivery, address: input.address },
  });

  if (!isYooKassaConfigured()) {
    await sendOrderToTelegram({
      orderId: order.orderId,
      customerName: input.name,
      phone: input.phone,
      email: input.email,
      comment: input.comment,
      delivery: input.delivery,
      address: input.address,
      totalRub,
      items: orderItems.map((i) => ({ name: i.name, qty: i.qty, price: i.price })),
      status: "created (offline)",
    });
    return NextResponse.json(
      {
        ok: true,
        orderId: order.orderId,
        offline: true,
        paymentUrl: null,
      },
      { headers: noStore },
    );
  }

  const origin = req.headers.get("origin") ?? env.siteUrl;
  const returnUrl =
    env.yookassaReturnUrl || `${origin.replace(/\/$/, "")}/checkout/success?order=${order.orderId}`;

  try {
    const payment = await createPayment({
      amountRub: totalRub,
      description: `Заказ ${order.orderId}`,
      orderId: order.orderId,
      customerEmail: input.email,
      returnUrl,
      receiptItems: orderItems.map((i) => ({
        description: i.name.slice(0, 128),
        quantity: String(i.qty),
        amount: { value: i.price.toFixed(2), currency: "RUB" },
        vat_code: 1,
      })),
    });
    setOrderPaymentId(order.orderId, payment.id);

    await sendOrderToTelegram({
      orderId: order.orderId,
      paymentId: payment.id,
      customerName: input.name,
      phone: input.phone,
      email: input.email,
      comment: input.comment,
      delivery: input.delivery,
      address: input.address,
      totalRub,
      items: orderItems.map((i) => ({ name: i.name, qty: i.qty, price: i.price })),
      status: "pending",
    });

    return NextResponse.json(
      {
        ok: true,
        orderId: order.orderId,
        paymentUrl: payment.confirmation?.confirmation_url ?? null,
      },
      { headers: noStore },
    );
  } catch (err) {
    console.error("payment/create error:", err);
    return NextResponse.json(
      { ok: false, error: "Не удалось создать платёж. Попробуйте позже или свяжитесь с нами." },
      { status: 502, headers: noStore },
    );
  }
}
