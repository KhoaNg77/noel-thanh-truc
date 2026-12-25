import { useEffect, useRef, useState } from 'react'
import { giftConfig } from '../config/gift.config'
import type { LanguageMode, MediaItem } from '../types/media'

interface LetterSectionProps {
  lang: LanguageMode
  images: MediaItem[]
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number
): number {
  const words = text.split(' ')
  let line = ''
  let curY = y

  for (let i = 0; i < words.length; i++) {
    const testLine = line ? `${line} ${words[i]}` : words[i]
    const metrics = ctx.measureText(testLine)
    if (metrics.width > maxWidth && line) {
      ctx.fillText(line, x, curY)
      line = words[i]
      curY += lineHeight
    } else {
      line = testLine
    }
  }
  if (line) {
    ctx.fillText(line, x, curY)
    curY += lineHeight
  }
  return curY
}

export function LetterSection({ lang, images }: LetterSectionProps) {
  const cardRef = useRef<HTMLDivElement | null>(null)
  const [visible, setVisible] = useState(false)
  const [copied, setCopied] = useState(false)
  const [isDownloading, setIsDownloading] = useState(false)

  useEffect(() => {
    const el = cardRef.current
    if (!el) return

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setVisible(true)
            observer.disconnect()
          }
        }
      },
      { threshold: 0.2 }
    )

    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  const handleCopyWish = async () => {
    const text =
      lang === 'fr'
        ? giftConfig.mainWish.fr
        : lang === 'vi'
          ? giftConfig.mainWish.vi
          : `${giftConfig.mainWish.fr}\n\n${giftConfig.mainWish.vi}`

    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2400)
    } catch {
      const textarea = document.createElement('textarea')
      textarea.value = text
      document.body.appendChild(textarea)
      textarea.select()
      document.execCommand('copy')
      document.body.removeChild(textarea)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2400)
    }
  }

  const handleDownloadCard = async () => {
    if (isDownloading) return
    setIsDownloading(true)

    try {
      const canvas = document.createElement('canvas')
      const W = 1200
      const H = 800
      canvas.width = W
      canvas.height = H
      const ctx = canvas.getContext('2d')
      if (!ctx) return

      // Winter night gradient backdrop
      const grad = ctx.createLinearGradient(0, 0, W, H)
      grad.addColorStop(0, '#0B131E')
      grad.addColorStop(1, '#142334')
      ctx.fillStyle = grad
      ctx.fillRect(0, 0, W, H)

      // Outer gold frame
      ctx.strokeStyle = '#C9A25B'
      ctx.lineWidth = 3
      ctx.strokeRect(28, 28, W - 56, H - 56)

      ctx.strokeStyle = 'rgba(201, 162, 91, 0.45)'
      ctx.lineWidth = 1
      ctx.strokeRect(40, 40, W - 80, H - 80)

      // Left photo area
      const featured = images.find((img) => img.orientation === 'portrait') ?? images[0]
      const photoX = 72
      const photoY = 76
      const photoW = 430
      const photoH = 648

      ctx.fillStyle = '#F4EFE6'
      ctx.fillRect(photoX - 12, photoY - 12, photoW + 24, photoH + 24)
      ctx.strokeStyle = '#C9A25B'
      ctx.lineWidth = 2
      ctx.strokeRect(photoX - 12, photoY - 12, photoW + 24, photoH + 24)

      if (featured) {
        await new Promise<void>((resolve) => {
          const img = new Image()
          img.crossOrigin = 'anonymous'
          img.onload = () => {
            const imgRatio = img.width / img.height
            const boxRatio = photoW / photoH
            let sx = 0
            let sy = 0
            let sw = img.width
            let sh = img.height
            if (imgRatio > boxRatio) {
              sw = img.height * boxRatio
              sx = (img.width - sw) / 2
            } else {
              sh = img.width / boxRatio
              sy = (img.height - sh) / 2
            }
            ctx.drawImage(img, sx, sy, sw, sh, photoX, photoY, photoW, photoH)
            resolve()
          }
          img.onerror = () => resolve()
          img.src = featured.src
        })
      }

      // Right stationery panel
      const textX = 560
      const maxTextW = 550

      ctx.fillStyle = '#C9A25B'
      ctx.font = '600 16px "Be Vietnam Pro", sans-serif'
      ctx.fillText('NOËL À LA FRANÇAISE · CARNET D’HIVER', textX, 118)

      ctx.fillStyle = '#F4EFE6'
      ctx.font = 'italic 46px "Cormorant Garamond", Georgia, serif'
      ctx.fillText(`Chère ${giftConfig.recipientName},`, textX, 186)

      // Gold divider
      ctx.fillStyle = '#C9A25B'
      ctx.fillRect(textX, 212, 90, 2)

      // French wish
      ctx.fillStyle = 'rgba(244, 239, 230, 0.94)'
      ctx.font = 'italic 27px "Cormorant Garamond", Georgia, serif'
      let nextY = wrapText(ctx, `« ${giftConfig.mainWish.fr} »`, textX, 270, maxTextW, 38)

      // Vietnamese wish
      ctx.fillStyle = 'rgba(244, 239, 230, 0.78)'
      ctx.font = '400 18px "Be Vietnam Pro", sans-serif'
      nextY = wrapText(ctx, giftConfig.mainWish.vi, textX, nextY + 26, maxTextW, 30)

      // Signature
      ctx.fillStyle = '#C9A25B'
      ctx.font = 'italic 24px "Cormorant Garamond", Georgia, serif'
      ctx.fillText(`${giftConfig.closingNote.fr} ${giftConfig.senderName}`, textX, Math.min(700, nextY + 56))

      // Trigger PNG download
      const dataUrl = canvas.toDataURL('image/png')
      const link = document.createElement('a')
      link.download = `carte-souvenir-${giftConfig.recipientName.toLowerCase().replace(/\s+/g, '-')}.png`
      link.href = dataUrl
      link.click()
    } finally {
      setIsDownloading(false)
    }
  }

  return (
    <section id="lettre" className="relative z-20 mx-auto max-w-3xl px-4 py-20 sm:py-28">
      <div className="mb-10 text-center">
        <p className="text-[11px] uppercase tracking-[0.32em] text-[#C9A25B]">
          Chapitre V · Dernière Page
        </p>
        <h2 className="mt-2 font-editorial text-3xl text-[#F4EFE6] sm:text-5xl">
          Lettre de Noël
        </h2>
      </div>

      <div
        ref={cardRef}
        className={`relative rounded-2xl bg-[#F4EFE6] p-3 text-[#0B131E] shadow-[0_24px_70px_rgba(0,0,0,0.5)] transition-all duration-1000 ${
          visible ? 'translate-y-0 opacity-100' : 'translate-y-8 opacity-0'
        }`}
      >
        <div className="rounded-xl border border-[#C9A25B]/50 p-6 sm:p-10">
          {/* Header ornament */}
          <div className="mb-6 flex items-center justify-between border-b border-[#0B131E]/10 pb-4">
            <div>
              <p className="text-[11px] uppercase tracking-[0.25em] text-[#8F2D36] font-medium">
                Joyeux Noël · Giáng Sinh An Lành
              </p>
              <p className="mt-1 font-editorial text-2xl text-[#0B131E]">
                Chère {giftConfig.recipientName},
              </p>
            </div>
            <div
              aria-hidden="true"
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#8F2D36] text-[#F4EFE6] font-editorial italic text-lg shadow-md"
            >
              N
            </div>
          </div>

          {/* Bilingual Letter Body */}
          <div className="space-y-6">
            {(lang === 'fr' || lang === 'both') && (
              <p
                className={`font-editorial text-xl italic leading-relaxed text-[#0B131E] sm:text-2xl transition-all duration-1000 delay-150 ${
                  visible ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'
                }`}
              >
                « {giftConfig.mainWish.fr} »
              </p>
            )}

            {(lang === 'vi' || lang === 'both') && (
              <p
                className={`text-sm leading-relaxed text-[#0B131E]/85 sm:text-base transition-all duration-1000 delay-300 ${
                  visible ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'
                }`}
              >
                {giftConfig.mainWish.vi}
              </p>
            )}
          </div>

          {/* Signature & Action Buttons */}
          <div
            className={`mt-8 flex flex-col gap-4 border-t border-[#0B131E]/10 pt-6 sm:flex-row sm:items-center sm:justify-between transition-all duration-1000 delay-500 ${
              visible ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'
            }`}
          >
            <div>
              <p className="font-editorial text-base italic text-[#0B131E]/75">
                {lang === 'vi' ? giftConfig.closingNote.vi : giftConfig.closingNote.fr}
              </p>
              <p className="font-editorial text-xl font-semibold text-[#8F2D36]">
                {giftConfig.senderName}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={handleCopyWish}
                className="inline-flex items-center justify-center gap-2 rounded-full border border-[#8F2D36] bg-[#8F2D36] px-4 py-2.5 text-xs font-medium uppercase tracking-[0.15em] text-[#F4EFE6] shadow-sm transition-all hover:bg-[#75232B] active:scale-95 cursor-pointer"
              >
                {copied ? (
                  <>
                    <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                      <polyline points="20 6 9 17 4 12" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                    <span>{lang === 'vi' ? 'Đã sao chép' : 'Copié !'}</span>
                  </>
                ) : (
                  <>
                    <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                      <rect x="9" y="9" width="13" height="13" rx="2" />
                      <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                    </svg>
                    <span>Copier le vœu</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleDownloadCard}
                disabled={isDownloading}
                className="inline-flex items-center justify-center gap-2 rounded-full border border-[#C9A25B] bg-[#0B131E] px-4 py-2.5 text-xs font-medium uppercase tracking-[0.15em] text-[#C9A25B] shadow-sm transition-all hover:bg-[#142334] active:scale-95 disabled:opacity-60 cursor-pointer"
              >
                <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" strokeLinecap="round" strokeLinejoin="round" />
                  <polyline points="7 10 12 15 17 10" strokeLinecap="round" strokeLinejoin="round" />
                  <line x1="12" y1="15" x2="12" y2="3" strokeLinecap="round" />
                </svg>
                <span>{isDownloading ? 'Création…' : 'Télécharger la carte souvenir'}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
