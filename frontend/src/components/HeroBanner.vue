<script setup lang="ts">
import { computed } from 'vue'
import heroArtwork from '../assets/starlight-hero.svg'
import { useContentLibrary } from '../composables/useContentLibrary'
import type { CatalogTitle } from '../types/title'

const props = defineProps<{ title: CatalogTitle }>()
const { addToMyList, isInMyList, removeFromMyList } = useContentLibrary()
const addedToList = computed(() => isInMyList(props.title.id))

function toggleList(): void {
  if (addedToList.value) {
    removeFromMyList(props.title.id)
  } else {
    addToMyList(props.title.id)
  }
}
</script>

<template>
  <section class="hero-banner">
    <div class="hero-art" aria-hidden="true">
      <img :src="heroArtwork" alt="">
    </div>
    <div class="hero-content page-shell">
      <span class="eyebrow"><span class="live-dot"></span> Featured {{ title.type }}</span>
      <h1>{{ title.title }}</h1>
      <p class="hero-meta">{{ title.year }} <span>•</span> {{ title.genre }} <span>•</span> {{ title.rating }} <span>•</span> ★ {{ title.score }}</p>
      <p class="hero-description">{{ title.description }}</p>
      <div class="hero-actions">
        <RouterLink class="button button-primary" :to="{ name: 'watch', params: { id: title.id } }">
          <span aria-hidden="true">▶</span> Play Now
        </RouterLink>
        <button class="button button-glass" type="button" :aria-pressed="addedToList" @click="toggleList">
          <span aria-hidden="true">{{ addedToList ? '✓' : '+' }}</span> {{ addedToList ? 'Added to My List' : 'Add to My List' }}
        </button>
      </div>
    </div>
    <div class="hero-caption">A CoStream original <span>·</span> {{ title.type === 'series' ? 'Series' : 'Feature film' }}</div>
  </section>
</template>
