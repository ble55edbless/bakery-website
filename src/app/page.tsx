import Link from "next/link";
import Image from "next/image";
import { getMenu } from "@/lib/menu";
import { ProductCard } from "@/components/ProductCard";
import { HeroAnimated } from "@/components/HeroAnimated";

export const revalidate = 600;

export default async function HomePage() {
  const menu = await getMenu();
  const featured = menu.items.filter((i) => i.available).slice(0, 6);

  return (
    <>
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 -z-10 bg-gradient-to-b from-cream via-cream/60 to-transparent" />
        <div className="container-x py-16 md:py-24 grid gap-12 md:grid-cols-2 items-center">
          <HeroAnimated>
            <h1 className="font-display text-4xl md:text-5xl lg:text-6xl leading-tight text-balance">
              Свежий хлеб и десерты <span className="text-crust">ручной работы</span> — каждый день
            </h1>
            <p className="mt-5 text-lg text-muted max-w-xl">
              Печём по семейным рецептам на закваске и качественных ингредиентах. Доставка по городу или самовывоз.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link href="/menu" className="btn-primary text-base">Открыть меню</Link>
              <Link href="/delivery" className="btn-secondary text-base">Условия доставки</Link>
            </div>
          </HeroAnimated>
          <div className="relative h-72 md:h-96 lg:h-[420px]">
            <div className="absolute inset-0 rounded-[2rem] bg-white/60 shadow-soft border border-border overflow-hidden">
              <Image
                src="/images/hero.svg"
                alt="Свежая выпечка"
                fill
                priority
                sizes="(max-width: 768px) 100vw, 50vw"
                className="object-cover"
              />
            </div>
            <div className="absolute -top-6 -left-6 hidden md:block animate-floatY">
              <span className="rounded-full bg-white shadow-soft px-4 py-2 text-sm border border-border">
                🥖 На закваске 24ч
              </span>
            </div>
            <div className="absolute -bottom-4 -right-4 hidden md:block animate-floatY [animation-delay:1s]">
              <span className="rounded-full bg-white shadow-soft px-4 py-2 text-sm border border-border">
                🍰 Без консервантов
              </span>
            </div>
          </div>
        </div>
      </section>

      <section className="container-x py-16">
        <div className="flex items-end justify-between gap-4 mb-8">
          <h2 className="font-display text-3xl md:text-4xl">Хиты пекарни</h2>
          <Link href="/menu" className="text-sm text-crustDark hover:underline">Всё меню →</Link>
        </div>
        <div className="grid gap-5 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
          {featured.map((item) => (
            <ProductCard key={item.id} item={item} />
          ))}
        </div>
      </section>

      <section className="container-x py-16">
        <div className="grid gap-6 md:grid-cols-3">
          {[
            { title: "Закваска и время", text: "Длительная ферментация и натуральная закваска для глубокого вкуса хлеба." },
            { title: "Сезонные ингредиенты", text: "Работаем с локальными фермерами и используем сезонные фрукты и ягоды." },
            { title: "Без консервантов", text: "Только мука, вода, соль и любовь — никаких улучшителей и сухих смесей." },
          ].map((b) => (
            <div key={b.title} className="card p-6">
              <h3 className="font-display text-xl mb-2">{b.title}</h3>
              <p className="text-sm text-muted">{b.text}</p>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
