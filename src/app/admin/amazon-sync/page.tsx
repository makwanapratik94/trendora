"use client";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

type Log = { id:number; status:string; scanned_count:number; updated_count:number; failed_count:number; message:string|null; started_at:string };
export default function AmazonSyncPage() {
  const [busy,setBusy] = useState(false);
  const [result,setResult] = useState<{status:string;scanned:number;updated:number;failed:number;message:string}|null>(null);
  const [logs,setLogs] = useState<Log[]>([]);
  const [error,setError] = useState("");
  async function load() {
    const supabase = createClient();
    const {data,error} = await supabase.from("amazon_sync_logs").select("*").order("started_at",{ascending:false}).limit(10);
    if (error) setError(error.message); else setLogs((data||[]) as Log[]);
  }
  useEffect(()=>{ void load(); },[]);
  async function sync() {
    setBusy(true); setError(""); setResult(null);
    try {
      const response = await fetch("/api/admin/amazon-sync",{method:"POST"});
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Sync failed");
      setResult(data); await load();
    } catch(e) { setError(e instanceof Error ? e.message : "Unable to sync products."); }
    finally { setBusy(false); }
  }
  return <main className="space-y-6">
    <div><p className="text-sm font-semibold text-[#789080]">CATALOG AUTOMATION</p><h1 className="mt-1 text-3xl font-bold">Amazon Price Sync</h1><p className="mt-2 text-sm text-[#65736a]">Refresh published product prices using Amazon Product Advertising API 5.0.</p></div>
    <section className="rounded-2xl border border-[#e5ebe5] bg-white p-6">
      <h2 className="text-lg font-semibold">Manual price update</h2>
      <p className="mt-2 text-sm text-[#65736a]">Only products with a valid 10-character ASIN in the SKU field are checked. Up to 200 products are scanned per run, in batches of 10.</p>
      <button disabled={busy} onClick={sync} className="mt-5 rounded-xl bg-[#173f32] px-5 py-3 text-sm font-semibold text-white disabled:opacity-50">{busy?"Syncing prices…":"Start Amazon price sync"}</button>
      {error&&<p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      {result&&<div className="mt-4 rounded-xl bg-[#f2f6f1] p-4 text-sm"><p className="font-semibold">Sync {result.status}</p><p className="mt-1">Scanned: {result.scanned} · Updated: {result.updated} · Failed: {result.failed}</p><p className="mt-1 text-[#65736a]">{result.message}</p></div>}
    </section>
    <section className="rounded-2xl border border-[#e5ebe5] bg-white p-6">
      <h2 className="text-lg font-semibold">Recent sync history</h2>
      <div className="mt-4 overflow-x-auto"><table className="w-full text-left text-sm"><thead><tr className="border-b text-[#65736a]"><th className="py-3">Started</th><th>Status</th><th>Scanned</th><th>Updated</th><th>Failed</th><th>Message</th></tr></thead><tbody>{logs.map(log=><tr key={log.id} className="border-b last:border-0"><td className="py-3 pr-3">{new Date(log.started_at).toLocaleString()}</td><td>{log.status}</td><td>{log.scanned_count}</td><td>{log.updated_count}</td><td>{log.failed_count}</td><td className="max-w-xs truncate">{log.message||"—"}</td></tr>)}</tbody></table>{logs.length===0&&<p className="py-5 text-sm text-[#65736a]">No sync history yet.</p>}</div>
    </section>
    <section className="rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm text-amber-900"><strong>Amazon API requirements:</strong> Active Amazon Associates account and PA-API access are required. Availability, request limits and permitted use depend on Amazon approval and current program terms. This integration does not scrape Amazon pages.</section>
  </main>;
}
