-- Clínica-Escola Integrada Ana Lúcia Chaves Fecury
-- Contrato inicial para a próxima etapa de persistência.
-- Não execute este arquivo sem antes definir autenticação e a Edge Function
-- responsável por autorizar criação, consulta e cancelamento.

create extension if not exists pgcrypto;

do $$
begin
  create type public.appointment_status as enum ('scheduled', 'cancelled', 'completed');
exception
  when duplicate_object then null;
end $$;

create table if not exists public.appointments (
  id uuid primary key default gen_random_uuid(),
  protocol text not null unique,
  service_id text,
  specialty_id text not null,
  professional text not null,
  appointment_date date not null,
  appointment_time time without time zone not null,
  patient_name text not null,
  patient_cpf text,
  patient_birth date,
  patient_phone text not null,
  patient_email text,
  patient_address text,
  purpose text,
  status public.appointment_status not null default 'scheduled',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists appointments_schedule_idx
  on public.appointments (specialty_id, appointment_date, appointment_time);

create index if not exists appointments_patient_phone_idx
  on public.appointments (patient_phone);

alter table public.appointments enable row level security;

-- O navegador não recebe permissão para ler ou gravar esta tabela.
-- O acesso futuro deverá passar por uma Edge Function/servidor que valide
-- identidade, autorização e disponibilidade antes de usar a service_role.
revoke all on table public.appointments from anon, authenticated;

-- A service_role do Supabase ignora RLS, portanto nunca deve ser enviada ao
-- frontend. Ela só poderá ser usada no ambiente de servidor protegido.
