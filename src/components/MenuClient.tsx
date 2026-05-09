"use client";

import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { ProductCard } from "@/components/ProductCard";
import type { MenuPayload, MenuItem } from "@/types/menu";

const matches = (item: MenuItem, q: string) => {
  if (!q) return true;
  const haystack = `${item.name} ${item.description} ${item.section} ${item.subcategory ?? ""}`.toLowerCase();
  return haystack.includes(q);
};

export function MenuClient({ menu }: { menu: MenuPayload }) {
  const [query, setQuery] = useState("");
  const [activeSection, setActiveSection] = useState<string>("all");

  const sections = menu.sections;
  const sectionNames = ["all", ...sections.map((s) => s.section)];

  const filteredSections = useMemo(() => {
    const q = query.trim().toLowerCase();
    return sections
      .filter((s) => activeSection === "all" || s.section === activeSection)
      .map((section) => ({
        section: section.section,
        directItems: section.items.filter((i) => matches(i, q)),
        subcategories: section.subcategories
          .map((sub) => ({
            name: sub.name,
            items: sub.items.filter((i) => matches(i, q)),
          }))
          .filter((sub) => sub.items.length > 0),
      }))
      .filter((s) => s.directItems.length > 0 || s.subcategories.length > 0);
  }, [sections, query, activeSection]);

  const totalCount = filteredSections.reduce(
    (acc, s) => acc + s.directItems.length + s.subcategories.reduce((a, sub) => a + sub.items.length, 0),
    0,
  );

  return (
    <div className="container-x py-10 md:py-14">
      <header className="mb-8">
        <motion.h1
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="font-display text-3xl md:text-4xl"
        >
          Меню
        </motion.h1>
        <p className="text-muted mt-2 max-w-xl">
          Свежая выпечка каждый день. Найдите любимое или попробуйте что-то новое.
        </p>
      </header>

      <div className="sticky top-16 z-30 -mx-4 sm:mx-0 mb-8 bg-cream/85 backdrop-blur supports-[backdrop-filter]:bg-cream/70 border-y border-border sm:border sm:rounded-2xl">
        <div className="p-3 sm:p-4 flex flex-col gap-3 md:flex-row md:items-center">
          <label className="relative flex-1">
            <span className="sr-only">Поиск</span>
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Поиск: круассан, медовик, ржаной..."
              className="w-full rounded-full border border-border bg-white pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-crust"
            />
            <span aria-hidden className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted">🔍</span>
          </label>
          <div className="flex gap-2 overflow-x-auto scrollbar-thin -mx-1 px-1 py-1">
            {sectionNames.map((s) => (
              <button
                key={s}
                onClick={() => setActiveSection(s)}
                className={`whitespace-nowrap rounded-full border px-3 py-1.5 text-sm transition ${
                  activeSection === s
                    ? "bg-crust text-white border-crust"
                    : "bg-white text-ink border-border hover:bg-cream"
                }`}
              >
                {s === "all" ? "Все" : s}
              </button>
            ))}
          </div>
        </div>
      </div>

      {totalCount === 0 ? (
        <p className="text-muted py-8">Ничего не нашли. Попробуйте другой запрос.</p>
      ) : (
        <div className="space-y-12">
          {filteredSections.map((section) => (
            <section key={section.section} id={`section-${section.section}`}>
              <h2 className="font-display text-2xl mb-5">{section.section}</h2>
              {section.directItems.length > 0 && (
                <div className="grid gap-5 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
                  {section.directItems.map((item) => (
                    <ProductCard key={item.id} item={item} />
                  ))}
                </div>
              )}
              {section.subcategories.map((sub) => (
                <div key={sub.name} className="mt-8">
                  <h3 className="text-lg font-medium text-muted mb-4">{sub.name}</h3>
                  <div className="grid gap-5 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
                    {sub.items.map((item) => (
                      <ProductCard key={item.id} item={item} />
                    ))}
                  </div>
                </div>
              ))}
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
