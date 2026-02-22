'use client'

import { useState } from 'react'
import { formatDate, isPast, isToday, getGermanDay } from '@/lib/utils'

interface Props {
  currentUser: string
  thisWeek: Date[]
  nextWeek: Date[]
  officeDays: Record<string, Set<string>>
  onToggle: (date: string) => void
}

export function WeekView({ currentUser, thisWeek, nextWeek, officeDays, onToggle }: Props) {
  const userDays = officeDays[currentUser] || new Set<string>()
  // Datum das gerade animiert wird (Klick-Bestätigung)
  const [animating, setAnimating] = useState<string | null>(null)

  const countDays = (days: Date[]) =>
    days.filter(d => userDays.has(formatDate(d))).length

  const handleClick = (dateStr: string) => {
    console.log('[WeekView] handleClick:', dateStr, '| present:', userDays.has(dateStr))
    setAnimating(dateStr)
    onToggle(dateStr)
    setTimeout(() => setAnimating(null), 350)
  }

  const renderWeek = (days: Date[], label: string) => {
    const count = countDays(days)
    return (
      <div>
        <div className="flex items-center justify-between mb-3">
          <span className="font-mono text-[11px] font-bold text-[#1a1a1a] uppercase tracking-widest">
            {label}
          </span>
          {count > 0 && (
            <span className="font-mono text-[11px] text-[#666666]">
              {count} {count === 1 ? 'tag' : 'tage'} eingetragen
            </span>
          )}
        </div>

        {/* Grid: 2-spaltig auf Mobile, 5-spaltig ab sm */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
          {days.map(day => {
            const dateStr = formatDate(day)
            const past    = isPast(day)
            const today   = isToday(day)
            const present = userDays.has(dateStr)
            const isAnim  = animating === dateStr

            return (
              <button
                key={dateStr}
                onClick={() => !past && handleClick(dateStr)}
                disabled={past}
                title={past ? 'Vergangener Tag' : present ? 'Klicken zum Entfernen' : 'Klicken zum Eintragen'}
                className={[
                  // Basis
                  'relative flex flex-col items-center py-3 px-2 rounded-lg border select-none',
                  'font-mono transition-all duration-150',
                  // Klick-Animation
                  isAnim ? 'scale-110' : 'scale-100',
                  // Zustände
                  past
                    ? 'bg-[#f5f5f5] border-[#e0e0e0] text-[#aaaaaa] cursor-not-allowed'
                    : present
                      // Aktiv: komplett orange
                      ? 'bg-brand border-brand text-white cursor-pointer shadow-md hover:brightness-95'
                      : today
                        // Heute leer: weiß mit orangem Border
                        ? 'bg-white border-2 border-brand text-brand-text cursor-pointer hover:shadow-[0_2px_12px_rgba(232,80,58,0.2)]'
                        // Normal leer: weiß
                        : 'bg-white border-brand-border text-brand-text cursor-pointer hover:shadow-[0_2px_12px_rgba(232,80,58,0.15)] hover:border-brand/40',
                ].join(' ')}
              >
                {/* Wochentag */}
                <span className={[
                  'text-[10px] uppercase tracking-wider mb-1',
                  past    ? 'text-[#aaaaaa]'
                  : present ? 'text-white/80'
                  : today  ? 'text-brand font-bold'
                  : 'text-[#666666]',
                ].join(' ')}>
                  {getGermanDay(day)}
                </span>

                {/* Tageszahl */}
                <span className={[
                  'text-lg font-bold leading-none',
                  past    ? 'text-[#aaaaaa]'
                  : present ? 'text-white'
                  : today  ? 'text-brand'
                  : 'text-[#1a1a1a]',
                ].join(' ')}>
                  {day.getDate()}
                </span>

                {/* Monat */}
                <span className={[
                  'text-[10px] mt-1',
                  past ? 'text-[#aaaaaa]' : present ? 'text-white/70' : 'text-[#888888]',
                ].join(' ')}>
                  {day.toLocaleDateString('de-DE', { month: 'short' })}
                </span>
              </button>
            )
          })}
        </div>
      </div>
    )
  }

  // Prüfen ob nächste Woche noch leer ist
  const nextWeekCount = nextWeek.filter(d => userDays.has(formatDate(d))).length

  return (
    <section>
      <h2 className="mb-5 flex items-center gap-2"
          style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase', color: '#1a1a1a' }}>
        Meine Planung
        <span style={{ fontSize: 11, fontWeight: 400, letterSpacing: 'normal', textTransform: 'none', color: '#888888' }}>— {currentUser}</span>
      </h2>
      <div className="space-y-6">
        {renderWeek(thisWeek, 'Diese Woche')}
        <div>
          {renderWeek(nextWeek, 'Nächste Woche')}
          {/* Hinweis erscheint nur wenn nächste Woche noch leer */}
          {nextWeekCount === 0 && (
            <p className="font-mono text-[11px] mt-3" style={{ color: '#e8503a', fontWeight: 700 }}>
              Klicke auf die Tage um deine Büropräsenz einzutragen.
            </p>
          )}
        </div>
      </div>
    </section>
  )
}
