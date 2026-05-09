import Link from "next/link";

export default function Footer() {
  return (
    <footer className="border-t border-border bg-white mt-16">
      <div className="container-x py-12 grid gap-10 md:grid-cols-3">
        <div>
          <div className="flex items-center gap-2 font-display text-lg">
            <span aria-hidden>🥐</span>
            <span>Домашняя выпечка</span>
          </div>
          <p className="mt-3 text-sm text-muted max-w-xs">
            Хлеб на закваске, торты ручной работы и десерты — каждый день из печи к вашему столу.
          </p>
        </div>
        <div>
          <h3 className="font-medium mb-3">Навигация</h3>
          <ul className="space-y-2 text-sm text-muted">
            <li><Link className="hover:text-ink" href="/menu">Меню</Link></li>
            <li><Link className="hover:text-ink" href="/delivery">Доставка</Link></li>
            <li><Link className="hover:text-ink" href="/about">О нас</Link></li>
            <li><Link className="hover:text-ink" href="/contacts">Контакты</Link></li>
          </ul>
        </div>
        <div>
          <h3 className="font-medium mb-3">Контакты</h3>
          <ul className="space-y-2 text-sm text-muted">
            <li>📞 <a className="hover:text-ink" href="tel:+78001234567">+7 (800) 123‑45‑67</a></li>
            <li>✉️ <a className="hover:text-ink" href="mailto:hello@bakery.local">hello@bakery.local</a></li>
            <li>🕒 Каждый день, 08:00–21:00</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-border">
        <div className="container-x py-4 flex items-center justify-between text-xs text-muted">
          <span>© {new Date().getFullYear()} Домашняя выпечка. Все права защищены.</span>
          <span>Оплата через ЮKassa</span>
        </div>
      </div>
    </footer>
  );
}
