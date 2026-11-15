<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import brandMark from '../assets/costream-mark.svg'

const router = useRouter()
const searchQuery = ref('')

function submitSearch(): void {
  const query = searchQuery.value.trim()
  if (query) {
    router.push({ name: 'browse', query: { q: query } })
  }
}
</script>

<template>
  <header class="site-header">
    <nav class="navbar page-shell" aria-label="Main navigation">
      <RouterLink class="brand" to="/" aria-label="CoStream home">
        <img :src="brandMark" alt="" width="34" height="34">
        <span>Co<span class="brand-accent">Stream</span></span>
      </RouterLink>

      <div class="nav-links">
        <RouterLink to="/">Home</RouterLink>
        <RouterLink to="/browse">Browse</RouterLink>
        <RouterLink to="/my-list">My List</RouterLink>
      </div>

      <div class="nav-actions">
        <form class="nav-search" role="search" @submit.prevent="submitSearch">
          <button type="submit" aria-label="Search titles">
            <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.8"/><path d="m16 16 4.2 4.2"/></svg>
          </button>
          <input v-model="searchQuery" type="search" placeholder="Search titles" aria-label="Search movies and series">
        </form>
        <RouterLink class="profile-button" to="/login" aria-label="Profile and sign in" title="Profile">
          <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="3.5"/><path d="M5 20c.5-3.6 3.2-5.5 7-5.5s6.5 1.9 7 5.5"/></svg>
        </RouterLink>
      </div>
    </nav>
  </header>
</template>
