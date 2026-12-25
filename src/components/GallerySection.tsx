import { useCallback, useEffect, useState } from 'react'
import type { LanguageMode, MediaItem } from '../types/media'

interface GallerySectionProps {
  images: MediaItem[]
  lang: LanguageMode
}

export function GallerySection({ images, lang }: GallerySectionProps) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null)

  const close = useCallback(() => setActiveIndex(null), [])

  const showPrev = useCallback(() => {
    setActiveIndex((prev) => {
      if (prev === null) return null
      return (prev - 1 + images.length) % images.length
    })
  }, [images.length])

  const showNext = useCallback(() => {
    setActiveIndex((prev) => {
      if (prev === null) return null
      return (prev + 1) % images.length
    })
  }, [images.length])

  useEffect(() => {
    if (activeIndex === null) return

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close()
      else if (e.key === 'ArrowLeft') showPrev()
      else if (e.key === 'ArrowRight') showNext()
    }

    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.style.overflow = ''
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [activeIndex, close, showPrev, showNext])

  const activeItem = activeIndex !== null ? images[activeIndex] : null

  return (
    <section id="galerie" className="relative z-20 mx-auto max-w-6xl px-4 py-16 sm:py-24">
      <div className="mb-12 text-center">
        <p className="text-[11px] uppercase tracking-[0.32em] text-[#C9A25B]">
          Chapitre IV · Album Polaroid
        </p>
        <h2 className="mt-2 font-editorial text-3xl text-[#F4EFE6] sm:text-5xl">
          Galerie &amp; Souvenirs
        </h2>
        <p className="mt-2 text-sm text-[#F4EFE6]/70">
          {lang === 'fr' && `${images.length} photographies conservées dans ce carnet.`}
          {lang === 'vi' && `${images.length} bức ảnh được lưu giữ trong cuốn lưu bút mùa đông.`}
          {lang === 'both' &&
            `${images.length} photographies · ${images.length} khoảnh khắc được lưu giữ`}
        </p>
      </div>

      {/* Masonry / Editorial Polaroid Grid */}
      <div className="columns-1 gap-6 sm:columns-2 lg:columns-3">
        {images.map((item, idx) => {
          const isFilm = idx % 4 === 1
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveIndex(idx)}
              className={`group mb-6 block w-full break-inside-avoid text-left cursor-pointer focus:outline-none ${
                isFilm
                  ? 'rounded-sm border border-[#C9A25B]/35 bg-[#121D2B] p-2.5 shadow-[0_14px_34px_rgba(0,0,0,0.45)]'
                  : 'rounded-sm bg-[#F4EFE6] p-3 pb-4 text-[#0B131E] shadow-[0_14px_34px_rgba(0,0,0,0.4)]'
              } transition-transform duration-300 hover:-translate-y-1`}
            >
              {/* Subtle film sprocket bar for film-framed items */}
              {isFilm && (
                <div className="mb-2 flex items-center justify-between px-1 text-[9px] font-mono tracking-widest text-[#C9A25B]/70">
                  <span>KODAK · NOËL</span>
                  <span>#{String(idx + 1).padStart(2, '0')}</span>
                </div>
              )}

              <div className="relative overflow-hidden bg-[#0B131E]/10">
                <img
                  src={item.src}
                  alt={item.captionFr}
                  loading="lazy"
                  className="w-full h-auto object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                />
              </div>

              <div className="mt-3 space-y-1 px-0.5">
                {(lang === 'fr' || lang === 'both') && (
                  <p
                    className={`font-editorial text-sm italic leading-snug ${
                      isFilm ? 'text-[#F4EFE6]/90' : 'text-[#0B131E]/90'
                    }`}
                  >
                    {item.captionFr}
                  </p>
                )}
                {(lang === 'vi' || lang === 'both') && (
                  <p
                    className={`text-xs leading-snug ${
                      isFilm ? 'text-[#F4EFE6]/65' : 'text-[#0B131E]/70'
                    }`}
                  >
                    {item.captionVi}
                  </p>
                )}
              </div>
            </button>
          )
        })}
      </div>

      {/* Lightbox Modal */}
      {activeItem && activeIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Photo Lightbox"
          onClick={close}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B131E]/92 p-4 backdrop-blur-md"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative flex max-h-[92vh] w-full max-w-4xl flex-col items-center rounded-2xl border border-[#C9A25B]/35 bg-[#142334]/95 p-4 sm:p-6 shadow-[0_24px_80px_rgba(0,0,0,0.75)]"
          >
            {/* Top bar */}
            <div className="mb-3 flex w-full items-center justify-between text-xs text-[#F4EFE6]/70">
              <span className="font-mono tracking-wider text-[#C9A25B]">
                {activeIndex + 1} / {images.length}
              </span>
              <button
                type="button"
                onClick={close}
                aria-label="Fermer / Đóng (Esc)"
                className="flex h-8 w-8 items-center justify-center rounded-full border border-[#F4EFE6]/20 text-[#F4EFE6]/80 hover:border-[#C9A25B] hover:text-[#C9A25B] transition-colors cursor-pointer"
              >
                ✕
              </button>
            </div>

            {/* Image + Prev/Next */}
            <div className="relative flex w-full items-center justify-center">
              <button
                type="button"
                onClick={showPrev}
                aria-label="Ảnh trước / Photo précédente"
                className="absolute left-1 sm:left-3 z-10 flex h-10 w-10 items-center justify-center rounded-full border border-[#C9A25B]/40 bg-[#0B131E]/75 text-[#F4EFE6] hover:bg-[#C9A25B] hover:text-[#0B131E] transition-colors cursor-pointer"
              >
                ‹
              </button>

              <img
                src={activeItem.src}
                alt={activeItem.captionFr}
                className="max-h-[68vh] w-auto max-w-full rounded-lg object-contain shadow-lg"
              />

              <button
                type="button"
                onClick={showNext}
                aria-label="Ảnh tiếp / Photo suivante"
                className="absolute right-1 sm:right-3 z-10 flex h-10 w-10 items-center justify-center rounded-full border border-[#C9A25B]/40 bg-[#0B131E]/75 text-[#F4EFE6] hover:bg-[#C9A25B] hover:text-[#0B131E] transition-colors cursor-pointer"
              >
                ›
              </button>
            </div>

            {/* Bilingual Caption */}
            <div className="mt-4 max-w-2xl text-center space-y-1">
              <p className="font-editorial text-lg italic text-[#F4EFE6] sm:text-xl">
                {activeItem.captionFr}
              </p>
              <p className="text-xs sm:text-sm text-[#F4EFE6]/75">
                {activeItem.captionVi}
              </p>
            </div>
          </div>
        </div>
      )}
    </section>
  )
}
