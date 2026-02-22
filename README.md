# 🏢 Büropräsenz

Team-App zur Büropräsenz-Planung. Wer ist wann im Büro?

**Stack:** Next.js · Supabase · Tailwind CSS · Vercel

---

## Funktionen

- Namenswahl aus vordefinierter Liste (kein Login nötig)
- Persönliche Wochenplanung (aktuelle + nächste Woche)
- Team-Grid: alle Personen auf einen Blick
- Realtime-Updates wenn jemand anderes klickt
- Vergangene Tage nicht editierbar
- Wöchentliche Erinnerung via Edge Function

---

## 1. Supabase einrichten

### 1.1 Projekt erstellen

1. [supabase.com](https://supabase.com) → neues Projekt anlegen
2. Region wählen (z.B. `eu-central-1` Frankfurt)

### 1.2 Datenbank-Tabelle anlegen

Im Supabase-Dashboard: **SQL Editor → New Query** → Inhalt einfügen und ausführen:

```sql
-- Inhalt aus: supabase/migrations/001_create_office_days.sql
```

Die Migration erstellt:
- Tabelle `office_days` mit uniquem Constraint `(name, date)`
- Row Level Security (öffentliches Lesen, Schreiben, Löschen)
- Performance-Indizes
- Realtime-Aktivierung

### 1.3 API-Keys kopieren

**Dashboard → Project Settings → API:**
- `Project URL` → `NEXT_PUBLIC_SUPABASE_URL`
- `anon public` Key → `NEXT_PUBLIC_SUPABASE_ANON_KEY`

---

## 2. Lokale Entwicklung

```bash
# Repository klonen
git clone <repo-url>
cd office-planner

# Abhängigkeiten installieren
npm install

# Umgebungsvariablen setzen
cp .env.local.example .env.local
# .env.local mit deinen Supabase-Werten befüllen

# Dev-Server starten
npm run dev
# → http://localhost:3000
```

---

## 3. Team-Namen anpassen

In `app/page.tsx` die Liste anpassen:

```typescript
export const TEAM_MEMBERS = ['Anna', 'Ben', 'Clara', 'David']
```

> **Wichtig:** Dieselbe Liste muss auch in `supabase/functions/remind/index.ts` aktuell gehalten werden.

---

## 4. Vercel deployen

### 4.1 Vercel-Projekt erstellen

```bash
# Vercel CLI installieren (optional)
npm i -g vercel

# Deployen
vercel
```

Oder direkt über [vercel.com](https://vercel.com): **New Project → Git Repository importieren**

### 4.2 Environment Variables in Vercel setzen

**Vercel Dashboard → Project → Settings → Environment Variables:**

| Variable | Wert |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | `https://xxx.supabase.co` |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | `eyJ...` |

Für alle Environments: **Production**, **Preview**, **Development** aktivieren.

### 4.3 Redeploy

Nach dem Setzen der Variables: **Deployments → Redeploy** (oder nächster Push löst es automatisch aus).

---

## 5. Edge Function (Erinnerung) deployen

Die `remind`-Funktion gibt zurück, wer für nächste Woche noch nichts eingetragen hat.

### 5.1 Supabase CLI installieren

```bash
brew install supabase/tap/supabase
```

### 5.2 Function deployen

```bash
# Im Projekt-Ordner
supabase login
supabase link --project-ref DEIN-PROJEKT-REF

# Function deployen
supabase functions deploy remind
```

### 5.3 Manuell testen

```bash
curl -X POST \
  https://DEIN-PROJEKT.supabase.co/functions/v1/remind \
  -H "Authorization: Bearer DEIN_ANON_KEY"
```

**Beispiel-Antwort:**
```json
{
  "nextWeek": {
    "from": "2024-02-26",
    "to": "2024-03-01",
    "dates": ["2024-02-26", "2024-02-27", "2024-02-28", "2024-02-29", "2024-03-01"]
  },
  "summary": {
    "total": 4,
    "missingCount": 2,
    "allComplete": false
  },
  "missingEntries": ["Ben", "David"],
  "hasEntries": ["Anna", "Clara"],
  "checkedAt": "2024-02-23T10:00:00.000Z"
}
```

---

## 6. Automatische Erinnerung (jeden Freitag)

### Option A: n8n (empfohlen)

1. Neuen Workflow erstellen
2. **Cron Trigger** Node: `0 9 * * 5` (jeden Freitag 9 Uhr)
3. **HTTP Request** Node:
   - Method: `POST`
   - URL: `https://DEIN-PROJEKT.supabase.co/functions/v1/remind`
   - Header: `Authorization: Bearer DEIN_ANON_KEY`
4. Optional: **IF** Node prüft ob `missingEntries.length > 0`
5. Optional: **Slack/Email** Node mit Erinnerung an die fehlenden Personen

### Option B: Supabase Cron (pg_cron)

```sql
-- Im SQL Editor ausführen
select cron.schedule(
  'friday-reminder',
  '0 9 * * 5',  -- Jeden Freitag 9 Uhr UTC
  $$
    select net.http_post(
      url := 'https://DEIN-PROJEKT.supabase.co/functions/v1/remind',
      headers := '{"Authorization": "Bearer DEIN_ANON_KEY"}'::jsonb
    )
  $$
);
```

---

## Projektstruktur

```
office-planner/
├── app/
│   ├── layout.tsx          # Root Layout mit JetBrains Mono
│   ├── page.tsx            # Hauptseite (State, Supabase, Toggle-Logik)
│   └── globals.css         # Tailwind + Scrollbar-Styles
├── components/
│   ├── NameSelector.tsx    # Namenswahl beim ersten Öffnen
│   ├── WeekView.tsx        # Persönliche Wochenplanung
│   └── TeamOverview.tsx    # Team-Grid mit allen Personen
├── lib/
│   ├── supabase.ts         # Supabase-Client
│   └── utils.ts            # Datums-Hilfsfunktionen
├── supabase/
│   ├── functions/remind/   # Edge Function für Erinnerungen
│   └── migrations/         # SQL-Migration für Tabelle
└── .env.local.example      # Vorlage für Umgebungsvariablen
```
