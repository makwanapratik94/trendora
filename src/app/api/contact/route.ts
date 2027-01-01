import { NextRequest,NextResponse } from "next/server";
import { createClient as createAdmin } from "@supabase/supabase-js";
export async function POST(req:NextRequest){
 try {const b=await req.json(); if(String(b.website||"")) return NextResponse.json({ok:true});
 const name=String(b.name||"").trim(),email=String(b.email||"").trim().toLowerCase(),subject=String(b.subject||"").trim(),message=String(b.message||"").trim();
 if(name.length<2||name.length>120||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||email.length>191||subject.length<3||subject.length>191||message.length<10||message.length>5000) return NextResponse.json({error:"Please check the form fields and try again."},{status:400});
 const url=process.env.NEXT_PUBLIC_SUPABASE_URL,key=process.env.SUPABASE_SERVICE_ROLE_KEY;if(!url||!key)return NextResponse.json({error:"Contact form is temporarily unavailable."},{status:503});
 const db=createAdmin(url,key,{auth:{autoRefreshToken:false,persistSession:false}});const {error}=await db.from("contact_messages").insert({name,email,phone:String(b.phone||"").slice(0,30)||null,subject,message,status:"new"});if(error)throw error;
 return NextResponse.json({ok:true});}catch{return NextResponse.json({error:"Unable to send your message right now."},{status:500});}
}
