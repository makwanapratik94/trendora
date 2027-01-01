import dotenv from "dotenv";
dotenv.config({ path: ".env.local" });
import mysql from "mysql2/promise";
import { createClient } from "@supabase/supabase-js";
const required=["NEXT_PUBLIC_SUPABASE_URL","SUPABASE_SERVICE_ROLE_KEY","MYSQL_HOST","MYSQL_DATABASE","MYSQL_USER"];
for(const key of required)if(!process.env[key])throw new Error(`Missing environment variable: ${key}`);
const supabase=createClient(process.env.NEXT_PUBLIC_SUPABASE_URL,process.env.SUPABASE_SERVICE_ROLE_KEY,{auth:{persistSession:false,autoRefreshToken:false}});
const db=await mysql.createConnection({host:process.env.MYSQL_HOST,port:Number(process.env.MYSQL_PORT||3306),database:process.env.MYSQL_DATABASE,user:process.env.MYSQL_USER,password:process.env.MYSQL_PASSWORD||"",charset:"utf8mb4",dateStrings:true});
const order=["categories","brands","marketplaces","banners","products","product_images","product_variations","guides","guide_products","sales","sale_products","contact_messages","website_settings"];
const booleanColumns={
  categories:["is_active","is_featured"], brands:["is_active"], marketplaces:["is_active"], banners:["is_active"],
  products:["has_variations","is_featured"], product_variations:["is_default","is_active"],
  guides:["is_featured"], sales:["is_featured"], contact_messages:["telegram_sent"]
};
async function writeRows(table,rows){
  const columns=booleanColumns[table]||[];
  const normalized=rows.map(row=>{const copy={...row};for(const col of columns)if(copy[col]!==null&&copy[col]!==undefined)copy[col]=Boolean(Number(copy[col]));return copy;});
  for(let i=0;i<normalized.length;i+=200){const batch=normalized.slice(i,i+200);const {error}=await supabase.from(table).upsert(batch,{onConflict:"id"});if(error)throw new Error(`${table} batch ${i}: ${error.message}`);}
}
try{
  for(const table of order){const [rows]=await db.query(`SELECT * FROM \`${table}\``);await writeRows(table,rows);console.log(`${table}: ${rows.length} rows imported`);}
  const [admins]=await db.query("SELECT id,name,email,role,is_active,last_login_at,created_at,updated_at FROM admins");
  const legacy=admins.map(a=>({source_id:a.id,name:a.name,email:a.email,role:a.role,is_active:!!a.is_active,last_login_at:a.last_login_at,created_at:a.created_at,updated_at:a.updated_at,password_reset_required:true}));
  for(let i=0;i<legacy.length;i+=200){const {error}=await supabase.from("legacy_admins").upsert(legacy.slice(i,i+200),{onConflict:"source_id"});if(error)throw error;}
  console.log(`legacy_admins: ${legacy.length} rows imported (password hashes intentionally excluded)`);
  console.log("Import complete. Run supabase/verification.sql and compare source/target row counts.");
} finally {await db.end();}
