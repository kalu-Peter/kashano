-- Starting data: the two categories and the seven products from src/data/products.js.
-- Safe to re-run: existing rows (matched by slug) are left alone.

USE kashano;

INSERT IGNORE INTO categories (slug, name_sw, name_en, sort_order) VALUES
  ('herb', 'Dawa za kunywa', 'Herbal blends', 1),
  ('oil',  'Mafuta',         'Oils',          2);

INSERT IGNORE INTO products
  (slug, category_id, name, size, color, image, description_sw, description_en, usage_sw, usage_en, caution_sw, caution_en, sort_order)
VALUES
  ('womens-care', (SELECT id FROM categories WHERE slug = 'herb'), 'Kashano Women''s Care', NULL, '#7a3e12', '/products/womens-care.jpg',
   'Mchanganyiko wa mizizi ya miti ya dawa, majani ya asili, mimea ya kienyeji na asali, unaotumika kitamaduni kwa ustawi wa mwanamke.',
   'A blend of medicinal roots, traditional leaves, local plants and honey, used traditionally for women''s wellbeing.',
   'Kijiko kimoja asubuhi na jioni, au kama ulivyoelekezwa.', 'One spoon morning and evening, or as directed.',
   'Usitumie ukiwa mjamzito bila ushauri.', 'Do not use during pregnancy without advice.', 1),

  ('kifua-pumzi', (SELECT id FROM categories WHERE slug = 'herb'), 'Kifua na Pumzi', NULL, '#5a3a10', '/products/nimonia-pumu.jpg',
   'Mchanganyiko wa tangawizi, kitunguu saumu, mnanaa na majani ya asili, unaotumika kitamaduni kutuliza kifua na koo.',
   'A blend of ginger, garlic, mint and traditional leaves, used traditionally to soothe the chest and throat.',
   'Kijiko kimoja asubuhi na jioni.', 'One spoon morning and evening.',
   'Kupumua kwa shida au homa kali? Nenda hospitali mara moja.', 'Difficulty breathing or high fever? Go to hospital immediately.', 2),

  ('tumbo', (SELECT id FROM categories WHERE slug = 'herb'), 'Mchanganyiko wa Tumbo', NULL, '#3b1e0c', '/products/vidonda-tumbo.jpg',
   'Mizizi na mbegu za asili zilizosagwa, zinazotumika kitamaduni kama kinywaji cha kustarehesha tumbo.',
   'Ground native roots and seeds, used traditionally as a drink for digestive comfort.',
   'Kikombe kimoja kama chai, asubuhi na jioni.', 'One cup brewed like tea, morning and evening.',
   'Ukiona damu kwenye choo au matapishi, nenda hospitali.', 'If you see blood in stool or vomit, go to hospital.', 3),

  ('mirija-uzazi', (SELECT id FROM categories WHERE slug = 'herb'), 'Mirija ya Uzazi', '2 chupa / 2 bottles', '#1d3f8f', '/products/mirija-ya-uzazi.jpg',
   'Mchanganyiko wa asili ulioandaliwa na Dk. Hamisi Kibwana, unaotumika kitamaduni kwa afya ya uzazi ya mwanamke.',
   'A traditional blend prepared by Dr Hamisi Kibwana, used traditionally for women''s reproductive health.',
   'Kijiko kimoja asubuhi na jioni.', 'One spoon morning and evening.',
   'Usitumie ukiwa mjamzito. Kwa matatizo ya kupata mimba, fanya pia vipimo hospitali.', 'Do not use during pregnancy. For difficulty conceiving, also get tested at a health facility.', 4),

  ('baraka', (SELECT id FROM categories WHERE slug = 'oil'), 'Mafuta ya Baraka', '100 ml', '#c9a227', '/products/baraka.jpg',
   'Mafuta ya asili yenye harufu nzuri, yanayotumika katika mila za baraka, kheri na riziki.',
   'A fragrant natural oil used in traditional practices for blessings, goodwill and provision.',
   'Kupaka asubuhi na jioni.', 'Apply morning and evening.', NULL, NULL, 5),

  ('mpendwapendwa', (SELECT id FROM categories WHERE slug = 'oil'), 'Mafuta ya Mpendwapendwa', NULL, '#b3261e', '/products/mpendwapendwa.jpg',
   'Mafuta ya kupaka mwilini au kufukiza, yanayotumika kitamaduni katika mila za upendo na amani nyumbani.',
   'An oil for the body or for burning as incense, used traditionally in customs of love and peace at home.',
   'Kupaka mwilini au kufukiza kwenye moto.', 'Apply to the body or warm as incense.', NULL, NULL, 6),

  ('hasadi-guard', (SELECT id FROM categories WHERE slug = 'oil'), 'Mafuta Hasadi Guard', '100 ml', '#1e5631', '/products/hasadi-guard.jpg',
   'Mafuta ya kupaka yanayotumika katika mila za kinga, utulivu na amani ya moyo.',
   'An oil used in traditional practices of protection, calm and peace of heart.',
   'Kupaka asubuhi na jioni.', 'Apply morning and evening.', NULL, NULL, 7);
