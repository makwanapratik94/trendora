# Affilionest — CI4 to Next.js + Supabase migration kit

This is the first implementation package for migrating the supplied CodeIgniter 4 + MySQL project to Next.js + Supabase. It includes a premium storefront starter, protected admin route foundation, PostgreSQL schema, data importer, media uploader, and cutover checklist.

## What is included

- `src/`: Next.js App Router starter (storefront, products listing, admin shell).
- `supabase/migrations/0001_initial_schema.sql`: PostgreSQL schema preserving the supplied CI4 tables, relationships and indexes, plus admin profiles and click analytics.
- `scripts/import-mysql.mjs`: imports records from the existing MySQL database into Supabase in dependency order. It deliberately excludes the CI4 `migrations` bookkeeping table and moves admin identity metadata to `legacy_admins` without copying old password hashes.
- `scripts/migrate-media.mjs`: uploads the CI4 `writable/uploads` folder into the Supabase `site-media` bucket while preserving relative paths.
- `scripts/bootstrap-admin.mjs`: creates the first Supabase Auth user and assigns the `admin` role using the server-only service key.
- `supabase/verification.sql`: post-import row counts and identity-sequence reset.

## Important scope note

This is a migration foundation, not a claim that every CI4 screen and workflow has already been ported. The supplied source contains public catalog, guides, sales, contact forms, SEO endpoints, admin CRUD, CSV import, image management and Telegram notifications. These should be implemented and tested module-by-module against the original CI4 behavior before production cutover.

## 1. Requirements

- Node.js 20.9+ (use a currently supported LTS release)
- A new Supabase project
- A Vercel account for deployment
- A temporary reachable MySQL database containing the supplied `affilionest.sql` import

## 2. Create the Next.js app

This folder is already a Next.js starter. Install dependencies:

```bash
npm install
cp .env.example .env.local
npm run dev
```

## 3. Create Supabase schema

1. Open Supabase Dashboard → SQL Editor.
2. Run `supabase/migrations/0001_initial_schema.sql`.
3. Confirm the `site-media` storage bucket exists (the SQL creates it if permissions allow; otherwise create a **public** bucket named `site-media` in Storage).
4. Run the storage policies section included in the migration.

## 4. Configure environment

Fill `.env.local` with values from Supabase → Project Settings → API and your temporary MySQL source:

```env
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=YOUR_PUBLISHABLE_OR_ANON_KEY
SUPABASE_SERVICE_ROLE_KEY=YOUR_SERVICE_ROLE_KEY

MYSQL_HOST=127.0.0.1
MYSQL_PORT=3306
MYSQL_DATABASE=affilionest
MYSQL_USER=your_mysql_user
MYSQL_PASSWORD=your_mysql_password

ADMIN_EMAIL=you@example.com
ADMIN_PASSWORD=use-a-new-long-unique-password
```

Never add `.env.local` to Git. `SUPABASE_SERVICE_ROLE_KEY` and MySQL credentials must only be used by scripts/server code and must never have a `NEXT_PUBLIC_` prefix.

## 5. Import existing data

First import the supplied `affilionest.sql` into a temporary MySQL 8 database (local Docker/Laragon is fine). Then:

```bash
npm run migrate:data
```

The importer reads the source database and writes to Supabase. It preserves primary IDs and imports in foreign-key dependency order. It does not import the internal CI4 `migrations` table. Admin rows are copied to `legacy_admins` as metadata only; old password hashes are intentionally not migrated. Create a new Supabase Auth admin account with:

```bash
npm run admin:create
```

Use a new password. The script will create the Auth account and its `profiles` row.

## 6. Upload existing media

The supplied archive has uploaded media in `writable/uploads`. Run:

```bash
npm run migrate:media -- "C:/path/to/old-ci4/writable/uploads"
```

On Windows PowerShell, quote the path. The script preserves paths such as `products/image.jpg`, `categories/category.jpg`, and `sales/banner.jpg`. Public demo assets in the old `public/assets` directory are not part of `writable/uploads`; copy any assets you still use into the new `public/` folder or upload them separately.

The storefront helper resolves stored relative paths through the public `site-media` bucket.

## 7. Verify the import

Run `supabase/verification.sql` in the Supabase SQL Editor. Compare counts against the old MySQL database:

```sql
SELECT 'products' AS table_name, COUNT(*) FROM products
UNION ALL SELECT 'categories', COUNT(*) FROM categories
UNION ALL SELECT 'brands', COUNT(*) FROM brands
UNION ALL SELECT 'marketplaces', COUNT(*) FROM marketplaces
UNION ALL SELECT 'product_images', COUNT(*) FROM product_images
UNION ALL SELECT 'product_variations', COUNT(*) FROM product_variations;
```

Also verify representative product details, affiliate URLs, variation rows, category/brand/marketplace relationships, settings, guides, sales and contact messages. Check image URLs before launch.

## 8. Admin security

- Supabase Auth authenticates admins; `profiles.role` authorizes them.
- RLS is enabled on application tables. Public visitors can read published catalog/content only; authenticated admins can manage data.
- Do not expose the service role key in browser code.
- The old CI4 password hashes are not reused. Rotate any bot/API credentials that appeared in the SQL export; do not move those credentials into public settings.
- Review contact-message personal data and retention before production import.

## 9. Deploy to Vercel

1. Push this folder to a **private** GitHub repository.
2. Import the repository in Vercel.
3. Add the same runtime environment variables (omit MYSQL_* after migration; keep only variables the live app needs).
4. Deploy and test the preview URL.
5. Add the purchased `.com` domain in Vercel → Project → Settings → Domains.
6. Add the exact DNS records Vercel shows at your registrar; wait for verification and HTTPS.
7. Keep CI4 live until all pages, admin actions, imports, media and SEO endpoints pass acceptance testing. Then switch DNS and retain a rollback plan.

## 10. Migration coverage checklist

- [ ] Homepage banners and featured products
- [ ] Product listing, filtering, sorting and pagination
- [ ] Product details and variants
- [ ] Categories and brand pages
- [ ] Marketplace/country/currency display
- [ ] Sales and buying guides
- [ ] Contact form + spam protection + notification provider
- [ ] Admin login, role checks and password reset
- [ ] Product/category/brand/marketplace/banner/sale/guide CRUD
- [ ] CSV import with validation and duplicate affiliate URL checks
- [ ] Image upload/delete and storage policies
- [ ] SEO metadata, canonical URLs, sitemap, robots.txt and ads.txt
- [ ] Affiliate disclosure and legal pages
- [ ] Click analytics (new feature; clicks are not confirmed sales)
- [ ] Backup, monitoring, rate limits and rollback test

## 8. Admin panel — current implementation

The admin area now includes:

- Supabase email/password sign-in at `/admin/login`, with an active `profiles.role = 'admin'` check.
- Protected admin dashboard with product, category, brand, contact-message and affiliate-click counts, plus recent products.
- Product listing at `/admin/products` with edit and delete actions.
- Product create/edit forms at `/admin/products/new` and `/admin/products/[id]/edit`, including name, slug, SKU, descriptions, category, brand, marketplace, affiliate URL, pricing, featured/publish status and SEO fields.
- Category overview at `/admin/categories`.
- Admin navigation and sign-out.

### First admin login

If you have not already created the new Supabase Auth administrator, set `ADMIN_EMAIL` and `ADMIN_PASSWORD` in `.env.local`, then run:

```bash
npm run admin:create
```

Open `http://localhost:3000/admin/login` and sign in with those new credentials. Do not use the old CI4 admin password; the legacy password hashes were deliberately not migrated.

### Media migration (still required)

The product form currently accepts the existing relative image path or a full image URL. To make old product/category images resolve from the new site, migrate the CI4 upload folder:

```bash
npm run migrate:media -- "C:/path/to/ci4/writable/uploads"
```

Keep the `site-media` bucket public-read as configured by the SQL, and never expose the service-role key in browser code. A direct image picker/upload control is a separate follow-up; the current form stores the path/URL only.

### Validation status

The source files and migration scripts have been reviewed, but this package has not been built against your local environment or connected to your Supabase project from this workspace. Run `npm install` and `npm run build` locally, then test login, create/edit/delete, RLS permissions and storefront visibility before using it in production. If TypeScript or runtime errors appear, share the exact terminal output so the next patch can target your installed Next.js/Supabase versions.

## Admin Panel Phase 2 additions

- `/admin/categories`: create, edit, delete, active/featured flags, sort order and category SEO fields.
- `/admin/brands`: create, edit, delete and active visibility for brands.
- `/admin/media`: recursive media library browser for the `site-media` bucket, upload, copy public URL and delete.
- Product create/edit form now supports direct main-image upload to `site-media/products/` as well as entering an existing path or URL.
- Category and brand image/logo uploads go to `site-media/categories/` and `site-media/brands/`.

Uploads are performed with the signed-in Supabase browser client and depend on the `site-media` bucket and admin-only Storage policies created by the original schema. Supported upload size in these forms is 5 MB. Existing CI4 image paths remain valid after the media migration script uploads the same relative paths into `site-media`.

## Phase 3 — commerce operations

Phase 3 adds the following admin modules:

- **Marketplaces** (`/admin/marketplaces`): create, edit, activate/deactivate and delete marketplace records, including country/currency metadata, logo URL, website URL and badge colour.
- **Banners** (`/admin/banners`): manage promotional banner copy, image path/URL, CTA text/URL, display order and active state.
- **Product variations**: edit an existing product to add, update or delete variations with independent SKU, pricing, discount, affiliate URL, image path, default and active settings. When a new product is saved, the form opens its edit page so variations can be added.
- **CSV product import** (`/admin/products/import`): bulk insert product rows using existing category, brand and marketplace names or slugs.

### CSV format

Use a UTF-8 comma-separated file with this header row:

```csv
name,slug,sku,category,brand,marketplace,current_price,original_price,discount_percentage,affiliate_url,main_image,short_description,full_description,status,is_featured
```

`name`, `category` (or `category_slug`), `marketplace` (or `marketplace_slug`) and `affiliate_url` are required. Category, brand and marketplace must already exist. `status` accepts `published` or `draft`; `is_featured` accepts `true` or `false`. CSV import inserts new rows; it does not update existing products. Duplicate slugs will be rejected by the database.

### Phase 3 notes

All admin writes use the existing Supabase authenticated client and the `admin_manage_all` RLS policy from the initial schema. Make sure the signed-in account has an active `profiles` row with role `admin`. CSV import currently inserts rows in one request; for very large files, split the CSV into smaller batches (for example 100–200 rows) to avoid request limits. Banner and marketplace image/logo fields accept a public URL or a path in the `site-media` bucket.

## Phase 4 admin modules

Phase 4 adds four admin areas using the existing Supabase tables and policies:

- `/admin/sales`: create, edit, publish/draft and delete marketplace sales/deals, with date range, badge, discount label, banner image, affiliate URL, SEO fields and featured flag.
- `/admin/guides`: create, edit, publish/draft and delete guides/articles, with category, author, excerpt, content, cover image, reading time and SEO fields.
- `/admin/contacts`: view contact enquiries and toggle their status between `new` and `read`. The current schema intentionally grants admins read/update only; no delete control is provided.
- `/admin/settings`: add, update and delete key/value website settings grouped by setting group.

No new SQL migration is required for Phase 4 because the existing initial schema already defines `sales`, `guides`, `contact_messages` and `website_settings`, including admin RLS policies. Contact form submissions should continue to use a validated, rate-limited server-side route handler with a service-role key; never expose that key in browser code.

## Phase 5 — Public storefront

Phase 5 connects the public-facing site to the existing Supabase catalog:

- Homepage reads active banners, featured categories/brands, featured products, deals and guides.
- Product catalog supports name search, category and brand filters, and newest/price/discount sorting.
- Dynamic category and brand landing pages.
- Dynamic buying-guide detail pages with SEO metadata.
- Product details include category/brand navigation, gallery images, variations, pricing and affiliate disclosure.
- Sales page only displays published deals within their start/end date window.
- Sitemap includes published products/guides and active categories/brands.
- Affiliate click redirect endpoint records clicks in `affiliate_clicks` when the server-only service role key is configured.

### Optional affiliate click analytics environment variable

Add `SUPABASE_SERVICE_ROLE_KEY` to `.env.local` on the server only to enable click inserts. Never prefix this key with `NEXT_PUBLIC_`, never expose it to browser code, and never commit it. Without this key, affiliate redirect still works but click analytics are not written. The endpoint resolves the destination from a published product row; it does not accept arbitrary redirect URLs from the visitor.

No new SQL migration is required; Phase 5 uses the existing `affiliate_clicks`, `products`, `categories`, `brands`, `banners`, `sales`, `guides`, `product_images`, and `product_variations` tables.

## Phase 6 — SEO, analytics and lead capture

- Admin analytics: `/admin/analytics` reports all-time and 30-day outbound affiliate clicks, top products, marketplaces and visitor countries. Clicks are not orders or confirmed commissions.
- Product catalog uses 24-item page slices with Previous / Next navigation and preserves current filters.
- Added Organization and Product JSON-LD, Open Graph/Twitter defaults and dynamic product/category/brand/guide/sale sitemap entries.
- Contact form posts to `/api/contact` and stores validated messages in `contact_messages`.
- Newsletter form posts to `/api/newsletter`.

### Phase 6 setup

1. Run `supabase/migrations/0002_phase6_newsletter.sql` in the Supabase SQL Editor.
2. Add `SUPABASE_SERVICE_ROLE_KEY` to the server environment (never prefix it with `NEXT_PUBLIC_`, and never commit it). Contact and newsletter server routes require it.
3. Set `NEXT_PUBLIC_SITE_URL=https://affilionest.com` for canonical metadata and sitemap URLs.
4. Deploy, then submit one test contact message and one test newsletter address. Verify both records in Supabase.

The included forms have server-side field validation and a honeypot field. For production traffic, add a persistent rate limiter (e.g. Upstash Redis) and CAPTCHA/Turnstile before public launch; in-memory limits are not reliable on serverless deployments.


## Phase 7 — Amazon PA-API price synchronization

1. Run `supabase/migrations/0003_phase7_price_history.sql` in the Supabase SQL Editor.
2. Add the following **server-only** variables to `.env.local`:

```env
AMAZON_PAAPI_ACCESS_KEY=your_paapi_access_key
AMAZON_PAAPI_SECRET_KEY=your_paapi_secret_key
AMAZON_PARTNER_TAG=your_associates_tracking_id
AMAZON_MARKETPLACE_ID=www.amazon.com
AMAZON_PAAPI_HOST=webservices.amazon.com
AMAZON_PAAPI_REGION=us-east-1
```

Set the host, region, marketplace ID and tracking tag to the exact values issued for your approved Associates marketplace. Do not assume US values for India or another country. Never prefix secrets with `NEXT_PUBLIC_`, commit them, or expose them in browser code.

3. Save each Amazon ASIN in the product `sku` field (10 characters). Products must be `published`.
4. Sign in as an admin and open `/admin/amazon-sync`, then choose **Start Amazon price sync**.
5. Check the result and `product_price_history` table. The integration requests Amazon PA-API GetItems in batches of up to 10 ASINs and records returned prices.

Important: Amazon PA-API access is conditional on Associates account eligibility and current Amazon policies. The app does not scrape Amazon pages. A sync updates prices only when Amazon returns an offer price; missing prices are not guessed. Price history is a record of observed API values, not a guarantee of continuous market history. Automatic scheduling is not enabled by default; configure a protected scheduler/cron after confirming your account's permitted request cadence. Test with a small set of ASINs first.
