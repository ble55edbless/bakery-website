import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "О нас",
  description: "История и философия домашней пекарни.",
};

export default function AboutPage() {
  return (
    <div className="container-x py-12 md:py-16 max-w-3xl">
      <h1 className="font-display text-4xl mb-6">О нас</h1>
      <p className="text-lg text-muted">
        Мы — небольшая семейная пекарня. Печём хлеб на закваске, круассаны на сливочном масле, торты и пироги
        по рецептам, которые проверены временем и собственной кухней.
      </p>
      <div className="mt-10 grid gap-6 sm:grid-cols-2">
        <div className="card p-6">
          <h2 className="font-display text-xl mb-2">Наша миссия</h2>
          <p className="text-sm text-muted">
            Делать хлеб и десерты, которые приятно есть и приятно дарить — настоящие, без улучшителей.
          </p>
        </div>
        <div className="card p-6">
          <h2 className="font-display text-xl mb-2">Качество</h2>
          <p className="text-sm text-muted">
            Мука с локальной мельницы, сливочное масло 82,5%, шоколад с большим процентом какао.
          </p>
        </div>
      </div>
    </div>
  );
}
