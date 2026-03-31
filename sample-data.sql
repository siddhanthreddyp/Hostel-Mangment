-- ============================================================
-- Hostel Management System — Sample Data
-- Run this ONLY if you want manual seed data
-- (The app auto-seeds via DataInitializer on first startup)
-- ============================================================

-- Clear existing data (careful in production!)
-- SET FOREIGN_KEY_CHECKS = 0;
-- TRUNCATE TABLE allocations;
-- TRUNCATE TABLE waitlist;
-- TRUNCATE TABLE ratings;
-- TRUNCATE TABLE food_menus;
-- TRUNCATE TABLE rooms;
-- TRUNCATE TABLE hostels;
-- TRUNCATE TABLE users;
-- SET FOREIGN_KEY_CHECKS = 1;

-- ── Users ────────────────────────────────────────────────────
-- Passwords are BCrypt encoded: "admin123" and "student123"
INSERT INTO users (username, email, password, full_name, role, gender, phone, department, year_of_study, cgpa, active, created_at)
VALUES
  ('admin',     'admin@hostel.com',   '$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9lBOsl7iAt6Z5EH', 'System Admin',   'ADMIN',   'MALE',   '9999999999', NULL, NULL, NULL, true, NOW()),
  ('john_doe',  'john@student.com',   '$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9lBOsl7iAt6Z5EH', 'John Doe',       'STUDENT', 'MALE',   '8888888881', 'Computer Science', 2, 8.5, true, NOW()),
  ('jane_doe',  'jane@student.com',   '$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9lBOsl7iAt6Z5EH', 'Jane Doe',       'STUDENT', 'FEMALE', '8888888882', 'Electronics', 3, 9.1, true, NOW()),
  ('alice_s',   'alice@student.com',  '$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9lBOsl7iAt6Z5EH', 'Alice Smith',    'STUDENT', 'FEMALE', '8888888883', 'Mechanical', 1, 7.8, true, NOW()),
  ('bob_k',     'bob@student.com',    '$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9lBOsl7iAt6Z5EH', 'Bob Kumar',      'STUDENT', 'MALE',   '8888888884', 'Civil', 4, 8.2, true, NOW()),
  ('priya_r',   'priya@student.com',  '$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9lBOsl7iAt6Z5EH', 'Priya Raj',      'STUDENT', 'FEMALE', '8888888885', 'Computer Science', 2, 9.5, true, NOW());

-- ── Hostels ──────────────────────────────────────────────────
INSERT INTO hostels (name, address, description, hostel_type, total_rooms, facilities, warden, warden_contact, active, created_at)
VALUES
  ('Sunrise Boys Hostel',   'North Campus, University Road', 'Modern boys hostel with all facilities.', 'BOYS',  50, 'WiFi, Gym, Laundry, 24/7 Security, Hot Water, Canteen',        'Mr. Sharma',  '9111111111', true, NOW()),
  ('Moonlight Girls Hostel','South Campus, University Road', 'Safe and comfortable girls hostel.',      'GIRLS', 40, 'WiFi, Common Room, Laundry, 24/7 Security, Hot Water',         'Mrs. Patel',  '9222222222', true, NOW()),
  ('Eagle Boys Hostel',     'East Campus, College Lane',     'Budget-friendly hostel near library.',    'BOYS',  30, 'WiFi, Canteen, Laundry, Security',                             'Mr. Verma',   '9333333333', true, NOW());

-- ── Rooms — Sunrise Boys Hostel (hostel_id = 1) ──────────────
INSERT INTO rooms (room_number, room_type, capacity, current_occupancy, status, monthly_rent, amenities, floor, hostel_id, created_at)
VALUES
  ('B-001', 'SINGLE',    1, 0, 'AVAILABLE', 8000.0, 'AC, Attached Bathroom, Study Table, Wardrobe', 'Floor 1', 1, NOW()),
  ('B-002', 'SINGLE',    1, 0, 'AVAILABLE', 8000.0, 'AC, Attached Bathroom, Study Table, Wardrobe', 'Floor 1', 1, NOW()),
  ('B-003', 'DOUBLE',    2, 0, 'AVAILABLE', 5500.0, 'Fan, Shared Bathroom, Study Table',            'Floor 1', 1, NOW()),
  ('B-004', 'DOUBLE',    2, 1, 'AVAILABLE', 5500.0, 'Fan, Shared Bathroom, Study Table',            'Floor 2', 1, NOW()),
  ('B-005', 'TRIPLE',    3, 0, 'AVAILABLE', 4000.0, 'Fan, Common Bathroom, Study Table',            'Floor 2', 1, NOW()),
  ('B-006', 'TRIPLE',    3, 0, 'AVAILABLE', 4000.0, 'Fan, Common Bathroom, Study Table',            'Floor 2', 1, NOW()),
  ('B-007', 'DORMITORY', 6, 0, 'AVAILABLE', 2500.0, 'Fan, Common Bathroom',                         'Floor 3', 1, NOW()),
  ('B-008', 'SINGLE',    1, 0, 'MAINTENANCE', 8000.0, 'AC, Attached Bathroom',                      'Floor 3', 1, NOW());

-- ── Rooms — Moonlight Girls Hostel (hostel_id = 2) ───────────
INSERT INTO rooms (room_number, room_type, capacity, current_occupancy, status, monthly_rent, amenities, floor, hostel_id, created_at)
VALUES
  ('G-001', 'SINGLE',    1, 0, 'AVAILABLE', 8000.0, 'AC, Attached Bathroom, Study Table, Mirror', 'Floor 1', 2, NOW()),
  ('G-002', 'SINGLE',    1, 0, 'AVAILABLE', 8000.0, 'AC, Attached Bathroom, Study Table, Mirror', 'Floor 1', 2, NOW()),
  ('G-003', 'DOUBLE',    2, 0, 'AVAILABLE', 5500.0, 'AC, Shared Bathroom, Study Table',           'Floor 2', 2, NOW()),
  ('G-004', 'DOUBLE',    2, 0, 'AVAILABLE', 5500.0, 'Fan, Shared Bathroom, Study Table',          'Floor 2', 2, NOW()),
  ('G-005', 'TRIPLE',    3, 0, 'AVAILABLE', 4000.0, 'Fan, Common Bathroom',                        'Floor 3', 2, NOW());

-- ── Food Menu — Sunrise Boys Hostel ──────────────────────────
INSERT INTO food_menus (hostel_id, day_of_week, breakfast, lunch, snacks, dinner, week_number, month, created_at)
VALUES
  (1, 'MONDAY',    'Poha + Tea',        'Dal Rice + Sabzi',      'Samosa + Tea',      'Roti + Paneer + Dal',      'W1', 'Current', NOW()),
  (1, 'TUESDAY',   'Idli + Sambar',     'Rajma Chawal',          'Biscuits + Tea',    'Roti + Mix Veg + Curd',    'W1', 'Current', NOW()),
  (1, 'WEDNESDAY', 'Paratha + Curd',    'Chole Bhature',         'Pakoda + Tea',      'Roti + Dal Makhani + Rice','W1', 'Current', NOW()),
  (1, 'THURSDAY',  'Upma + Tea',        'Fried Rice + Manchurian','Bread Pakoda',     'Roti + Aloo Matar + Dal',  'W1', 'Current', NOW()),
  (1, 'FRIDAY',    'Puri Bhaji',        'Pulao + Raita',         'Maggi + Tea',       'Roti + Kadhi + Rice',      'W1', 'Current', NOW()),
  (1, 'SATURDAY',  'Dosa + Chutney',    'Veg Biryani',           'Vada Pav + Tea',    'Roti + Dal Fry + Papad',   'W1', 'Current', NOW()),
  (1, 'SUNDAY',    'Chole + Bhature',   'Special Rice + Sweet',  'Fruit Bowl',        'Special Dinner + Ice Cream','W1', 'Current', NOW());

-- ── Food Menu — Girls Hostel ──────────────────────────────────
INSERT INTO food_menus (hostel_id, day_of_week, breakfast, lunch, snacks, dinner, week_number, month, created_at)
VALUES
  (2, 'MONDAY',    'Sandwich + Juice',  'Dal Makhani + Rice',    'Fruit Chaat',       'Roti + Paneer Butter Masala','W1', 'Current', NOW()),
  (2, 'TUESDAY',   'Oats + Banana',     'Pulao + Raita',         'Cookies + Tea',     'Roti + Chhole + Salad',      'W1', 'Current', NOW()),
  (2, 'WEDNESDAY', 'Idli + Coconut Chutney','Fried Rice + Manchurian','Dhokla + Tea', 'Roti + Palak Paneer',        'W1', 'Current', NOW()),
  (2, 'THURSDAY',  'Poha + Tea',        'Dal Tadka + Rice',      'Samosa + Chutney',  'Roti + Aloo Jeera + Dal',    'W1', 'Current', NOW()),
  (2, 'FRIDAY',    'Paratha + Pickle',  'Rajma Chawal + Papad',  'Maggi',             'Puri + Chhole + Kheer',      'W1', 'Current', NOW()),
  (2, 'SATURDAY',  'Dosa + Sambar',     'Veg Biryani + Raita',   'Bread Pakoda',      'Roti + Dal + Salad',         'W1', 'Current', NOW()),
  (2, 'SUNDAY',    'Aloo Paratha + Curd','Pav Bhaji + Salad',    'Ice Cream',         'Special Dinner + Gulab Jamun','W1','Current', NOW());
