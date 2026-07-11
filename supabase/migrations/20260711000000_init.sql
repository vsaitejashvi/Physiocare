-- ============================================
-- PHYSIOCARE DB INITIAL MIGRATION
-- ============================================

-- Enable pgcrypto for generating random UUIDs if needed
create extension if not exists pgcrypto;

-- ============================================
-- 1. ENUMS AND SEQUENCES
-- ============================================
create type user_role as enum ('physio', 'admin', 'super_admin');

create type booking_status as enum (
  'pending', 'accepted', 'checked_in', 'in_progress', 'completed', 'cancelled'
);

create type body_view as enum ('front', 'back');

create type package_type as enum ('single', 'package');

create type payment_mode as enum ('online', 'cash', 'other');

create type notification_type as enum (
  'booking_accepted', 'followup_day_complete', 'package_complete'
);

create sequence patient_reg_seq start 101;

-- ============================================
-- 2. TABLES DEFINITIONS
-- ============================================

-- A. PROFILES (Linked to Supabase Auth.users)
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role user_role not null default 'physio',
  full_name text,
  created_at timestamptz default now()
);

-- B. PHYSIOS DIRECTORY (Public Display Bios)
create table public.physios (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  photo_url text,
  credentials text,
  specialty_bio text,
  is_active boolean default true,
  created_at timestamptz default now()
);

-- C. PATIENTS (sequential reg_number via sequence)
create table public.patients (
  id uuid primary key default gen_random_uuid(),
  reg_number int not null default nextval('patient_reg_seq') unique,
  name text not null,
  phone text not null,
  age int,
  address text,
  alt_contact text,
  chief_complaint text,
  preferred_physio_id uuid references public.physios(id) on delete set null,
  created_at timestamptz default now()
);

-- D. BOOKINGS (Queue appointments)
create table public.bookings (
  id uuid primary key default gen_random_uuid(),
  patient_id uuid not null references public.patients(id) on delete cascade,
  status booking_status not null default 'pending',
  preferred_time_slot timestamptz,
  accepted_by_physio_id uuid references public.physios(id) on delete set null,
  accepted_at timestamptz,
  checked_in_at timestamptz,
  created_at timestamptz default now()
);

-- E. ASSESSMENTS (Initial clinical forms)
create table public.assessments (
  id uuid primary key default gen_random_uuid(),
  patient_id uuid not null references public.patients(id) on delete cascade,
  booking_id uuid not null references public.bookings(id) on delete cascade,
  physio_id uuid references public.physios(id) on delete set null,
  chief_complaint text,
  subjective_assessment text,
  special_tests text, -- stringified JSON results array
  investigations_findings text,
  short_term_goals text,
  long_term_goals text,
  management_plan text,
  home_exercises text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- F. BODY CHART MARKERS (Pain coordinate positions on SVG)
create table public.body_chart_markers (
  id uuid primary key default gen_random_uuid(),
  assessment_id uuid not null references public.assessments(id) on delete cascade,
  view body_view not null,
  x numeric not null,
  y numeric not null,
  note text,
  created_at timestamptz default now()
);

-- G. PACKAGES (Billing structures)
create table public.packages (
  id uuid primary key default gen_random_uuid(),
  patient_id uuid not null references public.patients(id) on delete cascade,
  booking_id uuid references public.bookings(id) on delete set null,
  type package_type not null,
  total_days int not null default 1,
  price numeric(10,2) not null,
  created_at timestamptz default now()
);

-- H. FOLLOW-UPS (Chronological session checklist)
create table public.follow_ups (
  id uuid primary key default gen_random_uuid(),
  package_id uuid not null references public.packages(id) on delete cascade,
  day_number int not null,
  notes text,
  physio_id uuid references public.physios(id) on delete set null,
  session_start timestamptz,
  session_end timestamptz,
  completed_at timestamptz,
  created_at timestamptz default now(),
  unique (package_id, day_number)
);

-- I. PAYMENTS (Invoice records)
create table public.payments (
  id uuid primary key default gen_random_uuid(),
  patient_id uuid not null references public.patients(id) on delete cascade,
  package_id uuid references public.packages(id) on delete set null,
  amount numeric(10,2) not null,
  mode payment_mode not null,
  utr_reference text,
  created_at timestamptz default now()
);

-- J. NOTIFICATIONS (Log of WhatsApp/SMS queues)
create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  patient_id uuid not null references public.patients(id) on delete cascade,
  type notification_type not null,
  message text not null,
  sent_at timestamptz,
  status text default 'pending',
  created_at timestamptz default now()
);

-- ============================================
-- 3. INDEXES FOR PERFORMANCE
-- ============================================
create index idx_bookings_status on public.bookings(status);
create index idx_bookings_patient on public.bookings(patient_id);
create index idx_assessments_booking on public.assessments(booking_id);
create index idx_assessments_patient on public.assessments(patient_id);
create index idx_body_markers_assessment on public.body_chart_markers(assessment_id);
create index idx_followups_package on public.follow_ups(package_id);
create index idx_payments_patient on public.payments(patient_id);
create index idx_notifications_patient on public.notifications(patient_id);

-- ============================================
-- 4. NEW AUTH USER TRIGGER
-- ============================================
-- Automatically create a profile when a new user signs up in Supabase Auth
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, role, full_name)
  values (
    new.id,
    coalesce((new.raw_app_meta_data->>'role')::user_role, 'physio'),
    coalesce(new.raw_user_meta_data->>'full_name', '')
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ============================================
-- 5. RLS ROLE HELPER FUNCTION
-- ============================================
create or replace function public.current_user_role()
returns user_role
language sql
security definer
set search_path = public
stable
as $$
  select role from public.profiles where id = auth.uid();
$$;

-- ============================================
-- 6. ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================
alter table public.profiles enable row level security;
alter table public.physios enable row level security;
alter table public.patients enable row level security;
alter table public.bookings enable row level security;
alter table public.assessments enable row level security;
alter table public.body_chart_markers enable row level security;
alter table public.packages enable row level security;
alter table public.follow_ups enable row level security;
alter table public.payments enable row level security;
alter table public.notifications enable row level security;

-- A. PROFILES
create policy "Authenticated users can read profiles" on public.profiles
  for select to authenticated using (true);

create policy "Users can update their own profile" on public.profiles
  for update to authenticated
  using (id = auth.uid())
  with check (id = auth.uid());

create policy "Super admin can manage profiles" on public.profiles
  for all to authenticated
  using (public.current_user_role() = 'super_admin')
  with check (public.current_user_role() = 'super_admin');

-- B. PHYSIOS DIRECTORY
create policy "Anyone can select physios directory" on public.physios
  for select using (true);

create policy "Super admin can manage physios directory" on public.physios
  for all to authenticated
  using (public.current_user_role() = 'super_admin')
  with check (public.current_user_role() = 'super_admin');

-- C. PATIENTS
create policy "Anon/Public can insert new patient" on public.patients
  for insert with check (true);

create policy "Staff can view patient records" on public.patients
  for select to authenticated
  using (public.current_user_role() in ('physio', 'admin', 'super_admin'));

create policy "Staff can update patient records" on public.patients
  for update to authenticated
  using (public.current_user_role() in ('physio', 'admin', 'super_admin'))
  with check (public.current_user_role() in ('physio', 'admin', 'super_admin'));

create policy "Admin can delete patient records" on public.patients
  for delete to authenticated
  using (public.current_user_role() in ('admin', 'super_admin'));

-- D. BOOKINGS
create policy "Anon/Public can create bookings" on public.bookings
  for insert with check (true);

create policy "Staff can view bookings" on public.bookings
  for select to authenticated
  using (public.current_user_role() in ('physio', 'admin', 'super_admin'));

create policy "Staff can update bookings" on public.bookings
  for update to authenticated
  using (public.current_user_role() in ('physio', 'admin', 'super_admin'))
  with check (public.current_user_role() in ('physio', 'admin', 'super_admin'));

create policy "Admin can delete bookings" on public.bookings
  for delete to authenticated
  using (public.current_user_role() in ('admin', 'super_admin'));

-- E. ASSESSMENTS
create policy "Staff can view assessments" on public.assessments
  for select to authenticated
  using (public.current_user_role() in ('physio', 'admin', 'super_admin'));

create policy "Staff can insert/update assessments" on public.assessments
  for all to authenticated
  using (public.current_user_role() in ('physio', 'admin', 'super_admin'))
  with check (public.current_user_role() in ('physio', 'admin', 'super_admin'));

-- F. BODY CHART MARKERS
create policy "Staff can view body markers" on public.body_chart_markers
  for select to authenticated
  using (public.current_user_role() in ('physio', 'admin', 'super_admin'));

create policy "Staff can manage body markers" on public.body_chart_markers
  for all to authenticated
  using (public.current_user_role() in ('physio', 'admin', 'super_admin'))
  with check (public.current_user_role() in ('physio', 'admin', 'super_admin'));

-- G. PACKAGES
create policy "Staff can view packages" on public.packages
  for select to authenticated
  using (public.current_user_role() in ('physio', 'admin', 'super_admin'));

create policy "Staff can manage packages" on public.packages
  for all to authenticated
  using (public.current_user_role() in ('physio', 'admin', 'super_admin'))
  with check (public.current_user_role() in ('physio', 'admin', 'super_admin'));

-- H. FOLLOW UPS
create policy "Staff can view follow ups" on public.follow_ups
  for select to authenticated
  using (public.current_user_role() in ('physio', 'admin', 'super_admin'));

create policy "Staff can manage follow ups" on public.follow_ups
  for all to authenticated
  using (public.current_user_role() in ('physio', 'admin', 'super_admin'))
  with check (public.current_user_role() in ('physio', 'admin', 'super_admin'));

-- I. PAYMENTS
create policy "Admin/Super admin can view payments" on public.payments
  for select to authenticated
  using (public.current_user_role() in ('admin', 'super_admin'));

create policy "Staff can record payments" on public.payments
  for insert to authenticated
  with check (public.current_user_role() in ('physio', 'admin', 'super_admin'));

create policy "Super admin can manage payments" on public.payments
  for all to authenticated
  using (public.current_user_role() = 'super_admin')
  with check (public.current_user_role() = 'super_admin');

-- J. NOTIFICATIONS
create policy "Admin/Super admin can view notification logs" on public.notifications
  for select to authenticated
  using (public.current_user_role() in ('admin', 'super_admin'));

create policy "Staff can insert notifications queue" on public.notifications
  for insert to authenticated
  with check (public.current_user_role() in ('physio', 'admin', 'super_admin'));

create policy "Super admin can manage notification logs" on public.notifications
  for all to authenticated
  using (public.current_user_role() = 'super_admin')
  with check (public.current_user_role() = 'super_admin');


