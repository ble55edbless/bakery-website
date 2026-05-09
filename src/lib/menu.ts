import { promises as fs } from "node:fs";
import path from "node:path";
import Papa from "papaparse";
import type { MenuItem, MenuPayload, MenuSection, MenuSubcategory } from "@/types/menu";
import { env } from "@/lib/env";

const CACHE_TTL_MS = 10 * 60 * 1000;

type CacheEntry = {
  data: MenuPayload;
  expiresAt: number;
};

let cache: CacheEntry | null = null;

const truthy = new Set(["true", "1", "да", "yes", "y", "on"]);

const parseBoolean = (value: string | undefined): boolean => {
  if (!value) return false;
  return truthy.has(value.trim().toLowerCase());
};

const parseNumber = (value: string | undefined, fallback = 0): number => {
  if (!value) return fallback;
  const cleaned = value.replace(",", ".").replace(/[^\d.\-]/g, "");
  const n = Number(cleaned);
  return Number.isFinite(n) ? n : fallback;
};

const normalizeRow = (row: Record<string, string | undefined>, idx: number): MenuItem | null => {
  const id = (row.id || "").trim() || String(idx + 1);
  const section = (row.section || "").trim();
  if (!section) return null;
  const name = (row.name || "").trim();
  if (!name) return null;
  const subcategoryRaw = (row.subcategory || "").trim();
  return {
    id,
    section,
    subcategory: subcategoryRaw === "" ? null : subcategoryRaw,
    name,
    description: (row.description || "").trim(),
    price: parseNumber(row.price),
    weight: parseNumber(row.weight),
    unit: (row.unit || "г").trim(),
    photo: (row.photo || "").trim() || "/images/placeholder.svg",
    available: parseBoolean(row.available),
    sort: parseNumber(row.sort, idx),
  };
};

const buildSections = (items: MenuItem[]): MenuSection[] => {
  const order: string[] = [];
  const sectionsMap = new Map<string, { subs: Map<string, MenuItem[]>; direct: MenuItem[] }>();

  for (const item of items) {
    if (!sectionsMap.has(item.section)) {
      sectionsMap.set(item.section, { subs: new Map(), direct: [] });
      order.push(item.section);
    }
    const bucket = sectionsMap.get(item.section)!;
    if (item.subcategory) {
      const list = bucket.subs.get(item.subcategory) ?? [];
      list.push(item);
      bucket.subs.set(item.subcategory, list);
    } else {
      bucket.direct.push(item);
    }
  }

  const sortByOrder = (a: MenuItem, b: MenuItem) => a.sort - b.sort || a.name.localeCompare(b.name);

  return order.map((sectionName) => {
    const bucket = sectionsMap.get(sectionName)!;
    const subcategories: MenuSubcategory[] = Array.from(bucket.subs.entries())
      .map(([name, list]) => ({ name, items: list.sort(sortByOrder) }))
      .sort((a, b) => a.name.localeCompare(b.name));
    return {
      section: sectionName,
      subcategories,
      items: bucket.direct.sort(sortByOrder),
    };
  });
};

const parseCsv = (csvText: string): MenuItem[] => {
  const result = Papa.parse<Record<string, string>>(csvText, {
    header: true,
    skipEmptyLines: true,
    transformHeader: (h) => h.trim().toLowerCase(),
  });
  if (result.errors.length > 0) {
    console.warn("CSV parse warnings:", result.errors.slice(0, 3));
  }
  const items = (result.data as Record<string, string>[])
    .map((row, idx) => normalizeRow(row, idx))
    .filter((x): x is MenuItem => Boolean(x));
  items.sort((a, b) => a.section.localeCompare(b.section) || a.sort - b.sort);
  return items;
};

const loadFromUrl = async (url: string): Promise<{ items: MenuItem[]; source: "google-sheets" }> => {
  const res = await fetch(url, {
    headers: { Accept: "text/csv,*/*" },
    next: { revalidate: 600 },
  });
  if (!res.ok) {
    throw new Error(`Failed to fetch menu CSV: ${res.status} ${res.statusText}`);
  }
  const text = await res.text();
  return { items: parseCsv(text), source: "google-sheets" };
};

const loadFromFile = async (): Promise<{ items: MenuItem[]; source: "csv" }> => {
  const filePath = path.join(process.cwd(), "data", "menu.csv");
  const text = await fs.readFile(filePath, "utf-8");
  return { items: parseCsv(text), source: "csv" };
};

export const getMenu = async (): Promise<MenuPayload> => {
  const now = Date.now();
  if (cache && cache.expiresAt > now) {
    return cache.data;
  }
  let items: MenuItem[] = [];
  let source: MenuPayload["source"] = "csv";
  try {
    if (env.menuCsvUrl) {
      const result = await loadFromUrl(env.menuCsvUrl);
      items = result.items;
      source = result.source;
    } else {
      const result = await loadFromFile();
      items = result.items;
      source = result.source;
    }
  } catch (err) {
    console.error("Menu load error, falling back to local CSV:", err);
    const result = await loadFromFile();
    items = result.items;
    source = result.source;
  }

  const payload: MenuPayload = {
    items,
    sections: buildSections(items),
    fetchedAt: new Date().toISOString(),
    source,
  };
  cache = { data: payload, expiresAt: now + CACHE_TTL_MS };
  return payload;
};

export const getMenuItemById = async (id: string): Promise<MenuItem | undefined> => {
  const menu = await getMenu();
  return menu.items.find((i) => i.id === id);
};

export const searchMenu = async (query: string): Promise<MenuItem[]> => {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  const menu = await getMenu();
  return menu.items
    .filter((item) => {
      const haystack = `${item.name} ${item.description} ${item.section} ${item.subcategory ?? ""}`.toLowerCase();
      return haystack.includes(q);
    })
    .slice(0, 30);
};

export const invalidateMenuCache = () => {
  cache = null;
};
