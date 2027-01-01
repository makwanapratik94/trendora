"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
const items = [{href:"/admin",label:"Overview"},{href:"/admin/analytics",label:"Analytics"},{href:"/admin/amazon-sync",label:"Amazon Price Sync"},{href:"/admin/newsletter",label:"Newsletter"},{href:"/admin/products",label:"Products"},{href:"/admin/categories",label:"Categories"},{href:"/admin/brands",label:"Brands"},{href:"/admin/marketplaces",label:"Marketplaces"},{href:"/admin/banners",label:"Banners"},{href:"/admin/products/import",label:"CSV Import"},{href:"/admin/sales",label:"Sales & Deals"},{href:"/admin/guides",label:"Guides & Articles"},{href:"/admin/contacts",label:"Contact Messages"},{href:"/admin/settings",label:"Website Settings"},{href:"/admin/media",label:"Media Library"}];
export function AdminNav(){
 const path=usePathname(); const router=useRouter();
 async function signOut(){const supabase=createClient();await supabase.auth.signOut();router.replace("/admin/login");router.refresh();}
 return <aside className="flex w-full flex-col gap-6 rounded-3xl border border-[#e7ebe6] bg-white p-5 lg:sticky lg:top-6 lg:w-60 lg:self-start"><div><p className="text-xs font-bold uppercase tracking-[.18em] text-[#789080]">Affilionest</p><p className="mt-1 text-xl font-semibold">Admin Studio</p></div><nav className="flex gap-2 overflow-x-auto lg:flex-col">{items.map(item=><Link key={item.href} href={item.href} className={`whitespace-nowrap rounded-xl px-4 py-3 text-sm font-semibold transition ${path===item.href||item.href!=="/admin"&&path.startsWith(item.href)?"bg-[#173f32] text-white":"text-[#58645d] hover:bg-[#f2f5f0]"}`}>{item.label}</Link>)}</nav><button onClick={signOut} className="rounded-xl border border-[#e7ebe6] px-4 py-3 text-left text-sm font-semibold text-[#58645d] hover:bg-[#f7f8f5]">Sign out</button></aside>
}
