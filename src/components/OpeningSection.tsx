import { useState } from 'react'
import { giftConfig } from '../config/gift.config'
import type { LanguageMode } from '../types/media'

interface OpeningSectionProps {
  lang: LanguageMode
}

const QUICK_LINKS = [
  { href: '#game', fr: 'Jeu d’hiver', vi: 'Mini-game' },
  { href: '#reel', fr: 'Bobine Vidéo', vi: 'Thước phim' },
  { href: '#galerie', fr: 'Galerie', vi: 'Khoảnh khắc' },
  { href: '#lettre', fr: 'Lettre de Noël', vi: 'Thư Giáng sinh' },
]

export function OpeningSection({ lang }: OpeningSectionProps) {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <section
      id="opening"
      className="relative z-20 flex min-h-screen flex-col items-center justify-center px-4 pt-24 pb-16 text-center"
    >
      {/* Subtle golden glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/3 left-1/2 -z-10 h-96 w-96 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#C9A25B]/10 blur-[110px]"
      />

      <p className="mb-3 text-xs uppercase tracking-[0.35em] text-[#C9A25B]">
        Noël à la Française · Édition d’Hiver
      </p>

      <h1 className="font-editorial text-4xl font-medium tracking-tight text-[#F4EFE6] sm:text-6xl">
        Carnet d’Hiver
      </h1>

      <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#F4EFE6]/75 sm:text-base">
        {(lang === 'fr' || lang === 'both') && (
          <span className="block italic font-editorial text-lg text-[#F4EFE6]/90 sm:text-xl">
            {giftConfig.title.fr}
          </span>
        )}
        {(lang === 'vi' || lang === 'both') && (
          <span className="mt-1 block text-sm text-[#F4EFE6]/75">{giftConfig.title.vi}</span>
        )}
      </p>

      {/* Interactive Wax-Seal Envelope */}
      <div className="mt-10 w-full max-w-md">
        <div
          className={`relative overflow-hidden rounded-2xl border transition-all duration-700 ${
            isOpen
              ? 'border-[#C9A25B]/50 bg-[#F4EFE6] text-[#0B131E] shadow-[0_24px_60px_rgba(0,0,0,0.45)]'
              : 'border-[#C9A25B]/30 bg-gradient-to-b from-[#16273A] to-[#0E1826] text-[#F4EFE6] shadow-[0_20px_50px_rgba(0,0,0,0.5)]'
          }`}
        >
          {/* Decorative inner frame */}
          <div
            className={`m-2.5 rounded-xl border p-6 sm:p-8 transition-colors duration-700 ${
              isOpen ? 'border-[#C9A25B]/45' : 'border-[#C9A25B]/20'
            }`}
          >
            {!isOpen ? (
              <div className="flex flex-col items-center py-4">
                {/* Envelope flap lines */}
                <div className="mb-5 flex items-center gap-3 text-[11px] uppercase tracking-[0.28em] text-[#C9A25B]/85">
                  <span className="h-px w-8 bg-[#C9A25B]/40" />
                  <span>Pour {giftConfig.recipientName}</span>
                  <span className="h-px w-8 bg-[#C9A25B]/40" />
                </div>

                {/* Burgundy Wax Seal Button */}
                <button
                  type="button"
                  onClick={() => setIsOpen(true)}
                  className="group relative flex flex-col items-center gap-4 cursor-pointer focus:outline-none"
                >
                  <span className="relative flex h-20 w-20 items-center justify-center rounded-full bg-[#8F2D36] shadow-[0_8px_24px_rgba(143,45,54,0.6),inset_0_2px_6px_rgba(255,255,255,0.2)] ring-4 ring-[#8F2D36]/30 transition-transform duration-300 group-hover:scale-105 group-active:scale-95">
                    <span className="flex h-14 w-14 items-center justify-center rounded-full border border-[#C9A25B]/60 font-editorial text-2xl italic text-[#F4EFE6]">
                      N
                    </span>
                  </span>

                  <span className="inline-flex items-center gap-2 rounded-full border border-[#C9A25B]/50 bg-[#C9A25B]/15 px-5 py-2 text-xs font-medium uppercase tracking-[0.2em] text-[#C9A25B] transition-colors group-hover:bg-[#C9A25B] group-hover:text-[#0B131E]">
                    Ouvrir l’enveloppe
                    <span aria-hidden="true">→</span>
                  </span>
                </button>

                <p className="mt-4 text-xs text-[#F4EFE6]/55">
                  Chạm vào dấu sáp đỏ để mở thiệp
                </p>
              </div>
            ) : (
              <div className="space-y-4 text-left animate-[fadeIn_0.5s_ease-out]">
                <div className="flex items-center justify-between border-b border-[#0B131E]/10 pb-3">
                  <span className="text-[11px] uppercase tracking-[0.25em] text-[#8F2D36] font-medium">
                    25 Décembre · Paris — Hiver
                  </span>
                  <button
                    type="button"
                    onClick={() => setIsOpen(false)}
                    className="text-xs text-[#0B131E]/50 hover:text-[#8F2D36] transition-colors cursor-pointer"
                  >
                    Fermer
                  </button>
                </div>

                {(lang === 'fr' || lang === 'both') && (
                  <p className="font-editorial text-xl italic leading-relaxed text-[#0B131E]">
                    « Bienvenue dans ce petit carnet d’hiver, {giftConfig.recipientName}. Chaque page garde un éclat de lumière rien que pour toi. »
                  </p>
                )}
                {(lang === 'vi' || lang === 'both') && (
                  <p className="text-sm leading-relaxed text-[#0B131E]/80">
                    Chào mừng {giftConfig.recipientName} đến với cuốn lưu bút mùa đông nhỏ bé này — nơi lưu giữ những thước phim, bức ảnh và lời chúc dịu dàng nhất.
                  </p>
                )}

                <div className="pt-2 flex items-center justify-between text-xs text-[#0B131E]/60">
                  <span>De : {giftConfig.senderName}</span>
                  <a
                    href="#galerie"
                    className="font-medium text-[#8F2D36] hover:underline"
                  >
                    Découvrir les souvenirs ↓
                  </a>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Quick-jump navigation pills */}
      <nav
        aria-label="Navigation rapide"
        className="mt-10 flex flex-wrap items-center justify-center gap-2.5"
      >
        {QUICK_LINKS.map((item) => {
          const label =
            lang === 'fr'
              ? item.fr
              : lang === 'vi'
                ? item.vi
                : `${item.fr} · ${item.vi}`
          return (
            <a
              key={item.href}
              href={item.href}
              className="rounded-full border border-[#C9A25B]/30 bg-[#142334]/70 px-4 py-2 text-xs tracking-wide text-[#F4EFE6]/90 backdrop-blur-sm transition-all hover:border-[#C9A25B] hover:bg-[#C9A25B]/15 hover:text-[#C9A25B]"
            >
              {label}
            </a>
          )
        })}
      </nav>
    </section>
  )
}
