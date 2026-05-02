-- Run this in Supabase SQL Editor (Dashboard → SQL Editor → New query)
-- It bypasses RLS and seeds all reference data.

-- 1. Suppliers
INSERT INTO suppliers (name) VALUES
  ('TS Paper Tube'),
  ('Lid Supplier')
ON CONFLICT (name) DO NOTHING;

-- 2. Products
INSERT INTO products (sku, sku_name, category, supplier, order_item_name_ts, order_item_name_roundbox, inner_diameter_mm, length_mm, thickness_mm, weight_g, cost1, cost1_moq, for_sale, active) VALUES
  ('1.5"5cm',  '1.5"-5cm',   'Paper Tube', 'TS Paper Tube', '1.5"x50mmx2mm', '1.5"-5cm',   38.1, 50,   2, NULL,  0.50, 1, true, true),
  ('1.5"35cm', '1.5"-35cm',  'Paper Tube', 'TS Paper Tube', '1.5"-35cm',     '1.5"-35cm',  38.1, 350,  2, 60.4,  1.95, 1, true, true),
  ('1.5"45cm', '1.5"-45cm',  'Paper Tube', 'TS Paper Tube', '1.5"-45cm',     '1.5"-45cm',  38.1, 450,  2, 76.9,  2.50, 1, true, true),
  ('1.5"55cm', '1.5"-55cm',  'Paper Tube', 'TS Paper Tube', '1.5"-55cm',     '1.5"-55cm',  38.1, 550,  2, 94.4,  3.05, 1, true, true),
  ('1.5"65cm', '1.5"-65cm',  'Paper Tube', 'TS Paper Tube', '1.5"-65cm',     '1.5"-65cm',  38.1, 650,  2, 111.5, 3.65, 1, true, true),
  ('1.5"75cm', '1.5"-75cm',  'Paper Tube', 'TS Paper Tube', '1.5"-75cm',     '1.5"-75cm',  38.1, 750,  2, 117.7, 4.20, 1, true, true),
  ('1.5"85cm', '1.5"-85cm',  'Paper Tube', 'TS Paper Tube', '1.5"-85cm',     '1.5"-85cm',  38.1, 850,  2, 146.8, 4.75, 1, true, true),
  ('1.5"95cm', '1.5"-95cm',  'Paper Tube', 'TS Paper Tube', '1.5"-95cm',     '1.5"-95cm',  38.1, 950,  2, 163.7, 5.25, 1, true, true),
  ('1.5"105cm','1.5"-105cm', 'Paper Tube', 'TS Paper Tube', '1.5"-105cm',    '1.5"-105cm', 38.1, 1050, 2, 181.8, 5.70, 1, true, true),
  ('1.5"115cm','1.5"-115cm', 'Paper Tube', 'TS Paper Tube', '1.5"-115cm',    '1.5"-115cm', 38.1, 1150, 2, 177.7, 6.25, 1, true, true),
  ('2"35cm',   '2"-35cm',    'Paper Tube', 'TS Paper Tube', '2"-35cm',       '2"-35cm',    50.8, 350,  2, 79.4,  2.50, 1, true, true),
  ('2"45cm',   '2"-45cm',    'Paper Tube', 'TS Paper Tube', '2"-45cm',       '2"-45cm',    50.8, 450,  2, 103.7, 3.25, 1, true, true),
  ('2"55cm',   '2"-55cm',    'Paper Tube', 'TS Paper Tube', '2"-55cm',       '2"-55cm',    50.8, 550,  2, 124.8, 4.00, 1, true, true),
  ('2"65cm',   '2"-65cm',    'Paper Tube', 'TS Paper Tube', '2"-65cm',       '2"-65cm',    50.8, 650,  2, 147.6, 4.75, 1, true, true),
  ('2"75cm',   '2"-75cm',    'Paper Tube', 'TS Paper Tube', '2"-75cm',       '2"-75cm',    50.8, 750,  2, 174.8, 5.50, 1, true, true),
  ('2"85cm',   '2"-85cm',    'Paper Tube', 'TS Paper Tube', '2"-85cm',       '2"-85cm',    50.8, 850,  2, 193.8, 5.80, 1, true, true),
  ('2"95cm',   '2"-95cm',    'Paper Tube', 'TS Paper Tube', '2"-95cm',       '2"-95cm',    50.8, 950,  2, 198.9, 6.50, 1, true, true),
  ('2"105cm',  '2"-105cm',   'Paper Tube', 'TS Paper Tube', '2"-105cm',      '2"-105cm',   50.8, 1050, 2, 239.0, 7.20, 1, true, true),
  ('3"35cm',   '3"-35cm',    'Paper Tube', 'TS Paper Tube', '3"-35cm',       '3"-35cm',    76.2, 350,  2, NULL,  3.60, 1, true, true),
  ('3"45cm',   '3"-45cm',    'Paper Tube', 'TS Paper Tube', '3"-45cm',       '3"-45cm',    76.2, 450,  2, NULL,  4.50, 1, true, true),
  ('3"55cm',   '3"-55cm',    'Paper Tube', 'TS Paper Tube', '3"-55cm',       '3"-55cm',    76.2, 550,  2, NULL,  5.50, 1, true, true),
  ('3"65cm',   '3"-65cm',    'Paper Tube', 'TS Paper Tube', '3"-65cm',       '3"-65cm',    76.2, 650,  2, NULL,  6.50, 1, true, true),
  ('3"75cm',   '3"-75cm',    'Paper Tube', 'TS Paper Tube', '3"-75cm',       '3"-75cm',    76.2, 750,  2, NULL,  7.50, 1, true, true),
  ('Lid1.5"L', 'Lid 1.5" ยาว', 'Plastic Lid', 'Lid Supplier', '', 'ฝา 1.5" ยาว', 38.1, NULL, NULL, NULL, 2.80, 1, true, true),
  ('Lid1.5"S', 'Lid 1.5" สั้น','Plastic Lid', 'Lid Supplier', '', 'ฝา 1.5" สั้น',38.1, NULL, NULL, NULL, 2.50, 1, true, true),
  ('Lid2"L',   'Lid 2" ยาว',  'Plastic Lid', 'Lid Supplier', '', 'ฝา 2" ยาว',   50.8, NULL, NULL, NULL, 3.50, 1, true, true),
  ('Lid2"S',   'Lid 2" สั้น', 'Plastic Lid', 'Lid Supplier', '', 'ฝา 2" สั้น',  50.8, NULL, NULL, NULL, 3.20, 1, true, true),
  ('Lid3"L',   'Lid 3" ยาว',  'Plastic Lid', 'Lid Supplier', '', 'ฝา 3" ยาว',   76.2, NULL, NULL, NULL, 5.00, 1, true, true)
ON CONFLICT (sku) DO UPDATE SET
  sku_name             = EXCLUDED.sku_name,
  category             = EXCLUDED.category,
  supplier             = EXCLUDED.supplier,
  order_item_name_ts   = EXCLUDED.order_item_name_ts,
  order_item_name_roundbox = EXCLUDED.order_item_name_roundbox,
  inner_diameter_mm    = EXCLUDED.inner_diameter_mm,
  length_mm            = EXCLUDED.length_mm,
  thickness_mm         = EXCLUDED.thickness_mm,
  weight_g             = EXCLUDED.weight_g,
  cost1                = EXCLUDED.cost1,
  cost1_moq            = EXCLUDED.cost1_moq,
  for_sale             = EXCLUDED.for_sale,
  active               = EXCLUDED.active;

-- 3. Inventory — one row per product, starting at 0 qty
INSERT INTO inventory (product_id, sku, qty_on_hand, unit_cost, reorder_point)
SELECT id, sku, 0, COALESCE(cost1, 0), 300
FROM products
ON CONFLICT (sku) DO NOTHING;

-- Done
SELECT 'suppliers' AS tbl, COUNT(*) FROM suppliers
UNION ALL SELECT 'products', COUNT(*) FROM products
UNION ALL SELECT 'inventory', COUNT(*) FROM inventory;
