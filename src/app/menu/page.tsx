import type { Metadata } from "next";
import { getMenu } from "@/lib/menu";
import { MenuClient } from "@/components/MenuClient";

export const revalidate = 600;

export const metadata: Metadata = {
  title: "Меню",
  description: "Меню домашней пекарни: хлеб, круассаны, пироги, торты и десерты ручной работы.",
};

export default async function MenuPage() {
  const menu = await getMenu();
  return <MenuClient menu={menu} />;
}
