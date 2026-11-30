-- Replace the whole menu with Hassad's full menu (40 items in 7 categories).
-- WARNING: deletes every current item, including photos you set and anything you added in /admin.
-- Generated from src/data/seed.ts. Run once in Supabase → SQL Editor.

begin;
delete from public.items;
delete from public.categories where id in ('0b1d2c3e-0000-4000-8000-000000000004', '0b1d2c3e-0000-4000-8000-000000000005');

insert into public.categories (id, name_ar, name_en, accent, illustration, sort, hidden) values
  ('0b1d2c3e-0000-4000-8000-000000000001', 'حار', 'Hot', 'red', 'cup', 0, false),
  ('0b1d2c3e-0000-4000-8000-000000000002', 'بارد', 'Iced', 'navy', 'glass', 1, false),
  ('0b1d2c3e-0000-4000-8000-000000000003', 'قهوة مقطرة', 'V60', 'copper', 'dripper', 2, false),
  ('0b1d2c3e-0000-4000-8000-000000000007', 'اسبريسو يدوي', 'Manual Espresso', 'maroon', 'cup', 3, false),
  ('0b1d2c3e-0000-4000-8000-000000000008', 'المحاصيل الفاخرة', 'Top Shelf', 'maroon', 'bag', 4, false),
  ('0b1d2c3e-0000-4000-8000-000000000006', 'بن', 'Beans', 'navy', 'bag', 5, false),
  ('0b1d2c3e-0000-4000-8000-000000000009', 'معدات', 'Equipment', 'copper', 'dripper', 6, false)
on conflict (id) do update set name_ar = excluded.name_ar, name_en = excluded.name_en, accent = excluded.accent,
  illustration = excluded.illustration, sort = excluded.sort, hidden = excluded.hidden;

insert into public.items (id, category_id, name_ar, name_en, description_ar, description_en, price_halalas,
  size_ar, size_en, color, sold_out_on, details, sort) values
  ('1c2e3a4b-0000-4000-8000-000000000001', '0b1d2c3e-0000-4000-8000-000000000001', 'لاتيه حار', 'Hot Latte', 'دبل إسبريسو مع حليب مبخّر ناعم وطبقة رغوة خفيفة.', 'Double espresso with silky steamed milk and a thin layer of foam.', 1500, null, null, '#F2B233', null, null, 0),
  ('1c2e3a4b-0000-4000-8000-000000000002', '0b1d2c3e-0000-4000-8000-000000000001', 'فلات وايت', 'Flat White', 'إسبريسو مركّز مع حليب مبخّر قليل وقوام مخملي.', 'Concentrated espresso with a little velvety steamed milk.', 1400, null, null, '#2D5BD7', null, null, 1),
  ('1c2e3a4b-0000-4000-8000-000000000003', '0b1d2c3e-0000-4000-8000-000000000001', 'كابتشينو', 'Cappuccino', 'إسبريسو مع حليب مبخّر ورغوة كثيفة.', 'Espresso with steamed milk and a thick layer of foam.', 1500, null, null, '#94D6BA', null, null, 2),
  ('1c2e3a4b-0000-4000-8000-000000000004', '0b1d2c3e-0000-4000-8000-000000000001', 'كورتادو', 'Cortado', 'إسبريسو مع كمية مساوية من الحليب الدافئ.', 'Espresso cut with an equal measure of warm milk.', 1100, null, null, '#F08A4B', null, null, 3),
  ('1c2e3a4b-0000-4000-8000-000000000005', '0b1d2c3e-0000-4000-8000-000000000001', 'امريكانو', 'Americano', 'إسبريسو مع ماء حار.', 'Espresso topped up with hot water.', 1000, null, null, '#1F2A4D', null, null, 4),
  ('1c2e3a4b-0000-4000-8000-000000000006', '0b1d2c3e-0000-4000-8000-000000000002', 'لاتيه بارد', 'Iced Latte', 'إسبريسو على حليب بارد وثلج.', 'Espresso over cold milk and ice.', 1500, null, null, '#B5CF6B', null, null, 0),
  ('1c2e3a4b-0000-4000-8000-000000000007', '0b1d2c3e-0000-4000-8000-000000000002', 'امريكانو بارد', 'Iced Americano', 'إسبريسو مع ماء بارد وثلج.', 'Espresso with cold water and ice.', 1000, null, null, '#8CC4EC', null, null, 1),
  ('1c2e3a4b-0000-4000-8000-000000000008', '0b1d2c3e-0000-4000-8000-000000000002', 'اسبريسو بارد', 'Iced Espresso', 'شوت إسبريسو على الثلج.', 'A shot of espresso over ice.', 900, null, null, '#C27236', null, null, 2),
  ('1c2e3a4b-0000-4000-8000-000000000009', '0b1d2c3e-0000-4000-8000-000000000002', 'ماتشا لاتيه', 'Matcha Latte', 'ماتشا مخفوقة على حليب بارد وثلج.', 'Whisked matcha over cold milk and ice.', 2100, null, null, '#6E9A3C', null, null, 3),
  ('1c2e3a4b-0000-4000-8000-000000000010', '0b1d2c3e-0000-4000-8000-000000000002', 'إسبريسو فريدو', 'Espresso Freddo', 'إسبريسو مخفوق مع الثلج حتى تتكوّن رغوة كثيفة.', 'Espresso shaken over ice until thick and foamy.', 1000, null, null, '#E8D44D', null, null, 4),
  ('1c2e3a4b-0000-4000-8000-000000000011', '0b1d2c3e-0000-4000-8000-000000000002', 'لاتيه فريدو', 'Latte Freddo', 'إسبريسو فريدو مع حليب بارد.', 'Espresso freddo with cold milk.', 1100, null, null, '#2A2522', null, null, 5),
  ('1c2e3a4b-0000-4000-8000-000000000012', '0b1d2c3e-0000-4000-8000-000000000003', 'بوكس القهوة ١٫٥ لتر', 'Coffee Box 1.5L', 'قهوة مقطرة للمشاركة، تكفي المجموعة.', 'Filter coffee to share, enough for a group.', 4900, null, null, '#E9DCC0', null, null, 0),
  ('1c2e3a4b-0000-4000-8000-000000000013', '0b1d2c3e-0000-4000-8000-000000000003', 'البرازيل', 'Brazil', '', '', 1400, null, null, '#7A8F5B', null, null, 1),
  ('1c2e3a4b-0000-4000-8000-000000000014', '0b1d2c3e-0000-4000-8000-000000000003', 'بنما', 'Panama', '', '', 2000, null, null, '#F2B233', null, null, 2),
  ('1c2e3a4b-0000-4000-8000-000000000015', '0b1d2c3e-0000-4000-8000-000000000003', 'عنب', 'Grape', '', '', 2200, null, null, '#2D5BD7', null, null, 3),
  ('1c2e3a4b-0000-4000-8000-000000000016', '0b1d2c3e-0000-4000-8000-000000000003', 'اثيوبيا قيدب', 'Ethiopia Gadeb', '', '', 1800, null, null, '#94D6BA', null, null, 4),
  ('1c2e3a4b-0000-4000-8000-000000000017', '0b1d2c3e-0000-4000-8000-000000000003', 'كولومبيا اليغرو', 'Colombia Alegro', '', '', 1400, null, null, '#F08A4B', null, null, 5),
  ('1c2e3a4b-0000-4000-8000-000000000018', '0b1d2c3e-0000-4000-8000-000000000003', 'اثيوبيا شاكيسو', 'Ethiopia Shakiso', '', '', 1400, null, null, '#1F2A4D', null, null, 6),
  ('1c2e3a4b-0000-4000-8000-000000000019', '0b1d2c3e-0000-4000-8000-000000000003', 'حراز عُديني', 'Yemen Haraz Udaini', '', '', 2000, null, null, '#B5CF6B', null, null, 7),
  ('1c2e3a4b-0000-4000-8000-000000000020', '0b1d2c3e-0000-4000-8000-000000000007', 'عنب', 'Grape ESP', '', '', 2000, null, null, '#8CC4EC', null, null, 0),
  ('1c2e3a4b-0000-4000-8000-000000000021', '0b1d2c3e-0000-4000-8000-000000000007', 'البرازيل فازيندا', 'Brazil Fazenda ESP', '', '', 1200, null, null, '#C27236', null, null, 1),
  ('1c2e3a4b-0000-4000-8000-000000000022', '0b1d2c3e-0000-4000-8000-000000000007', 'اوروميو', 'Ethiopia Oromio ESP', '', '', 1200, null, null, '#187C78', null, null, 2),
  ('1c2e3a4b-0000-4000-8000-000000000023', '0b1d2c3e-0000-4000-8000-000000000007', 'بنما', 'Panama ESP', '', '', 1800, null, null, '#E8D44D', null, null, 3),
  ('1c2e3a4b-0000-4000-8000-000000000024', '0b1d2c3e-0000-4000-8000-000000000007', 'اثيوبيا قيدب', 'Ethiopia Gadeb ESP', '', '', 1600, null, null, '#2A2522', null, null, 4),
  ('1c2e3a4b-0000-4000-8000-000000000025', '0b1d2c3e-0000-4000-8000-000000000007', 'كولومبيا اليغرو', 'Colombia Alegro ESP', '', '', 1400, null, null, '#E9DCC0', null, null, 5),
  ('1c2e3a4b-0000-4000-8000-000000000026', '0b1d2c3e-0000-4000-8000-000000000007', 'اثيوبيا شاكيسو', 'Ethiopia Shakiso ESP', '', '', 1400, null, null, '#7A8F5B', null, null, 6),
  ('1c2e3a4b-0000-4000-8000-000000000027', '0b1d2c3e-0000-4000-8000-000000000007', 'حراز عُديني', 'Yemen Haraz Udaini ESP', '', '', 1800, null, null, '#F2B233', null, null, 7),
  ('1c2e3a4b-0000-4000-8000-000000000028', '0b1d2c3e-0000-4000-8000-000000000007', 'غواتيمالا', 'Guatemala ESP', '', '', 1200, null, null, '#2D5BD7', null, null, 8),
  ('1c2e3a4b-0000-4000-8000-000000000029', '0b1d2c3e-0000-4000-8000-000000000008', 'بنما', 'Panama', '', '', 4600, '١٢٥ غ', '125 g', '#94D6BA', null, null, 0),
  ('1c2e3a4b-0000-4000-8000-000000000030', '0b1d2c3e-0000-4000-8000-000000000008', 'عنب', 'Grape', '', '', 6200, '١٢٥ غ', '125 g', '#F08A4B', null, null, 1),
  ('1c2e3a4b-0000-4000-8000-000000000031', '0b1d2c3e-0000-4000-8000-000000000008', 'اثيوبيا قيدب', 'Ethiopia Gadeb', '', '', 3900, '١٢٥ غ', '125 g', '#1F2A4D', null, null, 2),
  ('1c2e3a4b-0000-4000-8000-000000000032', '0b1d2c3e-0000-4000-8000-000000000008', 'حراز عُديني', 'Yemen Haraz Udaini', '', '', 8900, '١٢٥ غ', '125 g', '#B5CF6B', null, null, 3),
  ('1c2e3a4b-0000-4000-8000-000000000033', '0b1d2c3e-0000-4000-8000-000000000006', 'البرازيل', 'Brazil', '', '', 3900, '٢٥٠ غ', '250 g', '#8CC4EC', null, null, 0),
  ('1c2e3a4b-0000-4000-8000-000000000034', '0b1d2c3e-0000-4000-8000-000000000006', 'اوروميو', 'Ethiopia Oromio', '', '', 4900, '٢٥٠ غ', '250 g', '#C27236', null, null, 1),
  ('1c2e3a4b-0000-4000-8000-000000000035', '0b1d2c3e-0000-4000-8000-000000000006', 'كولومبيا اليغرو', 'Colombia Alegro', '', '', 5900, '٢٥٠ غ', '250 g', '#187C78', null, null, 2),
  ('1c2e3a4b-0000-4000-8000-000000000036', '0b1d2c3e-0000-4000-8000-000000000006', 'غواتيمالا', 'Guatemala', '', '', 4900, '٢٥٠ غ', '250 g', '#E8D44D', null, null, 3),
  ('1c2e3a4b-0000-4000-8000-000000000037', '0b1d2c3e-0000-4000-8000-000000000006', 'أظرف قهوة برازيلي', 'Brazil Drip Bags', '', '', 3600, null, null, '#2A2522', null, null, 4),
  ('1c2e3a4b-0000-4000-8000-000000000038', '0b1d2c3e-0000-4000-8000-000000000006', 'أظرف قهوة كولومبي', 'Colombia Drip Bags', '', '', 3800, null, null, '#E9DCC0', null, null, 5),
  ('1c2e3a4b-0000-4000-8000-000000000039', '0b1d2c3e-0000-4000-8000-000000000006', 'أظرف قهوة إثيوبي', 'Ethiopia Drip Bags', '', '', 3800, null, null, '#7A8F5B', null, null, 6),
  ('1c2e3a4b-0000-4000-8000-000000000040', '0b1d2c3e-0000-4000-8000-000000000009', 'فلاتر كافيك ٠٢ ورقية بيضاء ١٠٠ حبة', 'CAFEC V60 02 Paper Filters ×100', '', '', 2300, null, null, '#F2B233', null, null, 0)
on conflict (id) do update set category_id = excluded.category_id, name_ar = excluded.name_ar, name_en = excluded.name_en,
  description_ar = excluded.description_ar, description_en = excluded.description_en, price_halalas = excluded.price_halalas,
  size_ar = excluded.size_ar, size_en = excluded.size_en, color = excluded.color, details = excluded.details, sort = excluded.sort;

commit;
