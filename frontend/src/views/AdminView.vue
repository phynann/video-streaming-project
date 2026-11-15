<script setup lang="ts">
import { computed, ref } from 'vue'
import { RouterLink } from 'vue-router'
import { titles } from '../data/titles'
import type { CatalogTitle, Episode, SeriesTitle } from '../types/title'

interface ContentForm {
  type: 'movie' | 'series'
  title: string
  description: string
  genre: string
  year: number
  rating: string
  score: number
  duration: number
  episodeManifest: string
}

const genres = ['Action', 'Adventure', 'Comedy', 'Drama', 'Fantasy', 'Romance', 'Sci-Fi']
const ratings = ['G', 'PG', 'PG-13', 'R']
const contentTypes = ['All types', 'Movies', 'Series'] as const
const content = ref<CatalogTitle[]>(
  titles.map((title) =>
    title.type === 'series'
      ? { ...title, seasons: title.seasons.map((season) => ({ ...season, episodes: season.episodes.map((episode) => ({ ...episode })) })) }
      : { ...title },
  ),
)
const searchQuery = ref('')
const selectedGenre = ref('All genres')
const selectedType = ref<(typeof contentTypes)[number]>('All types')
const editorOpen = ref(false)
const editingTitleId = ref<string | null>(null)
const formError = ref('')
const contentForm = ref<ContentForm>(emptyContentForm())

function emptyContentForm(): ContentForm {
  return {
    type: 'movie',
    title: '',
    description: '',
    genre: 'Action',
    year: new Date().getFullYear(),
    rating: 'PG-13',
    score: 7,
    duration: 100,
    episodeManifest: '',
  }
}

const filteredContent = computed(() => {
  const query = searchQuery.value.trim().toLowerCase()

  return content.value.filter((title) => {
    const matchesSearch =
      !query ||
      title.title.toLowerCase().includes(query) ||
      title.description.toLowerCase().includes(query)
    const matchesGenre = selectedGenre.value === 'All genres' || title.genre === selectedGenre.value
    const matchesType =
      selectedType.value === 'All types' ||
      (selectedType.value === 'Movies' ? title.type === 'movie' : title.type === 'series')
    return matchesSearch && matchesGenre && matchesType
  })
})

const movieCount = computed(() => content.value.filter((title) => title.type === 'movie').length)
const seriesCount = computed(() => content.value.filter((title) => title.type === 'series').length)
const episodeCount = computed(() =>
  content.value.reduce(
    (total, title) =>
      total +
      (title.type === 'series'
        ? title.seasons.reduce((seasonTotal, season) => seasonTotal + season.episodes.length, 0)
        : 0),
    0,
  ),
)
const averageRating = computed(() => {
  if (!content.value.length) return '—'
  return (content.value.reduce((sum, title) => sum + title.score, 0) / content.value.length).toFixed(1)
})

function openAddContent(): void {
  editingTitleId.value = null
  contentForm.value = emptyContentForm()
  formError.value = ''
  editorOpen.value = true
}

function toEpisodeManifest(series: SeriesTitle): string {
  return series.seasons
    .flatMap((season) =>
      season.episodes.map((episode) =>
        `${season.number}|${episode.number}|${episode.title}|${episode.duration}|${episode.description}`,
      ),
    )
    .join('\n')
}

function openEditContent(title: CatalogTitle): void {
  editingTitleId.value = title.id
  contentForm.value = {
    type: title.type,
    title: title.title,
    description: title.description,
    genre: title.genre,
    year: title.year,
    rating: title.rating,
    score: title.score,
    duration: title.type === 'movie' ? title.duration : 100,
    episodeManifest: title.type === 'series' ? toEpisodeManifest(title) : '',
  }
  formError.value = ''
  editorOpen.value = true
}

function closeEditor(): void {
  editorOpen.value = false
  formError.value = ''
}

function parseEpisodeManifest(text: string, seriesId: string): SeriesTitle['seasons'] | undefined {
  const groupedEpisodes = new Map<number, Episode[]>()
  const usedEpisodeKeys = new Set<string>()
  const lines = text.split('\n').map((line) => line.trim()).filter(Boolean)

  if (!lines.length) {
    formError.value = 'Add at least one series episode.'
    return
  }

  for (const line of lines) {
    const [seasonText, episodeText, titleText, durationText, ...descriptionParts] = line.split('|')
    const seasonNumber = Number(seasonText)
    const episodeNumber = Number(episodeText)
    const episodeTitle = titleText?.trim() ?? ''
    const duration = Number(durationText)
    const description = descriptionParts.join('|').trim()
    const episodeKey = `${seasonNumber}-${episodeNumber}`

    if (
      !Number.isInteger(seasonNumber) ||
      seasonNumber < 1 ||
      !Number.isInteger(episodeNumber) ||
      episodeNumber < 1 ||
      !episodeTitle ||
      !Number.isInteger(duration) ||
      duration < 1 ||
      !description ||
      usedEpisodeKeys.has(episodeKey)
    ) {
      formError.value = 'Each episode line must be unique and use: season | episode | title | minutes | synopsis.'
      return
    }

    usedEpisodeKeys.add(episodeKey)
    const episodes = groupedEpisodes.get(seasonNumber) ?? []
    episodes.push({
      id: `${seriesId}-s${seasonNumber}e${episodeNumber}`,
      number: episodeNumber,
      title: episodeTitle,
      description,
      duration,
    })
    groupedEpisodes.set(seasonNumber, episodes)
  }

  return [...groupedEpisodes.entries()]
    .sort(([first], [second]) => first - second)
    .map(([number, episodes]) => ({
      number,
      episodes: episodes.sort((first, second) => first.number - second.number),
    }))
}

function createContentId(title: string): string {
  const slug = title.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'title'
  const baseId = `admin-${slug}`
  let id = baseId
  let suffix = 2
  while (content.value.some((item) => item.id === id)) {
    id = `${baseId}-${suffix}`
    suffix += 1
  }
  return id
}

function saveContent(): void {
  const form = contentForm.value
  const title = form.title.trim()
  const description = form.description.trim()

  if (!title || !description) {
    formError.value = 'Enter a title and description.'
    return
  }
  if (
    !Number.isInteger(form.year) ||
    form.year < 1900 ||
    form.year > new Date().getFullYear() + 10 ||
    !Number.isFinite(form.score) ||
    form.score < 0 ||
    form.score > 10
  ) {
    formError.value = 'Check the release year and rating score.'
    return
  }

  if (form.type === 'movie' && (!Number.isInteger(form.duration) || form.duration < 1)) {
    formError.value = 'Movie runtime must be a positive whole number of minutes.'
    return
  }

  const existing = content.value.find((item) => item.id === editingTitleId.value)
  const id = existing?.id ?? createContentId(title)
  const sharedDetails = {
    title,
    description,
    genre: form.genre,
    year: form.year,
    rating: form.rating,
    score: form.score,
  }
  let updatedTitle: CatalogTitle

  if (form.type === 'movie') {
    updatedTitle = {
      ...sharedDetails,
      id,
      type: 'movie',
      popularity: existing?.popularity ?? 0,
      artClass: existing?.artClass ?? 'starlight',
      duration: form.duration,
      ...(existing?.featured ? { featured: true } : {}),
    }
  } else {
    const seasons = parseEpisodeManifest(form.episodeManifest, id)
    if (!seasons) return
    updatedTitle = {
      ...sharedDetails,
      id,
      type: 'series',
      popularity: existing?.popularity ?? 0,
      artClass: existing?.artClass ?? 'starlight',
      seasons,
      ...(existing?.featured ? { featured: true } : {}),
    }
  }

  if (editingTitleId.value) {
    content.value = content.value.map((item) => item.id === editingTitleId.value ? updatedTitle : item)
  } else {
    content.value.unshift(updatedTitle)
  }

  closeEditor()
}

function deleteContent(title: CatalogTitle): void {
  if (!window.confirm(`Delete "${title.title}" from this demo catalog?`)) return
  content.value = content.value.filter((item) => item.id !== title.id)
}

function formatContentLength(title: CatalogTitle): string {
  if (title.type === 'movie') return `${title.duration} min`
  const episodes = title.seasons.reduce((total, season) => total + season.episodes.length, 0)
  return `${title.seasons.length} seasons · ${episodes} episodes`
}
</script>

<template>
  <main class="admin-dashboard page-shell">
    <aside class="admin-sidebar" aria-label="Admin navigation">
      <div class="admin-sidebar-heading">
        <span class="admin-sidebar-mark" aria-hidden="true">C</span>
        <div><strong>Studio</strong><span>Content workspace</span></div>
      </div>

      <span class="admin-nav-label">WORKSPACE</span>
      <nav class="admin-side-nav">
        <a class="admin-side-link admin-side-link-active" href="#overview">
          <span aria-hidden="true">◫</span> Overview
        </a>
        <a class="admin-side-link" href="#movie-management">
          <span aria-hidden="true">▤</span> Content
          <span class="admin-side-count">{{ content.length }}</span>
        </a>
      </nav>

      <span class="admin-nav-label admin-nav-label-secondary">QUICK LINKS</span>
      <nav class="admin-side-nav">
        <RouterLink class="admin-side-link" to="/browse"><span aria-hidden="true">⌕</span> Browse catalog</RouterLink>
        <RouterLink class="admin-side-link" to="/"><span aria-hidden="true">⌂</span> View storefront</RouterLink>
      </nav>

      <div class="admin-sidebar-note">
        <span class="live-dot" aria-hidden="true"></span>
        <div><strong>Demo workspace</strong><span>Changes are kept in this page only.</span></div>
      </div>
    </aside>

    <div class="admin-main">
      <header id="overview" class="admin-page-heading">
        <div>
          <span class="eyebrow">Content workspace</span>
          <h1>Studio overview</h1>
          <p>Manage movies and series in your CoStream demo catalog.</p>
        </div>
        <button class="button button-primary admin-add-button" type="button" @click="openAddContent">
          <span aria-hidden="true">＋</span> Add content
        </button>
      </header>

      <section class="admin-stats-grid" aria-label="Catalog summary">
        <article class="admin-stat-card">
          <span class="admin-stat-icon" aria-hidden="true">▤</span>
          <span class="admin-stat-label">Total movies</span>
          <strong>{{ movieCount }}</strong>
          <small>Feature films</small>
        </article>
        <article class="admin-stat-card">
          <span class="admin-stat-icon admin-stat-icon-blue" aria-hidden="true">▷</span>
          <span class="admin-stat-label">Total series</span>
          <strong>{{ seriesCount }}</strong>
          <small>Episodic titles</small>
        </article>
        <article class="admin-stat-card">
          <span class="admin-stat-icon admin-stat-icon-pink" aria-hidden="true">✦</span>
          <span class="admin-stat-label">Total episodes</span>
          <strong>{{ episodeCount }}</strong>
          <small>Across all seasons</small>
        </article>
        <article class="admin-stat-card">
          <span class="admin-stat-icon admin-stat-icon-gold" aria-hidden="true">★</span>
          <span class="admin-stat-label">Average rating</span>
          <strong>{{ averageRating }}</strong>
          <small>Out of 10</small>
        </article>
      </section>

      <section id="movie-management" class="admin-movie-panel">
        <div class="admin-panel-heading">
          <div>
            <span class="eyebrow">Library</span>
            <h2>Content management</h2>
            <p>Search, update, and organize your catalog.</p>
          </div>
          <span class="admin-total-pill">{{ content.length }} {{ content.length === 1 ? 'title' : 'titles' }}</span>
        </div>

        <div class="admin-toolbar">
          <label class="admin-search">
            <span class="sr-only">Search movies and series</span>
            <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.8"/><path d="m16 16 4.2 4.2"/></svg>
            <input v-model="searchQuery" type="search" placeholder="Search titles..." autocomplete="off">
          </label>
          <label class="admin-genre-filter">
            <span class="sr-only">Filter by content type</span>
            <select v-model="selectedType">
              <option v-for="contentType in contentTypes" :key="contentType">{{ contentType }}</option>
            </select>
          </label>
          <label class="admin-genre-filter">
            <span class="sr-only">Filter by genre</span>
            <select v-model="selectedGenre">
              <option>All genres</option>
              <option v-for="genre in genres" :key="genre">{{ genre }}</option>
            </select>
          </label>
          <button class="button button-outline admin-toolbar-add" type="button" @click="openAddContent">
            <span aria-hidden="true">＋</span> Add content
          </button>
        </div>

        <div class="admin-table-wrap">
          <table class="admin-movie-table">
            <thead>
              <tr>
                <th scope="col">Title</th>
                <th scope="col">Type</th>
                <th scope="col">Genre</th>
                <th scope="col">Year</th>
                <th scope="col">Rating</th>
                <th scope="col">Score</th>
                <th scope="col">Length</th>
                <th scope="col"><span class="sr-only">Actions</span></th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="title in filteredContent" :key="title.id">
                <td>
                  <div class="admin-movie-name">
                    <span class="admin-movie-art" :class="`poster-art--${title.artClass}`" aria-hidden="true">
                      {{ title.title.slice(0, 1) }}
                    </span>
                    <span><strong>{{ title.title }}</strong><small>{{ title.description }}</small></span>
                  </div>
                </td>
                <td>{{ title.type === 'series' ? 'Series' : 'Movie' }}</td>
                <td><span class="admin-genre-pill">{{ title.genre }}</span></td>
                <td>{{ title.year }}</td>
                <td>{{ title.rating }}</td>
                <td><span class="admin-score">★ {{ title.score.toFixed(1) }}</span></td>
                <td>{{ formatContentLength(title) }}</td>
                <td>
                  <div class="admin-row-actions">
                    <button class="admin-action-button" type="button" :aria-label="`Edit ${title.title}`" @click="openEditContent(title)">Edit</button>
                    <button class="admin-action-button admin-delete-button" type="button" :aria-label="`Delete ${title.title}`" @click="deleteContent(title)">Delete</button>
                  </div>
                </td>
              </tr>
              <tr v-if="!filteredContent.length">
                <td colspan="8">
                  <div class="admin-table-empty">
                    <strong>No content found</strong>
                    <span>Try a different title or genre filter.</span>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <footer class="admin-table-footer">
          <span>Showing {{ filteredContent.length }} of {{ content.length }} titles</span>
          <span>Local demo data <i class="live-dot" aria-hidden="true"></i></span>
        </footer>
      </section>
    </div>

    <div v-if="editorOpen" class="admin-modal-backdrop" @click.self="closeEditor" @keydown.esc.window="closeEditor">
      <section class="admin-editor" role="dialog" aria-modal="true" :aria-labelledby="'admin-editor-title'">
        <header class="admin-editor-heading">
          <div>
            <span class="eyebrow">{{ editingTitleId ? 'Catalog update' : 'New title' }}</span>
            <h2 id="admin-editor-title">{{ editingTitleId ? 'Edit content' : 'Add content' }}</h2>
          </div>
          <button class="admin-modal-close" type="button" aria-label="Close dialog" @click="closeEditor">×</button>
        </header>

        <form class="admin-movie-form" @submit.prevent="saveContent">
          <label class="admin-form-field">
            <span>Content type</span>
            <select v-model="contentForm.type">
              <option value="movie">Movie</option>
              <option value="series">Series</option>
            </select>
          </label>
          <label class="admin-form-field admin-form-field-wide">
            <span>Title</span>
            <input v-model="contentForm.title" type="text" maxlength="100" required placeholder="Enter a title">
          </label>
          <label class="admin-form-field admin-form-field-wide">
            <span>Description</span>
            <textarea v-model="contentForm.description" rows="3" maxlength="500" required placeholder="Write a short synopsis"></textarea>
          </label>
          <label class="admin-form-field">
            <span>Genre</span>
            <select v-model="contentForm.genre">
              <option v-for="genre in genres" :key="genre">{{ genre }}</option>
            </select>
          </label>
          <label class="admin-form-field">
            <span>Release year</span>
            <input v-model.number="contentForm.year" type="number" min="1900" :max="new Date().getFullYear() + 10" required>
          </label>
          <label class="admin-form-field">
            <span>Content rating</span>
            <select v-model="contentForm.rating">
              <option v-for="rating in ratings" :key="rating">{{ rating }}</option>
            </select>
          </label>
          <label class="admin-form-field">
            <span>Score (0–10)</span>
            <input v-model.number="contentForm.score" type="number" min="0" max="10" step="0.1" required>
          </label>
          <label v-if="contentForm.type === 'movie'" class="admin-form-field">
            <span>Runtime (minutes)</span>
            <input v-model.number="contentForm.duration" type="number" min="1" required>
          </label>
          <label v-else class="admin-form-field admin-form-field-wide">
            <span>Season and episode list</span>
            <textarea
              v-model="contentForm.episodeManifest"
              rows="6"
              required
              placeholder="1 | 1 | Episode title | 25 | Episode synopsis"
            ></textarea>
            <small class="admin-form-help">One episode per line: season | episode | title | minutes | synopsis</small>
          </label>
          <p v-if="formError" class="admin-form-error" role="alert">{{ formError }}</p>
          <div class="admin-form-actions">
            <button class="button button-outline" type="button" @click="closeEditor">Cancel</button>
            <button class="button button-primary" type="submit">{{ editingTitleId ? 'Save changes' : 'Add content' }}</button>
          </div>
        </form>
        <p class="admin-demo-disclaimer">Demo only — changes are stored in this page’s local state and are not saved to an account.</p>
      </section>
    </div>
  </main>
</template>

<style scoped>
.admin-dashboard {
  display: grid;
  grid-template-columns: 220px minmax(0, 1fr);
  gap: 30px;
  min-height: calc(100vh - 160px);
  padding-top: 40px;
  padding-bottom: 65px;
}

.admin-sidebar {
  display: flex;
  flex-direction: column;
  align-self: stretch;
  min-height: 640px;
  padding: 18px 13px;
  border: 1px solid var(--line);
  border-radius: 14px;
  background: linear-gradient(160deg, rgba(20, 26, 48, .96), rgba(13, 17, 33, .9));
}

.admin-sidebar-heading {
  display: flex;
  align-items: center;
  gap: 11px;
  padding: 4px 5px 25px;
  border-bottom: 1px solid var(--line);
}

.admin-sidebar-mark {
  display: grid;
  width: 35px;
  height: 35px;
  place-items: center;
  border-radius: 10px;
  background: linear-gradient(145deg, #9b77f3, #603ac1);
  color: white;
  font-family: 'Space Grotesk', sans-serif;
  font-size: 19px;
  font-weight: 700;
}

.admin-sidebar-heading strong,
.admin-sidebar-heading span,
.admin-sidebar-note strong,
.admin-sidebar-note span {
  display: block;
}

.admin-sidebar-heading strong { font-size: 12px; }
.admin-sidebar-heading div > span { margin-top: 4px; color: var(--muted); font-size: 9px; }
.admin-nav-label { margin: 24px 8px 9px; color: #777e96; font-size: 8px; font-weight: 700; letter-spacing: 1.2px; }
.admin-nav-label-secondary { margin-top: 27px; }
.admin-side-nav { display: grid; gap: 4px; }
.admin-side-link { display: flex; min-height: 39px; align-items: center; gap: 10px; padding: 0 10px; border-radius: 8px; color: #aeb4c9; font-size: 10px; transition: background .16s ease, color .16s ease; }
.admin-side-link > span:first-child { width: 16px; color: #9299b0; font-size: 15px; text-align: center; }
.admin-side-link:hover, .admin-side-link-active { background: rgba(139, 92, 246, .15); color: #fff; }
.admin-side-link-active > span:first-child { color: #c1a8ff; }
.admin-side-count { margin-left: auto; padding: 3px 6px; border-radius: 10px; background: rgba(255,255,255,.08); color: #c2c5d4; font-size: 8px; }
.admin-sidebar-note { display: flex; align-items: flex-start; gap: 9px; margin-top: auto; padding: 12px 9px; border: 1px solid rgba(167,139,250,.16); border-radius: 9px; background: rgba(139,92,246,.07); }
.admin-sidebar-note .live-dot { flex: 0 0 7px; margin-top: 3px; }
.admin-sidebar-note strong { margin-bottom: 4px; color: #e5dcff; font-size: 9px; }
.admin-sidebar-note div > span { color: #9299b0; font-size: 8px; line-height: 1.5; }

.admin-main { min-width: 0; }
.admin-page-heading { display: flex; align-items: center; justify-content: space-between; gap: 20px; margin: 2px 0 23px; }
.admin-page-heading h1 { margin: 7px 0 5px; font-size: clamp(29px, 3.2vw, 39px); letter-spacing: -1.5px; }
.admin-page-heading p, .admin-panel-heading p { margin: 0; color: var(--muted); font-size: 10px; line-height: 1.6; }
.admin-add-button { flex: 0 0 auto; min-height: 40px; padding-inline: 14px; font-size: 10px; }
.admin-add-button span, .admin-toolbar-add span { font-size: 16px; line-height: 1; }
.admin-stats-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 10px; margin-bottom: 22px; }
.admin-stat-card { position: relative; min-width: 0; padding: 15px 13px 14px; border: 1px solid var(--line); border-radius: 11px; background: linear-gradient(145deg, rgba(20,26,48,.94), rgba(13,17,33,.88)); }
.admin-stat-icon { display: grid; width: 27px; height: 27px; place-items: center; margin-bottom: 13px; border-radius: 8px; background: rgba(167,139,250,.13); color: #c2aaff; font-size: 14px; }
.admin-stat-icon-blue { background: rgba(91,161,246,.12); color: #8dbaff; }
.admin-stat-icon-pink { background: rgba(231,126,185,.12); color: #f0a2ce; }
.admin-stat-icon-gold { background: rgba(233,196,107,.12); color: #e7c46b; }
.admin-stat-label { display: block; overflow: hidden; color: #a9afc2; font-size: 9px; text-overflow: ellipsis; white-space: nowrap; }
.admin-stat-card strong { display: block; margin: 5px 0 3px; font-family: 'Space Grotesk', sans-serif; font-size: 26px; letter-spacing: -.5px; }
.admin-stat-card small { color: #858ca2; font-size: 8px; }

.admin-movie-panel { overflow: hidden; border: 1px solid var(--line); border-radius: 13px; background: rgba(15, 20, 39, .76); }
.admin-panel-heading { display: flex; align-items: center; justify-content: space-between; gap: 14px; padding: 19px 19px 16px; }
.admin-panel-heading h2 { margin: 5px 0 4px; font-size: 19px; letter-spacing: -.5px; }
.admin-panel-heading .eyebrow { font-size: 8px; }
.admin-total-pill { flex: 0 0 auto; padding: 6px 9px; border: 1px solid var(--line); border-radius: 20px; color: #c0c4d2; font-size: 8px; }
.admin-toolbar { display: flex; align-items: center; gap: 9px; padding: 0 19px 15px; }
.admin-search { display: flex; width: min(100%, 290px); height: 37px; align-items: center; gap: 8px; padding: 0 10px; border: 1px solid var(--line); border-radius: 7px; background: #0c1020; color: var(--muted); }
.admin-search:focus-within, .admin-genre-filter select:focus { border-color: var(--purple); outline: 0; }
.admin-search svg { width: 15px; height: 15px; flex: 0 0 15px; fill: none; stroke: currentColor; stroke-linecap: round; stroke-linejoin: round; stroke-width: 1.7; }
.admin-search input { width: 100%; min-width: 0; border: 0; outline: 0; background: transparent; color: #f4f2f7; font-size: 9px; }
.admin-search input::placeholder { color: #747b91; }
.admin-genre-filter select { min-width: 120px; height: 37px; padding: 0 25px 0 10px; border: 1px solid var(--line); border-radius: 7px; outline: 0; background: #0c1020; color: #d3d5e0; font: inherit; font-size: 9px; }
.admin-toolbar-add { min-height: 36px; margin-left: auto; padding-inline: 11px; font-size: 9px; }

.admin-table-wrap { overflow-x: auto; border-top: 1px solid rgba(255,255,255,.07); }
.admin-movie-table { width: 100%; min-width: 760px; border-collapse: collapse; text-align: left; }
.admin-movie-table th { height: 38px; padding: 0 10px; background: rgba(255,255,255,.018); color: #858ca2; font-size: 8px; font-weight: 600; white-space: nowrap; }
.admin-movie-table th:first-child, .admin-movie-table td:first-child { padding-left: 19px; }
.admin-movie-table th:last-child, .admin-movie-table td:last-child { padding-right: 19px; }
.admin-movie-table td { height: 62px; padding: 8px 10px; border-top: 1px solid rgba(255,255,255,.055); color: #bdc2d1; font-size: 9px; white-space: nowrap; }
.admin-movie-name { display: flex; min-width: 210px; align-items: center; gap: 9px; }
.admin-movie-art { display: grid; width: 34px; height: 43px; flex: 0 0 34px; place-items: center; overflow: hidden; border: 1px solid rgba(255,255,255,.1); border-radius: 5px; background: linear-gradient(145deg, #7963a9, #272c4b); color: rgba(255,255,255,.84); font-family: 'Space Grotesk', sans-serif; font-size: 15px; font-weight: 700; }
.admin-movie-name strong, .admin-movie-name small { display: block; max-width: 190px; overflow: hidden; text-overflow: ellipsis; }
.admin-movie-name strong { color: #f2f1f8; font-size: 9px; }
.admin-movie-name small { margin-top: 4px; color: #81889d; font-size: 8px; }
.admin-genre-pill { display: inline-block; padding: 4px 7px; border: 1px solid rgba(167,139,250,.17); border-radius: 12px; background: rgba(139,92,246,.08); color: #c6b6f0; font-size: 8px; }
.admin-score { color: #e8cf86; font-size: 9px; }
.admin-row-actions { display: flex; gap: 5px; }
.admin-action-button { padding: 6px 7px; border: 1px solid transparent; border-radius: 5px; background: transparent; color: #c3b4ed; font-size: 8px; cursor: pointer; }
.admin-action-button:hover { border-color: rgba(167,139,250,.2); background: rgba(139,92,246,.09); color: #fff; }
.admin-delete-button { color: #e99ba4; }
.admin-delete-button:hover { border-color: rgba(233,126,137,.2); background: rgba(233,126,137,.08); color: #ffbcc2; }
.admin-table-empty { display: grid; min-height: 120px; align-content: center; justify-items: center; gap: 6px; color: #ecedf4; }
.admin-table-empty span { color: var(--muted); font-size: 8px; }
.admin-table-footer { display: flex; justify-content: space-between; gap: 10px; padding: 12px 19px; border-top: 1px solid rgba(255,255,255,.06); color: #888fa3; font-size: 8px; }
.admin-table-footer > span:last-child { display: flex; align-items: center; gap: 7px; }
.admin-table-footer .live-dot { width: 5px; height: 5px; }

.admin-modal-backdrop { position: fixed; z-index: 50; inset: 0; display: grid; place-items: center; overflow-y: auto; padding: 24px 16px; background: rgba(3,5,12,.78); backdrop-filter: blur(7px); }
.admin-editor { width: min(100%, 540px); padding: 23px; border: 1px solid rgba(255,255,255,.12); border-radius: 15px; background: #11162a; box-shadow: 0 25px 90px rgba(0,0,0,.5); }
.admin-editor-heading { display: flex; align-items: flex-start; justify-content: space-between; gap: 15px; margin-bottom: 19px; }
.admin-editor-heading .eyebrow { font-size: 8px; }
.admin-editor-heading h2 { margin: 6px 0 0; font-size: 24px; }
.admin-modal-close { width: 30px; height: 30px; border: 1px solid var(--line); border-radius: 8px; background: rgba(255,255,255,.03); color: #c8cbd7; font-size: 19px; cursor: pointer; }
.admin-movie-form { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 13px 12px; }
.admin-form-field { display: grid; min-width: 0; gap: 6px; }
.admin-form-field-wide { grid-column: 1 / -1; }
.admin-form-field > span { color: #c4c8d6; font-size: 9px; font-weight: 600; }
.admin-form-help { color: #9299b0; font-size: 8px; line-height: 1.5; }
.admin-form-field input, .admin-form-field select, .admin-form-field textarea { width: 100%; min-width: 0; min-height: 38px; padding: 9px 10px; border: 1px solid rgba(255,255,255,.12); border-radius: 7px; outline: 0; background: #0b1020; color: #f4f2f7; font: inherit; font-size: 10px; }
.admin-form-field textarea { min-height: 76px; resize: vertical; }
.admin-form-field input:focus, .admin-form-field select:focus, .admin-form-field textarea:focus { border-color: var(--purple); }
.admin-form-error { grid-column: 1 / -1; margin: 0; color: #ff9ea5; font-size: 9px; }
.admin-form-actions { display: flex; grid-column: 1 / -1; justify-content: flex-end; gap: 8px; margin-top: 3px; }
.admin-form-actions .button { min-height: 37px; padding-inline: 13px; font-size: 9px; }
.admin-demo-disclaimer { margin: 13px 0 0; color: #82899e; font-size: 8px; line-height: 1.5; }

@media (max-width: 900px) {
  .admin-dashboard { grid-template-columns: 175px minmax(0, 1fr); gap: 17px; }
  .admin-stats-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}

@media (max-width: 650px) {
  .admin-dashboard { grid-template-columns: 1fr; gap: 18px; padding-top: 24px; }
  .admin-sidebar { min-height: 0; padding: 11px; }
  .admin-sidebar-heading { padding: 2px 3px 10px; }
  .admin-sidebar-heading .admin-sidebar-mark { width: 30px; height: 30px; }
  .admin-nav-label { display: none; }
  .admin-side-nav { display: flex; gap: 5px; padding-top: 8px; }
  .admin-side-nav + .admin-nav-label + .admin-side-nav { padding-top: 2px; }
  .admin-side-link { min-height: 34px; padding-inline: 8px; font-size: 9px; }
  .admin-sidebar-note { display: none; }
  .admin-page-heading { align-items: flex-end; }
  .admin-page-heading p { max-width: 250px; }
  .admin-toolbar { flex-wrap: wrap; }
  .admin-search { flex: 1 1 190px; }
  .admin-genre-filter { flex: 1 1 120px; }
  .admin-genre-filter select { width: 100%; }
  .admin-toolbar-add { margin-left: 0; }
}

@media (max-width: 430px) {
  .admin-dashboard { width: calc(100% - 24px); }
  .admin-sidebar { padding: 9px; }
  .admin-side-nav { flex-wrap: wrap; }
  .admin-side-link { flex: 1 1 auto; }
  .admin-page-heading { align-items: flex-start; flex-direction: column; }
  .admin-stats-grid { gap: 8px; }
  .admin-stat-card { padding: 12px 10px; }
  .admin-stat-card strong { font-size: 23px; }
  .admin-panel-heading { align-items: flex-start; padding-inline: 13px; }
  .admin-toolbar { flex-wrap: wrap; padding-inline: 13px; }
  .admin-search { width: 100%; }
  .admin-genre-filter { flex: 1; }
  .admin-genre-filter select { width: 100%; }
  .admin-toolbar-add { margin-left: 0; }
  .admin-table-footer { padding-inline: 13px; }
  .admin-editor { padding: 18px; }
}
</style>
