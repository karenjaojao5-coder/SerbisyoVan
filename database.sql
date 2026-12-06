-- SerbisyoVan: School Service Van Operator
-- Developer: Karen Jao-Jao (BSIT-3C)
-- Import in phpMyAdmin: Import tab > choose this file > Go.

-- 1. users (login) -------------------------------------------------
CREATE TABLE users (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  username      VARCHAR(50)  NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role          ENUM('operator','parent') NOT NULL
);

-- 2. vans ----------------------------------------------------------
CREATE TABLE vans (
  id           INT AUTO_INCREMENT PRIMARY KEY,
  plate_number VARCHAR(20)  NOT NULL UNIQUE,
  model        VARCHAR(60)  NOT NULL,
  seat_count   INT          NOT NULL CHECK (seat_count > 0),
  route        VARCHAR(150) NOT NULL
);

-- 3. pupils (van_id is NULL until the pupil is assigned a van) ------
CREATE TABLE pupils (
  id           INT AUTO_INCREMENT PRIMARY KEY,
  parent_id    INT NOT NULL,
  van_id       INT NULL,
  name         VARCHAR(100) NOT NULL,
  school       VARCHAR(100) NOT NULL,
  pickup_point VARCHAR(150) NOT NULL,
  FOREIGN KEY (parent_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (van_id)    REFERENCES vans(id)  ON DELETE SET NULL
);

-- 4. monthly_fees ---------------------------------------------------
CREATE TABLE monthly_fees (
  id       INT AUTO_INCREMENT PRIMARY KEY,
  pupil_id INT NOT NULL,
  month    CHAR(7) NOT NULL,                       -- format YYYY-MM
  amount   DECIMAL(10,2) NOT NULL,
  status   ENUM('unpaid','paid') NOT NULL DEFAULT 'unpaid',
  UNIQUE KEY one_fee_per_month (pupil_id, month),
  FOREIGN KEY (pupil_id) REFERENCES pupils(id) ON DELETE CASCADE
);

-- SAMPLE DATA ------------------------------------------------------
-- Logins: admin / admin@123   |   parent1, parent2 / parent@123
INSERT INTO users (username, password_hash, role) VALUES
('admin',   '$2y$10$KuyEbRaGTv3ctSNAq5Eo9uug8aCcpd6WNCCZo1yJB8SJzQiDoccoy', 'operator'),
('parent1', '$2y$10$J8KjoT8gktzRBSl2C423YuvpirWSfHOnnyu4SIJBfIxG4/rqrjv3O', 'parent'),
('parent2', '$2y$10$J8KjoT8gktzRBSl2C423YuvpirWSfHOnnyu4SIJBfIxG4/rqrjv3O', 'parent');

-- Van 1 has only 2 seats -> will be FULL (test the FAIL case)
-- Van 2 has 12 seats     -> has room   (test the PASS case)
INSERT INTO vans (plate_number, model, seat_count, route) VALUES
('GAA 1234', 'Toyota HiAce',  2,  'Carmen - Limketkai - Lapasan'),
('NBC 5678', 'Nissan Urvan', 12, 'Bulua - Cogon - Divisoria');

-- Ana and Ben fill Van 1 (2/2). Carlo is in Van 2. Dina has NO van yet.
INSERT INTO pupils (parent_id, van_id, name, school, pickup_point) VALUES
(2, 1,    'Ana Reyes',   'Xavier Grade School', 'Carmen Market'),
(3, 1,    'Ben Santos',  'Xavier Grade School', 'Limketkai Gate'),
(2, 2,    'Carlo Reyes', 'Corpus Christi',      'Bulua Terminal'),
(3, NULL, 'Dina Santos', 'Corpus Christi',      'Cogon Plaza');

INSERT INTO monthly_fees (pupil_id, month, amount, status) VALUES
(1, '2026-11', 1500.00, 'paid'),
(2, '2026-11', 1500.00, 'unpaid'),
(3, '2026-11', 1800.00, 'unpaid'),
(4, '2026-11', 1800.00, 'unpaid');
