-- Adds Classic / Fruity / Premium under V60 and Manual Espresso and moves the
-- coffees into them. Keeps photos and every other edit. Safe to run twice.
begin;

alter table public.categories add column if not exists parent_id uuid references public.categories(id) on delete restrict;

insert into public.categories (id, name_ar, name_en, accent, illustration, sort, hidden, parent_id) values
  ('0b1d2c3e-0000-4000-8000-000000000011', 'كلاسيك', 'Classic', 'maroon', 'cup', 0, false, '0b1d2c3e-0000-4000-8000-000000000003'),
  ('0b1d2c3e-0000-4000-8000-000000000012', 'فروتي', 'Fruity', 'maroon', 'cup', 1, false, '0b1d2c3e-0000-4000-8000-000000000003'),
  ('0b1d2c3e-0000-4000-8000-000000000013', 'بريميوم', 'Premium', 'maroon', 'cup', 2, false, '0b1d2c3e-0000-4000-8000-000000000003'),
  ('0b1d2c3e-0000-4000-8000-000000000014', 'كلاسيك', 'Classic', 'maroon', 'cup', 0, false, '0b1d2c3e-0000-4000-8000-000000000007'),
  ('0b1d2c3e-0000-4000-8000-000000000015', 'فروتي', 'Fruity', 'maroon', 'cup', 1, false, '0b1d2c3e-0000-4000-8000-000000000007'),
  ('0b1d2c3e-0000-4000-8000-000000000016', 'بريميوم', 'Premium', 'maroon', 'cup', 2, false, '0b1d2c3e-0000-4000-8000-000000000007')
on conflict (id) do update set name_ar = excluded.name_ar, name_en = excluded.name_en, sort = excluded.sort, parent_id = excluded.parent_id;

-- V60
update public.items set category_id = '0b1d2c3e-0000-4000-8000-000000000011' where id in ('1c2e3a4b-0000-4000-8000-000000000012', '1c2e3a4b-0000-4000-8000-000000000013', '1c2e3a4b-0000-4000-8000-000000000017');
update public.items set category_id = '0b1d2c3e-0000-4000-8000-000000000012' where id in ('1c2e3a4b-0000-4000-8000-000000000016', '1c2e3a4b-0000-4000-8000-000000000018');
update public.items set category_id = '0b1d2c3e-0000-4000-8000-000000000013' where id in ('1c2e3a4b-0000-4000-8000-000000000014', '1c2e3a4b-0000-4000-8000-000000000015', '1c2e3a4b-0000-4000-8000-000000000019');
-- Manual espresso
update public.items set category_id = '0b1d2c3e-0000-4000-8000-000000000014' where id in ('1c2e3a4b-0000-4000-8000-000000000033', '1c2e3a4b-0000-4000-8000-000000000037', '1c2e3a4b-0000-4000-8000-000000000040');
update public.items set category_id = '0b1d2c3e-0000-4000-8000-000000000015' where id in ('1c2e3a4b-0000-4000-8000-000000000034', '1c2e3a4b-0000-4000-8000-000000000036', '1c2e3a4b-0000-4000-8000-000000000038');
update public.items set category_id = '0b1d2c3e-0000-4000-8000-000000000016' where id in ('1c2e3a4b-0000-4000-8000-000000000032', '1c2e3a4b-0000-4000-8000-000000000035', '1c2e3a4b-0000-4000-8000-000000000039');

commit;
