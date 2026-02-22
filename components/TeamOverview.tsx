'use client'

import { Fragment } from 'react'
import { formatDate, isPast, isToday, getGermanDay, getWeekNumber } from '@/lib/utils'

const AVATAR_COLORS = [
  '#e8503a', '#3d8b6e', '#6366f1', '#f59e0b', '#ec4899',
  '#06b6d4', '#84cc16', '#8b5cf6', '#f97316', '#14b8a6',
]

const getInitials = (name: string) => {
  const parts = name.split(/[\s-]+/)
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase()
  return name.slice(0, 2).toUpperCase()
}

interface Props {
  teamMembers: string[]
  thisWeek: Date[]
  nextWeek: Date[]
  officeDays: Record<string, Set<string>>
  currentUser: string
}

export function TeamOverview({ teamMembers, thisWeek, nextWeek, officeDays, currentUser }: Props) {
  const allDays  = [...thisWeek, ...nextWeek]
  const todayStr = formatDate(new Date())

  const todayCount = teamMembers.filter(n => (officeDays[n] || new Set()).has(todayStr)).length

  // Grid-Spalten: Namensspalte + 5 Tage + Trenner + 5 Tage
  const gridCols = '180px repeat(5, minmax(44px, 1fr)) 8px repeat(5, minmax(44px, 1fr))'

  return (
    <section>
      {/* Sektionsheader */}
      <div className="flex items-center justify-between mb-4">
        <h2 style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase', color: '#1a1a1a' }}>
          Team-Übersicht
        </h2>
        {todayCount > 0 && (
          <span className="font-mono text-[11px] text-brand border border-brand/30
                           bg-brand/5 px-2 py-0.5 rounded">
            {todayCount} {todayCount === 1 ? 'person' : 'personen'} heute im büro
          </span>
        )}
      </div>

      {/* Horizontal scroll – touch-freundlich auf Mobile */}
      <div className="overflow-x-auto -mx-1 px-1" style={{ WebkitOverflowScrolling: 'touch' }}>
        <div style={{ minWidth: 560 }}>

          {/* ── Kopfzeile (dunkelgrauer Hintergrund) ────────────────── */}
          <div
            className="grid rounded-t-lg"
            style={{ gridTemplateColumns: gridCols, backgroundColor: '#2d2d2d' }}
          >
            {/* KW-Label */}
            <div className="px-4 py-3 font-mono text-[10px] font-bold uppercase tracking-widest" style={{ color: '#ffffff' }}>
              KW {getWeekNumber(thisWeek[0])} / KW {getWeekNumber(nextWeek[0])}
            </div>

            {/* Tages-Spaltenköpfe */}
            {allDays.map((day, i) => {
              const today = isToday(day)
              const past  = isPast(day)

              if (i === 5) return (
                <Fragment key="sep-head">
                  <div style={{ backgroundColor: '#666666' }} />
                  <HeaderCell day={day} today={today} past={past} />
                </Fragment>
              )
              return <HeaderCell key={formatDate(day)} day={day} today={today} past={past} />
            })}
          </div>

          {/* Wochenbeschriftung */}
          <div
            className="grid"
            style={{ gridTemplateColumns: gridCols, backgroundColor: '#3d3d3d' }}
          >
            <div />
            <div className="col-span-5 font-mono text-[9px] font-bold uppercase px-2 py-1" style={{ color: '#ffffff', letterSpacing: '0.1em' }}>
              Diese Woche
            </div>
            <div style={{ backgroundColor: '#666666' }} />
            <div className="col-span-5 font-mono text-[9px] font-bold uppercase px-2 py-1" style={{ color: '#ffffff', letterSpacing: '0.1em' }}>
              Nächste Woche
            </div>
          </div>

          {/* ── Tages-Zähler: Anzahl Personen pro Tag ─────────────── */}
          <div
            className="grid"
            style={{
              gridTemplateColumns: gridCols,
              backgroundColor: '#fff0ed',
              borderLeft: '3px solid #e8503a',
              borderBottom: '2px solid #e8d0cb',
              minHeight: 48,
            }}
          >
            <div className="flex items-center px-4 font-mono uppercase"
                 style={{ color: '#e8503a', fontWeight: 700, fontSize: 11, letterSpacing: '0.1em' }}>
              GESAMT
            </div>
            {allDays.map((day, i) => {
              const count = teamMembers.filter(n => (officeDays[n] || new Set()).has(formatDate(day))).length
              const today = isToday(day)
              if (i === 5) return (
                <Fragment key="sep-count">
                  <div />
                  <div className={`flex items-center justify-center font-mono ${today ? 'bg-[#fdf0ee]' : ''}`}>
                    <span style={{ fontSize: 13, fontWeight: 700, color: count > 0 ? '#e8503a' : '#aaaaaa' }}>{count}</span>
                  </div>
                </Fragment>
              )
              return (
                <div key={formatDate(day)}
                     className={`flex items-center justify-center font-mono ${today ? 'bg-[#fdf0ee]' : ''}`}>
                  <span style={{ fontSize: 13, fontWeight: 700, color: count > 0 ? '#e8503a' : '#aaaaaa' }}>{count}</span>
                </div>
              )
            })}
          </div>

          {/* ── Zeilen ────────────────────────────────────────────── */}
          {teamMembers.map((member, rowIdx) => {
            const memberDays = officeDays[member] || new Set<string>()
            const isMe       = member === currentUser
            const totalDays  = allDays.filter(d => memberDays.has(formatDate(d))).length
            const isLast     = rowIdx === teamMembers.length - 1

            return (
              <div
                key={member}
                className={[
                  'grid transition-colors',
                  isLast ? 'rounded-b-lg' : '',
                  isMe ? 'bg-brand/5' : 'bg-white hover:bg-[#faf8f5]',
                  'border-b border-brand-border last:border-b-0',
                ].join(' ')}
                style={{ gridTemplateColumns: gridCols, minHeight: 52 }}
              >
                {/* Name */}
                <div className="flex items-center gap-2 px-3 py-3">
                  {/* Oranger Punkt für eigenen User */}
                  {isMe && (
                    <span className="w-2 h-2 rounded-full bg-brand shrink-0" />
                  )}
                  {/* Avatar-Kreis mit Initialen */}
                  <span
                    className="flex items-center justify-center rounded-full shrink-0 text-white font-mono font-bold"
                    style={{
                      width: 28,
                      height: 28,
                      fontSize: 10,
                      backgroundColor: AVATAR_COLORS[rowIdx % AVATAR_COLORS.length],
                    }}
                  >
                    {getInitials(member)}
                  </span>
                  {/* Name */}
                  <span
                    className="truncate"
                    style={{ fontSize: 14, fontWeight: 600, color: isMe ? '#e8503a' : '#1a1a1a' }}
                  >
                    {member}
                  </span>
                  {totalDays > 0 && (
                    <span className="font-mono text-[10px] font-bold text-brand-muted/40 ml-auto shrink-0">
                      {totalDays}d
                    </span>
                  )}
                </div>

                {/* Tages-Zellen */}
                {allDays.map((day, i) => {
                  const dateStr = formatDate(day)
                  const present = memberDays.has(dateStr)
                  const past    = isPast(day)
                  const today   = isToday(day)

                  if (i === 5) return (
                    <Fragment key={`sep-row-${member}`}>
                      <div />
                      <DayCell present={present} past={past} today={today} isMe={isMe} />
                    </Fragment>
                  )
                  return (
                    <DayCell key={dateStr} present={present} past={past} today={today} isMe={isMe} />
                  )
                })}
              </div>
            )
          })}

          {/* Legende entfernt – Kacheln sind selbsterklärend */}
        </div>
      </div>
    </section>
  )
}

// ── Sub-Komponenten ──────────────────────────────────────────────────────────

function HeaderCell({ day, today, past }: { day: Date; today: boolean; past: boolean }) {
  return (
    <div
      className={[
        'flex flex-col items-center justify-center py-2.5 px-1',
        // Heute-Spalte: leicht oranger Hintergrund im Header
        today ? 'bg-brand/20' : '',
      ].join(' ')}
    >
      <span className="font-mono text-[9px] uppercase tracking-wider font-bold"
            style={{ color: today ? '#e8503a' : past ? 'rgba(255,255,255,0.35)' : '#ffffff' }}>
        {getGermanDay(day)}
      </span>
      <span className="font-mono text-xs"
            style={{ fontWeight: 600, color: today ? '#e8503a' : past ? 'rgba(255,255,255,0.35)' : '#ffffff' }}>
        {day.getDate()}.
      </span>
    </div>
  )
}

// Einzelne Zelle: orange Pill wenn anwesend, leere Box wenn nicht
function DayCell({ present, past, today, isMe }: {
  present: boolean
  past: boolean
  today: boolean
  isMe: boolean
}) {
  // Heute-Spalten-Hintergrund
  const todayColBg = today ? 'bg-[#fdf0ee]' : ''

  return (
    <div className={`flex items-center justify-center py-2 px-1 ${todayColBg}`}>
      {present ? (
        // ✓ Im Büro: ausgefüllte orange Kachel (min. 28px)
        <div className={[
          'flex items-center justify-center rounded font-bold text-[11px] text-white',
          'min-w-[28px] h-7 px-2',
          past
            ? 'bg-brand/30'                                               // vergangen + eingetragen
            : today
              ? isMe
                ? 'bg-brand shadow-[0_2px_8px_rgba(232,80,58,0.4)]'      // heute + ich
                : 'bg-brand shadow-[0_2px_6px_rgba(232,80,58,0.25)]'     // heute + anderer
              : 'bg-brand/85',                                            // zukünftig
        ].join(' ')}>
          ✓
        </div>
      ) : (
        // Leer: grauer Border-Rahmen
        <div className={[
          'rounded min-w-[28px] h-7',
          past
            ? 'bg-[#f5f5f5] border border-[#e8e8e8]'     // vergangen
            : today
              ? 'border-2 border-brand/20 bg-[#fdf0ee]'  // heute, leer
              : 'border border-brand-border',             // normal, leer
        ].join(' ')} />
      )}
    </div>
  )
}
