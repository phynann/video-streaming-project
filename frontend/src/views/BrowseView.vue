<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import Card from '../components/Card.vue'
import { titles } from '../data/titles'

type SortOption = 'popular' | 'newest' | 'highest-rated'
type ContentFilter = 'All' | 'Movies' | 'Series'

const route = useRoute()
const selectedGenre = ref('All')
const selectedType = ref<ContentFilter>('All')
const searchQuery = ref(typeof route.query.q === 'string' ? route.query.q : '')
const sortOption = ref<SortOption>('popular')

const contentFilters: ContentFilter[] = ['All', 'Movies', 'Series']
const genres = [
  'All',
  'Action',
  'Adventure',
  'Comedy',
  'Drama',
  'Fantasy',
  'Romance',
  'Sci-Fi',
]
const sortOptions: { value: SortOption; label: string }[] = [
  { value: 'popular', label: 'Popular' },
  { value: 'newest', label: 'Newest' },
  { value: 'highest-rated', label: 'Highest Rated' },
]

watch(
  () => route.query.q,
  (query) => {
    searchQuery.value = typeof query === 'string' ? query : ''
  },
)

const visibleTitles = computed(() => {
  const query = searchQuery.value.trim().toLowerCase()
  const matchingTitles = titles.filter((title) => {
    const matchesGenre = selectedGenre.value === 'All' || title.genre === selectedGenre.value
    const matchesTitle =
      !query ||
      title.title.toLowerCase().includes(query) ||
      title.description.toLowerCase().includes(query)
    const matchesType =
      selectedType.value === 'All' ||
      (selectedType.value === 'Movies' ? title.type === 'movie' : title.type === 'series')
    return matchesGenre && matchesTitle && matchesType
  })

  return matchingTitles.sort((first, second) => {
    if (sortOption.value === 'newest') {
      return second.year - first.year || second.popularity - first.popularity
    }
    if (sortOption.value === 'highest-rated') {
      return second.score - first.score || second.popularity - first.popularity
    }
    return second.popularity - first.popularity
  })
})
</script>

<template>
  <main class="page-shell page-content browse-page">
    <div class="page-heading">
      <div>
        <span class="eyebrow">Find your next favorite</span>
        <h1>Explore the collection</h1>
      </div>
      <p>Discover feature films and series, all in one place.</p>
    </div>

    <div class="browse-toolbar">
      <label class="browse-search">
        <span class="sr-only">Search movies and series</span>
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="10.8" cy="10.8" r="6.8" />
          <path d="m16 16 4.2 4.2" />
        </svg>
        <input v-model="searchQuery" type="search" placeholder="Search titles..." autocomplete="off">
      </label>

      <label class="sort-control">
        <span>Sort by</span>
        <select v-model="sortOption" aria-label="Sort titles">
          <option v-for="option in sortOptions" :key="option.value" :value="option.value">
            {{ option.label }}
          </option>
        </select>
      </label>
    </div>

    <div class="filter-bar" aria-label="Filter by content type">
      <button
        v-for="contentFilter in contentFilters"
        :key="contentFilter"
        class="filter-chip"
        :class="{ 'filter-chip-active': selectedType === contentFilter }"
        type="button"
        :aria-pressed="selectedType === contentFilter"
        @click="selectedType = contentFilter"
      >
        {{ contentFilter }}
      </button>
    </div>

    <div class="filter-bar" aria-label="Filter by genre">
      <button
        v-for="genre in genres"
        :key="genre"
        class="filter-chip"
        :class="{ 'filter-chip-active': selectedGenre === genre }"
        type="button"
        :aria-pressed="selectedGenre === genre"
        @click="selectedGenre = genre"
      >
        {{ genre }}
      </button>
    </div>

    <div class="browse-results-heading">
      <h2>{{ selectedType === 'All' ? 'All titles' : selectedType }}{{ selectedGenre === 'All' ? '' : ` · ${selectedGenre}` }}</h2>
      <span>{{ visibleTitles.length }} {{ visibleTitles.length === 1 ? 'title' : 'titles' }}</span>
    </div>

    <div v-if="visibleTitles.length" class="card-grid browse-grid">
      <Card v-for="title in visibleTitles" :key="title.id" :title="title" />
    </div>
    <div v-else class="browse-empty-state">
      <span class="empty-state-icon" aria-hidden="true">⌕</span>
      <h2>No titles found</h2>
      <p>Try another title or genre to find something to watch.</p>
      <button
        class="button button-outline"
        type="button"
        @click="searchQuery = ''; selectedGenre = 'All'; selectedType = 'All'"
      >
        Clear filters
      </button>
    </div>
  </main>
</template>
