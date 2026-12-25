/**
 * Gentle Web Audio API winter music-box synthesizer.
 * Avoids external audio file dependencies while providing a soft Noël ambiance.
 */
class AmbientWinterMusic {
  private ctx: AudioContext | null = null
  private timerId: number | null = null
  private isPlaying = false
  private step = 0

  // Soft winter celesta/music-box progression (D major / B minor warm voicing)
  private readonly notes = [
    587.33, // D5
    739.99, // F#5
    880.0,  // A5
    659.25, // E5
    587.33, // D5
    493.88, // B4
    587.33, // D5
    739.99, // F#5
    880.0,  // A5
    987.77, // B5
    880.0,  // A5
    739.99, // F#5
  ]

  public start(): void {
    if (this.isPlaying) return
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
    if (!AudioCtx) return

    if (!this.ctx) {
      this.ctx = new AudioCtx()
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume()
    }

    this.isPlaying = true
    this.playNextNote()
    this.timerId = window.setInterval(() => {
      this.playNextNote()
    }, 950)
  }

  public stop(): void {
    this.isPlaying = false
    if (this.timerId !== null) {
      window.clearInterval(this.timerId)
      this.timerId = null
    }
    if (this.ctx && this.ctx.state === 'running') {
      void this.ctx.suspend()
    }
  }

  private playNextNote(): void {
    if (!this.isPlaying || !this.ctx) return
    const now = this.ctx.currentTime
    const freq = this.notes[this.step % this.notes.length]
    this.step++

    const osc = this.ctx.createOscillator()
    const gain = this.ctx.createGain()

    osc.type = 'sine'
    osc.frequency.setValueAtTime(freq, now)

    gain.gain.setValueAtTime(0.0001, now)
    gain.gain.exponentialRampToValueAtTime(0.045, now + 0.04)
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.6)

    osc.connect(gain)
    gain.connect(this.ctx.destination)

    osc.start(now)
    osc.stop(now + 1.65)
  }
}

export const ambientMusic = new AmbientWinterMusic()
