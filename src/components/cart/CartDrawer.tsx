"use client";

import Link from "next/link";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { useCart } from "./CartProvider";

export function CartDrawer() {
  const { isOpen, closeCart, lines, totalRub, setQty, remove } = useCart();
  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            className="fixed inset-0 z-50 bg-ink/40 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeCart}
          />
          <motion.aside
            role="dialog"
            aria-label="Корзина"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 280, damping: 32 }}
            className="fixed top-0 right-0 z-50 h-full w-full sm:w-[420px] bg-white shadow-soft flex flex-col"
          >
            <header className="flex items-center justify-between p-5 border-b border-border">
              <h2 className="font-display text-xl">Корзина</h2>
              <button
                onClick={closeCart}
                className="text-muted hover:text-ink"
                aria-label="Закрыть корзину"
              >
                ✕
              </button>
            </header>
            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              {lines.length === 0 ? (
                <p className="text-muted text-sm">Корзина пока пуста. Загляните в меню — там вкусно.</p>
              ) : (
                lines.map((line) => (
                  <div key={line.id} className="flex gap-3 items-center">
                    <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-cream border border-border">
                      <Image
                        src={line.photo}
                        alt={line.name}
                        fill
                        sizes="64px"
                        className="object-cover"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium truncate">{line.name}</div>
                      <div className="text-xs text-muted">
                        {line.weight}
                        {line.unit} · {line.price} ₽
                      </div>
                      <div className="mt-2 inline-flex items-center gap-2 rounded-full border border-border px-2 py-1">
                        <button
                          aria-label="Уменьшить"
                          className="px-1 text-muted hover:text-ink"
                          onClick={() => setQty(line.id, line.qty - 1)}
                        >
                          −
                        </button>
                        <span className="min-w-6 text-center text-sm">{line.qty}</span>
                        <button
                          aria-label="Увеличить"
                          className="px-1 text-muted hover:text-ink"
                          onClick={() => setQty(line.id, line.qty + 1)}
                        >
                          +
                        </button>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-medium">{line.price * line.qty} ₽</div>
                      <button
                        onClick={() => remove(line.id)}
                        className="mt-2 text-xs text-muted hover:text-berry"
                      >
                        Удалить
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
            <footer className="border-t border-border p-5 space-y-3">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted">Сумма</span>
                <span className="font-medium text-base">{totalRub} ₽</span>
              </div>
              <Link
                href="/checkout"
                className="btn-primary w-full"
                onClick={closeCart}
                aria-disabled={lines.length === 0}
                tabIndex={lines.length === 0 ? -1 : 0}
                style={lines.length === 0 ? { pointerEvents: "none", opacity: 0.5 } : undefined}
              >
                Оформить заказ
              </Link>
            </footer>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
