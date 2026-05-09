"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { useCart } from "@/components/cart/CartProvider";
import type { MenuItem } from "@/types/menu";

export function ProductCard({ item }: { item: MenuItem }) {
  const { add } = useCart();
  return (
    <motion.article
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-50px" }}
      whileHover={{ y: -4 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
      className="card flex flex-col overflow-hidden group"
    >
      <div className="relative aspect-[4/3] bg-cream">
        <Image
          src={item.photo}
          alt={item.name}
          fill
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 33vw, 25vw"
          loading="lazy"
          className="object-cover transition-transform duration-500 group-hover:scale-105"
        />
        {!item.available && (
          <span className="absolute top-3 left-3 rounded-full bg-white/90 px-3 py-1 text-xs text-muted shadow-soft">
            Нет в наличии
          </span>
        )}
      </div>
      <div className="p-5 flex flex-col gap-3 flex-1">
        <header className="flex items-start justify-between gap-2">
          <h3 className="font-display text-lg leading-tight text-ink">{item.name}</h3>
          <span className="shrink-0 font-medium text-crustDark">{item.price} ₽</span>
        </header>
        <p className="text-sm text-muted line-clamp-3">{item.description}</p>
        <div className="mt-auto flex items-center justify-between">
          <span className="text-xs text-muted">
            {item.weight} {item.unit}
          </span>
          <button
            type="button"
            onClick={() => add(item, 1)}
            disabled={!item.available}
            className="btn-primary !px-4 !py-2 text-sm disabled:opacity-50 disabled:cursor-not-allowed"
          >
            В корзину
          </button>
        </div>
      </div>
    </motion.article>
  );
}

export function ProductCardSkeleton() {
  return (
    <div className="card overflow-hidden">
      <div className="aspect-[4/3] skeleton" />
      <div className="p-5 space-y-3">
        <div className="skeleton h-5 w-2/3" />
        <div className="skeleton h-4 w-full" />
        <div className="skeleton h-4 w-5/6" />
        <div className="flex justify-between pt-2">
          <div className="skeleton h-4 w-16" />
          <div className="skeleton h-9 w-28 rounded-full" />
        </div>
      </div>
    </div>
  );
}
