<script setup lang="ts">
import { ref } from 'vue'
import Card from './Card.vue'
import type { CatalogTitle } from '../types/title'

withDefaults(defineProps<{ title: string; items: CatalogTitle[]; eyebrow?: string }>(), {
  eyebrow: '',
})

const scroller = ref<HTMLDivElement | null>(null)

function scrollRow(direction: number): void {
  scroller.value?.scrollBy({ left: direction * 620, behavior: 'smooth' })
}
</script>

<template>
  <section class="content-row">
    <div class="section-heading">
      <div>
        <span v-if="eyebrow" class="eyebrow">{{ eyebrow }}</span>
        <h2>{{ title }}</h2>
      </div>
      <div class="row-actions">
        <RouterLink class="text-link" to="/browse">Explore all <span aria-hidden="true">→</span></RouterLink>
        <button class="row-scroll-button" type="button" :aria-label="`Scroll ${title} left`" @click="scrollRow(-1)">‹</button>
        <button class="row-scroll-button" type="button" :aria-label="`Scroll ${title} right`" @click="scrollRow(1)">›</button>
      </div>
    </div>
    <div v-if="items.length" ref="scroller" class="row-scroller">
      <Card v-for="item in items" :key="item.id" :title="item" />
    </div>
    <p v-else class="empty-state">Nothing to show here yet.</p>
  </section>
</template>
