import Link from "next/link";
import { requireAdmin } from "@/lib/auth/require-admin";
import { createClient } from "@/lib/supabase/server";
import { ProductForm } from "@/components/admin/product-form";
export const metadata={title:"Add Product | Affilionest Admin"};
export default async function NewProductPage(){await requireAdmin();const supabase=await createClient();const [c,b,m]=await Promise.all([supabase.from("categories").select("id,name").eq("is_active",true).order("name"),supabase.from("brands").select("id,name").eq("is_active",true).order("name"),supabase.from("marketplaces").select("id,name").eq("is_active",true).order("name")]);return <div><Link href="/admin/products" className="text-sm font-semibold text-[#315d49]">← Back to products</Link><h1 className="mt-3 text-4xl font-semibold tracking-[-.05em]">Add product</h1><p className="mb-7 mt-2 text-sm text-[#68736d]">Enter product information and publishing details.</p><ProductForm categories={c.data??[]} brands={b.data??[]} marketplaces={m.data??[]}/></div>}
