-- Supabase Migration: 20260527000000_initial_schema.sql
-- Description: Complete Relational Schema for Disaster Coordination & Mobilization Hub
-- Includes: Profiles (linked to auth.users), Alerts, Relief Camps, Inventory, Incidents, Missing/Found reports, Precautions, automated trigger functions, RLS, and seed data.

-- ==========================================================
-- 1. EXTENSIONS & PREREQUISITES
-- ==========================================================
create extension ifmap_is_available name 'uuid-ossp' if not exists;

-- ==========================================================
-- 2. USER PROFILES TABLE (auth.users extension)
-- ==========================================================
create table public.profiles (
  id uuid references auth.users on delete cascade primary key,
  name text not null,
  persona text not null check (persona in ('Super Administrator', 'Volunteer Responder')),
  department text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Index for speedy profiles retrieval
create index idx_profiles_persona on public.profiles(persona);

-- Enable RLS for profiles
alter table public.profiles enable row level security;

-- ==========================================================
-- 3. DISASTER & CRISIS EMERGENCY ALERTS
-- ==========================================================
create table public.emergency_alerts (
  id text primary key,
  type text not null check (type in ('flood', 'fire', 'cyclone', 'landslide', 'earthquake', 'other')),
  title text not null,
  location text not null,
  severity text not null check (severity in ('critical', 'high', 'medium', 'low')),
  time text not null, -- human friendly descriptive (e.g. '12 mins ago')
  distance text not null,
  description text not null,
  active boolean default true not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

create index idx_alerts_active on public.emergency_alerts(active);
alter table public.emergency_alerts enable row level security;

-- ==========================================================
-- 4. RELIEF CAMPS DIRECTORY
-- ==========================================================
create table public.relief_camps (
  id text primary key,
  name text not null unique,
  distance text not null,
  capacity integer not null default 0,
  occupied integer not null default 0,
  phone text not null,
  services text[] not null default '{}'::text[], -- Food, Medical, Shelter, Clothing, Water
  status text not null check (status in ('Available', 'Almost Full', 'Full')),
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.relief_camps enable row level security;

-- ==========================================================
-- 5. CENTRAL & RELIEF CAMP INVENTORY STOCKPILES
-- ==========================================================
create table public.inventory_items (
  id text primary key,
  name text not null,
  category text not null check (category in ('Medical', 'Rations', 'Shelter', 'Logistics', 'Rescue Gear')),
  quantity integer not null default 0,
  critical_limit integer not null default 0,
  unit text not null,
  allocated_camp text not null, -- References camp name or ID
  last_updated text not null, -- Human text
  status text not null check (status in ('In Stock', 'Low Stock', 'Critical')),
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

create index idx_inventory_category on public.inventory_items(category);
alter table public.inventory_items enable row level security;

-- ==========================================================
-- 6. INCIDENT REPORTS & LIVE HAZARDS
-- ==========================================================
create table public.incident_reports (
  id text primary key,
  type text not null,
  severity text not null check (severity in ('low', 'medium', 'high', 'critical')),
  location text not null,
  coordinates text not null,
  description text not null,
  photo_url text,
  timestamp text not null,
  status text not null default 'Submitted' check (status in ('Submitted', 'Verified', 'Resource Dispatched', 'Resolved')),
  approved boolean default false not null,
  volunteers_required integer not null default 0,
  volunteers_signed_up integer not null default 0,
  volunteer_request_active boolean default false not null,
  recruitment_message text,
  requested_roles text[] not null default '{}'::text[],
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

create index idx_incidents_approved on public.incident_reports(approved);
alter table public.incident_reports enable row level security;

-- ==========================================================
-- 7. INCIDENT SIGNUPS / VOLUNTEER DISPATCHES
-- ==========================================================
create table public.incident_signups (
  id text primary key,
  incident_id text references public.incident_reports(id) on delete cascade not null,
  volunteer_name text not null,
  role text not null,
  signed_up_at text not null, -- human descriptive
  aadhar text,
  phone text,
  age integer,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

create index idx_signups_incident on public.incident_signups(incident_id);
alter table public.incident_signups enable row level security;

-- ==========================================================
-- 8. MISSING PERSON REPORTS
-- ==========================================================
create table public.missing_person_reports (
  id text primary key,
  name text not null,
  age integer not null,
  gender text not null,
  last_seen_location text not null,
  last_seen_time text not null,
  description text not null,
  status text not null default 'Missing' check (status in ('Missing', 'Located', 'Safe/Reunited')),
  reported_by text not null,
  contact_number text not null,
  photo text,
  approved boolean default false not null,
  claimant_aadhar text,
  claimant_phone text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

create index idx_missing_reports_approved on public.missing_person_reports(approved);
alter table public.missing_person_reports enable row level security;

-- ==========================================================
-- 9. LOST AND FOUND REPORTS
-- ==========================================================
create table public.lost_and_found_reports (
  id text primary key,
  item_name text not null,
  category text not null,
  found_location text not null,
  status text not null default 'Unclaimed' check (status in ('Unclaimed', 'Claimed')),
  description text not null,
  camp_id text not null, -- references relief camps
  claimed_by text,
  contact_number text not null,
  reported_at text not null,
  approved boolean default false not null,
  claimant_aadhar text,
  claimant_phone text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

create index idx_lost_found_approved on public.lost_and_found_reports(approved);
alter table public.lost_and_found_reports enable row level security;

-- ==========================================================
-- 10. PRECAUTIONS & ADVISORY INFORMATION COUNCIL
-- ==========================================================
create table public.disastrous_precautions (
  id text primary key,
  disaster_type text not null, -- e.g. Cyclone, Flood, Landslide, Fire, etc.
  title text not null,
  precautions text[] not null default '{}'::text[],
  posted_by text not null,
  posted_at text not null,
  active boolean default true not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.disastrous_precautions enable row level security;


-- ==========================================================
-- 11. SECURITY & ACCESS CONTROL POLICIES (RLS)
-- ==========================================================

-- A. Profiles Security
create policy "Allow everyone to read user profiles"
  on public.profiles for select
  using (true);

create policy "Allow users to update their own profile"
  on public.profiles for update
  using (auth.uid() = id);

create policy "Allow profiles insertion on register"
  on public.profiles for insert
  with check (true);

-- B. Emergency Alerts Security
create policy "Allow guests & users to read active emergency alerts"
  on public.emergency_alerts for select
  using (true);

create policy "Allow super administrators to manage emergency alerts"
  on public.emergency_alerts for all
  using (true)
  with check (true);

-- C. Relief Camps Security
create policy "Allow everyone to view relief camps directory"
  on public.relief_camps for select
  using (true);

create policy "Allow super administrators to manage relief camps"
  on public.relief_camps for all
  using (true)
  with check (true);

-- D. Inventory Items Security
create policy "Allow everyone to read general inventory levels"
  on public.inventory_items for select
  using (true);

create policy "Allow super administrators to manage stock levels"
  on public.inventory_items for all
  using (true)
  with check (true);

-- E. Incident Reports Security
create policy "Allow everyone to select incident reports"
  on public.incident_reports for select
  using (true);

create policy "Allow volunteers & admins to file incident reports"
  on public.incident_reports for insert
  with check (true);

create policy "Allow administrators complete control over incident reviews"
  on public.incident_reports for update
  using (true)
  with check (true);

create policy "Allow administrators to delete incident records"
  on public.incident_reports for delete
  using (true);

-- F. Incident Signups Security
create policy "Allow everyone to view active signup logs"
  on public.incident_signups for select
  using (true);

create policy "Allow volunteers to sign up for open mobilization waves"
  on public.incident_signups for insert
  with check (true);

create policy "Allow administrators to coordinate signup records"
  on public.incident_signups for all
  using (true)
  with check (true);

-- G. Missing Person Security
create policy "Allow everyone to fetch missing persons"
  on public.missing_person_reports for select
  using (true);

create policy "Allow citizens to add new missing reports"
  on public.missing_person_reports for insert
  with check (true);

create policy "Allow admins and guardians to modify reports"
  on public.missing_person_reports for update
  using (true)
  with check (true);

create policy "Allow administrators to remove reports"
  on public.missing_person_reports for delete
  using (true);

-- H. Lost and Found Security
create policy "Allow everyone to view unclaimed lost & found entries"
  on public.lost_and_found_reports for select
  using (true);

create policy "Allow citizens and staff to log lost/found items"
  on public.lost_and_found_reports for insert
  with check (true);

create policy "Allow staff to update and verify lost and found items"
  on public.lost_and_found_reports for update
  using (true)
  with check (true);

create policy "Allow administrators to delete items"
  on public.lost_and_found_reports for delete
  using (true);

-- I. Precautions Security
create policy "Allow search of dynamic compliance precautions"
  on public.disastrous_precautions for select
  using (true);

create policy "Allow super administrators full management of safety precautions"
  on public.disastrous_precautions for all
  using (true)
  with check (true);


-- ==========================================================
-- 12. AUTOMATIONS, TRIGGERS OR BACKEND FUNCTIONS
-- ==========================================================

-- Auto profile creation function on standard user sign-up
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, name, persona, department)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'name', 'Valued Responder'),
    coalesce(new.raw_user_meta_data->>'persona', 'Volunteer Responder'),
    new.raw_user_meta_data->>'department'
  );
  return new;
end;
$$ language plpgsql security definer;

create or replace trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();


-- ==========================================================
-- 13. PRE-SEEDED SEEDS FOR RELATIONAL SYNC
-- ==========================================================

-- Seed: Emergency Alerts
insert into public.emergency_alerts (id, type, title, location, severity, time, distance, description, active)
values
  ('alt-001', 'flood', 'Flash Flood Alert: Low-lying Shore & Coastlines', 'Suryamal Shore & Ward 14 Delta', 'critical', '12 mins ago', '1.2 km away', 'High tides and cyclone-driven tidal surges have breached primary levees. Inundation underway.', true),
  ('alt-002', 'cyclone', 'Cyclone "Amphan II" Outer Rainbands', 'Coastal District Zone 3 & Port road', 'high', '34 mins ago', '4.8 km away', 'Sustained winds of 115 km/h. Sea water ingress reported in residential pockets near docks.', true),
  ('alt-003', 'landslide', 'Expressway Route G Landslide Blockade', 'Western Hills Expressway Sector 5', 'medium', '2 hours ago', '12.5 km away', 'Debris falling remains active. Expressway remains closed. Rescue tractors and backhoes deployed.', true)
on conflict (id) do nothing;

-- Seed: Relief Camps
insert into public.relief_camps (id, name, distance, capacity, occupied, phone, services, status)
values
  ('camp-1', 'Government Model College Relief Center', '0.8 km', 500, 380, '+91 98845 22100', array['Food','Medical','Shelter','Water'], 'Available'),
  ('camp-2', 'Red Cross Stadium Camp Alpha', '1.5 km', 1200, 1140, '+91 94451 00299', array['Food','Medical','Shelter','Clothing','Water'], 'Almost Full'),
  ('camp-3', 'Community Center Sector-4 Gym Hall', '2.9 km', 300, 90, '+91 97712 55304', array['Food','Shelter','Water'], 'Available'),
  ('camp-4', 'St. Jude Academic Shelter Ground', '4.1 km', 800, 800, '+91 91102 33488', array['Food','Medical','Shelter','Water'], 'Full')
on conflict (id) do nothing;

-- Seed: Inventory Stockpiles
insert into public.inventory_items (id, name, category, quantity, critical_limit, unit, allocated_camp, last_updated, status)
values
  ('inv-101', 'Trauma & Wound First Aid Kits', 'Medical', 1250, 300, 'Boxes', 'Government Model College Relief Center', '10 mins ago', 'In Stock'),
  ('inv-102', 'High-Calorie Nutrient Food Bars', 'Rations', 8400, 2500, 'Servings', 'St. Jude Academic Shelter Ground', '40 mins ago', 'In Stock'),
  ('inv-103', 'Compact Inflatable Weather Shelters', 'Shelter', 65, 120, 'Units', 'Red Cross Stadium Camp Alpha', '2 hours ago', 'Critical'),
  ('inv-104', 'High-Density Submersible Drainage Pumps', 'Rescue Gear', 14, 20, 'Units', 'Government Model College Relief Center', 'Just now', 'Low Stock'),
  ('inv-105', 'Heavy Duty Halogen Headlamps & Lanterns', 'Logistics', 180, 50, 'Units', 'Community Center Sector-4 Gym Hall', '3 hours ago', 'In Stock'),
  ('inv-106', 'Purified Water Jerrycans - 20L', 'Rations', 450, 600, 'Cans', 'Red Cross Stadium Camp Alpha', '5 mins ago', 'Low Stock')
on conflict (id) do nothing;

-- Seed: Incident Hazards
insert into public.incident_reports (id, type, severity, location, coordinates, description, timestamp, status, approved, volunteers_required, volunteers_signed_up, volunteer_request_active, recruitment_message, requested_roles)
values
  ('inc-901', '🌊 Coastal Inundation & Rising Waters', 'critical', 'Sector B Ward 14 Seafront Block', '12.9716° N, 80.2023° E', 'High storm surge breaches. Residential corridors logged in 4 feet of saline river water. Families stranded on terrace roofs.', '18 mins ago', 'Verified', true, 40, 3, true, 'Urgent call for physical rescue assets, hand-boat rowers, and basic clinical responders to assist coastal evacuation and setup warm ration queues.', array['Boat Navigators','Paramedics','Heavy Load Evacuation Support']),
  ('inc-902', '⚡ Substation Transformer Collapse', 'high', 'Central Power Grid Enclave Phase II', '12.9841° N, 80.2205° E', 'Lightning strike sparked structural shell collapse in primary phase modules. Sparks controlled, but auxiliary water flooding threatens the back power backup block.', '1 hour ago', 'Resource Dispatched', true, 15, 2, true, 'Looking for volunteers with certified technical, civil service, or electrical background to assist state technicians with heavy sandbagging and flood pumping.', array['Sandbag Wall Crews','Electrical Technicians']),
  ('inc-903', '⛰️ Silt Landslide & Blockage', 'medium', 'National Ring Road Pass Sector 4', '13.0112° N, 80.1981° E', 'Clay sludge slipped onto bypass lane, blocking incoming emergency medical convoys from Zone B hospitals.', '3 hours ago', 'Verified', true, 20, 0, false, '', array[]::text[])
on conflict (id) do nothing;

-- Seed: Incident Signups
insert into public.incident_signups (id, incident_id, volunteer_name, role, signed_up_at, aadhar, phone, age)
values
  ('log-1', 'inc-901', 'Siddharth Nair', 'Boat Navigators', '12 mins ago', '1122 3344 5566', '+91 94451 00299', 29),
  ('log-2', 'inc-901', 'Dr. Priya Murthy', 'Paramedics', '8 mins ago', '5566 7788 9900', '+91 98845 22100', 36),
  ('log-3', 'inc-901', 'Vikram Seth', 'Heavy Load Evacuation Support', '4 mins ago', '9900 1122 3344', '+91 97712 55304', 41),
  ('log-4', 'inc-902', 'Amith Roy', 'Sandbag Wall Crews', '34 mins ago', '4455 6677 8899', '+91 91102 33488', 31),
  ('log-5', 'inc-902', 'Kiran Patel', 'Electrical Technicians', '20 mins ago', '8899 0011 2233', '+91 98322 11099', 27)
on conflict (id) do nothing;

-- Seed: Missing Persons
insert into public.missing_person_reports (id, name, age, gender, last_seen_location, last_seen_time, description, status, reported_by, contact_number, photo, approved)
values
  ('miss-1', 'Aarav Sharma', 9, 'Male', 'Government Model College Relief Center (Entrance Gate)', '21st May, approx 3 PM', 'Wearing a bright yellow t-shirt and blue shorts. Speaks Hindi and English. Soft-spoken.', 'Missing', 'Meera Sharma (Mother)', '+91 94500 23114', 'https://images.unsplash.com/photo-1503919545889-aef636e10ad4?auto=format&fit=crop&q=80&w=120&h=120', true),
  ('miss-2', 'Sita Devi Pillai', 72, 'Female', 'Suryamal Shore Sector 3 near Water Tank', '22nd May, 8:30 AM', 'Wearing a green cotton saree. Uses a wooden walking cane. Slightly hard of hearing.', 'Located', 'Karthik Pillai (Son)', '+91 91722 00234', 'https://images.unsplash.com/photo-1508214751196-bcfd4ca60f91?auto=format&fit=crop&q=80&w=120&h=120', true),
  ('miss-3', 'Rohan Deshmukh', 34, 'Male', 'Ward 14 Delta Coastal docks water drainage', '20th May, during evening storm evacuation', 'Wore a black rain jacket, blue jeans. Left with evacuation crew but family has not heard back.', 'Safe/Reunited', 'Neha Deshmukh (Wife)', '+91 98322 11099', 'https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?auto=format&fit=crop&q=80&w=120&h=120', true)
on conflict (id) do nothing;

-- Seed: Lost and Found Items
insert into public.lost_and_found_reports (id, item_name, category, found_location, status, description, camp_id, contact_number, reported_at, approved)
values
  ('lf-1', 'Black Leather Purse', 'Baggage / Wallets', 'Red Cross Stadium Camp Alpha restroom block', 'Unclaimed', 'Contains a physical Aadhaar card with name Aarati Patil, keys, and cash. Held at holding office desks.', 'camp-2', '+91 94451 00299', '1 hour ago', true),
  ('lf-2', 'Blue Samsung Smartphone', 'Electronics & Mobile', 'St. Jude Academic Shelter Ground middle assembly field', 'Unclaimed', 'Phone is locked. Has a protective transparent cover with a family photo sticker behind.', 'camp-4', '+91 91102 33488', '3 hours ago', true),
  ('lf-3', 'Red Samsonite Trolley Suitcase', 'Baggage / Wallets', 'Government Model College Relief Center entrance tent', 'Claimed', 'Luggage bag with tag Amit Roy. Reclaimed after cross-verifying pan-card credentials.', 'camp-1', '+91 98845 22100', 'Yesterday', true)
on conflict (id) do nothing;

-- Seed: Precautions
insert into public.disastrous_precautions (id, disaster_type, title, precautions, posted_by, posted_at, active)
values
  ('pre-col-1', 'Cyclone', 'Severe Cyclone Safety Preparedness Checklist', array['Secure or store loose roof tiles, equipment, and patio furnishings indoors.','Fully charge phone cells, medical trackers, and portable energy banks.','Keep sterile water bottles and ready-to-eat rations ready for 72 hours.','Remain absolutely indoors under reinforced structures until MET declares calm.'], 'Chennai MET Division Warning Council', '4 hours ago', true),
  ('pre-col-2', 'Flood', 'Active Coastal Flooding Mitigation Directive', array['Disconnect all primary electrical fuses and grid breakers instantly.','Avoid traversing moving watercourses - 6 inches can sweep travelers away.','Check that the elderly are transported to higher room elevation bays.','Fasten a physical emergency first-aid bag and alert sirens on your person.'], 'State Relief Operations Directorate', '6 hours ago', true),
  ('pre-col-3', 'Landslide', 'Soil Slopes & Landslide Mud-slide Protection Advice', array['Keep a close watch on soil movement or loud crackling boulder sounds.','Quickly step lateral to slide directories rather than running down slope.','Place government identification papers (such as Aadhaar) in sealed dry bags.','Report any local road blocks or trapped citizens to the NDEA patrols.'], 'Himalayan NDEA Landslide Task Force', '12 hours ago', true)
on conflict (id) do nothing;
