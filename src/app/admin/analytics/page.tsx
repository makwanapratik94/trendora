import { requireAdmin } from "@/lib/auth/require-admin";
import { createClient } from "@/lib/supabase/server";
export const metadata={title:"Affiliate Analytics | Admin"};
export default async function AnalyticsPage(){
 await requireAdmin(); const s=await createClient();
 const since=new Date(Date.now()-30*86400000).toISOString();
 const [all,recent,products,markets,countries]=await Promise.all([
  s.from("affiliate_clicks").select("id",{count:"exact",head:true}),
  s.from("affiliate_clicks").select("id",{count:"exact",head:true}).gte("clicked_at",since),
  s.from("affiliate_clicks").select("product_id,products(name,slug)").gte("clicked_at",since).not("product_id","is",null).limit(1000),
  s.from("affiliate_clicks").select("marketplace_id,marketplaces(name)").gte("clicked_at",since).not("marketplace_id","is",null).limit(1000),
  s.from("affiliate_clicks").select("country_code").gte("clicked_at",since).not("country_code","is",null).limit(1000)
 ]);
 const countBy=(rows:any[],key:string,label:(x:any)=>string)=>{const m=new Map<string,number>();rows.forEach(r=>{const k=label(r);m.set(k,(m.get(k)||0)+1)});return [...m].sort((a,b)=>b[1]-a[1]).slice(0,8)};
 const topProducts=countBy(products.data??[],"product_id",r=>r.products?.name||`Product #${r.product_id}`);
 const topMarkets=countBy(markets.data??[],"marketplace_id",r=>r.marketplaces?.name||`Marketplace #${r.marketplace_id}`);
 const topCountries=countBy(countries.data??[],"country_code",r=>r.country_code||"Unknown");
 const Card=({title,rows}:{title:string;rows:[string,number][]})=><section className="rounded-2xl border border-[#e7ebe6] bg-white p-5"><h2 className="font-semibold">{title}</h2>{rows.length? <div className="mt-4 space-y-3">{rows.map(([name,n])=><div key={name}><div className="flex justify-between gap-3 text-sm"><span className="truncate">{name}</span><b>{n}</b></div><div className="mt-1 h-2 overflow-hidden rounded-full bg-[#edf0eb]"><div className="h-full rounded-full bg-[#315d49]" style={{width:`${Math.max(5,n/Math.max(...rows.map(x=>x[1]))*100)}%`}}/></div></div>)}</div>:<p className="mt-4 text-sm text-[#68736d]">No click data yet.</p>}</section>;
 return <main><p className="text-xs font-bold uppercase tracking-[.18em] text-[#789080]">Performance</p><h1 className="mt-2 text-4xl font-semibold tracking-[-.05em]">Affiliate analytics</h1><p className="mt-2 text-sm text-[#68736d]">Click activity only — these numbers are not confirmed orders or commissions.</p><div className="mt-7 grid gap-4 sm:grid-cols-2"><div className="rounded-2xl border border-[#e7ebe6] bg-white p-5"><p className="text-sm text-[#68736d]">All-time outbound clicks</p><p className="mt-2 text-4xl font-semibold">{(all.count??0).toLocaleString()}</p></div><div className="rounded-2xl border border-[#e7ebe6] bg-white p-5"><p className="text-sm text-[#68736d]">Last 30 days</p><p className="mt-2 text-4xl font-semibold">{(recent.count??0).toLocaleString()}</p></div></div><div className="mt-5 grid gap-5 xl:grid-cols-3"><Card title="Top products · 30 days" rows={topProducts}/><Card title="Top marketplaces · 30 days" rows={topMarkets}/><Card title="Visitor countries · 30 days" rows={topCountries}/></div></main>
}
