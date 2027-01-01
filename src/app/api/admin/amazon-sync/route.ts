import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getAmazonItems } from "@/lib/amazon/paapi";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { data: profile } = await supabase.from("profiles").select("role,is_active").eq("id", user.id).maybeSingle();
  if (!profile || profile.role !== "admin" || !profile.is_active) {
    return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  }

  const started = new Date().toISOString();
  const { data: log } = await supabase.from("amazon_sync_logs").insert({
    status: "partial", message: "Sync started", started_at: started
  }).select("id").single();

  try {
    const { data: products, error } = await supabase.from("products")
      .select("id,name,sku,current_price,original_price,marketplace_id")
      .eq("status", "published").not("sku", "is", null).limit(200);
    if (error) throw error;
    const rows = (products || []).filter(p => /^[A-Z0-9]{10}$/i.test(String(p.sku || "").trim()));
    let updated = 0;
    let failed = Math.max(0, (products || []).length - rows.length);
    const errors: string[] = [];

    for (let i = 0; i < rows.length; i += 10) {
      const batch = rows.slice(i, i + 10);
      try {
        const items = await getAmazonItems(batch.map(p => String(p.sku).trim().toUpperCase()));
        const byAsin = new Map(items.map(item => [item.asin, item]));
        for (const product of batch) {
          const item = byAsin.get(String(product.sku).trim().toUpperCase());
          const listing = item?.offers?.listings?.[0];
          const price = listing?.price?.amount;
          if (!item || typeof price !== "number" || !Number.isFinite(price)) {
            failed++; errors.push(`${product.sku}: price not returned`); continue;
          }
          const original = listing?.savingBasis?.amount ?? null;
          const discount = original && original > price ? Number((((original-price)/original)*100).toFixed(2)) : 0;
          const { error: updateError } = await supabase.from("products").update({
            current_price: price,
            original_price: original && original > price ? original : null,
            discount_percentage: discount,
            updated_at: new Date().toISOString()
          }).eq("id", product.id);
          if (updateError) { failed++; errors.push(`${product.sku}: database update failed`); continue; }
          await supabase.from("product_price_history").insert({
            product_id: product.id, marketplace_id: product.marketplace_id,
            price, original_price: original, currency_code: listing?.price?.currency || null,
            source: "amazon_paapi"
          });
          updated++;
        }
      } catch (e) {
        failed += batch.length;
        errors.push(e instanceof Error ? e.message : "Amazon batch request failed");
      }
    }

    const status = failed === 0 ? "success" : updated > 0 ? "partial" : "failed";
    const message = errors.slice(0, 8).join("; ") || "Price sync completed.";
    if (log?.id) await supabase.from("amazon_sync_logs").update({
      status, scanned_count: rows.length, updated_count: updated, failed_count: failed,
      message, completed_at: new Date().toISOString()
    }).eq("id", log.id);
    return NextResponse.json({ status, scanned: rows.length, updated, failed, message });
  } catch (e) {
    const message = e instanceof Error ? e.message : "Price sync failed.";
    if (log?.id) await supabase.from("amazon_sync_logs").update({
      status: "failed", message, completed_at: new Date().toISOString()
    }).eq("id", log.id);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
