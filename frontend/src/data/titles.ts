import type { CatalogTitle, HomeRow, MovieTitle, SeriesTitle } from '../types/title'

const movieRecords: Omit<MovieTitle, 'type'>[] = [
  {
    id: 'starlight-echo',
    title: 'Starlight Echo',
    description:
      'When a quiet radio operator hears a voice from a vanished star, she sets out across the city in search of its source.',
    year: 2025,
    rating: 'PG-13',
    score: 9.2,
    popularity: 100,
    duration: 118,
    genre: 'Sci-Fi',
    artClass: 'starlight',
    featured: true,
  },
  {
    id: 'paper-moon-cafe',
    title: 'Paper Moon Café',
    description:
      'A new baker discovers that the tiny café on her street serves a little comfort—and a little magic—with every order.',
    year: 2024,
    rating: 'PG',
    score: 8.7,
    popularity: 93,
    duration: 102,
    genre: 'Romance',
    artClass: 'moon-cafe',
  },
  {
    id: 'ironwood-chronicles',
    title: 'Ironwood Chronicles',
    description:
      'A runaway apprentice and a retired guardian join forces to protect an ancient forest from a kingdom at war.',
    year: 2025,
    rating: 'PG-13',
    score: 9.0,
    popularity: 96,
    duration: 126,
    genre: 'Fantasy',
    artClass: 'ironwood',
  },
  {
    id: 'summer-signal',
    title: 'Summer Signal',
    description:
      'Two former friends reconnect at a seaside observatory and try to decode the messages they left each other years ago.',
    year: 2023,
    rating: 'PG',
    score: 8.3,
    popularity: 75,
    duration: 109,
    genre: 'Drama',
    artClass: 'summer',
  },
  {
    id: 'neon-district',
    title: 'Neon District',
    description:
      'In a rain-lit megacity, a rookie courier gets pulled into a mystery that reaches the highest levels of power.',
    year: 2025,
    rating: 'R',
    score: 8.8,
    popularity: 98,
    duration: 121,
    genre: 'Action',
    artClass: 'neon',
  },
  {
    id: 'cloudbound',
    title: 'Cloudbound',
    description:
      'A young mechanic dreams of joining the sky fleet and finds an unexpected co-pilot in a curious little dragon.',
    year: 2024,
    rating: 'PG',
    score: 8.5,
    popularity: 89,
    duration: 104,
    genre: 'Adventure',
    artClass: 'cloudbound',
  },
  {
    id: 'after-the-rain',
    title: 'After the Rain',
    description:
      'A music student returns to her hometown, where an old melody helps her find a new direction.',
    year: 2022,
    rating: 'PG-13',
    score: 8.1,
    popularity: 72,
    duration: 113,
    genre: 'Drama',
    artClass: 'rain',
  },
  {
    id: 'midnight-garden',
    title: 'Midnight Garden',
    description:
      'A night-shift botanist tends a greenhouse where every plant holds a story from another world.',
    year: 2024,
    rating: 'PG',
    score: 8.9,
    popularity: 91,
    duration: 117,
    genre: 'Fantasy',
    artClass: 'garden',
  },
  {
    id: 'violet-horizon',
    title: 'Violet Horizon',
    description:
      'A fearless pilot chases the last daylight across a world where the sun has begun to disappear.',
    year: 2025,
    rating: 'PG-13',
    score: 9.1,
    popularity: 95,
    duration: 132,
    genre: 'Adventure',
    artClass: 'violet',
  },
  {
    id: 'last-lantern',
    title: 'The Last Lantern',
    description:
      'A young keeper inherits a lighthouse whose beam can guide lost souls safely home.',
    year: 2024,
    rating: 'PG',
    score: 8.6,
    popularity: 83,
    duration: 108,
    genre: 'Fantasy',
    artClass: 'lantern',
  },
  {
    id: 'orbit-breakers',
    title: 'Orbit Breakers',
    description:
      'A mismatched crew of students enters an interplanetary race to save their little corner of the galaxy.',
    year: 2025,
    rating: 'PG-13',
    score: 8.4,
    popularity: 87,
    duration: 124,
    genre: 'Sci-Fi',
    artClass: 'orbit',
  },
  {
    id: 'bloom-in-winter',
    title: 'Bloom in Winter',
    description:
      'A reserved florist and a wandering musician find warmth and friendship in a winter-bound town.',
    year: 2023,
    rating: 'PG',
    score: 8.7,
    popularity: 78,
    duration: 98,
    genre: 'Drama',
    artClass: 'bloom',
  },
  {
    id: 'laughing-planet',
    title: 'Laughing Planet',
    description:
      'A rookie space ranger and her mischievous robot partner turn every intergalactic emergency into an unlikely adventure.',
    year: 2024,
    rating: 'PG',
    score: 8.2,
    popularity: 81,
    duration: 96,
    genre: 'Comedy',
    artClass: 'comedy',
  },
  {
    id: 'letters-in-spring',
    title: 'Letters in Spring',
    description:
      'A misplaced postcard brings two art students together for a spring of small surprises and new beginnings.',
    year: 2023,
    rating: 'PG-13',
    score: 8.8,
    popularity: 86,
    duration: 105,
    genre: 'Romance',
    artClass: 'romance',
  },
]

const seriesTitles: SeriesTitle[] = [
  {
    id: 'harbor-of-stars',
    type: 'series',
    title: 'Harbor of Stars',
    description:
      'A crew of salvage pilots follows a mysterious signal through the far edge of a crowded galaxy.',
    year: 2024,
    rating: 'TV-14',
    score: 9.0,
    popularity: 94,
    genre: 'Sci-Fi',
    artClass: 'orbit',
    seasons: [
      {
        number: 1,
        episodes: [
          {
            id: 'harbor-s1e1',
            number: 1,
            title: 'The Signal',
            description: 'A strange transmission brings the crew together for one last salvage run.',
            duration: 32,
          },
          {
            id: 'harbor-s1e2',
            number: 2,
            title: 'Open Water',
            description: 'The crew finds an abandoned station drifting beyond the shipping lanes.',
            duration: 29,
          },
          {
            id: 'harbor-s1e3',
            number: 3,
            title: 'A Quiet Orbit',
            description: 'A detour forces the pilots to decide what their new discovery is worth.',
            duration: 34,
          },
        ],
      },
      {
        number: 2,
        episodes: [
          {
            id: 'harbor-s2e1',
            number: 1,
            title: 'The Long Return',
            description: 'Months later, a familiar signal appears near the harbor.',
            duration: 33,
          },
          {
            id: 'harbor-s2e2',
            number: 2,
            title: 'New Coordinates',
            description: 'A set of coordinates points the crew toward an uncharted route.',
            duration: 31,
          },
        ],
      },
    ],
  },
  {
    id: 'orchard-house',
    type: 'series',
    title: 'The Orchard House',
    description:
      'Three siblings return to their childhood home and uncover the stories that shaped their family.',
    year: 2023,
    rating: 'TV-PG',
    score: 8.6,
    popularity: 80,
    genre: 'Drama',
    artClass: 'garden',
    seasons: [
      {
        number: 1,
        episodes: [
          {
            id: 'orchard-s1e1',
            number: 1,
            title: 'First Harvest',
            description: 'The siblings arrive to settle the estate and find an unexpected letter.',
            duration: 27,
          },
          {
            id: 'orchard-s1e2',
            number: 2,
            title: 'The Old Map',
            description: 'A hand-drawn map leads the family to a forgotten corner of the orchard.',
            duration: 26,
          },
          {
            id: 'orchard-s1e3',
            number: 3,
            title: 'Sunday Table',
            description: 'A reunion dinner brings an old disagreement back into the open.',
            duration: 30,
          },
        ],
      },
    ],
  },
]

export const titles: CatalogTitle[] = [
  ...movieRecords.map((movie): MovieTitle => ({ ...movie, type: 'movie' })),
  ...seriesTitles,
]

const featured = titles.find((title) => title.featured)
if (!featured) {
  throw new Error('The static catalog must include a featured title.')
}

export const featuredTitle: CatalogTitle = featured
export const trendingTitles = titles.filter((title) => title.id !== featuredTitle.id)
export const myListTitles = titles.filter((title) =>
  ['paper-moon-cafe', 'neon-district', 'harbor-of-stars'].includes(title.id),
)

const titlesById = new Map(titles.map((title) => [title.id, title]))

function getTitleById(id: string): CatalogTitle {
  const title = titlesById.get(id)
  if (!title) {
    throw new Error(`Unknown title in static home row: ${id}`)
  }
  return title
}

function selectTitles(ids: string[]): CatalogTitle[] {
  return ids.map(getTitleById)
}

export const homeRows: HomeRow[] = [
  {
    title: 'Trending Now',
    eyebrow: 'The titles everyone is talking about',
    items: selectTitles([
      'neon-district',
      'starlight-echo',
      'ironwood-chronicles',
      'violet-horizon',
      'cloudbound',
      'summer-signal',
    ]),
  },
  {
    title: 'Popular Movies',
    eyebrow: 'Fan favorites, all in one place',
    items: selectTitles([
      'ironwood-chronicles',
      'paper-moon-cafe',
      'midnight-garden',
      'orbit-breakers',
      'after-the-rain',
      'last-lantern',
    ]),
  },
  {
    title: 'Recently Added',
    eyebrow: 'New stories to settle into',
    items: selectTitles([
      'violet-horizon',
      'starlight-echo',
      'orbit-breakers',
      'neon-district',
      'last-lantern',
      'bloom-in-winter',
    ]),
  },
  {
    title: 'Top Rated',
    eyebrow: 'A little extra love from viewers',
    items: selectTitles([
      'starlight-echo',
      'violet-horizon',
      'ironwood-chronicles',
      'midnight-garden',
      'paper-moon-cafe',
      'bloom-in-winter',
    ]),
  },
  {
    title: 'Series to Explore',
    eyebrow: 'Stories that continue episode by episode',
    items: selectTitles(['harbor-of-stars', 'orchard-house']),
  },
]
