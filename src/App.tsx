import { useEffect, useMemo, useState } from 'react'
import rawManifest from './data/media-manifest.json'
import type { LanguageMode, MediaItem } from './types/media'
import { ambientMusic } from './utils/ambientMusic'
import { SnowCanvas } from './components/SnowCanvas'
import { Header } from './components/Header'
import { OpeningSection } from './components/OpeningSection'
import { StarCatchGame } from './components/StarCatchGame'
import { WinterReelPlayer } from './components/WinterReelPlayer'
import { GallerySection } from './components/GallerySection'
import { LetterSection } from './components/LetterSection'

const mediaManifest = rawManifest as MediaItem[]

export function App() {
  const [lang, setLang] = useState<LanguageMode>('both')
  const [isMusicOn, setIsMusicOn] = useState(false)

  const images = useMemo(
    () => mediaManifest.filter((item) => item.type === 'image'),
    []
  )
  const videos = useMemo(
    () => mediaManifest.filter((item) => item.type === 'video'),
    []
  )

  const handleToggleMusic = () => {
    setIsMusicOn((prev) => {
      const next = !prev
      if (next) {
        ambientMusic.start()
      } else {
        ambientMusic.stop()
      }
      return next
    })
  }

  useEffect(() => {
    return () => {
      ambientMusic.stop()
    }
  }, [])

  return (
    <div className="winter-backdrop relative min-h-screen overflow-x-hidden text-[#F4EFE6]">
      <SnowCanvas />

      <Header
        lang={lang}
        onLangChange={setLang}
        isMusicOn={isMusicOn}
        onToggleMusic={handleToggleMusic}
      />

      <main>
        <OpeningSection lang={lang} />
        <StarCatchGame images={images} lang={lang} />
        <WinterReelPlayer videos={videos} images={images} lang={lang} />
        <GallerySection images={images} lang={lang} />
        <LetterSection lang={lang} images={images} />
      </main>

      <footer className="relative z-20 border-t border-[#C9A25B]/15 py-8 text-center text-xs text-[#F4EFE6]/45">
        <p className="font-editorial italic text-sm text-[#C9A25B]/80">
          Noël à la Française · Carnet d’Hiver
        </p>
      </footer>
    </div>
  )
}

export default App
