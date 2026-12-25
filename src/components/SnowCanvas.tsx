import { useEffect, useRef } from 'react'

interface Snowflake {
  x: number
  y: number
  radius: number
  speedY: number
  speedX: number
  opacity: number
  phase: number
}

export function SnowCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    let width = window.innerWidth
    let height = window.innerHeight
    let dpr = Math.min(window.devicePixelRatio || 1, 2)

    const resize = () => {
      width = window.innerWidth
      height = window.innerHeight
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.floor(width * dpr)
      canvas.height = Math.floor(height * dpr)
      canvas.style.width = `${width}px`
      canvas.style.height = `${height}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    resize()
    window.addEventListener('resize', resize)

    const count = prefersReducedMotion ? 24 : Math.min(75, Math.max(36, Math.floor(width / 22)))
    const flakes: Snowflake[] = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      radius: 0.9 + Math.random() * 2.2,
      speedY: 0.35 + Math.random() * 0.75,
      speedX: (Math.random() - 0.5) * 0.3,
      opacity: 0.18 + Math.random() * 0.5,
      phase: Math.random() * Math.PI * 2,
    }))

    let rafId = 0
    let tick = 0

    const draw = () => {
      ctx.clearRect(0, 0, width, height)
      tick += 0.012

      for (const f of flakes) {
        if (!prefersReducedMotion) {
          f.y += f.speedY
          f.x += f.speedX + Math.sin(tick + f.phase) * 0.28

          if (f.y > height + 8) {
            f.y = -8
            f.x = Math.random() * width
          }
          if (f.x > width + 8) f.x = -8
          if (f.x < -8) f.x = width + 8
        }

        ctx.beginPath()
        ctx.arc(f.x, f.y, f.radius, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(244, 239, 230, ${f.opacity})`
        ctx.fill()
      }

      if (!prefersReducedMotion) {
        rafId = window.requestAnimationFrame(draw)
      }
    }

    draw()

    return () => {
      window.removeEventListener('resize', resize)
      if (rafId) window.cancelAnimationFrame(rafId)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-10"
    />
  )
}
