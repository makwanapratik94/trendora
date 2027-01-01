import { NextRequest, NextResponse } from "next/server";
import { createClient as createAdmin } from "@supabase/supabase-js";
export async function POST(req:NextRequest){
 try { const body=await req.json(); const email=String(body.email||"").trim().toLowerCase(); const honeypot=String(body.website||"");
  if(honeypot) return NextResponse.json({ok:true});
  if(email.length>254||!/^\S+@\S+\.\S+$/.test(email)) return NextResponse.json({error:"Enter a valid email address."},{status:400});
  const url=process.env.NEXT_PUBLIC_SUPABASE_URL, key=process.env.SUPABASE_SERVICE_ROLE_KEY;
  if(!url||!key) return NextResponse.json({error:"Newsletter is temporarily unavailable."},{status:503});
  const db=createAdmin(url,key,{auth:{autoRefreshToken:false,persistSession:false}});
  const {error}=await db.from("newsletter_subscribers").upsert({email,status:"active",source:"website"},{onConflict:"email"});
  if(error) throw error; return NextResponse.json({ok:true});
 } catch { return NextResponse.json({error:"Unable to subscribe right now. Please try again."},{status:500}); }
}
