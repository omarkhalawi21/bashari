-- Replace the whole menu with Hassad's full menu (40 items in 13 categories).
-- WARNING: deletes every current item, including photos you set and anything you added in /admin.
-- Generated from src/data/seed.ts. Run once in Supabase → SQL Editor.

begin;
delete from public.items;
delete from public.categories where id in ('0b1d2c3e-0000-4000-8000-000000000004', '0b1d2c3e-0000-4000-8000-000000000005');

insert into public.categories (id, name_ar, name_en, accent, illustration, sort, hidden, parent_id) values
  ('0b1d2c3e-0000-4000-8000-000000000001', 'حار', 'HOT', 'red', 'cup', 1, false, null),
  ('0b1d2c3e-0000-4000-8000-000000000002', 'بارد', 'ICED', 'navy', 'glass', 2, false, null),
  ('0b1d2c3e-0000-4000-8000-000000000003', 'قهوة مقطرة', 'V60', 'copper', 'dripper', 0, false, null),
  ('0b1d2c3e-0000-4000-8000-000000000006', 'بن', 'BEANS 250g', 'navy', 'bag', 3, false, null),
  ('0b1d2c3e-0000-4000-8000-000000000009', 'معدات', 'Equipment', 'copper', 'dripper', 4, false, null),
  ('0b1d2c3e-0000-4000-8000-000000000008', 'المحاصيل الفاخرة', 'Top Shelf', 'maroon', 'bag', 5, false, null),
  ('0b1d2c3e-0000-4000-8000-000000000007', 'اسبريسو يدوي', 'MANUAL ESPRESSO', 'maroon', 'cup', 6, false, null),
  ('0b1d2c3e-0000-4000-8000-000000000011', 'كلاسيك', 'Classic', 'maroon', 'cup', 0, false, '0b1d2c3e-0000-4000-8000-000000000003'),
  ('0b1d2c3e-0000-4000-8000-000000000012', 'فروتي', 'Fruity', 'maroon', 'cup', 1, false, '0b1d2c3e-0000-4000-8000-000000000003'),
  ('0b1d2c3e-0000-4000-8000-000000000013', 'بريميوم', 'Premium', 'maroon', 'cup', 2, false, '0b1d2c3e-0000-4000-8000-000000000003'),
  ('0b1d2c3e-0000-4000-8000-000000000014', 'كلاسيك', 'Classic', 'maroon', 'cup', 0, false, '0b1d2c3e-0000-4000-8000-000000000007'),
  ('0b1d2c3e-0000-4000-8000-000000000015', 'فروتي', 'Fruity', 'maroon', 'cup', 1, false, '0b1d2c3e-0000-4000-8000-000000000007'),
  ('0b1d2c3e-0000-4000-8000-000000000016', 'بريميوم', 'Premium', 'maroon', 'cup', 2, false, '0b1d2c3e-0000-4000-8000-000000000007')
on conflict (id) do update set name_ar = excluded.name_ar, name_en = excluded.name_en, accent = excluded.accent,
  illustration = excluded.illustration, sort = excluded.sort, hidden = excluded.hidden, parent_id = excluded.parent_id;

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
  ('1c2e3a4b-0000-4000-8000-000000000009', '0b1d2c3e-0000-4000-8000-000000000002', 'ماتشا لاتيه', 'Matcha Latte', 'ماتشا مخفوقة على حليب بارد وثلج.', 'Whisked matcha over cold milk and ice.', 2100, null, null, '#187C78', null, null, 3),
  ('1c2e3a4b-0000-4000-8000-000000000010', '0b1d2c3e-0000-4000-8000-000000000002', 'إسبريسو فريدو', 'Espresso Freddo', 'إسبريسو مخفوق مع الثلج حتى تتكوّن رغوة كثيفة.', 'Espresso shaken over ice until thick and foamy.', 1000, null, null, '#E8D44D', null, null, 4),
  ('1c2e3a4b-0000-4000-8000-000000000011', '0b1d2c3e-0000-4000-8000-000000000002', 'لاتيه فريدو', 'Latte Freddo', 'إسبريسو فريدو مع حليب بارد.', 'Espresso freddo with cold milk.', 1100, null, null, '#2A2522', null, null, 5),
  ('1c2e3a4b-0000-4000-8000-000000000012', '0b1d2c3e-0000-4000-8000-000000000011', 'بوكس القهوة', 'Coffee Box 1.5L', 'قهوة مقطرة للمشاركة.', 'Filter coffee to share.', 4900, null, null, '#E9DCC0', null, null, 0),
  ('1c2e3a4b-0000-4000-8000-000000000013', '0b1d2c3e-0000-4000-8000-000000000011', 'البرازيل', 'BRAZIL', '', '', 1400, null, null, '#7A8F5B', null, null, 1),
  ('1c2e3a4b-0000-4000-8000-000000000014', '0b1d2c3e-0000-4000-8000-000000000013', 'بنما', 'Panama', '', '', 2000, null, null, '#F2B233', null, null, 0),
  ('1c2e3a4b-0000-4000-8000-000000000015', '0b1d2c3e-0000-4000-8000-000000000013', 'عنب', 'GRAPE', '', '', 2200, null, null, '#2D5BD7', null, null, 1),
  ('1c2e3a4b-0000-4000-8000-000000000016', '0b1d2c3e-0000-4000-8000-000000000012', 'اثيوبيا قيدب', 'ETHIOPIA GADEB', '', '', 1800, null, null, '#94D6BA', null, null, 0),
  ('1c2e3a4b-0000-4000-8000-000000000017', '0b1d2c3e-0000-4000-8000-000000000011', 'كولومبيا اليغرو', 'COLOMBIA ALEGRO', '', '', 1400, null, null, '#F08A4B', null, null, 2),
  ('1c2e3a4b-0000-4000-8000-000000000018', '0b1d2c3e-0000-4000-8000-000000000012', 'اثيوبيا شاكيسو', 'Ethiopia Shakiso', '', '', 1400, null, null, '#1F2A4D', null, null, 1),
  ('1c2e3a4b-0000-4000-8000-000000000019', '0b1d2c3e-0000-4000-8000-000000000013', 'حراز عُديني', 'YEMEN HARAZ UDAINI', '', '', 2000, null, null, '#B5CF6B', null, null, 2),
  ('1c2e3a4b-0000-4000-8000-000000000020', '0b1d2c3e-0000-4000-8000-000000000006', 'البرازيل', 'Brazil 250g', '', '', 3900, null, null, '#8CC4EC', null, null, 0),
  ('1c2e3a4b-0000-4000-8000-000000000021', '0b1d2c3e-0000-4000-8000-000000000006', 'اوروميو', 'ETHIOPIA OROMIO 250G', '', '', 4900, null, null, '#C27236', null, null, 1),
  ('1c2e3a4b-0000-4000-8000-000000000022', '0b1d2c3e-0000-4000-8000-000000000006', 'أظرف قهوة برازيلي', 'Brazil Drip Bags', '', '', 3600, null, null, '#187C78', null, null, 2),
  ('1c2e3a4b-0000-4000-8000-000000000023', '0b1d2c3e-0000-4000-8000-000000000006', 'أظرف قهوة كولومبي', 'Colombia Drip Bags', '', '', 3800, null, null, '#E8D44D', null, null, 3),
  ('1c2e3a4b-0000-4000-8000-000000000024', '0b1d2c3e-0000-4000-8000-000000000006', 'أظرف قهوة إثيوبي', 'Ethiopia Drip Bags', '', '', 3800, null, null, '#2A2522', null, null, 4),
  ('1c2e3a4b-0000-4000-8000-000000000025', '0b1d2c3e-0000-4000-8000-000000000006', 'كولومبيا اليغرو', 'COLOMBIA ALEGRO 250G', '', '', 5900, null, null, '#E9DCC0', null, null, 5),
  ('1c2e3a4b-0000-4000-8000-000000000026', '0b1d2c3e-0000-4000-8000-000000000006', 'غواتيمالا', 'GUATEMALA 250g', '', '', 4900, null, null, '#7A8F5B', null, null, 6),
  ('1c2e3a4b-0000-4000-8000-000000000027', '0b1d2c3e-0000-4000-8000-000000000009', 'كافيك فلاتر 02 ورقية بيضاء 100 حبة', 'CAFEC V60 02 Paper Filters 100', '', '', 2300, null, null, '#F2B233', null, null, 0),
  ('1c2e3a4b-0000-4000-8000-000000000028', '0b1d2c3e-0000-4000-8000-000000000008', 'بنما', 'Panama 125g', '', '', 4600, null, null, '#2D5BD7', null, null, 0),
  ('1c2e3a4b-0000-4000-8000-000000000029', '0b1d2c3e-0000-4000-8000-000000000008', 'عنب', '125g Grape', '', '', 6200, null, null, '#94D6BA', null, null, 1),
  ('1c2e3a4b-0000-4000-8000-000000000030', '0b1d2c3e-0000-4000-8000-000000000008', 'اثيوبيا قيدب', '125g ETHIOPIA GADEB', '', '', 3900, null, null, '#F08A4B', null, null, 2),
  ('1c2e3a4b-0000-4000-8000-000000000031', '0b1d2c3e-0000-4000-8000-000000000008', 'حراز عُديني', 'YEMEN HARAZ UDAINI 125g', '', '', 8900, null, null, '#1F2A4D', null, null, 3),
  ('1c2e3a4b-0000-4000-8000-000000000032', '0b1d2c3e-0000-4000-8000-000000000016', 'عنب', 'GRAPE ESP', '', '', 2000, null, null, '#B5CF6B', null, null, 0),
  ('1c2e3a4b-0000-4000-8000-000000000033', '0b1d2c3e-0000-4000-8000-000000000014', 'البرازيل', 'BRAZIL FAZENDA ESP', '', '', 1200, null, null, '#8CC4EC', null, null, 0),
  ('1c2e3a4b-0000-4000-8000-000000000034', '0b1d2c3e-0000-4000-8000-000000000015', 'اوروميو', 'ETHIOPIA OROMIO ESP', '', '', 1200, null, null, '#C27236', null, null, 0),
  ('1c2e3a4b-0000-4000-8000-000000000035', '0b1d2c3e-0000-4000-8000-000000000016', 'بنما', 'PANAMA ESP', '', '', 1800, null, null, '#187C78', null, null, 1),
  ('1c2e3a4b-0000-4000-8000-000000000036', '0b1d2c3e-0000-4000-8000-000000000015', 'اثيوبيا قيدب', 'ETHIOPIA GADEB ESP', '', '', 1600, null, null, '#E8D44D', null, null, 1),
  ('1c2e3a4b-0000-4000-8000-000000000037', '0b1d2c3e-0000-4000-8000-000000000014', 'كولومبيا اليغرو', 'COLOMBIA ALEGRO ESP', '', '', 1400, null, null, '#2A2522', null, null, 1),
  ('1c2e3a4b-0000-4000-8000-000000000038', '0b1d2c3e-0000-4000-8000-000000000015', 'اثيوبيا شاكيسو', 'ETHIOPIA SHAKISO ESP', '', '', 1400, null, null, '#E9DCC0', null, null, 2),
  ('1c2e3a4b-0000-4000-8000-000000000039', '0b1d2c3e-0000-4000-8000-000000000016', 'حراز عُديني', 'YEMEN HARAZ UDAINI ESP', '', '', 1800, null, null, '#7A8F5B', null, null, 2),
  ('1c2e3a4b-0000-4000-8000-000000000040', '0b1d2c3e-0000-4000-8000-000000000014', 'غواتيمالا', 'GUATEMALA ESP', '', '', 1200, null, null, '#F2B233', null, null, 2)
on conflict (id) do update set category_id = excluded.category_id, name_ar = excluded.name_ar, name_en = excluded.name_en,
  description_ar = excluded.description_ar, description_en = excluded.description_en, price_halalas = excluded.price_halalas,
  size_ar = excluded.size_ar, size_en = excluded.size_en, color = excluded.color, details = excluded.details, sort = excluded.sort;

commit;
