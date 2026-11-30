-- Starter menu (12 items). Generated from src/data/seed.ts — run after schema.sql.
-- Re-running replaces these rows (matched by id) but leaves anything you added.

insert into public.categories (id, name_ar, name_en, accent, illustration, sort, hidden) values
  ('0b1d2c3e-0000-4000-8000-000000000001', 'حار', 'Hot', 'red', 'cup', 0, false),
  ('0b1d2c3e-0000-4000-8000-000000000002', 'بارد', 'Iced', 'navy', 'glass', 1, false),
  ('0b1d2c3e-0000-4000-8000-000000000003', 'قهوة مقطرة', 'Filter', 'copper', 'dripper', 2, false),
  ('0b1d2c3e-0000-4000-8000-000000000004', 'شاي وماتشا', 'Tea & Matcha', 'maroon', 'glass', 3, false),
  ('0b1d2c3e-0000-4000-8000-000000000005', 'حلا ومخبوزات', 'Sweets & Bakes', 'red', 'plate', 4, false),
  ('0b1d2c3e-0000-4000-8000-000000000006', 'بن للبيت', 'Retail Beans', 'navy', 'bag', 5, false)
on conflict (id) do update set name_ar = excluded.name_ar, name_en = excluded.name_en, accent = excluded.accent,
  illustration = excluded.illustration, sort = excluded.sort, hidden = excluded.hidden;

insert into public.items (id, category_id, name_ar, name_en, description_ar, description_en, price_halalas,
  size_ar, size_en, color, sold_out_on, details, sort) values
  ('1c2e3a4b-0000-4000-8000-000000000001', '0b1d2c3e-0000-4000-8000-000000000001', 'لاتيه حار', 'Hot Latte', 'دبل إسبريسو من محمصتنا مع حليب مبخّر ناعم وطبقة رغوة خفيفة.', 'A double shot of our house espresso with silky steamed milk and a thin layer of foam.', 1500, null, null, '#F2B233', null, null, 0),
  ('1c2e3a4b-0000-4000-8000-000000000002', '0b1d2c3e-0000-4000-8000-000000000001', 'كورتادو', 'Cortado', 'إسبريسو مع كمية مساوية من الحليب الدافئ. قصير وقوي ومتوازن.', 'Espresso cut with an equal measure of warm milk. Short, strong and balanced.', 1100, null, null, '#2D5BD7', (now() at time zone 'Asia/Riyadh')::date, null, 1),
  ('1c2e3a4b-0000-4000-8000-000000000003', '0b1d2c3e-0000-4000-8000-000000000002', 'لاتيه بارد', 'Iced Latte', 'إسبريسو يُسكب على حليب بارد وثلج. ناعم ومنعش.', 'Espresso poured over cold milk and ice. Smooth and refreshing.', 1500, null, null, '#8CC4EC', null, null, 0),
  ('1c2e3a4b-0000-4000-8000-000000000004', '0b1d2c3e-0000-4000-8000-000000000002', 'إسبريسو فريدو', 'Espresso Freddo', 'إسبريسو مخفوق بقوة مع الثلج حتى تتكوّن رغوة كثيفة، يُقدَّم بارداً.', 'Espresso shaken hard over ice until thick and foamy, served cold.', 1000, null, null, '#1F2A4D', null, null, 1),
  ('1c2e3a4b-0000-4000-8000-000000000005', '0b1d2c3e-0000-4000-8000-000000000003', 'اليمن حراز عديني', 'Yemen Haraz Udaini', 'من مدرّجات حراز في اليمن. صنف عريق بقوام غني وحلاوة الفواكه المجففة.', 'From the terraces of Haraz, Yemen. A heritage variety with a rich body and dried-fruit sweetness.', 2000, null, null, '#C27236', null, '{"origin":{"ar":"حراز، اليمن","en":"Haraz, Yemen"},"process":{"ar":"مجففة طبيعياً","en":"Natural"},"notes":[{"ar":"تين مجفف","en":"Dried fig"},{"ar":"كاكاو","en":"Cocoa"},{"ar":"زبيب","en":"Raisin"}]}'::jsonb, 0),
  ('1c2e3a4b-0000-4000-8000-000000000006', '0b1d2c3e-0000-4000-8000-000000000003', 'إثيوبيا قديب', 'Ethiopia Gedeb', 'قهوة زهرية خفيفة بحموضة مشرقة، تتألق بالتقطير.', 'Light and floral with a bright acidity. Shines as a pour-over.', 1800, null, null, '#E8D44D', null, '{"origin":{"ar":"قديب، إثيوبيا","en":"Gedeb, Ethiopia"},"process":{"ar":"مغسولة","en":"Washed"},"notes":[{"ar":"ياسمين","en":"Jasmine"},{"ar":"ليمون","en":"Lemon"},{"ar":"شاي أسود","en":"Black tea"}]}'::jsonb, 1),
  ('1c2e3a4b-0000-4000-8000-000000000007', '0b1d2c3e-0000-4000-8000-000000000003', 'بنما', 'Panama', 'محصول من مرتفعات بوكيتي، حلو ونظيف بقوام عسلي.', 'A Boquete highland lot. Sweet and clean with a honeyed body.', 2000, null, null, '#187C78', null, '{"origin":{"ar":"بوكيتي، بنما","en":"Boquete, Panama"},"process":{"ar":"معالجة عسلية","en":"Honey"},"notes":[{"ar":"خوخ","en":"Peach"},{"ar":"عسل","en":"Honey"},{"ar":"برتقال","en":"Orange"}]}'::jsonb, 2),
  ('1c2e3a4b-0000-4000-8000-000000000008', '0b1d2c3e-0000-4000-8000-000000000004', 'ماتشا لاتيه', 'Matcha Latte', 'ماتشا ياباني فاخر مخفوق يدوياً على حليب بارد.', 'Ceremonial-grade Japanese matcha, whisked by hand over cold milk.', 2100, null, null, '#6E9A3C', null, null, 0),
  ('1c2e3a4b-0000-4000-8000-000000000009', '0b1d2c3e-0000-4000-8000-000000000004', 'شاي كرك', 'Karak Tea', 'شاي أسود مطبوخ على مهل مع الهيل والحليب.', 'Black tea slow-cooked with cardamom and milk.', 900, null, null, '#F08A4B', null, null, 1),
  ('1c2e3a4b-0000-4000-8000-000000000010', '0b1d2c3e-0000-4000-8000-000000000005', 'كيكة التمر', 'Date Cake', 'كيكة طرية بتمر الخلاص مع صوص التوفي.', 'Soft cake made with Khalas dates and a toffee sauce.', 1600, null, null, '#2A2522', null, null, 0),
  ('1c2e3a4b-0000-4000-8000-000000000011', '0b1d2c3e-0000-4000-8000-000000000005', 'كوكيز الفستق', 'Pistachio Cookie', 'كوكيز بالزبدة محشو بكريمة الفستق الحلبي.', 'Butter cookie filled with Aleppo pistachio cream.', 1200, null, null, '#B5CF6B', null, null, 1),
  ('1c2e3a4b-0000-4000-8000-000000000012', '0b1d2c3e-0000-4000-8000-000000000006', 'إثيوبيا أوروميا', 'Ethiopia Oromia', 'بن مختص محمّص للتقطير، لتحضيره في البيت.', 'Specialty beans roasted for filter, to brew at home.', 4900, '٢٥٠ غ', '250 g', '#94D6BA', null, '{"origin":{"ar":"أوروميا، إثيوبيا","en":"Oromia, Ethiopia"},"process":{"ar":"مجففة طبيعياً","en":"Natural"},"notes":[{"ar":"توت أزرق","en":"Blueberry"},{"ar":"شوكولاتة","en":"Chocolate"},{"ar":"برغموت","en":"Bergamot"}]}'::jsonb, 0)
on conflict (id) do update set category_id = excluded.category_id, name_ar = excluded.name_ar, name_en = excluded.name_en,
  description_ar = excluded.description_ar, description_en = excluded.description_en, price_halalas = excluded.price_halalas,
  size_ar = excluded.size_ar, size_en = excluded.size_en, color = excluded.color, details = excluded.details, sort = excluded.sort;
