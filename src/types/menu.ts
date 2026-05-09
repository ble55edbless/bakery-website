export type MenuItem = {
  id: string;
  section: string;
  subcategory: string | null;
  name: string;
  description: string;
  price: number;
  weight: number;
  unit: string;
  photo: string;
  available: boolean;
  sort: number;
};

export type MenuSection = {
  section: string;
  subcategories: MenuSubcategory[];
  items: MenuItem[];
};

export type MenuSubcategory = {
  name: string;
  items: MenuItem[];
};

export type MenuPayload = {
  items: MenuItem[];
  sections: MenuSection[];
  fetchedAt: string;
  source: "csv" | "google-sheets";
};

export type CartLine = {
  id: string;
  name: string;
  price: number;
  weight: number;
  unit: string;
  photo: string;
  qty: number;
};
