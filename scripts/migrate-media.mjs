import dotenv from "dotenv";
dotenv.config({ path: ".env.local" });
import fs from "node:fs/promises";
import path from "node:path";
import { createClient } from "@supabase/supabase-js";
const root=process.argv[2];if(!root)throw new Error('Usage: npm run migrate:media -- "C:/path/to/ci4/writable/uploads"');
for(const key of ["NEXT_PUBLIC_SUPABASE_URL","SUPABASE_SERVICE_ROLE_KEY"])if(!process.env[key])throw new Error(`Missing ${key}`);
const supabase=createClient(process.env.NEXT_PUBLIC_SUPABASE_URL,process.env.SUPABASE_SERVICE_ROLE_KEY,{auth:{persistSession:false}});
const mime={".jpg":"image/jpeg",".jpeg":"image/jpeg",".png":"image/png",".webp":"image/webp",".gif":"image/gif",".svg":"image/svg+xml",".avif":"image/avif"};
async function walk(dir){for(const entry of await fs.readdir(dir,{withFileTypes:true})){const full=path.join(dir,entry.name);if(entry.isDirectory())await walk(full);else if(entry.isFile()&&!entry.name.startsWith("." )&&entry.name!=="index.html"){const rel=path.relative(root,full).split(path.sep).join("/");const body=await fs.readFile(full);const {error}=await supabase.storage.from("site-media").upload(rel,body,{contentType:mime[path.extname(full).toLowerCase()]||"application/octet-stream",upsert:true,cacheControl:"31536000"});if(error)throw new Error(`${rel}: ${error.message}`);console.log(`uploaded ${rel}`);}}}
await walk(path.resolve(root));console.log("Media upload complete.");
