<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useContentLibrary } from '../composables/useContentLibrary'
import Row from '../components/Row.vue'
import { titles } from '../data/titles'
import type { Episode } from '../types/title'

const route = useRoute()
const router = useRouter()
const title = computed(() => {
  const id = Array.isArray(route.params.id) ? route.params.id[0] : route.params.id
  return titles.find((item) => item.id === id)
})
const recommendations = computed(() =>
  titles.filter((item) => item.id !== title.value?.id).slice(0, 6),
)
const { addToMyList, isInMyList, removeFromMyList } = useContentLibrary()
const isInWatchlist = computed(() => (title.value ? isInMyList(title.value.id) : false))
const selectedSeasonNumber = ref(1)

watch(
  () => title.value?.id,
  () => {
    selectedSeasonNumber.value =
      title.value?.type === 'series' ? title.value.seasons[0]?.number ?? 1 : 1
  },
)

const selectedSeason = computed(() => {
  if (title.value?.type !== 'series') return undefined
  return (
    title.value.seasons.find((season) => season.number === selectedSeasonNumber.value) ??
    title.value.seasons[0]
  )
})
const episodeCount = computed(() =>
  title.value?.type === 'series'
    ? title.value.seasons.reduce((total, season) => total + season.episodes.length, 0)
    : 0,
)
const runtime = computed(() => {
  if (title.value?.type !== 'movie') return ''
  const hours = Math.floor(title.value.duration / 60)
  const minutes = title.value.duration % 60
  return `${hours}h ${String(minutes).padStart(2, '0')}m`
})
const playRoute = computed(() => {
  if (!title.value) return '/browse'
  if (title.value.type === 'movie') {
    return { name: 'watch', params: { id: title.value.id } }
  }
  const firstSeason = title.value.seasons[0]
  const firstEpisode = firstSeason?.episodes[0]
  return {
    name: 'watch',
    params: { id: title.value.id },
    query: firstSeason && firstEpisode
      ? { season: String(firstSeason.number), episode: firstEpisode.id }
      : {},
  }
})

function openEpisode(episode: Episode): void {
  if (title.value?.type !== 'series' || !selectedSeason.value) return
  router.push({
    name: 'watch',
    params: { id: title.value.id },
    query: { season: String(selectedSeason.value.number), episode: episode.id },
  })
}

function toggleWatchlist(): void {
  if (!title.value) return

  if (isInWatchlist.value) {
    removeFromMyList(title.value.id)
  } else {
    addToMyList(title.value.id)
  }
}
</script>

<template>
  <main v-if="title" class="detail-page">
    <section class="detail-backdrop" :class="`detail-backdrop--${title.artClass}`">
      <div class="page-shell detail-overview">
        <div class="detail-copy">
          <RouterLink class="back-link" to="/browse">← Back to browse</RouterLink>
          <span class="eyebrow"><span class="live-dot"></span> CoStream {{ title.type }}</span>
          <h1>{{ title.title }}</h1>
          <div class="detail-tags">
            <span class="detail-tag">{{ title.type === 'series' ? 'Series' : 'Movie' }}</span>
            <span class="detail-tag">{{ title.genre }}</span>
            <span class="detail-tag">{{ title.year }}</span>
            <span class="detail-tag">{{ title.rating }}</span>
          </div>
          <p class="detail-description">{{ title.description }}</p>
          <p class="detail-metadata">
            <span class="detail-score">★ {{ title.score }}</span>
            <span v-if="title.type === 'movie'">{{ runtime }}</span>
            <span v-else>{{ title.seasons.length }} {{ title.seasons.length === 1 ? 'season' : 'seasons' }} · {{ episodeCount }} episodes</span>
            <span>{{ title.rating }}</span>
          </p>
          <div class="hero-actions detail-actions">
            <RouterLink class="button button-primary" :to="playRoute">
              <span aria-hidden="true">▶</span> {{ title.type === 'series' ? 'Watch Series' : 'Play Now' }}
            </RouterLink>
            <button
              class="button button-glass"
              type="button"
              :aria-pressed="isInWatchlist"
              @click="toggleWatchlist"
            >
              <span aria-hidden="true">{{ isInWatchlist ? '✓' : '+' }}</span>
              {{ isInWatchlist ? 'Remove from My List' : 'Add to My List' }}
            </button>
          </div>
        </div>

        <div class="detail-poster poster-art" :class="`poster-art--${title.artClass}`" aria-hidden="true">
          <span class="poster-kicker">{{ title.type }} · {{ title.genre }} · {{ title.year }}</span>
          <strong class="poster-title">{{ title.title }}</strong>
          <span class="poster-mark">✦</span>
        </div>
      </div>
    </section>

    <section class="page-shell movie-info-section">
      <div>
        <span class="eyebrow">The story</span>
        <h2>About this {{ title.type }}</h2>
        <p>{{ title.description }}</p>
      </div>
      <dl class="movie-facts">
        <div><dt>Genre</dt><dd>{{ title.genre }}</dd></div>
        <div><dt>Released</dt><dd>{{ title.year }}</dd></div>
        <div><dt>Rating</dt><dd>{{ title.rating }}</dd></div>
        <div v-if="title.type === 'movie'"><dt>Runtime</dt><dd>{{ runtime }}</dd></div>
        <div v-else><dt>Seasons</dt><dd>{{ title.seasons.length }}</dd></div>
        <div v-if="title.type === 'series'"><dt>Episodes</dt><dd>{{ episodeCount }}</dd></div>
      </dl>
    </section>

    <section v-if="title.type === 'series' && selectedSeason" class="page-shell detail-episodes">
      <div class="section-heading detail-episodes-heading">
        <div><span class="eyebrow">Keep watching</span><h2>Episodes</h2></div>
        <label class="sort-control">
          <span>Season</span>
          <select v-model.number="selectedSeasonNumber" aria-label="Select season">
            <option v-for="season in title.seasons" :key="season.number" :value="season.number">
              Season {{ season.number }}
            </option>
          </select>
        </label>
      </div>
      <div class="detail-episode-list">
        <button
          v-for="episode in selectedSeason.episodes"
          :key="episode.id"
          class="detail-episode"
          type="button"
          @click="openEpisode(episode)"
        >
          <span class="detail-episode-number">{{ String(episode.number).padStart(2, '0') }}</span>
          <span class="detail-episode-copy">
            <strong>{{ episode.title }}</strong>
            <span>{{ episode.description }}</span>
          </span>
          <span class="detail-episode-duration">{{ episode.duration }} min</span>
          <span class="detail-episode-play" aria-hidden="true">▶</span>
        </button>
      </div>
    </section>

    <div class="page-shell detail-recommendations">
      <Row title="More movies and series" :items="recommendations" />
    </div>
  </main>
  <main v-else class="page-shell page-content">
    <div class="empty-page">
      <span class="eyebrow">Not found</span>
      <h1>That title isn't here.</h1>
      <RouterLink class="button button-primary" to="/browse">Browse titles</RouterLink>
    </div>
  </main>
</template>
