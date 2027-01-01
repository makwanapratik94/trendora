import Link from "next/link";
import { ArrowUpRight, BadgeCheck, Globe2, Sparkles } from "lucide-react";
import { getFeaturedProducts } from "@/lib/data/products";
import { ProductCard } from "@/components/product-card";
const categories = ["Electronics", "Home & Living", "Computers", "Toys & Games", "Health & Care"];
export default async function HomePage() {
  const products = await getFeaturedProducts();
  return <main>
    <section className="mx-auto max-w-7xl px-5 pb-16 pt-14 md:px-8 md:pb-24 md:pt-24">
      <div className="grid items-end gap-10 lg:grid-cols-[1.2fr_.8fr]">
        <div><div className="mb-6 inline-flex items-center gap-2 rounded-full border border-[#dfe6dc] bg-white px-4 py-2 text-xs font-semibold uppercase tracking-[.16em] text-[#486052]"><Sparkles size={14}/> Curated finds. Smarter choices.</div>
          <h1 className="max-w-4xl text-5xl font-semibold leading-[1.02] tracking-[-.055em] md:text-7xl">Good products.<br/><span className="text-[#6b8375]">Better discoveries.</span></h1>
          <p className="mt-7 max-w-xl text-lg leading-8 text-[#68736d]">Explore thoughtfully selected products, useful buying guides and standout deals from trusted marketplaces around the world.</p>
          <div className="mt-9 flex flex-wrap gap-3"><Link href="/products" className="inline-flex items-center gap-2 rounded-full bg-[#173f32] px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-[#245744]">Explore products <ArrowUpRight size={17}/></Link><Link href="/guides" className="rounded-full border border-[#d9e0d8] bg-white px-6 py-3.5 text-sm font-semibold">Read buying guides</Link></div>
        </div>
        <div className="relative overflow-hidden rounded-[2rem] bg-[#dce8dc] p-8 md:p-10"><div className="absolute -right-12 -top-16 h-64 w-64 rounded-full bg-[#c7e2a8] blur-2xl"/><div className="relative"><div className="flex items-center justify-between text-xs font-semibold uppercase tracking-[.18em] text-[#486052]"><span>The Affilionest edit</span><Globe2 size={18}/></div><div className="mt-20 max-w-sm"><p className="text-4xl font-semibold leading-tight tracking-[-.04em]">A little less searching. A lot more finding.</p><p className="mt-4 text-sm leading-6 text-[#53685a]">Independent discovery across categories and marketplaces.</p></div><div className="mt-12 flex items-center gap-2 text-sm font-semibold"><BadgeCheck size={17}/> Carefully curated picks</div></div></div>
      </div>
    </section>
    <section className="border-y border-[#e7ebe6] bg-white"><div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-5 py-5 text-sm md:px-8"><span className="font-semibold">Explore by category</span><div className="flex flex-wrap gap-2">{categories.map(c=><Link key={c} href={`/products?category=${encodeURIComponent(c.toLowerCase())}`} className="rounded-full bg-[#f3f5f1] px-4 py-2 text-xs font-medium text-[#526157] hover:bg-[#e8eee5]">{c}</Link>)}</div></div></section>
    <section className="mx-auto max-w-7xl px-5 py-16 md:px-8 md:py-24"><div className="mb-9 flex items-end justify-between gap-4"><div><p className="text-xs font-bold uppercase tracking-[.18em] text-[#6c8474]">Handpicked for you</p><h2 className="mt-3 text-3xl font-semibold tracking-[-.04em] md:text-4xl">Featured discoveries</h2></div><Link href="/products" className="hidden items-center gap-1 text-sm font-semibold md:flex">View all <ArrowUpRight size={16}/></Link></div>
      {products.length ? <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{products.map(p=><ProductCard key={p.id} product={p}/>)}</div> : <div className="rounded-3xl border border-dashed border-[#cfd9ce] bg-white p-12 text-center"><p className="text-lg font-semibold">Your curated collection is on its way.</p><p className="mt-2 text-sm text-[#68736d]">Import your existing product catalog to populate this section.</p></div>}
    </section>
    <section className="mx-auto max-w-7xl px-5 pb-20 md:px-8"><div className="rounded-[2rem] bg-[#173f32] px-8 py-12 text-white md:px-14 md:py-16"><p className="text-xs font-bold uppercase tracking-[.18em] text-[#d5f36a]">Make informed choices</p><div className="mt-4 flex flex-col justify-between gap-8 md:flex-row md:items-end"><h2 className="max-w-2xl text-3xl font-semibold tracking-[-.04em] md:text-5xl">Useful guides for purchases you’ll feel good about.</h2><Link href="/guides" className="inline-flex shrink-0 items-center gap-2 rounded-full bg-[#d5f36a] px-6 py-3.5 text-sm font-bold text-[#173f32]">Explore guides <ArrowUpRight size={17}/></Link></div></div></section>
  </main>;
}
