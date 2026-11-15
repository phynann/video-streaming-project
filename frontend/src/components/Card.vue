<script setup lang="ts">
import type { CatalogTitle } from '../types/title'

defineProps<{ title: CatalogTitle }>()
</script>

<template>
  <RouterLink class="title-card" :to="{ name: 'detail', params: { id: title.id } }">
    <div class="poster-art" :class="`poster-art--${title.artClass}`">
      <span class="poster-kicker">{{ title.type === 'series' ? 'Series' : 'Movie' }} · {{ title.genre }}</span>
      <strong class="poster-title">{{ title.title }}</strong>
      <span class="poster-mark" aria-hidden="true">✦</span>
      <div v-if="title.progress" class="poster-progress" aria-label="Watch progress">
        <span :style="{ width: `${title.progress}%` }"></span>
      </div>
    </div>
    <div class="card-caption">
      <h3>{{ title.title }}</h3>
      <div class="card-meta"><span>{{ title.year }}</span><span class="card-rating">★ {{ title.score }}</span></div>
    </div>
  </RouterLink>
</template>
