'use client'

import { useState, useEffect, useCallback, useMemo } from 'react'
import { supabase } from '@/lib/supabase'
import { NameSelector } from '@/components/NameSelector'
import { WeekView } from '@/components/WeekView'
import { TeamOverview } from '@/components/TeamOverview'
import { getWeekDays, formatDate, getWeekNumber } from '@/lib/utils'

// ── Konfiguration ─────────────────────────────────────────────────────────────
export const TEAM_MEMBERS = ['Joachim', 'Jasper', 'Karolin', 'Dirk', 'Ahad', 'Paul', 'Ann-Kristin', 'Erik', 'Paulina', 'André']
const STORAGE_KEY = 'office-planner-name'
// ─────────────────────────────────────────────────────────────────────────────

export default function Home() {
  const [currentUser, setCurrentUser] = useState<string | null>(null)
  const [officeDays, setOfficeDays] = useState<Record<string, Set<string>>>({})
  const [loading, setLoading] = useState(true)
  const [connectionError, setConnectionError] = useState(false)

  const thisWeek = useMemo(() => getWeekDays(0), [])
  const nextWeek  = useMemo(() => getWeekDays(1), [])
  const dateFrom  = useMemo(() => formatDate(thisWeek[0]),   [thisWeek])
  const dateTo    = useMemo(() => formatDate(nextWeek[4]),   [nextWeek])

  // Name aus localStorage laden
  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved && TEAM_MEMBERS.includes(saved)) setCurrentUser(saved)
  }, [])

  // Bürotage laden
  const loadOfficeDays = useCallback(async () => {
    const { data, error } = await supabase
      .from('office_days')
      .select('name, date')
      .gte('date', dateFrom)
      .lte('date', dateTo)

    if (error) {
      console.error('Fehler beim Laden:', error.message)
      setConnectionError(true)
      setLoading(false)
      return
    }

    setConnectionError(false)
    const map: Record<string, Set<string>> = {}
    TEAM_MEMBERS.forEach(n => { map[n] = new Set() })
    data.forEach(({ name, date }) => { if (map[name]) map[name].add(date) })
    setOfficeDays(map)
    setLoading(false)
  }, [dateFrom, dateTo])

  useEffect(() => { loadOfficeDays() }, [loadOfficeDays])

  // Realtime
  useEffect(() => {
    const ch = supabase
      .channel('office_days_changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'office_days' },
        () => loadOfficeDays())
      .subscribe()
    return () => { supabase.removeChannel(ch) }
  }, [loadOfficeDays])

  // Tag umschalten (optimistisch)
  const toggleDay = async (date: string) => {
    if (!currentUser) return
    const isPresent = (officeDays[currentUser] || new Set()).has(date)
    console.log('[toggleDay] date:', date, '| user:', currentUser, '| isPresent:', isPresent)

    setOfficeDays(prev => {
      const s = new Set(prev[currentUser] || new Set<string>())
      isPresent ? s.delete(date) : s.add(date)
      return { ...prev, [currentUser]: s }
    })

    if (isPresent) {
      const { error } = await supabase.from('office_days').delete()
        .eq('name', currentUser).eq('date', date)
      if (error) { console.error(error.message); setConnectionError(true) }
    } else {
      const { error } = await supabase.from('office_days').insert({ name: currentUser, date })
      if (error) { console.error(error.message); setConnectionError(true) }
    }
  }

  const handleNameSelect = (name: string) => {
    localStorage.setItem(STORAGE_KEY, name)
    setCurrentUser(name)
  }

  const handleLogout = () => {
    localStorage.removeItem(STORAGE_KEY)
    setCurrentUser(null)
  }

  if (!currentUser) {
    return <NameSelector names={TEAM_MEMBERS} onSelect={handleNameSelect} />
  }

  // ── Berechnungen für Banners ─────────────────────────────────────────────
  const todayStr       = formatDate(new Date())
  const todayInOffice  = TEAM_MEMBERS.filter(n => (officeDays[n] || new Set()).has(todayStr))
  const isFriday       = new Date().getDay() === 5
  const hasNextWeek    = nextWeek.some(d => (officeDays[currentUser] || new Set()).has(formatDate(d)))

  return (
    <div className="min-h-screen bg-brand-bg">

      {/* ── Navigation ────────────────────────────────────────────────── */}
      <header className="bg-white border-b border-brand-border sticky top-0 z-10 shadow-sm">
        <div className="max-w-5xl mx-auto px-4 md:px-8 py-3 flex items-center justify-between">
          <div>
            <span
              className="text-2xl font-bold text-brand"
              style={{ fontFamily: 'var(--font-serif), Playfair Display, Georgia, serif' }}
            >
              elaboratum
            </span>
            {/* Subheader: Standort + Kalenderwochen */}
            <div className="font-mono text-[11px] mt-0.5" style={{ color: '#444444' }}>
              📍 Büro Köln · KW {getWeekNumber(thisWeek[0])} / KW {getWeekNumber(nextWeek[0])} · {new Date().getFullYear()}
            </div>
          </div>

          <button
            onClick={handleLogout}
            className="font-mono text-xs text-brand border-brand hover:brightness-90
                       flex items-center gap-1.5 rounded transition-all duration-150"
            style={{ border: '1.5px solid #e8503a', padding: '10px 18px', color: '#e8503a' }}
          >
            {/* Stift-Icon */}
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
              <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
            </svg>
            {currentUser} · wechseln
          </button>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 md:px-8 py-6 space-y-6">

        {/* ── Verbindungsfehler-Banner ───────────────────────────────── */}
        {connectionError && (
          <div className="bg-amber-50 border border-amber-200 text-amber-800 font-mono text-xs
                          px-4 py-2.5 rounded flex items-center gap-2">
            <span>⚠️</span>
            Verbindungsfehler – Änderungen werden möglicherweise nicht gespeichert
          </div>
        )}

        {/* ── Freitags-Erinnerung ────────────────────────────────────── */}
        {isFriday && !hasNextWeek && (
          <div className="bg-brand/8 border border-brand/30 text-brand font-mono text-sm
                          px-4 py-3 rounded flex items-center gap-2"
               style={{ backgroundColor: 'rgba(232,80,58,0.07)' }}>
            ⚠️ Vergiss nicht, deine Bürotage für nächste Woche einzutragen!
          </div>
        )}

        {/* ── Heute im Büro – prominente Karte ──────────────────────── */}
        <div className="bg-white border border-brand-border rounded-lg shadow-sm
                        border-l-4 px-5 py-4" style={{ borderLeftColor: '#e8503a' }}>
          <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase', color: '#1a1a1a' }} className="mb-1">
            Heute im Büro
          </div>
          {todayInOffice.length > 0 ? (
            <div className="text-brand-text font-medium text-base">
              {todayInOffice.join(', ')}
            </div>
          ) : (
            <div className="text-brand-muted text-sm">
              Noch niemand für heute eingetragen
            </div>
          )}
        </div>

        {loading ? (
          <div className="space-y-3">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="h-16 bg-white border border-brand-border rounded-lg animate-pulse" />
            ))}
          </div>
        ) : (
          <>
            {/* ── Persönliche Wochenplanung ────────────────────────── */}
            <div className="bg-white border border-brand-border rounded-lg shadow-sm p-5">
              <WeekView
                currentUser={currentUser}
                thisWeek={thisWeek}
                nextWeek={nextWeek}
                officeDays={officeDays}
                onToggle={toggleDay}
              />
            </div>

            {/* ── Team-Übersicht ───────────────────────────────────── */}
            <div className="bg-white border border-brand-border rounded-lg shadow-sm p-5">
              <TeamOverview
                teamMembers={TEAM_MEMBERS}
                thisWeek={thisWeek}
                nextWeek={nextWeek}
                officeDays={officeDays}
                currentUser={currentUser}
              />
            </div>
          </>
        )}
      </main>
    </div>
  )
}
