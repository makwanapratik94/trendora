import Link from "next/link";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth/require-admin";
import { createClient } from "@/lib/supabase/server";
export const metadata = { title: "Admin Dashboard" };
export default async function AdminPage() {
  await requireAdmin();
  const supabase = await createClient();
  const [products, categories, contacts, clicks] = await Promise.all([
    supabase.from("products").select("id", { count: "exact", head: true }),
    supabase.from("categories").select("id", { count: "exact", head: true }),
    supabase.from("contact_messages").select("id", { count: "exact", head: true }),
    supabase.from("affiliate_clicks").select("id", { count: "exact", head: true }),
  ]);
  const stats = [{label:"Products",value:products.count??0},{label:"Categories",value:categories.count??0},{label:"Messages",value:contacts.count??0},{label:"Tracked clicks",value:clicks.count??0}];
  return <main className="mx-auto min-h-[70vh] max-w-7xl px-5 py-12 md:px-8"><div className="flex flex-wrap items-end justify-between gap-4"><div><p className="text-xs font-bold uppercase tracking-[.18em] text-[#6c8474]">Control centre</p><h1 className="mt-2 text-4xl font-semibold tracking-[-.05em]">Dashboard</h1></div><Link href="/" className="rounded-full border border-[#d9e0d8] bg-white px-5 py-3 text-sm font-semibold">View storefront</Link></div><div className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{stats.map(s=><div key={s.label} className="rounded-2xl border border-[#e7ebe6] bg-white p-6"><p className="text-sm text-[#68736d]">{s.label}</p><p className="mt-3 text-4xl font-semibold">{s.value}</p></div>)}</div><div className="mt-8 rounded-2xl border border-[#e7ebe6] bg-white p-6"><h2 className="text-lg font-semibold">Migration foundation</h2><p className="mt-2 text-sm leading-6 text-[#68736d]">Authentication and role checks are active. Implement each CRUD screen against the imported schema before switching production traffic.</p></div></main>;
}
