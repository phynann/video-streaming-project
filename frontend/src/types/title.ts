export interface ContentBase {
  id: string
  title: string
  description: string
  year: number
  rating: string
  score: number
  popularity: number
  genre: string
  artClass: string
  featured?: boolean
  progress?: number
}

export interface MovieTitle extends ContentBase {
  type: 'movie'
  duration: number
}

export interface Episode {
  id: string
  number: number
  title: string
  description: string
  duration: number
}

export interface Season {
  number: number
  episodes: Episode[]
}

export interface SeriesTitle extends ContentBase {
  type: 'series'
  seasons: Season[]
}

export type CatalogTitle = MovieTitle | SeriesTitle

export interface HomeRow {
  title: string
  eyebrow: string
  items: CatalogTitle[]
}
