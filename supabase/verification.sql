-- Compare these counts with SELECT COUNT(*) from the source MySQL database.
select 'categories' as table_name, count(*) as rows from public.categories
union all select 'brands', count(*) from public.brands
union all select 'marketplaces', count(*) from public.marketplaces
union all select 'banners', count(*) from public.banners
union all select 'products', count(*) from public.products
union all select 'product_images', count(*) from public.product_images
union all select 'product_variations', count(*) from public.product_variations
union all select 'guides', count(*) from public.guides
union all select 'guide_products', count(*) from public.guide_products
union all select 'sales', count(*) from public.sales
union all select 'sale_products', count(*) from public.sale_products
union all select 'contact_messages', count(*) from public.contact_messages
union all select 'website_settings', count(*) from public.website_settings
union all select 'legacy_admins', count(*) from public.legacy_admins
order by table_name;

-- Reset identity sequences after importing explicit source IDs.
do $$
declare t text; seq text;
begin
  foreach t in array array['categories','brands','marketplaces','banners','products','product_images','product_variations','guides','guide_products','sales','sale_products','contact_messages','website_settings','affiliate_clicks'] loop
    seq := pg_get_serial_sequence('public.'||t,'id');
    if seq is not null then execute format('select setval(%L, coalesce((select max(id) from public.%I),0)+1, false)',seq,t); end if;
  end loop;
end $$;
