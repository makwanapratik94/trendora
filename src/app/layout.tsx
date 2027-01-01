import type { Metadata } from "next";
import "./globals.css";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
const siteUrl=process.env.NEXT_PUBLIC_SITE_URL||"https://affilionest.com";
export const metadata: Metadata = {
 metadataBase:new URL(siteUrl), title:{default:"Affilionest — Discover Better Products",template:"%s | Affilionest"},
 description:"Thoughtfully curated products, useful buying guides and marketplace deals.",
 applicationName:"Affilionest", category:"shopping",
 openGraph:{type:"website",siteName:"Affilionest",url:siteUrl,title:"Affilionest — Discover Better Products",description:"Thoughtfully curated products, useful buying guides and marketplace deals."},
 twitter:{card:"summary_large_image",title:"Affilionest — Discover Better Products",description:"Thoughtfully curated products, useful buying guides and marketplace deals."},
};
export default function RootLayout({children}:{children:React.ReactNode}) {const org={"@context":"https://schema.org","@type":"Organization",name:"Affilionest",url:siteUrl};return <html lang="en"><body><script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(org).replace(/</g,"\\u003c")}}/><SiteHeader/>{children}<SiteFooter/></body></html>;}
