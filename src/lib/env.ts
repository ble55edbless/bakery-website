export const env = {
  yookassaShopId: process.env.YOOKASSA_SHOP_ID ?? "",
  yookassaSecretKey: process.env.YOOKASSA_SECRET_KEY ?? "",
  yookassaReturnUrl: process.env.YOOKASSA_RETURN_URL ?? "",
  yookassaWebhookSecret: process.env.YOOKASSA_WEBHOOK_SECRET ?? "",
  telegramBotToken: process.env.TELEGRAM_BOT_TOKEN ?? "",
  telegramChatId: process.env.TELEGRAM_CHAT_ID ?? "",
  menuCsvUrl: process.env.MENU_GOOGLE_SHEET_CSV_URL ?? process.env.MENU_CSV_URL ?? "",
  siteUrl: process.env.SITE_URL ?? "http://localhost:3000",
};

export const isYooKassaConfigured = () =>
  Boolean(env.yookassaShopId && env.yookassaSecretKey);

export const isTelegramConfigured = () =>
  Boolean(env.telegramBotToken && env.telegramChatId);
