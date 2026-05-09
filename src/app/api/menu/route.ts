import { NextResponse } from "next/server";
import { getMenu } from "@/lib/menu";

export const revalidate = 600;

export async function GET() {
  const menu = await getMenu();
  return NextResponse.json(menu, {
    headers: {
      "Cache-Control": "public, s-maxage=600, stale-while-revalidate=300",
    },
  });
}
