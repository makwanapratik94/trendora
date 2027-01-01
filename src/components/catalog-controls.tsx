import Link from "next/link";
export function CatalogControls({ q = "", sort = "newest", categories = [], brands = [], category = "", brand = "" }: { q?: string; sort?: string; categories?: {name:string;slug:string}[]; brands?: {name:string;slug:string}[]; category?: string; brand?: string }) {
  return <form action="/products" className="mt-8 grid gap-3 rounded-2xl border border-[#e7ebe6] bg-white p-4 sm:grid-cols-2 lg:grid-cols-4">
    <input name="q" defaultValue={q} placeholder="Search products…" className="rounded-xl border border-[#e1e7df] px-4 py-3 text-sm outline-none focus:border-[#6b8375]" />
    <select name="category" defaultValue={category} className="rounded-xl border border-[#e1e7df] px-4 py-3 text-sm"><option value="">All categories</option>{categories.map(x=><option key={x.slug} value={x.slug}>{x.name}</option>)}</select>
    <select name="brand" defaultValue={brand} className="rounded-xl border border-[#e1e7df] px-4 py-3 text-sm"><option value="">All brands</option>{brands.map(x=><option key={x.slug} value={x.slug}>{x.name}</option>)}</select>
    <select name="sort" defaultValue={sort} className="rounded-xl border border-[#e1e7df] px-4 py-3 text-sm"><option value="newest">Newest</option><option value="price_asc">Price: low to high</option><option value="price_desc">Price: high to low</option><option value="discount">Biggest discount</option></select>
    <button className="rounded-xl bg-[#173f32] px-5 py-3 text-sm font-bold text-white sm:col-span-2 lg:col-span-4">Apply filters</button>
    {(q || category || brand || sort !== "newest") && <Link href="/products" className="text-center text-xs font-semibold text-[#6b8375] sm:col-span-2 lg:col-span-4">Clear filters</Link>}
  </form>;
}
