create table if not exists treatments (
  id text primary key,
  minutes integer not null check (minutes between 5 and 240),
  position integer not null
);

create table if not exists appointments (
  id integer generated always as identity primary key,
  -- Random and unguessable: whoever has it can open the patient's page.
  token text not null unique default replace(gen_random_uuid()::text, '-', ''),
  patient_name text not null check (length(patient_name) between 1 and 80),
  phone text,
  treatment_id text not null references treatments(id),
  kind text not null check (kind in ('phone', 'online', 'walk_in', 'emergency')),
  day date not null,
  starts_at timestamptz not null,
  ends_at timestamptz not null check (ends_at > starts_at),
  status text not null default 'booked'
    check (status in ('booked', 'arrived', 'in_chair', 'done', 'no_show', 'cancelled')),
  arrived_at timestamptz,
  started_at timestamptz,
  finished_at timestamptz,
  created_at timestamptz not null default now(),
  -- Booked slots never overlap. Emergencies join the queue instead.
  constraint no_overlap exclude using gist (tstzrange(starts_at, ends_at) with &&)
    where (kind <> 'emergency' and status not in ('no_show', 'cancelled'))
);

create index if not exists appointments_day on appointments (day);

-- One dentist: one patient in the chair per day.
create unique index if not exists one_in_chair on appointments (day) where status = 'in_chair';

-- Recent clinic login tries, to slow down password guessing.
create table if not exists login_tries (at timestamptz not null);
