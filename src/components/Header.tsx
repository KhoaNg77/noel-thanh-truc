import type { LanguageMode } from '../types/media'

interface HeaderProps {
  lang: LanguageMode
  onLangChange: (lang: LanguageMode) => void
  isMusicOn: boolean
  onToggleMusic: () => void
}

const LANG_OPTIONS: { value: LanguageMode; label: string }[] = [
  { value: 'fr', label: 'FR' },
  { value: 'vi', label: 'VI' },
  { value: 'both', label: 'FR+VI' },
]

export function Header({ lang, onLangChange, isMusicOn, onToggleMusic }: HeaderProps) {
  return (
    <header className="fixed top-4 left-1/2 -translate-x-1/2 z-40 w-[calc(100%-2rem)] max-w-4xl">
      <div className="flex items-center justify-between gap-3 rounded-full border border-[#C9A25B]/25 bg-[#0B131E]/75 px-4 py-2 backdrop-blur-md shadow-[0_8px_32px_rgba(0,0,0,0.35)]">
        <a
          href="#opening"
          className="flex items-center gap-2 text-sm tracking-wide text-[#F4EFE6] hover:text-[#C9A25B] transition-colors"
        >
          <span className="inline-block h-2 w-2 rounded-full bg-[#C9A25B]" aria-hidden="true" />
          <span className="font-editorial text-base italic sm:text-lg">Carnet d’Hiver</span>
        </a>

        <div className="flex items-center gap-2 sm:gap-3">
          {/* Language Switcher */}
          <div
            role="group"
            aria-label="Language switcher"
            className="flex items-center rounded-full border border-[#C9A25B]/25 bg-[#142334]/80 p-0.5"
          >
            {LANG_OPTIONS.map((opt) => {
              const active = lang === opt.value
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => onLangChange(opt.value)}
                  className={`rounded-full px-2.5 py-1 text-[11px] font-medium tracking-wider transition-all cursor-pointer ${
                    active
                      ? 'bg-[#C9A25B] text-[#0B131E] shadow-sm'
                      : 'text-[#F4EFE6]/75 hover:text-[#F4EFE6]'
                  }`}
                >
                  {opt.label}
                </button>
              )
            })}
          </div>

          {/* Music Toggle */}
          <button
            type="button"
            onClick={onToggleMusic}
            aria-label={isMusicOn ? 'Tắt nhạc nền / Couper la musique' : 'Bật nhạc nền / Activer la musique'}
            title={isMusicOn ? 'Musique : ON' : 'Musique : OFF'}
            className={`flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs transition-all cursor-pointer ${
              isMusicOn
                ? 'border-[#C9A25B] bg-[#C9A25B]/15 text-[#C9A25B]'
                : 'border-[#F4EFE6]/20 bg-[#142334]/60 text-[#F4EFE6]/75 hover:border-[#C9A25B]/50 hover:text-[#F4EFE6]'
            }`}
          >
            {isMusicOn ? (
              <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                <path d="M9 18V5l12-2v13" strokeLinecap="round" strokeLinejoin="round" />
                <circle cx="6" cy="18" r="3" />
                <circle cx="18" cy="16" r="3" />
              </svg>
            ) : (
              <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                <path d="M11 5L6 9H2v6h4l5 4V5z" strokeLinecap="round" strokeLinejoin="round" />
                <line x1="23" y1="9" x2="17" y2="15" strokeLinecap="round" />
                <line x1="17" y1="9" x2="23" y2="15" strokeLinecap="round" />
              </svg>
            )}
            <span className="hidden sm:inline">{isMusicOn ? 'Son ON' : 'Muet'}</span>
          </button>
        </div>
      </div>
    </header>
  )
}
