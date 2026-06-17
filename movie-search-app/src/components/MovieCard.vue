<template>
  <div class="movie-card" :class="size" @click="handleClick">
    <div class="movie-cover">
      <img :src="movie.cover" :alt="movieTitle" loading="lazy">
      
      <div class="play-overlay">
        <div class="play-icon">
          <svg width="40" height="40" viewBox="0 0 24 24" fill="currentColor">
            <path d="M8 5v14l11-7z"/>
          </svg>
        </div>
      </div>

      <div v-if="playable" class="playable-mark">
        <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
          <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/>
        </svg>
        可播放
      </div>
      
      <div class="rating-badge" v-if="movie.score">
        {{ movie.score }}
      </div>

      <div class="movie-info">
        <h3 class="movie-title">{{ movieTitle }}</h3>

        <div class="movie-meta">
          <span class="meta-tag">{{ movie.category_name }}</span>
          <span class="meta-tag">{{ movie.year_name }}</span>
          <span v-if="movie.episode_total" class="meta-tag">{{ movie.episode_total }} 集</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { useRouter } from 'vue-router'
import { computed } from 'vue'
import { getKazakhTitle } from '@/utils/title'

const router = useRouter()
const emit = defineEmits(['click'])

const props = defineProps({
  movie: {
    type: Object,
    required: true
  },
  playable: {
    type: Boolean,
    default: false
  },
  size: {
    type: String,
    default: 'normal',
    validator: (value) => ['small', 'normal', 'large'].includes(value)
  }
})

const movieTitle = computed(() => getKazakhTitle(props.movie))

const handleClick = () => {
  router.push(`/movie/${props.movie.id}`)
}
</script>

<style scoped>
:root {
  --card-bg: #111111;
  --card-shadow: rgba(0, 0, 0, 0.3);
  --card-shadow-hover: rgba(0, 0, 0, 0.5);
  --card-gradient: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%);
}

.light-mode {
  --card-bg: #f5f5f5;
  --card-shadow: rgba(0, 0, 0, 0.1);
  --card-shadow-hover: rgba(0, 0, 0, 0.2);
  --card-gradient: linear-gradient(135deg, #e8e8e8 0%, #d0d0d0 100%);
}

.movie-card {
  position: relative;
  background: var(--card-bg);
  border-radius: 12px;
  overflow: hidden;
  cursor: pointer;
  transition: transform 0.15s ease, box-shadow 0.15s ease;
  box-shadow: 0 4px 12px var(--card-shadow);
  -webkit-tap-highlight-color: transparent;
}

.movie-card:active {
  transform: scale(0.98);
  box-shadow: 0 8px 22px var(--card-shadow-hover);
}

.movie-card.small {
  min-width: 160px;
  max-width: 160px;
}

.movie-card.large {
  min-width: 250px;
  max-width: 250px;
}

.movie-cover {
  position: relative;
  aspect-ratio: 2 / 3;
  overflow: hidden;
  background: var(--card-gradient);
}

.movie-cover img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  pointer-events: none;
}

.play-overlay {
  position: absolute;
  inset: 0;
  background: rgba(0, 0, 0, 0.18);
  display: flex;
  align-items: center;
  justify-content: center;
  pointer-events: none;
}

.play-icon {
  width: 50px;
  height: 50px;
  background: rgba(229, 9, 20, 0.3);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: rgba(255, 255, 255, 0.3);
  box-shadow: 0 4px 24px rgba(229, 9, 20, 0.6);
}

.playable-mark {
  position: absolute;
  top: 8px;
  right: 8px;
  background: rgba(74, 222, 128, 0.95);
  color: #064e3b;
  padding: 4px 10px;
  border-radius: 6px;
  font-size: 11px;
  font-weight: 700;
  display: flex;
  align-items: center;
  gap: 4px;
  box-shadow: 0 2px 8px rgba(74, 222, 128, 0.5);
  pointer-events: none;
}

.rating-badge {
  position: absolute;
  top: 8px;
  right: 8px;
  background: rgba(229, 9, 20, 0.95);
  color: #fff;
  padding: 4px 8px;
  border-radius: 6px;
  font-size: 11px;
  font-weight: 700;
  box-shadow: 0 2px 8px rgba(229, 9, 20, 0.5);
  pointer-events: none;
}

.movie-info {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  padding: 42px 10px 10px;
  background: linear-gradient(
    180deg,
    rgba(0, 0, 0, 0) 0%,
    rgba(0, 0, 0, 0.62) 38%,
    rgba(0, 0, 0, 0.9) 100%
  );
  pointer-events: none;
}

.movie-title {
  font-size: 13px;
  font-weight: 600;
  line-height: 1.35;
  margin-bottom: 7px;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  color: #fff;
  min-height: auto;
  text-align: center;
  text-shadow: 0 1px 4px rgba(0, 0, 0, 0.75);
}

.movie-card.small .movie-title {
  font-size: 12px;
}

.movie-meta {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 5px;
}

.meta-tag {
  flex: 1;
  min-width: 0;
  padding: 3px 6px;
  border-radius: 999px;
  font-size: 10px;
  font-weight: 500;
  line-height: 1;
  background: rgba(255, 255, 255, 0.14);
  color: rgba(255, 255, 255, 0.88);
  backdrop-filter: blur(6px);
  text-align: center;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
</style>
