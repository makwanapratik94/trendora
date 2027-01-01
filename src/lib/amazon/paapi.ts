import { createHash, createHmac } from "node:crypto";

type AmazonItem = {
  asin?: string;
  detailPageURL?: string;
  itemInfo?: { title?: { displayValue?: string } };
  images?: { primary?: { large?: { url?: string } } };
  offers?: { listings?: Array<{ price?: { amount?: number; currency?: string }; savingBasis?: { amount?: number } }> };
};

const required = ["AMAZON_PAAPI_ACCESS_KEY","AMAZON_PAAPI_SECRET_KEY","AMAZON_PARTNER_TAG","AMAZON_MARKETPLACE_ID","AMAZON_PAAPI_HOST","AMAZON_PAAPI_REGION"] as const;
export function amazonConfigReady() {
  return required.every((key) => Boolean(process.env[key]));
}

function hmac(key: Buffer | string, value: string) {
  return createHmac("sha256", key).update(value, "utf8").digest();
}
function sha256(value: string) {
  return createHash("sha256").update(value, "utf8").digest("hex");
}
function signingKey(secret: string, date: string, region: string, service: string) {
  const dateKey = hmac("AWS4" + secret, date);
  const regionKey = hmac(dateKey, region);
  const serviceKey = hmac(regionKey, service);
  return hmac(serviceKey, "aws4_request");
}

/** Calls Amazon Product Advertising API 5.0 GetItems using AWS Signature V4. */
export async function getAmazonItems(asins: string[]) {
  if (!amazonConfigReady()) throw new Error("Amazon PA-API environment variables are incomplete.");
  if (!asins.length || asins.length > 10) throw new Error("GetItems accepts 1 to 10 ASINs per request.");
  const access = process.env.AMAZON_PAAPI_ACCESS_KEY!;
  const secret = process.env.AMAZON_PAAPI_SECRET_KEY!;
  const host = process.env.AMAZON_PAAPI_HOST!.replace(/^https?:\/\//, "").replace(/\/$/, "");
  const region = process.env.AMAZON_PAAPI_REGION!;
  const marketplace = process.env.AMAZON_MARKETPLACE_ID!;
  const partnerTag = process.env.AMAZON_PARTNER_TAG!;
  const target = "com.amazon.paapi5.v1.ProductAdvertisingAPIv1.GetItems";
  const payload = JSON.stringify({
    ItemIds: asins,
    Resources: ["ItemInfo.Title","Images.Primary.Large","Offers.Listings.Price","Offers.Listings.SavingBasis"],
    PartnerTag: partnerTag,
    PartnerType: "Associates",
    Marketplace: marketplace
  });
  const now = new Date();
  const amzDate = now.toISOString().replace(/[:-]|\.\d{3}/g, "");
  const date = amzDate.slice(0,8);
  const service = "ProductAdvertisingAPI";
  const canonicalHeaders = `content-encoding:amz-1.0\ncontent-type:application/json; charset=utf-8\nhost:${host}\nx-amz-date:${amzDate}\nx-amz-target:${target}\n`;
  const signedHeaders = "content-encoding;content-type;host;x-amz-date;x-amz-target";
  const canonicalRequest = ["POST","/paapi5/getitems","",canonicalHeaders,signedHeaders,sha256(payload)].join("\n");
  const scope = `${date}/${region}/${service}/aws4_request`;
  const stringToSign = ["AWS4-HMAC-SHA256",amzDate,scope,sha256(canonicalRequest)].join("\n");
  const signature = createHmac("sha256", signingKey(secret,date,region,service)).update(stringToSign).digest("hex");
  const authorization = `AWS4-HMAC-SHA256 Credential=${access}/${scope}, SignedHeaders=${signedHeaders}, Signature=${signature}`;
  const response = await fetch(`https://${host}/paapi5/getitems`, {
    method: "POST",
    headers: {
      "content-encoding":"amz-1.0",
      "content-type":"application/json; charset=utf-8",
      "host":host,
      "x-amz-date":amzDate,
      "x-amz-target":target,
      "authorization":authorization
    },
    body: payload,
    cache: "no-store"
  });
  const body = await response.json().catch(() => ({}));
  if (!response.ok) {
    const detail = body?.Errors?.[0]?.Message || body?.message || `Amazon PA-API returned HTTP ${response.status}`;
    throw new Error(detail);
  }
  return (body?.ItemsResult?.Items || []) as AmazonItem[];
}
