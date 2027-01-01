import { NextRequest, NextResponse } from "next/server";
import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";
export async function GET(request: NextRequest) {
  const raw = request.nextUrl.searchParams.get("product");
  if (!raw || !/^\d+$/.test(raw)) return NextResponse.redirect(new URL("/products", request.url));
  const supabase = await createClient();
  const { data: product } = await supabase.from("products").select("id,affiliate_url,marketplace_id").eq("id", Number(raw)).eq("status", "published").maybeSingle();
  if (!product) return NextResponse.redirect(new URL("/products", request.url));
  let destination: URL;
  try { destination = new URL(product.affiliate_url); if (!(["https:", "http:"].includes(destination.protocol))) throw new Error("Invalid protocol"); }
  catch { return NextResponse.redirect(new URL("/products", request.url)); }
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (url && key) {
    const admin = createSupabaseClient(url, key, { auth: { autoRefreshToken: false, persistSession: false } });
    const referrer = request.headers.get("referer")?.slice(0, 1000) ?? null;
    const country = request.headers.get("x-vercel-ip-country")?.slice(0, 5) ?? null;
    await admin.from("affiliate_clicks").insert({ product_id: product.id, marketplace_id: product.marketplace_id, country_code: country, referrer });
  }
  return NextResponse.redirect(destination, 302);
}
