import { createClient } from "@/lib/supabase/server";
import { productImageUrl } from "@/lib/data/products";

export async function getPublicHomeData() {
  const s = await createClient();
  const [banners, categories, brands, guides, sales] = await Promise.all([
    s.from("banners").select("id,title,description,image,button_text,button_url").eq("is_active", true).order("display_order").limit(5),
    s.from("categories").select("id,name,slug,image,description").eq("is_active", true).eq("is_featured", true).order("sort_order").limit(12),
    s.from("brands").select("id,name,slug,logo").eq("is_active", true).order("name").limit(12),
    s.from("guides").select("id,title,slug,excerpt,cover_image,reading_time_minutes").eq("status", "published").eq("is_featured", true).order("published_at", { ascending: false }).limit(3),
    s.from("sales").select("id,title,slug,badge_text,description,banner_image").eq("status", "published").eq("is_featured", true).order("sort_order").limit(3),
  ]);
  return { banners: banners.data ?? [], categories: categories.data ?? [], brands: brands.data ?? [], guides: guides.data ?? [], sales: sales.data ?? [] };
}

export async function getCatalogProducts(filters: { q?: string; category?: string; brand?: string; sort?: string; page?: number }) {
  const s = await createClient();
  let query = s.from("products").select("id,name,slug,short_description,main_image,current_price,original_price,discount_percentage,affiliate_url,category_id,brand_id,marketplace_id,marketplaces(name,currency_symbol)").eq("status", "published");
  if (filters.q?.trim()) query = query.ilike("name", `%${filters.q.trim().replace(/[%_,]/g, " ")}%`);
  if (filters.category) {
    const { data: cat } = await s.from("categories").select("id").eq("slug", filters.category).eq("is_active", true).maybeSingle();
    if (!cat) return [];
    query = query.eq("category_id", cat.id);
  }
  if (filters.brand) {
    const { data: brand } = await s.from("brands").select("id").eq("slug", filters.brand).eq("is_active", true).maybeSingle();
    if (!brand) return [];
    query = query.eq("brand_id", brand.id);
  }
  if (filters.sort === "price_asc") query = query.order("current_price", { ascending: true });
  else if (filters.sort === "price_desc") query = query.order("current_price", { ascending: false });
  else if (filters.sort === "discount") query = query.order("discount_percentage", { ascending: false });
  else query = query.order("created_at", { ascending: false });
  const page = Math.max(1, Math.min(10000, Number(filters.page) || 1));
  const from = (page - 1) * 24;
  const { data } = await query.range(from, from + 23);
  return (data ?? []) as any[];
}

export async function getPublicImage(path: string | null) { return productImageUrl(path); }
