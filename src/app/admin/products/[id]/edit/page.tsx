import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth/require-admin";
import { createClient } from "@/lib/supabase/server";
import { ProductForm } from "@/components/admin/product-form";
export const metadata={title:"Edit Product | Affilionest Admin"};
export default async function EditProductPage({params}:{params:Promise<{id:string}>}){await requireAdmin();const {id}=await params;const supabase=await createClient();const [p,c,b,m,v]=await Promise.all([supabase.from("products").select("*").eq("id",id).maybeSingle(),supabase.from("categories").select("id,name").order("name"),supabase.from("brands").select("id,name").order("name"),supabase.from("marketplaces").select("id,name").order("name"),supabase.from("product_variations").select("*").eq("product_id",id).order("sort_order")]);if(!p.data)notFound();return <div><Link href="/admin/products" className="text-sm font-semibold text-[#315d49]">← Back to products</Link><h1 className="mt-3 text-4xl font-semibold tracking-[-.05em]">Edit product</h1><p className="mb-7 mt-2 text-sm text-[#68736d]">Update product details, pricing and SEO metadata.</p><ProductForm initial={p.data} categories={c.data??[]} brands={b.data??[]} marketplaces={m.data??[]} variations={v.data??[]}/></div>}
