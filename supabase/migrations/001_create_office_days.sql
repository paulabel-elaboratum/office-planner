-- ============================================================
-- Büropräsenz-Planer: Datenbank-Setup
-- Ausführen in der Supabase SQL-Konsole unter:
-- Dashboard → SQL Editor → New Query → ausführen
-- ============================================================

-- Tabelle erstellen
create table if not exists office_days (
  id         uuid        default gen_random_uuid() primary key,
  name       text        not null,
  date       date        not null,
  created_at timestamptz default now(),

  -- Verhindert doppelte Einträge: jede Person kann pro Tag nur 1x eingetragen sein
  constraint office_days_name_date_unique unique (name, date)
);

-- ── Row Level Security (RLS) ─────────────────────────────────────────────────
-- RLS aktivieren (Pflicht für öffentlichen Zugriff mit Anon-Key)
alter table office_days enable row level security;

-- Alle dürfen lesen (für die Team-Übersicht)
create policy "Öffentliches Lesen"
  on office_days for select
  using (true);

-- Alle dürfen Einträge erstellen (kein Login nötig)
create policy "Öffentliches Eintragen"
  on office_days for insert
  with check (true);

-- Alle dürfen Einträge löschen (für Toggle-Funktion)
create policy "Öffentliches Löschen"
  on office_days for delete
  using (true);

-- ── Performance-Indizes ──────────────────────────────────────────────────────
create index if not exists office_days_date_idx  on office_days (date);
create index if not exists office_days_name_idx  on office_days (name);

-- ── Realtime aktivieren ──────────────────────────────────────────────────────
-- Damit live Updates an alle verbundenen Clients gesendet werden
alter publication supabase_realtime add table office_days;

-- ── Für die Edge Function: REPLICA IDENTITY FULL ────────────────────────────
-- Ermöglicht volle Zeilendaten bei DELETE-Events (optional, aber empfohlen)
alter table office_days replica identity full;
