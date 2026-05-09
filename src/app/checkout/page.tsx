import type { Metadata } from "next";
import { CheckoutForm } from "@/components/CheckoutForm";

export const metadata: Metadata = {
  title: "Оформление заказа",
  description: "Оформление заказа домашней выпечки и онлайн оплата через ЮKassa.",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default function CheckoutPage() {
  return (
    <div className="container-x py-10 md:py-14 max-w-3xl">
      <h1 className="font-display text-3xl md:text-4xl mb-2">Оформление заказа</h1>
      <p className="text-muted mb-8">
        Заполните контактные данные, мы перезвоним подтвердить заказ. Оплата — через ЮKassa: карты РФ, СБП, YooMoney.
      </p>
      <CheckoutForm />
    </div>
  );
}
