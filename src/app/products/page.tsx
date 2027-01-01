import type { Metadata } from "next";
import { getProducts } from "@/lib/data/products";
import { ProductCard } from "@/components/product-card";
export const metadata: Metadata = { title: "Products", description: "Browse curated products from selected marketplaces." };
export default async function ProductsPage() {
  const products = await getProducts();
  return <main className="mx-auto min-h-[65vh] max-w-7xl px-5 py-14 md:px-8 md:py-20"><p className="text-xs font-bold uppercase tracking-[.18em] text-[#6c8474]">The collection</p><h1 className="mt-3 text-4xl font-semibold tracking-[-.05em] md:text-6xl">Explore products</h1><p className="mt-4 max-w-2xl text-[#68736d]">A considered selection of useful finds across categories and marketplaces.</p><div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{products.map(p=><ProductCard key={p.id} product={p}/>)}</div>{!products.length&&<p className="mt-10 rounded-2xl bg-white p-8 text-sm text-[#68736d]">No published products found. Complete the database import and publish products in the admin panel.</p>}</main>;
}
