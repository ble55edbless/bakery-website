import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Контакты",
  description: "Как с нами связаться: телефон, email, адрес пекарни.",
};

export default function ContactsPage() {
  return (
    <div className="container-x py-12 md:py-16 max-w-3xl">
      <h1 className="font-display text-4xl mb-6">Контакты</h1>
      <div className="grid gap-6 sm:grid-cols-2">
        <div className="card p-6">
          <h2 className="font-display text-xl mb-3">Связаться</h2>
          <ul className="space-y-2 text-sm">
            <li>📞 <a className="hover:text-ink" href="tel:+78001234567">+7 (800) 123-45-67</a></li>
            <li>✉️ <a className="hover:text-ink" href="mailto:hello@bakery.local">hello@bakery.local</a></li>
            <li>💬 Telegram: @bakery_support</li>
          </ul>
        </div>
        <div className="card p-6">
          <h2 className="font-display text-xl mb-3">Где мы</h2>
          <p className="text-sm text-muted">
            г. Москва, ул. Хлебная, д. 1<br />
            Каждый день, 08:00–21:00
          </p>
        </div>
      </div>
    </div>
  );
}
