"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useCart } from "@/components/cart/CartProvider";
import { checkoutSchema } from "@/lib/validation";

type FormState = {
  name: string;
  phone: string;
  email: string;
  comment: string;
  delivery: "pickup" | "courier";
  address: string;
};

const initialState: FormState = {
  name: "",
  phone: "",
  email: "",
  comment: "",
  delivery: "pickup",
  address: "",
};

export function CheckoutForm() {
  const router = useRouter();
  const { lines, totalRub, clear } = useCart();
  const [form, setForm] = useState<FormState>(initialState);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  useEffect(() => {
    if (lines.length === 0 && !submitting) {
      // gentle redirect when no items
    }
  }, [lines.length, submitting]);

  const totalLines = useMemo(() => lines.length, [lines]);

  const update = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((s) => ({ ...s, [key]: value }));
    setErrors((e) => ({ ...e, [key]: "" }));
  };

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setServerError(null);
    const payload = {
      ...form,
      items: lines.map((l) => ({ id: l.id, qty: l.qty })),
    };
    const parsed = checkoutSchema.safeParse(payload);
    if (!parsed.success) {
      const fieldErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0]?.toString() ?? "form";
        if (!fieldErrors[key]) fieldErrors[key] = issue.message;
      }
      setErrors(fieldErrors);
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch("/api/payment/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });
      const data = (await res.json()) as
        | { ok: true; paymentUrl?: string; orderId: string; offline?: boolean }
        | { ok: false; error: string };
      if (!data.ok) {
        setServerError(data.error);
        return;
      }
      clear();
      if (data.paymentUrl) {
        window.location.href = data.paymentUrl;
      } else {
        router.push(`/checkout/success?order=${encodeURIComponent(data.orderId)}&offline=1`);
      }
    } catch (err) {
      setServerError(err instanceof Error ? err.message : "Не удалось создать заказ");
    } finally {
      setSubmitting(false);
    }
  };

  if (totalLines === 0) {
    return (
      <div className="card p-8 text-center">
        <p className="text-muted">Корзина пуста. Добавьте позиции из меню, чтобы оформить заказ.</p>
      </div>
    );
  }

  return (
    <form className="grid gap-8 md:grid-cols-3" onSubmit={onSubmit} noValidate>
      <div className="md:col-span-2 space-y-5">
        <Field label="Имя" error={errors.name}>
          <input
            value={form.name}
            onChange={(e) => update("name", e.target.value)}
            required
            autoComplete="name"
            className="input"
            placeholder="Как к вам обращаться?"
          />
        </Field>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Телефон" error={errors.phone}>
            <input
              type="tel"
              value={form.phone}
              onChange={(e) => update("phone", e.target.value)}
              required
              autoComplete="tel"
              className="input"
              placeholder="+7 999 000-00-00"
            />
          </Field>
          <Field label="Email" error={errors.email}>
            <input
              type="email"
              value={form.email}
              onChange={(e) => update("email", e.target.value)}
              required
              autoComplete="email"
              className="input"
              placeholder="you@example.com"
            />
          </Field>
        </div>
        <Field label="Способ получения" error={errors.delivery}>
          <div className="flex gap-2">
            {(["pickup", "courier"] as const).map((d) => (
              <button
                type="button"
                key={d}
                onClick={() => update("delivery", d)}
                className={`flex-1 rounded-full border px-4 py-2.5 text-sm transition ${
                  form.delivery === d
                    ? "bg-crust text-white border-crust"
                    : "bg-white text-ink border-border hover:bg-cream"
                }`}
              >
                {d === "pickup" ? "Самовывоз" : "Курьер"}
              </button>
            ))}
          </div>
        </Field>
        {form.delivery === "courier" && (
          <Field label="Адрес доставки" error={errors.address}>
            <input
              value={form.address}
              onChange={(e) => update("address", e.target.value)}
              className="input"
              autoComplete="street-address"
              placeholder="Город, улица, дом, квартира"
            />
          </Field>
        )}
        <Field label="Комментарий" error={errors.comment}>
          <textarea
            value={form.comment}
            onChange={(e) => update("comment", e.target.value)}
            rows={3}
            className="input min-h-[88px]"
            placeholder="Пожелания, удобное время"
          />
        </Field>
      </div>

      <aside className="md:col-span-1">
        <div className="card p-5 sticky top-24">
          <h2 className="font-display text-xl mb-4">Ваш заказ</h2>
          <ul className="space-y-2 text-sm">
            {lines.map((l) => (
              <li key={l.id} className="flex justify-between gap-4">
                <span className="truncate">
                  {l.name} <span className="text-muted">× {l.qty}</span>
                </span>
                <span>{l.price * l.qty} ₽</span>
              </li>
            ))}
          </ul>
          <div className="mt-4 border-t border-border pt-4 flex justify-between text-base font-medium">
            <span>Итого</span>
            <span>{totalRub} ₽</span>
          </div>
          {serverError && (
            <p className="mt-3 text-sm text-berry">{serverError}</p>
          )}
          {errors.items && (
            <p className="mt-3 text-sm text-berry">{errors.items}</p>
          )}
          <button type="submit" disabled={submitting} className="btn-primary w-full mt-5">
            {submitting ? "Создаём заказ…" : "Оплатить онлайн"}
          </button>
          <p className="text-xs text-muted mt-3">
            Нажимая кнопку, вы соглашаетесь с обработкой персональных данных.
          </p>
        </div>
      </aside>
    </form>
  );
}

function Field({
  label,
  error,
  children,
}: {
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="text-sm font-medium block mb-1.5">{label}</span>
      {children}
      {error && <span className="mt-1 block text-xs text-berry">{error}</span>}
    </label>
  );
}
