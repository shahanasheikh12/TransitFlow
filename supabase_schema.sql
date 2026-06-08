-- ==========================================
-- Supabase PostgreSQL Database Schema
-- Smart Bus Schedule & Driver Reward System
-- ==========================================

-- Clean up existing tables (optional, for clean setup)
DROP TABLE IF EXISTS active_trips CASCADE;
DROP TABLE IF EXISTS credit_history CASCADE;
DROP TABLE IF EXISTS tracking CASCADE;
DROP TABLE IF EXISTS timetables CASCADE;
DROP TABLE IF EXISTS drivers CASCADE;
DROP TABLE IF EXISTS routes CASCADE;
DROP TABLE IF EXISTS admins CASCADE;

-- 1. Admins Table
CREATE TABLE admins (
  id serial PRIMARY KEY,
  username text UNIQUE NOT NULL,
  password text NOT NULL
);

-- 2. Routes Table
CREATE TABLE routes (
  id serial PRIMARY KEY,
  route_name text NOT NULL,
  start_location text NOT NULL,
  end_location text NOT NULL
);

-- 3. Drivers Table
CREATE TABLE drivers (
  id serial PRIMARY KEY,
  name text NOT NULL,
  phone text UNIQUE NOT NULL,
  password text NOT NULL,
  route_id integer REFERENCES routes(id) ON DELETE SET NULL,
  credits integer DEFAULT 0
);

-- 4. Timetables Table
CREATE TABLE timetables (
  id serial PRIMARY KEY,
  route_id integer REFERENCES routes(id) ON DELETE CASCADE,
  departure_time text NOT NULL,
  arrival_time text NOT NULL,
  stops jsonb NOT NULL
);

-- 5. Tracking Table
CREATE TABLE tracking (
  id serial PRIMARY KEY,
  driver_id integer REFERENCES drivers(id) ON DELETE CASCADE,
  latitude double precision NOT NULL,
  longitude double precision NOT NULL,
  status text DEFAULT 'ON TIME',
  timestamp timestamptz DEFAULT CURRENT_TIMESTAMP
);

-- 6. Credit History Table
CREATE TABLE credit_history (
  id serial PRIMARY KEY,
  driver_id integer REFERENCES drivers(id) ON DELETE CASCADE,
  points integer NOT NULL,
  reason text NOT NULL,
  timestamp timestamptz DEFAULT CURRENT_TIMESTAMP
);

-- 7. Active Trips Table
CREATE TABLE active_trips (
  id serial PRIMARY KEY,
  driver_id integer UNIQUE REFERENCES drivers(id) ON DELETE CASCADE,
  timetable_id integer REFERENCES timetables(id) ON DELETE CASCADE,
  start_time timestamptz DEFAULT CURRENT_TIMESTAMP,
  status text DEFAULT 'ON TIME',
  delay_minutes integer DEFAULT 0,
  current_stop_index integer DEFAULT 0,
  max_delay_experienced integer DEFAULT 0
);

-- ==========================================
-- Seed Initial Dummy Data
-- ==========================================

-- Seed Admins (Admin / admin123 hashed via bcrypt)
INSERT INTO admins (username, password) VALUES 
('Admin', '$2a$10$OU6f6lNwCjB22xhSBLh3L.lhJCqzdMN8LypzhdIli1llSLOQfAKou'); -- admin123 hash

-- Seed Routes (Postgres auto-assigns IDs 1, 2, 3)
INSERT INTO routes (route_name, start_location, end_location) VALUES
('42B Express', 'Central Station', 'North Harbor Terminal'),
('15 Local', 'South Station', 'East Side Hub'),
('10 Downtown', 'Westside Hub', 'Central Station');

-- Seed Timetables (assumes routes 1, 2, 3 created in order)
INSERT INTO timetables (route_id, departure_time, arrival_time, stops) VALUES
(1, '08:30', '10:15', '["Central Station", "Park Avenue", "Madison Sq. Garden", "North Harbor Terminal"]'),
(2, '11:00', '12:45', '["South Station", "Main Street", "Shopping Center", "East Side Hub"]'),
(3, '14:30', '15:15', '["Westside Hub", "Broad St", "Central Station"]');

-- Seed Drivers (assumes drivers 1, 2, 3, 4 created in order)
INSERT INTO drivers (name, phone, password, route_id, credits) VALUES
('Michael Scott', '123-456-7890', '$2a$10$43zV5vkhzw/P5fci.ZoDpeLP0E4kh7cElqpGlVVjrXHcyholsoUPK', 1, 1250), -- driver123 hash
('Marcus J.', '222-333-4444', '$2a$10$43zV5vkhzw/P5fci.ZoDpeLP0E4kh7cElqpGlVVjrXHcyholsoUPK', 1, 982),
('Elena R.', '555-666-7777', '$2a$10$43zV5vkhzw/P5fci.ZoDpeLP0E4kh7cElqpGlVVjrXHcyholsoUPK', 2, 945),
('David L.', '888-999-0000', '$2a$10$43zV5vkhzw/P5fci.ZoDpeLP0E4kh7cElqpGlVVjrXHcyholsoUPK', 3, 912);

-- Seed Credit History Logs
INSERT INTO credit_history (driver_id, points, reason, timestamp) VALUES
(1, 500, 'Starting Reward Package', now() - INTERVAL '5 days'),
(1, 100, 'Excellent Punctuality Route 42B', now() - INTERVAL '4 days'),
(1, 50, 'Entire route on schedule', now() - INTERVAL '3 days'),
(2, 500, 'Starting Reward Package', now() - INTERVAL '5 days'),
(2, 100, 'Excellent Punctuality Route 42B', now() - INTERVAL '4 days'),
(2, 50, 'Entire route on schedule', now() - INTERVAL '3 days'),
(3, 500, 'Starting Reward Package', now() - INTERVAL '5 days'),
(3, 100, 'Excellent Punctuality Route 15', now() - INTERVAL '4 days'),
(3, 50, 'Entire route on schedule', now() - INTERVAL '3 days'),
(4, 500, 'Starting Reward Package', now() - INTERVAL '5 days'),
(4, 100, 'Excellent Punctuality Route 10', now() - INTERVAL '4 days'),
(4, 50, 'Entire route on schedule', now() - INTERVAL '3 days');
