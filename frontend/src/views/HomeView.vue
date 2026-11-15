<script setup lang="ts">
import { useContentLibrary } from '../composables/useContentLibrary'
import HeroBanner from '../components/HeroBanner.vue'
import Row from '../components/Row.vue'
import { featuredTitle, homeRows } from '../data/titles'

const { continueWatchingTitles, storageMessage } = useContentLibrary()
</script>

<template>
  <main>
    <HeroBanner :title="featuredTitle" />
    <div class="page-shell home-content">
      <Row v-for="row in homeRows" :key="row.title" :title="row.title" :eyebrow="row.eyebrow" :items="row.items" />
      <Row
        v-if="continueWatchingTitles.length"
        title="Continue Watching"
        eyebrow="Pick up where you left off"
        :items="continueWatchingTitles"
      />
      <p v-if="storageMessage" class="storage-notice" role="status">{{ storageMessage }}</p>
    </div>
  </main>
</template>
