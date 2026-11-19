<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import brandMark from '../assets/costream-mark.svg'
import { useAuth } from '../composables/useAuth'

const router = useRouter()
const searchQuery = ref('')
const { currentRole, signOut } = useAuth()

function submitSearch(): void {
  const query = searchQuery.value.trim()
  if (query) {
    router.push({ name: 'browse', query: { q: query } })
  }
}

function logOut(): void {
  signOut()
  router.push('/')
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
        <RouterLink v-if="currentRole === 'member'" to="/my-list">My List</RouterLink>
        <RouterLink v-if="currentRole === 'admin'" class="nav-admin" to="/admin">Studio</RouterLink>
      </div>

      <div class="nav-actions">
        <form class="nav-search" role="search" @submit.prevent="submitSearch">
          <button type="submit" aria-label="Search titles">
            <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.8"/><path d="m16 16 4.2 4.2"/></svg>
          </button>
          <input v-model="searchQuery" type="search" placeholder="Search titles" aria-label="Search movies and series">
        </form>
        <RouterLink v-if="currentRole === 'guest'" class="profile-button" to="/login" aria-label="Sign in" title="Sign in">
          <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="3.5"/><path d="M5 20c.5-3.6 3.2-5.5 7-5.5s6.5 1.9 7 5.5"/></svg>
        </RouterLink>
        <button v-else class="nav-role-button" type="button" @click="logOut">
          {{ currentRole }} · Log out
        </button>
      </div>
    </nav>
  </header>
</template>
