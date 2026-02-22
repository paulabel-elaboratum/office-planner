// Deutsche Wochentag-Kürzel (Sonntag=0 ... Samstag=6)
const TAGE_DE = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa']

// Datum als YYYY-MM-DD String formatieren (lokale Zeitzone, nicht UTC)
export function formatDate(date: Date): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

// Alle Arbeitstage (Mo–Fr) einer Woche zurückgeben
// weekOffset: 0 = aktuelle Woche, 1 = nächste Woche
export function getWeekDays(weekOffset: number): Date[] {
  const today = new Date()
  today.setHours(0, 0, 0, 0) // Auf Mitternacht normalisieren

  const dayOfWeek = today.getDay() // 0=So, 1=Mo, ..., 6=Sa
  // Versatz zum Montag berechnen
  const daysToMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek

  const monday = new Date(today)
  monday.setDate(today.getDate() + daysToMonday + weekOffset * 7)

  // Mo–Fr zurückgeben
  return Array.from({ length: 5 }, (_, i) => {
    const day = new Date(monday)
    day.setDate(monday.getDate() + i)
    return day
  })
}

// Deutschen Wochentag-Kürzel zurückgeben
export function getGermanDay(date: Date): string {
  return TAGE_DE[date.getDay()]
}

// Prüfen ob ein Datum vor heute liegt (vergangen, nicht editierbar)
export function isPast(date: Date): boolean {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  return date < today
}

// Prüfen ob ein Datum heute ist
export function isToday(date: Date): boolean {
  return formatDate(date) === formatDate(new Date())
}

// Datum in deutsches Format: "Mo 20.2"
export function formatDayLabel(date: Date): string {
  return `${getGermanDay(date)} ${date.getDate()}.${date.getMonth() + 1}.`
}

// ISO-Kalenderwoche berechnen
export function getWeekNumber(date: Date): number {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()))
  d.setUTCDate(d.getUTCDate() + 4 - (d.getUTCDay() || 7))
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1))
  return Math.ceil((((d.getTime() - yearStart.getTime()) / 86400000) + 1) / 7)
}
