<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useContentLibrary } from '../composables/useContentLibrary'
import Row from '../components/Row.vue'
import VideoPlayer from '../components/VideoPlayer.vue'
import { titles } from '../data/titles'
import type { MovieTitle } from '../types/title'

const route = useRoute()
const router = useRouter()
const { getPlaybackProgress } = useContentLibrary()
const title = computed(() => {
  const id = Array.isArray(route.params.id) ? route.params.id[0] : route.params.id
  return titles.find((item) => item.id === id)
})
const seriesEpisodes = computed(() =>
  title.value?.type === 'series'
    ? title.value.seasons.flatMap((season) =>
        season.episodes.map((episode) => ({ season, episode })),
      )
    : [],
)
const activeSeriesEpisode = computed(() => {
  if (title.value?.type !== 'series') return undefined

  const episodeId = typeof route.query.episode === 'string' ? route.query.episode : ''
  const requestedEpisode = seriesEpisodes.value.find(({ episode }) => episode.id === episodeId)
  if (requestedEpisode) return requestedEpisode

  const seasonNumber = Number(route.query.season)
  return (
    seriesEpisodes.value.find(({ season }) => season.number === seasonNumber) ??
    seriesEpisodes.value[0]
  )
})
const activeSeason = computed(() => activeSeriesEpisode.value?.season)
const activeEpisode = computed(() => activeSeriesEpisode.value?.episode)
const episodeIndex = computed(() =>
  seriesEpisodes.value.findIndex(({ episode }) => episode.id === activeEpisode.value?.id),
)
const previousEpisode = computed(() =>
  episodeIndex.value > 0 ? seriesEpisodes.value[episodeIndex.value - 1] : undefined,
)
const nextEpisode = computed(() => seriesEpisodes.value[episodeIndex.value + 1])
const movieTitles = computed(() =>
  titles.filter((item): item is MovieTitle => item.type === 'movie'),
)
const movieIndex = computed(() => movieTitles.value.findIndex((movie) => movie.id === title.value?.id))
const previousMovie = computed(() =>
  movieIndex.value > 0 ? movieTitles.value[movieIndex.value - 1] : undefined,
)
const nextMovie = computed(() => movieTitles.value[movieIndex.value + 1])
const recommendations = computed(() =>
  titles.filter((item) => item.id !== title.value?.id).slice(0, 5),
)
const durationMinutes = computed(() =>
  title.value?.type === 'movie'
    ? title.value.duration
    : activeEpisode.value?.duration ?? 0,
)
const initialProgress = computed(() =>
  title.value
    ? getPlaybackProgress(title.value.id, activeEpisode.value?.id)
    : 0,
)
const mediaLabel = computed(() => {
  if (title.value?.type === 'series' && activeEpisode.value && activeSeason.value) {
    return `${title.value.title}, Season ${activeSeason.value.number}, Episode ${activeEpisode.value.number}: ${activeEpisode.value.title}`
  }
  return title.value?.type === 'movie' ? `${title.value.title}, feature film` : title.value?.title ?? ''
})
const playbackKey = computed(() =>
  `${title.value?.id ?? 'missing'}-${activeEpisode.value?.id ?? 'movie'}`,
)

function openMovie(movieId: string): void {
  router.push({ name: 'watch', params: { id: movieId } })
}

function openEpisode(episodeId: string): void {
  if (!title.value || title.value.type !== 'series') return
  const selection = seriesEpisodes.value.find(({ episode }) => episode.id === episodeId)
  if (!selection) return
  router.push({
    name: 'watch',
    params: { id: title.value.id },
    query: {
      season: String(selection.season.number),
      episode: selection.episode.id,
    },
  })
}

function selectSeason(event: Event): void {
  if (!(event.currentTarget instanceof HTMLSelectElement)) return
  const seasonNumber = Number(event.currentTarget.value)
  if (title.value?.type !== 'series') return
  const firstEpisode = title.value.seasons.find((season) => season.number === seasonNumber)?.episodes[0]
  if (firstEpisode) openEpisode(firstEpisode.id)
}
</script>

<template>
  <main v-if="title && durationMinutes > 0" class="page-shell watch-page watch-layout">
    <RouterLink class="back-link watch-back-link" :to="{ name: 'detail', params: { id: title.id } }">
      ← Back to {{ title.type === 'series' ? 'series' : 'movie' }} details
    </RouterLink>

    <div class="watch-heading">
      <div>
        <span class="eyebrow">Now showing · {{ title.type === 'series' ? 'Series episode' : 'Feature film' }}</span>
        <h1>{{ title.title }}</h1>
        <p v-if="title.type === 'series' && activeEpisode && activeSeason">
          Season {{ activeSeason.number }} · Episode {{ activeEpisode.number }}: {{ activeEpisode.title }}
          · {{ activeEpisode.duration }} min
        </p>
        <p v-else-if="title.type === 'movie'">
          {{ title.year }} · {{ title.genre }} · {{ title.rating }} · {{ title.duration }} min
        </p>
      </div>
      <div v-if="title.type === 'series'" class="watch-movie-navigation">
        <button
          class="button button-outline"
          type="button"
          :disabled="!previousEpisode"
          @click="previousEpisode && openEpisode(previousEpisode.episode.id)"
        >
          ← Previous episode
        </button>
        <button
          class="button button-outline"
          type="button"
          :disabled="!nextEpisode"
          @click="nextEpisode && openEpisode(nextEpisode.episode.id)"
        >
          Next episode →
        </button>
      </div>
      <div v-else class="watch-movie-navigation">
        <button
          class="button button-outline"
          type="button"
          :disabled="!previousMovie"
          @click="previousMovie && openMovie(previousMovie.id)"
        >
          ← Previous movie
        </button>
        <button
          class="button button-outline"
          type="button"
          :disabled="!nextMovie"
          @click="nextMovie && openMovie(nextMovie.id)"
        >
          Next movie →
        </button>
      </div>
    </div>

    <VideoPlayer
      :key="playbackKey"
      :title="title"
      :initial-progress="initialProgress"
      :duration-minutes="durationMinutes"
      :episode-id="activeEpisode?.id"
      :media-label="mediaLabel"
    />
    <p class="watch-description">
      {{ activeEpisode?.description ?? title.description }}
    </p>

    <section v-if="title.type === 'series' && activeSeason" class="watch-episode-section">
      <div class="section-heading">
        <div><span class="eyebrow">Series guide</span><h2>Episodes</h2></div>
        <label class="sort-control">
          <span>Season</span>
          <select :value="activeSeason.number" aria-label="Select season" @change="selectSeason">
            <option v-for="season in title.seasons" :key="season.number" :value="season.number">
              Season {{ season.number }}
            </option>
          </select>
        </label>
      </div>
      <div class="watch-episode-list">
        <button
          v-for="episode in activeSeason.episodes"
          :key="episode.id"
          class="watch-episode-item"
          :class="{ 'watch-episode-item-active': episode.id === activeEpisode?.id }"
          type="button"
          @click="openEpisode(episode.id)"
        >
          <span>{{ String(episode.number).padStart(2, '0') }}</span>
          <strong>{{ episode.title }}</strong>
          <small>{{ episode.duration }} min</small>
        </button>
      </div>
    </section>

    <div class="watch-more-movies">
      <Row title="More movies and series" :items="recommendations" />
    </div>
  </main>
  <main v-else class="page-shell page-content">
    <div class="empty-page">
      <span class="eyebrow">Unavailable</span>
      <h1>This title or episode isn't in the demo catalog.</h1>
      <RouterLink class="button button-primary" to="/browse">Browse titles</RouterLink>
    </div>
  </main>
</template>
