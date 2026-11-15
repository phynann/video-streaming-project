<script setup lang="ts">
import Card from '../components/Card.vue'
import { useContentLibrary } from '../composables/useContentLibrary'

const { removeFromMyList, storageMessage, watchlistTitles } = useContentLibrary()
</script>

<template>
  <main class="page-shell page-content my-list-page">
    <div class="page-heading">
      <div><span class="eyebrow">Your personal shelf</span><h1>My List</h1></div>
      <p>Your saved movies and series, ready when you are.</p>
    </div>
    <p v-if="storageMessage" class="storage-notice" role="status">{{ storageMessage }}</p>
    <div v-if="watchlistTitles.length" class="saved-movie-grid">
      <article v-for="title in watchlistTitles" :key="title.id" class="saved-movie">
        <Card :title="title" />
        <button class="saved-movie-remove" type="button" @click="removeFromMyList(title.id)">
          Remove from My List
        </button>
      </article>
    </div>
    <div v-else class="my-list-empty">
      <span class="eyebrow">Your collection starts here</span>
      <h2>No titles saved yet</h2>
      <p>Add movies and series to My List and they’ll be waiting here.</p>
      <RouterLink class="button button-primary" to="/browse">Browse titles</RouterLink>
    </div>
    <p class="demo-note">This demo stores your list in this browser only.</p>
  </main>
</template>
