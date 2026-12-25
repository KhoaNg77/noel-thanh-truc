export type MediaType = 'image' | 'video'

export type MediaOrientation = 'portrait' | 'landscape' | 'square'

export interface MediaItem {
  id: string
  type: MediaType
  src: string
  orientation: MediaOrientation
  captionFr: string
  captionVi: string
}

export type LanguageMode = 'fr' | 'vi' | 'both'
