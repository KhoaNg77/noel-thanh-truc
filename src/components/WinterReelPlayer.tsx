import { useEffect, useRef, useState } from 'react'
import type { LanguageMode, MediaItem } from '../types/media'

interface WinterReelPlayerProps {
  videos: MediaItem[]
  images: MediaItem[]
  lang: LanguageMode
}

const SPEEDS = [0.5, 1, 1.5] as const

function formatTime(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return '00:00'
  const m = Math.floor(sec / 60)
  const s = Math.floor(sec % 60)
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}

export function WinterReelPlayer({ videos, images, lang }: WinterReelPlayerProps) {
  const hasVideos = videos.length > 0
  const videoRef = useRef<HTMLVideoElement | null>(null)

  const [activeIndex, setActiveIndex] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [speed, setSpeed] = useState<(typeof SPEEDS)[number]>(1)

  // Ken Burns image reel state (used if no videos exist)
  const [reelProgress, setReelProgress] = useState(0)

  const currentVideo = hasVideos ? videos[activeIndex] ?? videos[0] : null

  useEffect(() => {
    const vid = videoRef.current
    if (!vid) return
    vid.playbackRate = speed
  }, [speed, activeIndex])

  useEffect(() => {
    if (hasVideos || !isPlaying || images.length === 0) return
    const timer = window.setInterval(() => {
      setReelProgress((prev) => (prev + 0.25) % 100)
    }, 80)
    return () => window.clearInterval(timer)
  }, [hasVideos, isPlaying, images.length])

  const togglePlay = () => {
    if (hasVideos) {
      const vid = videoRef.current
      if (!vid) return
      if (vid.paused) {
        void vid.play()
        setIsPlaying(true)
      } else {
        vid.pause()
        setIsPlaying(false)
      }
    } else {
      setIsPlaying((p) => !p)
    }
  }

  const seekBy = (delta: number) => {
    const vid = videoRef.current
    if (!vid) return
    const next = Math.min(duration || vid.duration || 0, Math.max(0, vid.currentTime + delta))
    vid.currentTime = next
    setCurrentTime(next)
  }

  const handleScrub = (val: number) => {
    if (hasVideos) {
      const vid = videoRef.current
      if (!vid) return
      vid.currentTime = val
      setCurrentTime(val)
    } else {
      setReelProgress(val)
    }
  }

  const selectVideo = (idx: number) => {
    setActiveIndex(idx)
    setCurrentTime(0)
    setIsPlaying(false)
  }

  const kenBurnsIndex =
    images.length > 0 ? Math.min(images.length - 1, Math.floor((reelProgress / 100) * images.length)) : 0
  const kenBurnsItem = images[kenBurnsIndex]

  return (
    <section id="reel" className="relative z-20 mx-auto max-w-5xl px-4 py-16 sm:py-24">
      <div className="mb-8 text-center">
        <p className="text-[11px] uppercase tracking-[0.32em] text-[#C9A25B]">
          Chapitre III · Cinéma d’Hiver
        </p>
        <h2 className="mt-2 font-editorial text-3xl text-[#F4EFE6] sm:text-5xl">
          La Bobine d’Hiver
        </h2>
      </div>

      <div className="overflow-hidden rounded-2xl border border-[#C9A25B]/35 bg-[#121D2B]/90 p-4 sm:p-6 shadow-[0_24px_60px_rgba(0,0,0,0.5)]">
        {/* Viewport */}
        <div className="relative overflow-hidden rounded-xl bg-[#0B131E] aspect-video flex items-center justify-center">
          {hasVideos && currentVideo ? (
            <video
              ref={videoRef}
              key={currentVideo.src}
              src={currentVideo.src}
              playsInline
              onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
              onLoadedMetadata={(e) => {
                setDuration(e.currentTarget.duration || 0)
                e.currentTarget.playbackRate = speed
              }}
              onEnded={() => setIsPlaying(false)}
              onClick={togglePlay}
              className="h-full w-full object-contain cursor-pointer"
            />
          ) : kenBurnsItem ? (
            <img
              src={kenBurnsItem.src}
              alt={kenBurnsItem.captionFr}
              style={{
                transform: `scale(${1 + ((reelProgress % 15) / 15) * 0.1})`,
              }}
              className="h-full w-full object-cover transition-transform duration-300 ease-out"
            />
          ) : null}

          {/* Bilingual Subtitle Overlay */}
          {(currentVideo || kenBurnsItem) && (
            <div className="pointer-events-none absolute inset-x-4 bottom-3 rounded-lg bg-[#0B131E]/75 px-4 py-2 text-center backdrop-blur-sm border border-[#C9A25B]/20">
              {(lang === 'fr' || lang === 'both') && (
                <p className="font-editorial text-sm italic text-[#F4EFE6] sm:text-base">
                  {(currentVideo ?? kenBurnsItem)?.captionFr}
                </p>
              )}
              {(lang === 'vi' || lang === 'both') && (
                <p className="text-xs text-[#F4EFE6]/80">
                  {(currentVideo ?? kenBurnsItem)?.captionVi}
                </p>
              )}
            </div>
          )}
        </div>

        {/* Scrubber Bar */}
        <div className="mt-4 space-y-3">
          <div className="flex items-center gap-3">
            <span className="w-11 font-mono text-xs text-[#C9A25B]">
              {hasVideos ? formatTime(currentTime) : `${Math.round(reelProgress)}%`}
            </span>
            <input
              type="range"
              min={0}
              max={hasVideos ? Math.max(duration, 0.1) : 100}
              step={hasVideos ? 0.05 : 0.25}
              value={hasVideos ? currentTime : reelProgress}
              onChange={(e) => handleScrub(parseFloat(e.target.value))}
              aria-label="Thanh tua video / Scrubber"
              className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-[#1F334A] accent-[#C9A25B]"
            />
            <span className="w-11 text-right font-mono text-xs text-[#F4EFE6]/60">
              {hasVideos ? formatTime(duration) : `${images.length} img`}
            </span>
          </div>

          {/* Transport & Speed Controls */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              {hasVideos && (
                <button
                  type="button"
                  onClick={() => seekBy(-5)}
                  className="rounded-full border border-[#C9A25B]/30 bg-[#0B131E]/70 px-3 py-1.5 text-xs text-[#F4EFE6] hover:border-[#C9A25B] transition-colors cursor-pointer"
                >
                  −5s
                </button>
              )}

              <button
                type="button"
                onClick={togglePlay}
                className="rounded-full border border-[#C9A25B] bg-[#C9A25B] px-5 py-1.5 text-xs font-medium uppercase tracking-wider text-[#0B131E] hover:bg-[#d8b46e] transition-colors cursor-pointer"
              >
                {isPlaying ? 'Pause' : 'Lecture / Phát'}
              </button>

              {hasVideos && (
                <button
                  type="button"
                  onClick={() => seekBy(5)}
                  className="rounded-full border border-[#C9A25B]/30 bg-[#0B131E]/70 px-3 py-1.5 text-xs text-[#F4EFE6] hover:border-[#C9A25B] transition-colors cursor-pointer"
                >
                  +5s
                </button>
              )}
            </div>

            {hasVideos && (
              <div className="flex items-center gap-1.5">
                <span className="text-[11px] uppercase tracking-wider text-[#F4EFE6]/55 mr-1">
                  Vitesse
                </span>
                {SPEEDS.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setSpeed(s)}
                    className={`rounded-full px-2.5 py-1 text-xs font-mono transition-colors cursor-pointer ${
                      speed === s
                        ? 'bg-[#8F2D36] text-[#F4EFE6] border border-[#C9A25B]/50'
                        : 'border border-[#F4EFE6]/15 text-[#F4EFE6]/70 hover:text-[#F4EFE6]'
                    }`}
                  >
                    {s}x
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Video Playlist Pills */}
        {hasVideos && videos.length > 1 && (
          <div className="mt-5 flex flex-wrap gap-2 border-t border-[#C9A25B]/15 pt-4">
            {videos.map((vid, idx) => (
              <button
                key={vid.id}
                type="button"
                onClick={() => selectVideo(idx)}
                className={`rounded-full px-3.5 py-1.5 text-xs transition-all cursor-pointer ${
                  idx === activeIndex
                    ? 'border border-[#C9A25B] bg-[#C9A25B]/20 text-[#C9A25B] font-medium'
                    : 'border border-[#F4EFE6]/15 bg-[#0B131E]/50 text-[#F4EFE6]/70 hover:border-[#C9A25B]/40'
                }`}
              >
                Bobine #{String(idx + 1).padStart(2, '0')}
              </button>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
