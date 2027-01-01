import type { ReactNode } from "react";
import { AdminNav } from "@/components/admin/admin-nav";
import { createClient } from "@/lib/supabase/server";
export default async function AdminLayout({children}:{children:ReactNode}){
 const supabase=await createClient();const {data:{user}}=await supabase.auth.getUser();
 if(!user)return <>{children}</>;
 return <div className="mx-auto flex max-w-7xl flex-col gap-6 px-5 py-8 md:px-8 lg:flex-row"><AdminNav/><section className="min-w-0 flex-1">{children}</section></div>;
}
