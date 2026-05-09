import Link from "next/link";

export const metadata = {
  title: "Заказ оформлен",
  robots: { index: false, follow: false },
};

export default function CheckoutSuccessPage() {
  return (
    <div className="container-x py-16 md:py-24 max-w-xl text-center">
      <div className="text-5xl mb-4">🎉</div>
      <h1 className="font-display text-3xl md:text-4xl mb-3">Спасибо за заказ!</h1>
      <p className="text-muted mb-8">
        Мы получили ваш заказ и скоро с вами свяжемся для подтверждения. Если оплата не прошла,
        не волнуйтесь — мы перезвоним и предложим альтернативный способ.
      </p>
      <Link href="/menu" className="btn-primary">Вернуться в меню</Link>
    </div>
  );
}
