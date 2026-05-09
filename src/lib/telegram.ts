import { env, isTelegramConfigured } from "@/lib/env";

const escapeHtml = (text: string): string =>
  text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");

export type OrderForTelegram = {
  orderId: string;
  customerName: string;
  phone: string;
  email: string;
  comment?: string;
  delivery: "pickup" | "courier";
  address?: string;
  totalRub: number;
  items: Array<{ name: string; qty: number; price: number }>;
  status?: string;
  paymentId?: string;
};

export const sendOrderToTelegram = async (order: OrderForTelegram): Promise<void> => {
  if (!isTelegramConfigured()) {
    console.warn("Telegram not configured, skipping notification");
    return;
  }
  const lines: string[] = [];
  const headerTitle = order.status === "succeeded" ? "Оплачен" : order.status ? `Статус: ${order.status}` : "Новый заказ";
  lines.push(`🥐 <b>${escapeHtml(headerTitle)}</b>`);
  lines.push(`Заказ <code>${escapeHtml(order.orderId)}</code>`);
  if (order.paymentId) lines.push(`Платёж <code>${escapeHtml(order.paymentId)}</code>`);
  lines.push("");
  lines.push(`👤 ${escapeHtml(order.customerName)}`);
  lines.push(`📞 ${escapeHtml(order.phone)}`);
  lines.push(`✉️ ${escapeHtml(order.email)}`);
  lines.push(`🚚 ${order.delivery === "courier" ? "Доставка" : "Самовывоз"}`);
  if (order.delivery === "courier" && order.address) {
    lines.push(`📍 ${escapeHtml(order.address)}`);
  }
  if (order.comment) lines.push(`💬 ${escapeHtml(order.comment)}`);
  lines.push("");
  lines.push("<b>Состав:</b>");
  for (const item of order.items) {
    lines.push(`• ${escapeHtml(item.name)} × ${item.qty} — ${item.price * item.qty} ₽`);
  }
  lines.push("");
  lines.push(`<b>Итого: ${order.totalRub} ₽</b>`);

  const text = lines.join("\n");

  try {
    const res = await fetch(`https://api.telegram.org/bot${env.telegramBotToken}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: env.telegramChatId,
        text,
        parse_mode: "HTML",
        disable_web_page_preview: true,
      }),
      cache: "no-store",
    });
    if (!res.ok) {
      const body = await res.text();
      console.error("Telegram sendMessage failed:", res.status, body);
    }
  } catch (err) {
    console.error("Telegram error:", err);
  }
};
