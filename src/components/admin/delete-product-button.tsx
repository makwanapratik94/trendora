"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
export function DeleteProductButton({id,name}:{id:number;name:string}){const [busy,setBusy]=useState(false);const router=useRouter();async function remove(){if(!window.confirm(`Delete “${name}”? This cannot be undone.`))return;setBusy(true);const supabase=createClient();const {error}=await supabase.from("products").delete().eq("id",id);if(error){window.alert(error.message);setBusy(false);return;}router.refresh();}return <button type="button" disabled={busy} onClick={remove} className="text-xs font-semibold text-red-700 hover:underline disabled:opacity-50">{busy?"Deleting…":"Delete"}</button>}
