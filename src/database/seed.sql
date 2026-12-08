insert into providers
  (category_id, full_name, phone, area, bio, experience_years, status, is_featured, featured_until)
select c.id, v.full_name, v.phone, v.area, v.bio, v.exp, 'approved', v.featured,
       case when v.featured then now() + interval '30 days' end
from (values
  ('Plumber',     'Ram Bahadur Thapa', '9800000001', 'New Baneshwor', 'Pipe fitting, leak repair and bathroom installation.', 12, true),
  ('Plumber',     'Sunil Shrestha',    '9800000002', 'Koteshwor',     'Water tank and tap repair.', 7, false),
  ('Plumber',     'Dipak Tamang',      '9800000003', 'Kalanki',       'Drain cleaning and pipe replacement.', 5, false),
  ('Plumber',     'Bishnu Karki',      '9800000004', 'Balaju',        'Kitchen and bathroom plumbing.', 15, false),
  ('Plumber',     'Anil Maharjan',     '9800000005', 'Chabahil',      'Quick fixes for leaks and blocked pipes.', 3, false),
  ('Electrician', 'Suresh Adhikari',   '9800000006', 'Maharajgunj',   'House wiring, inverter and MCB installation.', 10, true),
  ('Electrician', 'Prakash Gurung',    '9800000007', 'New Baneshwor', 'Fan, light and switchboard repair.', 6, false),
  ('Electrician', 'Nabin Rai',         '9800000008', 'Koteshwor',     'Short circuit diagnosis and rewiring.', 4, false),
  ('Electrician', 'Kamal Sapkota',     '9800000009', 'Kalanki',       'Solar and inverter setup.', 9, false),
  ('Electrician', 'Rajesh Khadka',     '9800000010', 'Baluwatar',     'Home and office electrical work.', 8, false),
  ('Mechanic',    'Hari Prasad Poudel','9800000011', 'Balaju',        'Bike and scooter servicing and engine repair.', 14, true),
  ('Mechanic',    'Bikash Lama',       '9800000012', 'Chabahil',      'Two-wheeler repair and tyre service.', 6, false),
  ('Mechanic',    'Santosh Magar',     '9800000013', 'Gongabu',       'Car servicing and brake repair.', 11, false),
  ('Mechanic',    'Mohan Basnet',      '9800000014', 'Koteshwor',     'Scooter and motorbike maintenance.', 5, false),
  ('Mechanic',    'Ganesh Bhandari',   '9800000015', 'Kalanki',       'Car diagnostics and battery service.', 8, false)
) as v(cat, full_name, phone, area, bio, exp, featured)
join categories c on c.name_en = v.cat;