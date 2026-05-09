import { NextRequest, NextResponse } from "next/server";
import { searchMenu } from "@/lib/menu";
import { searchQuerySchema } from "@/lib/validation";

export const revalidate = 60;

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const parsed = searchQuerySchema.safeParse({ q: searchParams.get("q") ?? "" });
  if (!parsed.success) {
    return NextResponse.json({ ok: false, error: "Invalid query" }, { status: 400 });
  }
  const items = await searchMenu(parsed.data.q);
  return NextResponse.json(
    { ok: true, items },
    { headers: { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=120" } },
  );
}
