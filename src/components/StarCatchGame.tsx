import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { LanguageMode, MediaItem } from '../types/media'

interface StarCatchGameProps {
  images: MediaItem[]
  lang: LanguageMode
}

interface FallingItem {
  id: number
  x: number
  y: number
  vy: number
  radius: number
  kind: 'star' | 'wind'
  rotation: number
  vr: number
}

const MILESTONES = [
  {
    score: 5,
    wishFr: 'Première étoile : Que ton hiver soit doux comme une mélodie de Noël.',
    wishVi: 'Ngôi sao đầu tiên: Chúc mùa đông của cậu luôn dịu êm như một bản nhạc Giáng sinh.',
  },
  {
    score: 12,
    wishFr: 'Deuxième étoile : Que chaque sourire d’aujourd’hui devienne un beau souvenir.',
    wishVi: 'Ngôi sao thứ hai: Chúc mọi nụ cười hôm nay đều trở thành ký ức thật đẹp.',
  },
  {
    score: 20,
    wishFr: 'Troisième étoile : Lumière, paix et bonheur pour toute l’année à venir.',
    wishVi: 'Ngôi sao thứ ba: Ánh sáng, bình an và niềm vui trọn vẹn cho cả năm phía trước.',
  },
]

export function StarCatchGame({ images, lang }: StarCatchGameProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const [score, setScore] = useState(0)
  const [combo, setCombo] = useState(1)
  const [forceUnlockAll, setForceUnlockAll] = useState(false)
  const [isPlaying, setIsPlaying] = useState(true)
  const [statusNote, setStatusNote] = useState<string | null>(null)

  const rewardImages = useMemo(() => images.slice(0, 3), [images])

  // Mutable game state for 60fps loop
  const gameRef = useRef({
    basketX: 0.5, // normalized 0..1
    basketWidth: 92,
    keys: { left: false, right: false },
    items: [] as FallingItem[],
    nextId: 1,
    spawnTimer: 0,
    score: 0,
    combo: 1,
    isPlaying: true,
  })

  useEffect(() => {
    gameRef.current.isPlaying = isPlaying
  }, [isPlaying])

  const resetGame = useCallback(() => {
    gameRef.current.items = []
    gameRef.current.score = 0
    gameRef.current.combo = 1
    gameRef.current.spawnTimer = 0
    gameRef.current.basketX = 0.5
    gameRef.current.isPlaying = true
    setScore(0)
    setCombo(1)
    setForceUnlockAll(false)
    setIsPlaying(true)
    setStatusNote(null)
  }, [])

  // Keyboard controls
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        gameRef.current.keys.left = true
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        gameRef.current.keys.right = true
      }
    }
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        gameRef.current.keys.left = false
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        gameRef.current.keys.right = false
      }
    }
    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('keyup', onKeyUp)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('keyup', onKeyUp)
    }
  }, [])

  // Main 60fps canvas loop
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let width = canvas.clientWidth || 640
    let height = canvas.clientHeight || 360
    let dpr = Math.min(window.devicePixelRatio || 1, 2)

    const resize = () => {
      width = canvas.clientWidth || 640
      height = canvas.clientHeight || 360
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.floor(width * dpr)
      canvas.height = Math.floor(height * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    resize()
    window.addEventListener('resize', resize)

    let rafId = 0
    let lastTime = performance.now()

    const drawStar = (cx: number, cy: number, r: number, rot: number) => {
      ctx.save()
      ctx.translate(cx, cy)
      ctx.rotate(rot)
      ctx.beginPath()
      for (let i = 0; i < 5; i++) {
        const outerAngle = (i * 2 * Math.PI) / 5 - Math.PI / 2
        const innerAngle = outerAngle + Math.PI / 5
        const ox = Math.cos(outerAngle) * r
        const oy = Math.sin(outerAngle) * r
        const ix = Math.cos(innerAngle) * (r * 0.45)
        const iy = Math.sin(innerAngle) * (r * 0.45)
        if (i === 0) ctx.moveTo(ox, oy)
        else ctx.lineTo(ox, oy)
        ctx.lineTo(ix, iy)
      }
      ctx.closePath()
      ctx.fillStyle = '#C9A25B'
      ctx.shadowColor = 'rgba(201, 162, 91, 0.7)'
      ctx.shadowBlur = 12
      ctx.fill()
      ctx.restore()
    }

    const drawWind = (cx: number, cy: number, r: number, rot: number) => {
      ctx.save()
      ctx.translate(cx, cy)
      ctx.rotate(rot)
      ctx.strokeStyle = 'rgba(165, 210, 245, 0.85)'
      ctx.lineWidth = 2
      ctx.lineCap = 'round'
      for (let i = -1; i <= 1; i++) {
        ctx.beginPath()
        ctx.moveTo(-r, i * 5)
        ctx.quadraticCurveTo(0, i * 5 - 4, r, i * 5)
        ctx.stroke()
      }
      ctx.restore()
    }

    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000)
      lastTime = now
      const state = gameRef.current

      ctx.clearRect(0, 0, width, height)

      // Subtle night gradient
      const bg = ctx.createLinearGradient(0, 0, 0, height)
      bg.addColorStop(0, '#0E1826')
      bg.addColorStop(1, '#16283D')
      ctx.fillStyle = bg
      ctx.fillRect(0, 0, width, height)

      // Move basket via keyboard
      if (state.isPlaying) {
        const moveSpeed = 0.75 * dt
        if (state.keys.left) state.basketX = Math.max(0.08, state.basketX - moveSpeed)
        if (state.keys.right) state.basketX = Math.min(0.92, state.basketX + moveSpeed)

        // Spawn falling items
        state.spawnTimer += dt
        if (state.spawnTimer >= 0.65) {
          state.spawnTimer = 0
          const isWind = Math.random() < 0.24
          state.items.push({
            id: state.nextId++,
            x: 28 + Math.random() * Math.max(40, width - 56),
            y: -20,
            vy: isWind ? 135 + Math.random() * 65 : 115 + Math.random() * 70,
            radius: isWind ? 13 : 12,
            kind: isWind ? 'wind' : 'star',
            rotation: Math.random() * Math.PI * 2,
            vr: (Math.random() - 0.5) * 2.2,
          })
        }
      }

      const basketCenterX = state.basketX * width
      const basketY = height - 34
      const halfW = state.basketWidth / 2

      // Update & draw falling items
      const surviving: FallingItem[] = []
      for (const item of state.items) {
        if (state.isPlaying) {
          item.y += item.vy * dt
          item.rotation += item.vr * dt
        }

        const hitY = item.y + item.radius >= basketY - 12 && item.y - item.radius <= basketY + 14
        const hitX = item.x >= basketCenterX - halfW - 6 && item.x <= basketCenterX + halfW + 6

        if (state.isPlaying && hitY && hitX) {
          if (item.kind === 'star') {
            const gained = state.combo >= 3 ? 2 : 1
            state.score += gained
            state.combo = Math.min(5, state.combo + 1)
            setScore(state.score)
            setCombo(state.combo)
            setStatusNote(null)
          } else {
            // Cold wind: gently reduces combo only, no game over
            state.combo = Math.max(1, state.combo - 1)
            setCombo(state.combo)
            setStatusNote('Gió lạnh! Combo giảm nhẹ.')
          }
          continue
        }

        if (item.y <= height + 24) {
          surviving.push(item)
          if (item.kind === 'star') drawStar(item.x, item.y, item.radius, item.rotation)
          else drawWind(item.x, item.y, item.radius, item.rotation)
        }
      }
      state.items = surviving

      // Draw basket
      ctx.save()
      ctx.beginPath()
      ctx.roundRect(basketCenterX - halfW, basketY - 10, state.basketWidth, 22, 11)
      ctx.fillStyle = '#8F2D36'
      ctx.fill()
      ctx.lineWidth = 2
      ctx.strokeStyle = '#C9A25B'
      ctx.stroke()

      // Basket rim highlight
      ctx.beginPath()
      ctx.moveTo(basketCenterX - halfW + 10, basketY - 4)
      ctx.lineTo(basketCenterX + halfW - 10, basketY - 4)
      ctx.strokeStyle = 'rgba(244, 239, 230, 0.45)'
      ctx.lineWidth = 1.5
      ctx.stroke()
      ctx.restore()

      rafId = window.requestAnimationFrame(loop)
    }

    rafId = window.requestAnimationFrame(loop)
    return () => {
      window.removeEventListener('resize', resize)
      window.cancelAnimationFrame(rafId)
    }
  }, [])

  const handlePointerMove = (clientX: number) => {
    const canvas = canvasRef.current
    if (!canvas) return
    const rect = canvas.getBoundingClientRect()
    const norm = (clientX - rect.left) / Math.max(1, rect.width)
    gameRef.current.basketX = Math.min(0.92, Math.max(0.08, norm))
  }

  return (
    <section id="game" className="relative z-20 mx-auto max-w-5xl px-4 py-16 sm:py-24">
      <div className="mb-8 text-center">
        <p className="text-[11px] uppercase tracking-[0.32em] text-[#C9A25B]">
          Chapitre II · Mini-Jeu d’Hiver
        </p>
        <h2 className="mt-2 font-editorial text-3xl text-[#F4EFE6] sm:text-5xl">
          La Chasse aux Étoiles de Noël
        </h2>
        <p className="mt-2 text-xs sm:text-sm text-[#F4EFE6]/70">
          {lang === 'fr' &&
            'Attrapez les étoiles dorées avec la souris, le doigt ou ←/→ (A/D). Évitez le vent froid !'}
          {lang === 'vi' &&
            'Di chuyển chuột, chạm kéo hoặc phím ←/→ (A/D) để hứng Étoiles dorées và tránh Gió lạnh.'}
          {lang === 'both' &&
            'Hứng Étoiles dorées bằng chuột / chạm kéo / phím ← → (A/D) · Tránh Gió lạnh'}
        </p>
      </div>

      {/* HUD & Controls */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#C9A25B]/25 bg-[#142334]/80 px-4 py-3 backdrop-blur-sm">
        <div className="flex items-center gap-5 text-sm">
          <div>
            <span className="text-[11px] uppercase tracking-wider text-[#F4EFE6]/60">Score</span>
            <p className="font-editorial text-2xl font-semibold text-[#C9A25B]">{score}</p>
          </div>
          <div>
            <span className="text-[11px] uppercase tracking-wider text-[#F4EFE6]/60">Combo</span>
            <p className="font-editorial text-2xl font-semibold text-[#F4EFE6]">×{combo}</p>
          </div>
          {statusNote && (
            <span className="hidden sm:inline-block rounded-full bg-[#1E354D] px-3 py-1 text-xs text-sky-200">
              {statusNote}
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setIsPlaying((p) => !p)}
            className="rounded-full border border-[#C9A25B]/35 bg-[#0B131E]/60 px-3.5 py-1.5 text-xs text-[#F4EFE6] hover:border-[#C9A25B] transition-colors cursor-pointer"
          >
            {isPlaying ? 'Pause' : 'Reprendre'}
          </button>
          <button
            type="button"
            onClick={resetGame}
            className="rounded-full border border-[#C9A25B]/35 bg-[#0B131E]/60 px-3.5 py-1.5 text-xs text-[#F4EFE6] hover:border-[#C9A25B] transition-colors cursor-pointer"
          >
            Chơi lại
          </button>
          <button
            type="button"
            onClick={() => setForceUnlockAll(true)}
            className="rounded-full border border-[#C9A25B] bg-[#C9A25B]/15 px-3.5 py-1.5 text-xs font-medium text-[#C9A25B] hover:bg-[#C9A25B] hover:text-[#0B131E] transition-colors cursor-pointer"
          >
            Mở khóa toàn bộ
          </button>
        </div>
      </div>

      {/* 2D Canvas */}
      <div className="overflow-hidden rounded-2xl border border-[#C9A25B]/35 shadow-[0_20px_50px_rgba(0,0,0,0.45)]">
        <canvas
          ref={canvasRef}
          onMouseMove={(e) => handlePointerMove(e.clientX)}
          onTouchMove={(e) => {
            if (e.touches[0]) handlePointerMove(e.touches[0].clientX)
          }}
          className="block h-[340px] w-full touch-none cursor-crosshair sm:h-[380px]"
        />
      </div>

      {/* 3 Milestone Reward Cards */}
      <div className="mt-8 grid gap-5 sm:grid-cols-3">
        {MILESTONES.map((milestone, idx) => {
          const unlocked = forceUnlockAll || score >= milestone.score
          const photo = rewardImages[idx]

          return (
            <div
              key={milestone.score}
              className={`rounded-xl border p-3 transition-all duration-500 ${
                unlocked
                  ? 'border-[#C9A25B]/60 bg-[#F4EFE6] text-[#0B131E] shadow-[0_14px_34px_rgba(0,0,0,0.35)]'
                  : 'border-[#C9A25B]/20 bg-[#142334]/60 text-[#F4EFE6]/70'
              }`}
            >
              {unlocked && photo ? (
                <>
                  <div className="aspect-[4/3] overflow-hidden rounded-lg bg-[#0B131E]/10">
                    <img
                      src={photo.src}
                      alt={photo.captionFr}
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="mt-3 space-y-1">
                    {(lang === 'fr' || lang === 'both') && (
                      <p className="font-editorial text-sm italic leading-snug text-[#0B131E]">
                        {milestone.wishFr}
                      </p>
                    )}
                    {(lang === 'vi' || lang === 'both') && (
                      <p className="text-xs leading-snug text-[#0B131E]/75">
                        {milestone.wishVi}
                      </p>
                    )}
                  </div>
                </>
              ) : (
                <div className="flex aspect-[4/3] flex-col items-center justify-center rounded-lg border border-dashed border-[#C9A25B]/25 p-4 text-center">
                  <span className="font-editorial text-2xl text-[#C9A25B]">★ {milestone.score}</span>
                  <p className="mt-2 text-xs text-[#F4EFE6]/65">
                    {lang === 'vi'
                      ? `Đạt ${milestone.score} điểm để mở khóa kỷ niệm`
                      : `Atteignez ${milestone.score} pts pour débloquer`}
                  </p>
                </div>
              )}
            </div>
          )
        })}
      </div>
    </section>
  )
}
