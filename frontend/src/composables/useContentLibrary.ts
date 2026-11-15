import { computed, ref } from 'vue'
import { myListTitles, titles } from '../data/titles'
import type { CatalogTitle } from '../types/title'

interface PlaybackProgress {
  titleId: string
  episodeId?: string
  progress: number
  updatedAt: number
}

interface LegacyPlaybackProgress {
  movieId: string
  progress: number
  updatedAt: number
}

type StoredPlaybackProgress = PlaybackProgress | LegacyPlaybackProgress

const watchlistStorageKey = 'costream.watchlist.v1'
const progressStorageKey = 'costream.continue-watching.v1'
const knownTitleIds = new Set(titles.map((title) => title.id))
const titlesById = new Map(titles.map((title) => [title.id, title]))

const savedTitleIds = ref<string[]>(myListTitles.map((title) => title.id))
const progressRecords = ref<PlaybackProgress[]>([
  { titleId: 'summer-signal', progress: 68, updatedAt: 3 },
  { titleId: 'cloudbound', progress: 34, updatedAt: 2 },
  { titleId: 'after-the-rain', progress: 82, updatedAt: 1 },
  { titleId: 'harbor-of-stars', episodeId: 'harbor-s1e2', progress: 42, updatedAt: 4 },
])
const watchlistStorageError = ref('')
const progressStorageError = ref('')
const storageMessage = computed(() =>
  [watchlistStorageError.value, progressStorageError.value].filter(Boolean).join(' '),
)

function isStoredPlaybackProgress(value: unknown): value is StoredPlaybackProgress {
  if (typeof value !== 'object' || value === null) return false
  const record = value as Record<string, unknown>
  const hasTitleId = typeof record.titleId === 'string'
  const hasLegacyMovieId = typeof record.movieId === 'string'
  return (
    (hasTitleId || hasLegacyMovieId) &&
    (record.episodeId === undefined || typeof record.episodeId === 'string') &&
    typeof record.progress === 'number' &&
    Number.isFinite(record.progress) &&
    record.progress > 0 &&
    record.progress < 100 &&
    typeof record.updatedAt === 'number' &&
    Number.isFinite(record.updatedAt)
  )
}

function normalizeProgress(record: StoredPlaybackProgress): PlaybackProgress {
  if ('titleId' in record) return record
  return {
    titleId: record.movieId,
    progress: record.progress,
    updatedAt: record.updatedAt,
  }
}

function reportStorageError(message: string, error: unknown): void {
  console.error(message, error)
}

function saveWatchlist(): void {
  try {
    window.localStorage.setItem(watchlistStorageKey, JSON.stringify(savedTitleIds.value))
    watchlistStorageError.value = ''
  } catch (error) {
    watchlistStorageError.value = 'My List changes could not be saved to this browser.'
    reportStorageError('Unable to save the CoStream watchlist to localStorage.', error)
  }
}

function saveProgress(): void {
  try {
    window.localStorage.setItem(progressStorageKey, JSON.stringify(progressRecords.value))
    progressStorageError.value = ''
  } catch (error) {
    progressStorageError.value = 'Playback progress could not be saved to this browser.'
    reportStorageError('Unable to save CoStream playback progress to localStorage.', error)
  }
}

function restoreWatchlist(): void {
  let serialized: string | null
  try {
    serialized = window.localStorage.getItem(watchlistStorageKey)
  } catch (error) {
    watchlistStorageError.value = 'My List could not be read from this browser.'
    reportStorageError('Unable to read the CoStream watchlist from localStorage.', error)
    return
  }

  if (serialized === null) {
    saveWatchlist()
    return
  }

  let parsed: unknown
  try {
    parsed = JSON.parse(serialized)
  } catch (error) {
    if (!(error instanceof SyntaxError)) throw error
    watchlistStorageError.value = 'Saved My List data is invalid; the demo list is shown instead.'
    reportStorageError('The stored CoStream watchlist is not valid JSON.', error)
    return
  }

  if (!Array.isArray(parsed) || !parsed.every((id): id is string => typeof id === 'string')) {
    const error = new TypeError('Expected an array of title IDs.')
    watchlistStorageError.value = 'Saved My List data is invalid; the demo list is shown instead.'
    reportStorageError('The stored CoStream watchlist has an invalid shape.', error)
    return
  }

  savedTitleIds.value = [...new Set(parsed.filter((id) => knownTitleIds.has(id)))]
}

function restoreProgress(): void {
  let serialized: string | null
  try {
    serialized = window.localStorage.getItem(progressStorageKey)
  } catch (error) {
    progressStorageError.value = 'Continue Watching data could not be read from this browser.'
    reportStorageError('Unable to read CoStream playback progress from localStorage.', error)
    return
  }

  if (serialized === null) {
    saveProgress()
    return
  }

  let parsed: unknown
  try {
    parsed = JSON.parse(serialized)
  } catch (error) {
    if (!(error instanceof SyntaxError)) throw error
    progressStorageError.value = 'Saved playback data is invalid; sample progress is shown instead.'
    reportStorageError('Stored CoStream playback progress is not valid JSON.', error)
    return
  }

  if (!Array.isArray(parsed) || !parsed.every(isStoredPlaybackProgress)) {
    const error = new TypeError('Expected an array of playback progress records.')
    progressStorageError.value = 'Saved playback data is invalid; sample progress is shown instead.'
    reportStorageError('Stored CoStream playback progress has an invalid shape.', error)
    return
  }

  progressRecords.value = parsed
    .map(normalizeProgress)
    .filter((record) => knownTitleIds.has(record.titleId))
  if (parsed.some((record) => 'movieId' in record)) saveProgress()
}

if (typeof window !== 'undefined') {
  restoreWatchlist()
  restoreProgress()
}

export function useContentLibrary() {
  const watchlistTitles = computed(() =>
    titles.filter((title) => savedTitleIds.value.includes(title.id)),
  )

  const continueWatchingTitles = computed(() => {
    const seenTitleIds = new Set<string>()
    return [...progressRecords.value]
      .sort((first, second) => second.updatedAt - first.updatedAt)
      .flatMap((record): CatalogTitle[] => {
        if (seenTitleIds.has(record.titleId)) return []
        seenTitleIds.add(record.titleId)
        const title = titlesById.get(record.titleId)
        return title ? [{ ...title, progress: record.progress }] : []
      })
  })

  function isInMyList(titleId: string): boolean {
    return savedTitleIds.value.includes(titleId)
  }

  function addToMyList(titleId: string): void {
    if (!knownTitleIds.has(titleId) || isInMyList(titleId)) return
    savedTitleIds.value = [...savedTitleIds.value, titleId]
    saveWatchlist()
  }

  function removeFromMyList(titleId: string): void {
    if (!isInMyList(titleId)) return
    savedTitleIds.value = savedTitleIds.value.filter((savedId) => savedId !== titleId)
    saveWatchlist()
  }

  function updatePlaybackProgress(titleId: string, percentage: number, episodeId?: string): void {
    if (!knownTitleIds.has(titleId) || !Number.isFinite(percentage)) return

    const isSamePlayback = (record: PlaybackProgress) =>
      record.titleId === titleId && record.episodeId === episodeId
    const normalized = Math.min(100, Math.max(0, percentage))

    if (normalized === 0 || normalized >= 100) {
      progressRecords.value = progressRecords.value.filter((record) => !isSamePlayback(record))
    } else {
      progressRecords.value = [
        ...progressRecords.value.filter((record) => !isSamePlayback(record)),
        { titleId, ...(episodeId ? { episodeId } : {}), progress: normalized, updatedAt: Date.now() },
      ]
    }
    saveProgress()
  }

  function getPlaybackProgress(titleId: string, episodeId?: string): number {
    return (
      progressRecords.value.find(
        (record) => record.titleId === titleId && record.episodeId === episodeId,
      )?.progress ?? 0
    )
  }

  return {
    watchlistTitles,
    continueWatchingTitles,
    storageMessage,
    isInMyList,
    addToMyList,
    removeFromMyList,
    updatePlaybackProgress,
    getPlaybackProgress,
  }
}
