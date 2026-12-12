BEGIN;
CREATE TABLE IF NOT EXISTS store_settings (
 id integer PRIMARY KEY CHECK(id=1), store_name varchar(100) NOT NULL DEFAULT 'BUBBLE', support_email varchar(255) NOT NULL DEFAULT '', support_phone varchar(30) NOT NULL DEFAULT '', currency varchar(3) NOT NULL DEFAULT 'PLN', timezone varchar(50) NOT NULL DEFAULT 'Europe/Warsaw', announcement text NOT NULL DEFAULT '', maintenance_mode boolean NOT NULL DEFAULT false, updated_at timestamptz NOT NULL DEFAULT now()
);
INSERT INTO store_settings (
    id,
    store_name,
    support_email,
    support_phone,
    currency,
    timezone,
    announcement,
    maintenance_mode,
    updated_at
)
VALUES (
    1,
    'BUBBLE',
    '',
    '',
    'PLN',
    'Europe/Warsaw',
    '',
    false,
    NOW()
)
ON CONFLICT (id) DO NOTHING;
ALTER TABLE shipping_options ADD COLUMN IF NOT EXISTS is_active boolean NOT NULL DEFAULT true;
DO $$ BEGIN
 IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname='product_variants_stock_nonnegative' AND conrelid='product_variants'::regclass) THEN
  ALTER TABLE product_variants ADD CONSTRAINT product_variants_stock_nonnegative CHECK(stock>=0) NOT VALID;
 END IF;
END $$;
CREATE TABLE IF NOT EXISTS inventory_history (
 id serial PRIMARY KEY, variant_id integer NOT NULL, product_id integer NOT NULL, size varchar(20) NOT NULL, color varchar(50) NOT NULL, before_stock integer NOT NULL, after_stock integer NOT NULL, reason text NOT NULL, admin_id integer, created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS inventory_history_variant_idx ON inventory_history(variant_id,id DESC);
CREATE OR REPLACE FUNCTION record_inventory_change() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
 IF TG_OP='INSERT' THEN
   INSERT INTO inventory_history(variant_id,product_id,size,color,before_stock,after_stock,reason,admin_id) VALUES(NEW.id,NEW.product_id,NEW.size,NEW.color,0,NEW.stock,COALESCE(NULLIF(current_setting('shop.stock_reason',true),''),'variant created'),NULLIF(current_setting('shop.admin_id',true),'')::integer);
 ELSIF TG_OP='DELETE' THEN
   INSERT INTO inventory_history(variant_id,product_id,size,color,before_stock,after_stock,reason,admin_id) VALUES(OLD.id,OLD.product_id,OLD.size,OLD.color,OLD.stock,0,'variant deleted',NULL);
 ELSIF OLD.stock IS DISTINCT FROM NEW.stock THEN
   INSERT INTO inventory_history(variant_id,product_id,size,color,before_stock,after_stock,reason,admin_id) VALUES(NEW.id,NEW.product_id,NEW.size,NEW.color,OLD.stock,NEW.stock,COALESCE(NULLIF(current_setting('shop.stock_reason',true),''),'stock update'),NULLIF(current_setting('shop.admin_id',true),'')::integer);
 END IF;
 RETURN NULL;
END $$;
DROP TRIGGER IF EXISTS inventory_history_trigger ON product_variants;
CREATE TRIGGER inventory_history_trigger AFTER INSERT OR UPDATE OF stock OR DELETE ON product_variants FOR EACH ROW EXECUTE FUNCTION record_inventory_change();
CREATE TABLE IF NOT EXISTS admin_staff (user_id integer PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE, permission varchar(20) NOT NULL CHECK(permission IN ('catalog','fulfillment','content')), enabled boolean NOT NULL DEFAULT true);
CREATE TABLE IF NOT EXISTS admin_audit (id serial PRIMARY KEY, admin_id integer NOT NULL, method varchar(12) NOT NULL, path text NOT NULL, status integer NOT NULL, created_at timestamptz NOT NULL DEFAULT now());
CREATE TABLE IF NOT EXISTS shop_content (id serial PRIMARY KEY, kind varchar(20) NOT NULL CHECK(kind IN ('banner','block','page','footer','seo')), slug varchar(100) NOT NULL, title varchar(200) NOT NULL DEFAULT '', body text NOT NULL DEFAULT '', image_url text NOT NULL DEFAULT '', link_url text NOT NULL DEFAULT '', enabled boolean NOT NULL DEFAULT false, sort_order integer NOT NULL DEFAULT 0, UNIQUE(kind,slug));
INSERT INTO shop_content(kind,slug,title,enabled,sort_order) VALUES ('block','collections','',true,10),('block','categories','',true,20),('block','products','',true,40),('seo','home','BUBBLE',false,0) ON CONFLICT DO NOTHING;
ALTER TABLE shop_content ADD COLUMN IF NOT EXISTS seo_title varchar(200) NOT NULL DEFAULT '';
ALTER TABLE shop_content ADD COLUMN IF NOT EXISTS seo_description varchar(320) NOT NULL DEFAULT '';
INSERT INTO shop_content(kind,slug,title,link_url,enabled,sort_order) VALUES
 ('footer','women','WOMEN','/products?gender=women',true,10),('footer','men','MEN','/products?gender=men',true,20),('footer','shop-all','SHOP ALL','/products',true,30),('footer','favorites','FAVORITES','/favorites',true,40),('footer','account','MY ACCOUNT','/account',true,50),('footer','cart','SHOPPING BAG','/cart',true,60),('footer','home','HOME','/',true,70) ON CONFLICT DO NOTHING;
CREATE TABLE IF NOT EXISTS shop_notification_settings (id integer PRIMARY KEY CHECK(id=1), order_confirmation boolean NOT NULL DEFAULT false, status_notification boolean NOT NULL DEFAULT false);
INSERT INTO shop_notification_settings(id) VALUES(1) ON CONFLICT DO NOTHING;
COMMIT;
