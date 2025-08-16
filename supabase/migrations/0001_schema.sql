-- Enable extensions
create extension if not exists "pgcrypto";
create extension if not exists "vector";

-- Ensure a dedicated schema exists for helper functions and JWT claims
create schema if not exists app;

-- Helper to read JWT claims
create or replace function app.jwt() returns jsonb
language sql stable
as $$
  select current_setting('request.jwt.claims', true)::jsonb;
$$;

-- Tenants
create table if not exists tenants (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  logo_url text,
  timezone text default 'Asia/Kolkata',
  wa_phone_number_id text,
  wa_business_id text,
  wa_sender_display text,
  wa_token_encrypted bytea,
  consent_text text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Users
create type user_role as enum ('OWNER','ADMIN','TEACHER','PARENT','STUDENT');

create table if not exists users (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references tenants(id) on delete cascade,
  role user_role not null,
  phone text unique,
  email text,
  pin_hash text not null,
  is_active boolean default true,
  last_login_at timestamptz,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Teachers
create table if not exists teachers (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references tenants(id) on delete cascade,
  user_id uuid not null references users(id) on delete cascade,
  full_name text not null,
  phone text not null,
  whatsapp_opt_in boolean default true,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Batches
create table if not exists batches (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references tenants(id) on delete cascade,
  grade text not null,
  subject text not null,
  section text not null,
  primary_teacher_id uuid references teachers(id),
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table if not exists teacher_batch_assignments (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references tenants(id) on delete cascade,
  teacher_id uuid not null references teachers(id) on delete cascade,
  batch_id uuid not null references batches(id) on delete cascade,
  created_at timestamptz default now()
);

-- Students
create table if not exists students (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references tenants(id) on delete cascade,
  user_id uuid references users(id) on delete set null,
  full_name text not null,
  phone text,
  parent_name text,
  parent_phone text,
  batch_id uuid not null references batches(id) on delete restrict,
  roll_no text,
  is_active boolean default true,
  fee_plan_id uuid,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Attendance
create type attendance_status as enum ('PRESENT','ABSENT');

create table if not exists attendance_sessions (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references tenants(id) on delete cascade,
  batch_id uuid not null references batches(id) on delete cascade,
  session_date date not null,
  notes text
);

create table if not exists attendance (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references tenants(id) on delete cascade,
  session_id uuid not null references attendance_sessions(id) on delete cascade,
  student_id uuid not null references students(id) on delete cascade,
  status attendance_status not null,
  notified boolean default false,
  notified_at timestamptz
);

-- Fees
create type fee_interval as enum ('MONTHLY');

create table if not exists fee_plans (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references tenants(id) on delete cascade,
  name text not null,
  amount_cents int not null,
  interval fee_interval not null default 'MONTHLY',
  due_day smallint not null,
  editable_by_teacher boolean default true
);

create type invoice_status as enum ('DUE','PARTIAL','PAID');

create table if not exists invoices (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references tenants(id) on delete cascade,
  student_id uuid not null references students(id) on delete cascade,
  fee_plan_id uuid not null references fee_plans(id) on delete restrict,
  period_start date not null,
  period_end date not null,
  due_date date not null,
  amount_cents int not null,
  status invoice_status not null default 'DUE',
  paid_at timestamptz
);

create table if not exists payments (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references tenants(id) on delete cascade,
  invoice_id uuid not null references invoices(id) on delete cascade,
  amount_cents int not null,
  method text,
  paid_at timestamptz not null default now()
);

-- Materials
create type material_file_type as enum ('PDF','IMAGE','LINK');

create table if not exists materials (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references tenants(id) on delete cascade,
  title text not null,
  file_type material_file_type not null,
  storage_key text,
  public_url text,
  external_url text,
  batch_id uuid,
  uploaded_by uuid references users(id),
  created_at timestamptz default now()
);

-- Announcements
create table if not exists announcements (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references tenants(id) on delete cascade,
  title text not null,
  body text,
  created_by uuid references users(id),
  send_to_whatsapp boolean default false,
  created_at timestamptz default now()
);

create table if not exists announcement_targets (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references tenants(id) on delete cascade,
  announcement_id uuid not null references announcements(id) on delete cascade,
  batch_id uuid,
  student_id uuid
);

-- Timetable
create table if not exists timetable (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references tenants(id) on delete cascade,
  batch_id uuid not null references batches(id) on delete cascade,
  day_of_week smallint not null,
  start_time time not null,
  end_time time not null,
  subject text not null,
  location text,
  teacher_id uuid references teachers(id)
);

-- Reports (HTML path)
create table if not exists reports (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references tenants(id) on delete cascade,
  student_id uuid not null references students(id) on delete cascade,
  month smallint not null,
  year smallint not null,
  public_path text not null,
  created_by uuid references users(id),
  created_at timestamptz default now()
);

-- Messaging
create type template_category as enum ('UTILITY');
create type template_status as enum ('DRAFT','APPROVED');
create type message_status as enum ('QUEUED','SENT','DELIVERED','READ','FAILED');

create table if not exists message_templates (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references tenants(id) on delete cascade,
  name text not null,
  wa_template_name text not null,
  category template_category not null default 'UTILITY',
  body_preview text,
  variables jsonb,
  status template_status not null default 'DRAFT'
);

create table if not exists messages (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references tenants(id) on delete cascade,
  to_phone text not null,
  template text,
  params jsonb,
  wa_message_id text,
  status message_status not null default 'QUEUED',
  error_text text,
  created_at timestamptz default now()
);

-- Consent
create type consent_kind as enum ('WHATSAPP');

create table if not exists consents (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references tenants(id) on delete cascade,
  student_id uuid not null references students(id) on delete cascade,
  parent_phone text not null,
  consent_type consent_kind not null default 'WHATSAPP',
  granted boolean not null default true,
  consent_at timestamptz default now()
);

-- AI / RAG
create table if not exists ai_chunks (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references tenants(id) on delete cascade,
  material_id uuid references materials(id) on delete cascade,
  content text not null,
  embedding vector(768) -- using text-embedding-004 (768 dims as of spec)
);

-- Audit
create table if not exists audit_logs (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references tenants(id) on delete cascade,
  actor_user_id uuid,
  action text not null,
  entity text,
  entity_id uuid,
  meta jsonb,
  created_at timestamptz default now()
);

-- RLS enable
alter table tenants enable row level security;
alter table users enable row level security;
alter table teachers enable row level security;
alter table batches enable row level security;
alter table teacher_batch_assignments enable row level security;
alter table students enable row level security;
alter table attendance_sessions enable row level security;
alter table attendance enable row level security;
alter table fee_plans enable row level security;
alter table invoices enable row level security;
alter table payments enable row level security;
alter table materials enable row level security;
alter table announcements enable row level security;
alter table announcement_targets enable row level security;
alter table timetable enable row level security;
alter table reports enable row level security;
alter table message_templates enable row level security;
alter table messages enable row level security;
alter table consents enable row level security;
alter table ai_chunks enable row level security;
alter table audit_logs enable row level security;

-- Custom tenant isolation policies

-- The tenants table does not have a tenant_id column, so we scope tenants by id
drop policy if exists tenant_isolation_tenants on tenants;
create policy tenant_isolation_tenants on tenants
  using (id::text = coalesce(app.jwt()->>'tenant_id',''))
  with check (id::text = coalesce(app.jwt()->>'tenant_id',''));

-- Apply tenant-based policies to all other tables that include a tenant_id column
do $$
declare t text;
begin
  for t in
    select unnest(array[
      'users','teachers','batches','teacher_batch_assignments','students',
      'attendance_sessions','attendance','fee_plans','invoices','payments','materials',
      'announcements','announcement_targets','timetable','reports','message_templates',
      'messages','consents','ai_chunks','audit_logs'
    ])
  loop
    execute format($f$
      drop policy if exists tenant_isolation_%1$s on %1$s;
      create policy tenant_isolation_%1$s on %1$s
      using (tenant_id::text = coalesce(app.jwt()->>'tenant_id',''))
      with check (tenant_id::text = coalesce(app.jwt()->>'tenant_id',''));
    $f$, t);
  end loop;
end$$;

-- Simple tenant_id policy: match on jwt tenant_id
do $$
declare t text;
begin
  for t in
    select unnest(array[
      'tenants','users','teachers','batches','teacher_batch_assignments','students',
      'attendance_sessions','attendance','fee_plans','invoices','payments','materials',
      'announcements','announcement_targets','timetable','reports','message_templates',
      'messages','consents','ai_chunks','audit_logs'
    ])
  loop
    execute format($f$
      create policy tenant_isolation_%1$s on %1$s
      using (tenant_id::text = coalesce(app.jwt()->>'tenant_id',''))
      with check (tenant_id::text = coalesce(app.jwt()->>'tenant_id',''));
    $f$, t);
  end loop;
end$$;

-- Additional narrow policies (example students: parent/student can select their rows)
-- For brevity, rely on app enforcing extra checks; RLS ensures tenant isolation.
