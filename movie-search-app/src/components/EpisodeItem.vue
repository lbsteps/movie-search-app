<template>
  <div class="episode-item" :class="{ active: isActive }" @click="handleClick">
    <div class="episode-cover">
      <img v-if="episode.cover" :src="episode.cover" :alt="episodeTitle" loading="lazy">
      <div v-else class="episode-cover-placeholder">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
          <rect x="2" y="2" width="20" height="20" rx="2.18" ry="2.18"/>
          <line x1="7" y1="2" x2="7" y2="22"/>
          <line x1="17" y1="2" x2="17" y2="22"/>
          <line x1="2" y1="12" x2="22" y2="12"/>
        </svg>
        <span>{{ episode.display_no || index + 1 }}</span>
      </div>
      <div class="play-overlay">
        <svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor">
          <path d="M8 5v14l11-7z"/>
        </svg>
      </div>
    </div>
    <div class="episode-info">
      <h4 class="episode-title">{{ episodeTitle }}</h4>
      <div v-if="episode.duration" class="episode-duration">
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <circle cx="12" cy="12" r="10"/>
          <polyline points="12 6 12 12 16 14"/>
        </svg>
        {{ formatDuration(episode.duration) }}
      </div>
    </div>
    <div class="play-arrow">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <path d="m9 18 6-6-6-6"/>
      </svg>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { getKazakhTitle } from '@/utils/title'

const props = defineProps({
  episode: {
    type: Object,
    required: true
  },
  index: {
    type: Number,
    default: 0
  },
  isActive: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['click'])

const episodeTitle = computed(() => getKazakhTitle(props.episode, `第 ${props.episode.display_no || props.index + 1} 集`))

const handleClick = () => {
  emit('click', props.episode)
}

const formatDuration = (seconds) => {
  const mins = Math.floor(seconds / 60)
  const secs = seconds % 60
  return `${mins}:${secs.toString().padStart(2, '0')}`
}
</script>

<style scoped>
.episode-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px;
  background: #fff;
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
  border: 1px solid transparent;
}

.episode-item:hover {
  background: #f8f9fa;
  transform: translateX(4px);
}

.episode-item.active {
  background: linear-gradient(135deg, #f0f4ff 0%, #f5f3ff 100%);
  border-color: #667eea;
  box-shadow: 0 2px 8px rgba(102, 126, 234, 0.15);
}

.episode-item:active {
  transform: scale(0.98);
}

.episode-cover {
  width: 100px;
  height: 56px;
  flex-shrink: 0;
  border-radius: 8px;
  overflow: hidden;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  position: relative;
}

.episode-cover img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.episode-cover-placeholder {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  color: rgba(255, 255, 255, 0.9);
  gap: 4px;
}

.episode-cover-placeholder svg {
  opacity: 0.7;
}

.episode-cover-placeholder span {
  font-size: 12px;
  font-weight: 600;
}

.play-overlay {
  position: absolute;
  inset: 0;
  background: rgba(0, 0, 0, 0.4);
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  opacity: 0;
  transition: opacity 0.2s ease;
}

.episode-item:hover .play-overlay {
  opacity: 1;
}

.episode-info {
  flex: 1;
  min-width: 0;
}

.episode-title {
  font-size: 14px;
  font-weight: 600;
  color: #1f2937;
  margin-bottom: 6px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.episode-item.active .episode-title {
  color: #667eea;
}

.episode-duration {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
  color: #9ca3af;
}

.episode-duration svg {
  flex-shrink: 0;
}

.play-arrow {
  color: #d1d5db;
  flex-shrink: 0;
  transition: all 0.2s ease;
}

.episode-item:hover .play-arrow {
  color: #667eea;
  transform: translateX(4px);
}
</style>
