-- ============================================================
-- GCV PHYSIOCARE - SCHEMA UPDATES MIGRATION
-- ============================================================

-- Disable transaction wrap warnings if enums need to be altered outside transactions
-- Note: Postgres ALLOWS altering enums (adding values) as long as it's not run in a transaction,
-- but since Supabase runs migrations with standard scripts, we can alter enums safely.

-- 1. ASSESSMENTS TABLE UPDATES
alter table public.assessments add column if not exists diagnosis text;

-- Add unique constraint to enforce at most one assessment per patient
alter table public.assessments add constraint unique_patient_assessment unique (patient_id);

-- 2. BOOKINGS TABLE UPDATES
alter table public.bookings add column if not exists checked_in_at timestamptz;

-- 3. PAYMENTS - ADD CARD TO PAYMENT MODE ENUM
alter type public.payment_mode add value if not exists 'card';

-- 4. NOTIFICATIONS - ADD APPOINTMENT REMINDER TO NOTIFICATION TYPE ENUM
alter type public.notification_type add value if not exists 'appointment_reminder';

-- 5. ROLES - RENAME ADMIN TO RECEPTION_ADMIN
alter type public.user_role rename value 'admin' to 'reception_admin';

-- 6. CREATE REPORT DOWNLOADS TRACKING TABLE
create table if not exists public.report_downloads (
  id uuid primary key default gen_random_uuid(),
  patient_id uuid not null references public.patients(id) on delete cascade,
  report_type text not null, -- 'full_report' | 'home_exercise'
  downloaded_by uuid references public.profiles(id) on delete set null,
  downloaded_at timestamptz default now()
);

-- Enable RLS on report_downloads
alter table public.report_downloads enable row level security;

-- 7. RE-APPLY ROW LEVEL SECURITY POLICIES FOR REVISED ROLES

-- Drop old policies to prevent collision/errors
drop policy if exists "Staff can view patient records" on public.patients;
drop policy if exists "Staff can update patient records" on public.patients;
drop policy if exists "Admin can delete patient records" on public.patients;
drop policy if exists "Staff can view bookings" on public.bookings;
drop policy if exists "Staff can update bookings" on public.bookings;
drop policy if exists "Admin can delete bookings" on public.bookings;
drop policy if exists "Staff can view assessments" on public.assessments;
drop policy if exists "Staff can insert/update assessments" on public.assessments;
drop policy if exists "Staff can view body markers" on public.body_chart_markers;
drop policy if exists "Staff can manage body markers" on public.body_chart_markers;
drop policy if exists "Staff can view follow ups" on public.follow_ups;
drop policy if exists "Staff can manage follow ups" on public.follow_ups;
drop policy if exists "Admin/Super admin can view payments" on public.payments;
drop policy if exists "Staff can record payments" on public.payments;
drop policy if exists "Admin/Super admin can view notification logs" on public.notifications;
drop policy if exists "Staff can insert notifications queue" on public.notifications;

-- Recreate policies with split reception_admin / super_admin gating:

-- A. PATIENTS (reception_admin can select, update, and delete)
create policy "Staff can view patient records" on public.patients
  for select to authenticated
  using (public.current_user_role() in ('physio', 'reception_admin', 'super_admin'));

create policy "Staff can update patient records" on public.patients
  for update to authenticated
  using (public.current_user_role() in ('physio', 'reception_admin', 'super_admin'))
  with check (public.current_user_role() in ('physio', 'reception_admin', 'super_admin'));

create policy "Admin can delete patient records" on public.patients
  for delete to authenticated
  using (public.current_user_role() in ('reception_admin', 'super_admin'));

-- B. BOOKINGS (reception_admin can select, update, and delete)
create policy "Staff can view bookings" on public.bookings
  for select to authenticated
  using (public.current_user_role() in ('physio', 'reception_admin', 'super_admin'));

create policy "Staff can update bookings" on public.bookings
  for update to authenticated
  using (public.current_user_role() in ('physio', 'reception_admin', 'super_admin'))
  with check (public.current_user_role() in ('physio', 'reception_admin', 'super_admin'));

create policy "Admin can delete bookings" on public.bookings
  for delete to authenticated
  using (public.current_user_role() in ('reception_admin', 'super_admin'));

-- C. ASSESSMENTS (reception_admin explicitly EXCLUDED)
create policy "Staff can view assessments" on public.assessments
  for select to authenticated
  using (public.current_user_role() in ('physio', 'super_admin'));

create policy "Staff can insert/update assessments" on public.assessments
  for all to authenticated
  using (public.current_user_role() in ('physio', 'super_admin'))
  with check (public.current_user_role() in ('physio', 'super_admin'));

-- D. BODY CHART MARKERS (reception_admin explicitly EXCLUDED)
create policy "Staff can view body markers" on public.body_chart_markers
  for select to authenticated
  using (public.current_user_role() in ('physio', 'super_admin'));

create policy "Staff can manage body markers" on public.body_chart_markers
  for all to authenticated
  using (public.current_user_role() in ('physio', 'super_admin'))
  with check (public.current_user_role() in ('physio', 'super_admin'));

-- E. FOLLOW UPS (reception_admin explicitly EXCLUDED)
create policy "Staff can view follow ups" on public.follow_ups
  for select to authenticated
  using (public.current_user_role() in ('physio', 'super_admin'));

create policy "Staff can manage follow ups" on public.follow_ups
  for all to authenticated
  using (public.current_user_role() in ('physio', 'super_admin'))
  with check (public.current_user_role() in ('physio', 'super_admin'));

-- F. PAYMENTS (reception_admin and super_admin only)
create policy "Admin/Super admin can view payments" on public.payments
  for select to authenticated
  using (public.current_user_role() in ('reception_admin', 'super_admin'));

create policy "Staff can record payments" on public.payments
  for insert to authenticated
  with check (public.current_user_role() in ('physio', 'reception_admin', 'super_admin'));

-- G. NOTIFICATIONS (reception_admin and super_admin only)
create policy "Admin/Super admin can view notification logs" on public.notifications
  for select to authenticated
  using (public.current_user_role() in ('reception_admin', 'super_admin'));

create policy "Staff can insert notifications queue" on public.notifications
  for insert to authenticated
  with check (public.current_user_role() in ('physio', 'reception_admin', 'super_admin'));

-- H. REPORT DOWNLOADS
create policy "Staff can view downloads log" on public.report_downloads
  for select to authenticated
  using (public.current_user_role() in ('reception_admin', 'super_admin', 'physio'));

create policy "Staff/Public can record downloads log" on public.report_downloads
  for insert with check (true);
