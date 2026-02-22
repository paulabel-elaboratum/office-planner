'use client'

interface Props {
  names: string[]
  onSelect: (name: string) => void
}

// Wird beim ersten Öffnen angezeigt – Nutzer wählt sich aus der Team-Liste
export function NameSelector({ names, onSelect }: Props) {
  return (
    <div className="min-h-screen bg-brand-bg flex items-center justify-center p-4">
      <div className="w-full max-w-sm">

        {/* elaboratum Logo */}
        <div className="text-center mb-10">
          <h1
            className="text-4xl font-bold text-brand mb-1"
            style={{ fontFamily: 'var(--font-serif), Playfair Display, Georgia, serif' }}
          >
            elaboratum
          </h1>
          <p className="font-mono text-brand-muted text-sm">
            Büropräsenz Köln · wer bist du?
          </p>
        </div>

        {/* Namens-Buttons im elaboratum Sekundär-Stil */}
        <div className="grid grid-cols-2 gap-3">
          {names.map(name => (
            <button
              key={name}
              onClick={() => onSelect(name)}
              className="bg-white border border-brand-border hover:border-brand
                         text-brand-text hover:text-brand
                         font-mono py-4 px-5 rounded text-left
                         transition-all duration-150 shadow-sm hover:shadow-md
                         group"
            >
              <span className="text-brand-border group-hover:text-brand transition-colors mr-1.5 text-sm">
                →
              </span>
              <span className="font-bold">{name}</span>
            </button>
          ))}
        </div>

        {/* Primär-Button Beispiel (falls man alle auf einmal bestätigen wollte) */}
        <p className="font-mono text-[#aaa] text-xs text-center mt-8">
          auswahl wird lokal im browser gespeichert
        </p>
      </div>
    </div>
  )
}
