import type { MetadataRoute } from "next";
import { createClient } from "@/lib/supabase/server";
export default async function sitemap():Promise<MetadataRoute.Sitemap>{const base=process.env.NEXT_PUBLIC_SITE_URL||"https://affilionest.com";const supabase=await createClient();const {data}=await supabase.from("products").select("slug,updated_at").eq("status","published");return [{url:base,lastModified:new Date()},{url:`${base}/products`,lastModified:new Date()},...(data??[]).map(p=>({url:`${base}/product/${p.slug}`,lastModified:p.updated_at?new Date(p.updated_at):new Date()}))];}
