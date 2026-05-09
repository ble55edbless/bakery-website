import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Доставка",
  description: "Условия доставки и самовывоза домашней выпечки.",
};

export default function DeliveryPage() {
  return (
    <div className="container-x py-12 md:py-16 max-w-3xl">
      <h1 className="font-display text-4xl mb-6">Доставка</h1>
      <div className="grid gap-6 sm:grid-cols-2">
        <div className="card p-6">
          <h2 className="font-display text-xl mb-2">Самовывоз</h2>
          <p className="text-sm text-muted">
            Бесплатно из пекарни. Готовим заказ к указанному времени, чтобы выпечка была горячей.
          </p>
        </div>
        <div className="card p-6">
          <h2 className="font-display text-xl mb-2">Курьер по городу</h2>
          <p className="text-sm text-muted">
            Доставка в день заказа при оформлении до 16:00. Стоимость — от 250 ₽, при заказе от 2000 ₽ бесплатно.
          </p>
        </div>
      </div>
      <h2 className="font-display text-2xl mt-10 mb-3">Способы оплаты</h2>
      <ul className="text-sm text-muted list-disc pl-5 space-y-1">
        <li>Банковские карты РФ (Visa, MasterCard, МИР)</li>
        <li>СБП — оплата по QR</li>
        <li>YooMoney и SberPay через ЮKassa</li>
      </ul>
    </div>
  );
}
