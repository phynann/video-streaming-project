<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { useContentLibrary } from '../composables/useContentLibrary'
import type { CatalogTitle } from '../types/title'

const props = defineProps<{
  title: CatalogTitle
  initialProgress?: number
  durationMinutes: number
  episodeId?: string
  mediaLabel: string
}>()

const playerContainer = ref<HTMLElement | null>(null)
const isPlaying = ref(false)
const isFullscreen = ref(false)
const isMuted = ref(false)
const volume = ref(0.72)
const previousVolume = ref(0.72)
const fullscreenError = ref('')
const duration = computed(() => props.durationMinutes * 60)
const currentTime = ref(Math.round((duration.value * (props.initialProgress ?? 0)) / 100))
const progressPercent = computed(() => (currentTime.value / duration.value) * 100)
const { updatePlaybackProgress } = useContentLibrary()
const hasInteracted = ref(false)

let playbackTimer: number | undefined
let lastSavedSecond = currentTime.value

function saveProgress(): void {
  if (!hasInteracted.value) return
  const percentage = (currentTime.value / duration.value) * 100
  updatePlaybackProgress(props.title.id, Math.max(0.1, percentage), props.episodeId)
  lastSavedSecond = currentTime.value
}

function stopPlaybackTimer(): void {
  if (playbackTimer !== undefined) {
    window.clearInterval(playbackTimer)
    playbackTimer = undefined
  }
}

function togglePlay(): void {
  if (isPlaying.value) {
    isPlaying.value = false
    stopPlaybackTimer()
    saveProgress()
    return
  }

  if (currentTime.value >= duration.value) {
    currentTime.value = 0
  }
  hasInteracted.value = true
  isPlaying.value = true
  saveProgress()
  playbackTimer = window.setInterval(() => {
    if (currentTime.value + 1 >= duration.value) {
      currentTime.value = duration.value
      isPlaying.value = false
      stopPlaybackTimer()
      updatePlaybackProgress(props.title.id, 100, props.episodeId)
      return
    }
    currentTime.value += 1
    if (currentTime.value - lastSavedSecond >= 15) saveProgress()
  }, 1000)
}

function seek(event: Event): void {
  if (!(event.currentTarget instanceof HTMLInputElement)) return
  currentTime.value = Number(event.currentTarget.value)
  hasInteracted.value = true
  if (currentTime.value >= duration.value) {
    isPlaying.value = false
    stopPlaybackTimer()
    updatePlaybackProgress(props.title.id, 100, props.episodeId)
  } else {
    saveProgress()
  }
}

function changeVolume(event: Event): void {
  if (!(event.currentTarget instanceof HTMLInputElement)) return
  volume.value = Number(event.currentTarget.value)
  isMuted.value = volume.value === 0
  if (volume.value > 0) {
    previousVolume.value = volume.value
  }
}

function toggleMute(): void {
  if (isMuted.value) {
    isMuted.value = false
    if (volume.value === 0) {
      volume.value = previousVolume.value
    }
    return
  }
  if (volume.value > 0) {
    previousVolume.value = volume.value
  }
  isMuted.value = true
}

function formatTime(seconds: number): string {
  const minutes = Math.floor(seconds / 60)
  const remainingSeconds = Math.floor(seconds % 60)
  return `${minutes}:${String(remainingSeconds).padStart(2, '0')}`
}

function syncFullscreenState(): void {
  isFullscreen.value = document.fullscreenElement === playerContainer.value
  if (isFullscreen.value) fullscreenError.value = ''
}

async function toggleFullscreen(): Promise<void> {
  const player = playerContainer.value
  if (!player) return

  fullscreenError.value = ''
  try {
    if (document.fullscreenElement === player) {
      await document.exitFullscreen()
    } else {
      await player.requestFullscreen()
    }
  } catch (error) {
    console.error('Unable to change fullscreen mode.', error)
    fullscreenError.value = 'Fullscreen is unavailable in this browser.'
  }
}

onMounted(() => document.addEventListener('fullscreenchange', syncFullscreenState))
onUnmounted(() => {
  saveProgress()
  stopPlaybackTimer()
  document.removeEventListener('fullscreenchange', syncFullscreenState)
})
</script>

<template>
  <section
    ref="playerContainer"
    class="video-player"
    :aria-label="`${mediaLabel}, demo player`"
  >
    <div class="player-screen" :class="`player-screen--${title.artClass}`">
      <div class="player-scene-art" aria-hidden="true">
        <span class="player-scene-orb"></span>
        <span class="player-scene-horizon"></span>
        <span class="player-scene-silhouette"></span>
      </div>
      <span class="player-demo-badge"><span></span> DEMO PLAYER · NO VIDEO STREAM</span>
      <div class="player-center-message">
        <button
          class="player-main-toggle"
          type="button"
          :aria-label="isPlaying ? 'Pause demo playback' : 'Play demo playback'"
          @click="togglePlay"
        >
          <svg v-if="isPlaying" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5h3v14H8zM15 5h3v14h-3z" /></svg>
          <svg v-else viewBox="0 0 24 24" aria-hidden="true"><path d="m8 5 12 7-12 7V5Z" /></svg>
        </button>
        <p>{{ isPlaying ? 'Demo preview playing' : 'Ready to preview' }}</p>
        <span>Playback is simulated for this frontend demo.</span>
      </div>
      <p v-if="fullscreenError" class="player-error" role="status">{{ fullscreenError }}</p>
    </div>

    <div class="player-control-panel">
      <label class="player-seek">
        <span class="sr-only">Video progress</span>
        <input
          type="range"
          min="0"
          :max="duration"
          step="1"
          :value="currentTime"
          :style="{ '--seek-progress': `${progressPercent}%` }"
          aria-label="Video progress"
          @input="seek"
        >
      </label>
      <div class="player-control-row">
        <div class="player-control-group">
          <button
            class="player-control-button"
            type="button"
            :aria-label="isPlaying ? 'Pause demo playback' : 'Play demo playback'"
            @click="togglePlay"
          >
            <svg v-if="isPlaying" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5h3v14H8zM15 5h3v14h-3z" /></svg>
            <svg v-else viewBox="0 0 24 24" aria-hidden="true"><path d="m8 5 12 7-12 7V5Z" /></svg>
          </button>
          <span class="player-time">{{ formatTime(currentTime) }} / {{ formatTime(duration) }}</span>
        </div>
        <div class="player-control-group">
          <button
            class="player-control-button"
            type="button"
            :aria-label="isMuted ? 'Unmute preview' : 'Mute preview'"
            @click="toggleMute"
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M4 10v4h4l5 4V6l-5 4H4Z" />
              <path v-if="isMuted || volume === 0" d="m17 9 5 6m0-6-5 6" />
              <path v-else d="M17 9a4 4 0 0 1 0 6m2-8a7 7 0 0 1 0 10" />
            </svg>
          </button>
          <label class="player-volume">
            <span class="sr-only">Volume</span>
            <input
              type="range"
              min="0"
              max="1"
              step="0.01"
              :value="isMuted ? 0 : volume"
              aria-label="Volume"
              @input="changeVolume"
            >
          </label>
          <button
            class="player-control-button"
            type="button"
            :aria-label="isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'"
            @click="toggleFullscreen"
          >
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 4H4v4m12-4h4v4M4 16v4h4m12-4v4h-4" /></svg>
          </button>
        </div>
      </div>
    </div>
  </section>
</template>
