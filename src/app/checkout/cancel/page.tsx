import Link from "next/link";

export const metadata = {
  title: "Оплата отменена",
  robots: { index: false, follow: false },
};

export default function CheckoutCancelPage() {
  return (
    <div className="container-x py-16 md:py-24 max-w-xl text-center">
      <div className="text-5xl mb-4">😔</div>
      <h1 className="font-display text-3xl md:text-4xl mb-3">Оплата не прошла</h1>
      <p className="text-muted mb-8">Попробуйте ещё раз или напишите нам — поможем оформить заказ вручную.</p>
      <div className="flex justify-center gap-3">
        <Link href="/checkout" className="btn-primary">Попробовать снова</Link>
        <Link href="/contacts" className="btn-secondary">Связаться с нами</Link>
      </div>
    </div>
  );
}
