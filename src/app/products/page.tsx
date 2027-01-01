import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { getCatalogProducts } from "@/lib/data/public";
import { ProductCard } from "@/components/product-card";
import { CatalogControls } from "@/components/catalog-controls";
export const metadata: Metadata = { title: "Products", description: "Search and explore curated products from selected marketplaces." };
export default async function ProductsPage({ searchParams }: { searchParams: Promise<{ q?: string; category?: string; brand?: string; sort?: string }> }) {
  const params = await searchParams; const s = await createClient();
  const [{ data: categories }, { data: brands }, products] = await Promise.all([
    s.from("categories").select("name,slug").eq("is_active", true).order("sort_order"),
    s.from("brands").select("name,slug").eq("is_active", true).order("name"),
    getCatalogProducts(params),
  ]);
  return <main className="mx-auto min-h-[65vh] max-w-7xl px-5 py-14 md:px-8 md:py-20"><p className="text-xs font-bold uppercase tracking-[.18em] text-[#6c8474]">The collection</p><h1 className="mt-3 text-4xl font-semibold tracking-[-.05em] md:text-6xl">Explore products</h1><p className="mt-4 max-w-2xl text-[#68736d]">Find your next favourite with search, categories, brands and price sorting.</p><CatalogControls q={params.q} sort={params.sort} category={params.category} brand={params.brand} categories={categories ?? []} brands={brands ?? []}/><p className="mt-8 text-sm text-[#68736d]">{products.length} product{products.length===1?"":"s"} found</p><div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{products.map(p=><ProductCard key={p.id} product={p}/>)}</div>{!products.length&&<p className="mt-8 rounded-2xl bg-white p-8 text-sm text-[#68736d]">No matching products. Try another search or clear the filters.</p>}</main>;
}
