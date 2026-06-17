<template>
  <div class="movie-detail">
    <div v-if="store.loading" class="loading-container">
      <div class="netflix-spinner"></div>
      <p>正在加载影片信息...</p>
    </div>

    <div v-else-if="store.error" class="error-container">
      <div class="error-icon">⚠️</div>
      <p>{{ store.error }}</p>
      <button class="retry-btn" @click="fetchDetail">重试</button>
    </div>

    <div v-else-if="store.currentMovie && store.currentMovie.id" class="detail-content">
      <!-- 黑色电影海报区 -->
      <div class="hero-section">
        <div class="hero-backdrop">
          <img :src="store.currentMovie.cover" :alt="movieTitle">
          <div class="hero-overlay"></div>
        </div>
        
        <div class="hero-content">
          <div class="poster-wrapper">
            <img class="movie-poster" :src="store.currentMovie.cover" :alt="movieTitle">
            <button class="play-btn" @click="playFirstEpisode">
              <svg width="40" height="40" viewBox="0 0 24 24" fill="currentColor">
                <path d="M8 5v14l11-7z"/>
              </svg>
              <span>立即播放</span>
            </button>
          </div>
          
          <div class="movie-info">
            <h1 class="movie-title">{{ movieTitle }}</h1>
            
            <div class="meta-tags">
              <span class="tag category">{{ store.currentMovie.category_name }}</span>
              <span class="tag">{{ store.currentMovie.year_name }}</span>
              <span class="tag">{{ store.currentMovie.region_name }}</span>
              <span v-for="(sub, index) in subCategories" :key="index" class="tag">
                {{ sub }}
              </span>
            </div>
            
            <p class="movie-intro">{{ store.currentMovie.intro || '暂无简介' }}</p>
            
            <div v-if="store.currentMovie.episode_total" class="episode-total">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <rect x="2" y="2" width="20" height="20" rx="2.18" ry="2.18"/>
                <line x1="7" y1="2" x2="7" y2="22"/>
                <line x1="17" y1="2" x2="17" y2="22"/>
                <line x1="2" y1="12" x2="22" y2="12"/>
              </svg>
              <span>共 {{ store.currentMovie.episode_total }} 集</span>
            </div>
          </div>
        </div>
      </div>

      <!-- 剧集列表 -->
      <section class="episodes-section">
        <div class="section-header">
          <h2 class="section-title">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
              <rect x="2" y="2" width="20" height="20" rx="2.18" ry="2.18"/>
              <line x1="7" y1="2" x2="7" y2="22" stroke="currentColor" stroke-width="2" fill="none"/>
              <line x1="17" y1="2" x2="17" y2="22" stroke="currentColor" stroke-width="2" fill="none"/>
              <line x1="2" y1="12" x2="22" y2="12" stroke="currentColor" stroke-width="2" fill="none"/>
            </svg>
            选集播放
          </h2>
          <span class="episode-count">{{ episodeList.length }} 集</span>
        </div>
        
        <div v-if="!episodeList || episodeList.length === 0" class="no-episodes">
          <div class="empty-icon">🎬</div>
          <p>暂无剧集</p>
        </div>
        
        <div v-else class="episode-grid">
          <button
            v-for="(episode, index) in episodeList"
            :key="episode.id"
            class="episode-card"
            :class="{ active: activeEpisodeId === episode.id }"
            @click="handlePlayEpisode(episode)"
          >
            <div class="episode-number">{{ episode.display_no || index + 1 }}</div>
          </button>
        </div>
      </section>

      <!-- 相关推荐 -->
      <section v-if="recommendList && recommendList.length > 0" class="recommend-section">
        <h2 class="section-title">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
          </svg>
          相关推荐
        </h2>
        <div class="movie-grid">
          <RouterLink
            v-for="movie in recommendList"
            :key="getMovieId(movie)"
            :to="`/movie/${getMovieId(movie)}`"
            class="recommend-card"
            @click="handleRecommendClick(movie)"
          >
            <div class="rc-cover">
              <img :src="movie.cover" :alt="getKazakhTitle(movie)" loading="lazy">
              <div class="rc-overlay">
                <div class="rc-play-icon">
                  <svg width="36" height="36" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M8 5v14l11-7z"/>
                  </svg>
                </div>
              </div>
            </div>
            <div class="rc-info">
              <h3 class="rc-title">{{ getKazakhTitle(movie) }}</h3>
              <div class="rc-meta">
                <span class="rc-tag">{{ movie.category_name }}</span>
                <span class="rc-tag">{{ movie.year_name }}</span>
              </div>
            </div>
          </RouterLink>
        </div>
      </section>
    </div>
  </div>
</template>

<script setup>
import { computed, ref, onMounted, onUnmounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useMovieStore } from '@/stores/movie'
import { getKazakhTitle } from '@/utils/title'

const route = useRoute()
const router = useRouter()
const store = useMovieStore()
const activeEpisodeId = ref(null)

const episodeList = computed(() => {
  return store.currentMovie?.episode_list || []
})

const recommendList = computed(() => {
  return store.currentMovie?.recommend_list || []
})

const movieTitle = computed(() => getKazakhTitle(store.currentMovie))

const subCategories = computed(() => {
  const subCats = store.currentMovie?.sub_category_names || ''
  if (!subCats) return []
  return subCats.split(',').filter(Boolean)
})

const playFirstEpisode = () => {
  const firstEpisode = episodeList.value[0]
  if (firstEpisode) {
    handlePlayEpisode(firstEpisode)
  }
}

const handlePlayEpisode = (episode) => {
  const contentId = route.params.id
  if (contentId) {
    localStorage.setItem('currentMovieId', contentId)
  }
  activeEpisodeId.value = episode.id
  router.push(`/play/${episode.id}`)
}

const getMovieId = (movie) => {
  return movie?.id || movie?.content_id || movie?.video_id
}

const handleRecommendClick = (movie) => {
  const movieId = getMovieId(movie)
  if (!movieId) return
  store.clearPlayUrl()
  activeEpisodeId.value = null
}

const fetchDetail = () => {
  const contentId = route.params.id
  if (contentId) {
    store.fetchMovieDetail(contentId)
  }
}

onMounted(() => {
  fetchDetail()
})

watch(
  () => route.params.id,
  (newId, oldId) => {
    if (newId && newId !== oldId) {
      activeEpisodeId.value = null
      fetchDetail()
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }
)

onUnmounted(() => {
  store.clearPlayUrl()
})
</script>

<style scoped>
:root {
  --detail-bg: #141414;
  --detail-text: #ffffff;
  --detail-text-secondary: rgba(255, 255, 255, 0.6);
  --detail-text-tertiary: rgba(255, 255, 255, 0.7);
  --detail-border: rgba(255, 255, 255, 0.1);
  --detail-card-bg: #1f1f1f;
  --detail-hero-bg: #0a0a0a;
}

.light-mode {
  --detail-bg: #f5f5f5;
  --detail-text: #141414;
  --detail-text-secondary: rgba(0, 0, 0, 0.6);
  --detail-text-tertiary: rgba(0, 0, 0, 0.7);
  --detail-border: rgba(0, 0, 0, 0.1);
  --detail-card-bg: #ffffff;
  --detail-hero-bg: #e0e0e0;
}

.movie-detail {
  min-height: 100vh;
  background: var(--detail-bg);
  color: var(--detail-text);
  transition: all 0.3s ease;
}

.netflix-spinner {
  width: 50px;
  height: 50px;
  border: 3px solid var(--detail-border);
  border-top-color: #e50914;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.loading-container p {
  color: var(--detail-text-secondary);
  font-size: 1rem;
}

.error-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 60vh;
  gap: 1.5rem;
  background: var(--detail-card-bg);
  border-radius: 16px;
  padding: 3rem;
  box-shadow: 0 4px 24px rgba(0, 0, 0, 0.4);
}

.error-icon {
  font-size: 3rem;
  margin-bottom: 1rem;
}

.error-container p {
  color: var(--detail-text-tertiary);
  font-size: 1rem;
  margin-bottom: 1.5rem;
}

.retry-btn {
  padding: 0.75rem 2rem;
  background: #e50914;
  color: #fff;
  border: none;
  border-radius: 8px;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
}

.retry-btn:hover {
  background: #f40612;
  transform: translateY(-2px);
}

.detail-content {
  padding: 0;
}

/* Hero Section - 黑色背景 */
.hero-section {
  background: var(--detail-hero-bg);
  padding: 2rem 1.5rem;
  border-bottom: 1px solid var(--detail-border);
}

.hero-backdrop {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 500px;
  overflow: hidden;
  z-index: 0;
}

.hero-backdrop img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  filter: blur(40px) brightness(0.3);
}

.light-mode .hero-backdrop img {
  filter: blur(40px) brightness(0.85);
}

.hero-overlay {
  position: absolute;
  inset: 0;
  background: linear-gradient(180deg, transparent 0%, var(--detail-bg) 100%);
}

.light-mode .hero-overlay {
  background: linear-gradient(180deg, transparent 0%, var(--detail-hero-bg) 100%);
}

.hero-content {
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  gap: 2rem;
  max-width: 1200px;
  margin: 0 auto;
}

@media (min-width: 768px) {
  .hero-content {
    flex-direction: row;
    align-items: flex-start;
  }
}

.poster-wrapper {
  position: relative;
  flex-shrink: 0;
  width: 220px;
  margin: 0 auto;
}

@media (min-width: 768px) {
  .poster-wrapper {
    margin: 0;
  }
}

.movie-poster {
  width: 100%;
  border-radius: 12px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.6);
  display: block;
}

.light-mode .movie-poster {
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.2);
}

.play-btn {
  position: absolute;
  inset: 0;
  background: rgba(0, 0, 0, 0.7);
  border-radius: 12px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  border: none;
  cursor: pointer;
  color: #fff;
}

.light-mode .play-btn {
  background: rgba(0, 0, 0, 0.5);
}

.play-btn svg {
  width: 50px;
  height: 50px;
  color: #e50914;
  filter: drop-shadow(0 4px 12px rgba(229, 9, 20, 0.5));
}

.play-btn span {
  font-size: 0.9rem;
  font-weight: 600;
}

.poster-wrapper:active .play-btn {
  background: rgba(0, 0, 0, 0.8);
}

.movie-info {
  flex: 1;
  min-width: 0;
}

.movie-title {
  font-size: 1.75rem;
  font-weight: 700;
  margin-bottom: 1rem;
  color: var(--detail-text);
  line-height: 1.3;
}

@media (min-width: 768px) {
  .movie-title {
    font-size: 2.5rem;
  }
}

.meta-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin-bottom: 1.5rem;
}

.tag {
  padding: 0.35rem 0.75rem;
  border-radius: 6px;
  font-size: 0.85rem;
  font-weight: 500;
}

.tag.category {
  background: #e50914;
  color: #fff;
}

.tag:not(.category) {
  background: rgba(255, 255, 255, 0.1);
  color: rgba(255, 255, 255, 0.8);
}

.light-mode .tag.category {
  color: #fff;
}

.light-mode .tag:not(.category) {
  background: rgba(0, 0, 0, 0.1);
  color: rgba(0, 0, 0, 0.8);
}

.movie-intro {
  font-size: 1rem;
  line-height: 1.8;
  color: var(--detail-text-secondary);
  margin-bottom: 1.5rem;
}

@media (min-width: 768px) {
  .movie-intro {
    font-size: 1.1rem;
  }
}

.episode-total {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.9rem;
  color: var(--detail-text-secondary);
  font-weight: 500;
}

.episode-total svg {
  color: var(--detail-text-tertiary);
}

/* Episodes Section */
.episodes-section {
  padding: 2rem 1.5rem;
}

@media (min-width: 768px) {
  .episodes-section {
    padding: 3rem 2rem;
  }
}

.section-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 1.5rem;
}

.section-title {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  font-size: 1.5rem;
  font-weight: 700;
  color: var(--detail-text);
}

.section-title svg {
  color: #e50914;
}

.episode-count {
  font-size: 0.9rem;
  color: var(--detail-text-tertiary);
  background: rgba(255, 255, 255, 0.1);
  padding: 0.35rem 0.75rem;
  border-radius: 20px;
}

.light-mode .episode-count {
  background: rgba(0, 0, 0, 0.1);
}

.no-episodes {
  text-align: center;
  padding: 4rem 2rem;
  background: var(--detail-card-bg);
  border-radius: 12px;
}

.empty-icon {
  font-size: 4rem;
  margin-bottom: 1rem;
  opacity: 0.5;
}

.no-episodes p {
  color: var(--detail-text-tertiary);
  font-size: 1rem;
}

/* Episode Grid - 简约布局 */
.episode-grid {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 0.5rem;
}

@media (min-width: 480px) {
  .episode-grid {
    grid-template-columns: repeat(8, 1fr);
  }
}

@media (min-width: 768px) {
  .episode-grid {
    grid-template-columns: repeat(10, 1fr);
  }
}

.episode-card {
  position: relative;
  background: var(--detail-card-bg);
  border: 1px solid var(--detail-border);
  border-radius: 8px;
  padding: 0.75rem 0.5rem;
  cursor: pointer;
  transition: all 0.2s ease;
  text-align: center;
  color: var(--detail-text);
  -webkit-tap-highlight-color: transparent;
}

.episode-card:active {
  background: rgba(128, 128, 128, 0.2);
  transform: scale(0.95);
}

.episode-card.active {
  background: rgba(229, 9, 20, 0.2);
  border-color: #e50914;
  box-shadow: 0 0 12px rgba(229, 9, 20, 0.4);
}

.episode-number {
  font-size: 1rem;
  font-weight: 600;
}

/* Recommend Section */
.recommend-section {
  padding: 2rem 1.5rem;
  border-top: 1px solid var(--detail-border);
}

@media (min-width: 768px) {
  .recommend-section {
    padding: 3rem 2rem;
  }
}

.recommend-section .section-title {
  margin-left: 0.5rem;
}

.movie-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 1rem;
  margin-top: 1.5rem;
}

@media (min-width: 480px) {
  .movie-grid {
    grid-template-columns: repeat(3, 1fr);
  }
}

@media (min-width: 768px) {
  .movie-grid {
    grid-template-columns: repeat(4, 1fr);
  }
}

@media (min-width: 1024px) {
  .movie-grid {
    grid-template-columns: repeat(5, 1fr);
  }
}

/* Recommend Card */
.recommend-card {
  display: block;
  position: relative;
  background: var(--detail-card-bg);
  border-radius: 12px;
  overflow: hidden;
  cursor: pointer;
  color: inherit;
  text-decoration: none;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
  -webkit-tap-highlight-color: transparent;
}

.light-mode .recommend-card {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.recommend-card:active {
  transform: scale(0.98);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.5);
}

.rc-cover {
  position: relative;
  aspect-ratio: 2 / 3;
  overflow: hidden;
  background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%);
}

.rc-cover img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.4s ease;
  pointer-events: none;
}

.rc-overlay {
  position: absolute;
  inset: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  pointer-events: none;
}

.rc-play-icon {
  width: 48px;
  height: 48px;
  background: rgba(229, 9, 20, 0.95);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  box-shadow: 0 4px 20px rgba(229, 9, 20, 0.5);
}

.rc-info {
  padding: 12px;
  background: var(--detail-card-bg);
}

.rc-title {
  font-size: 13px;
  font-weight: 600;
  line-height: 1.4;
  margin-bottom: 8px;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  color: var(--detail-text);
}

.rc-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.rc-tag {
  padding: 2px 6px;
  border-radius: 4px;
  font-size: 10px;
  font-weight: 500;
  background: rgba(255, 255, 255, 0.1);
  color: rgba(255, 255, 255, 0.8);
}

.light-mode .rc-tag {
  background: rgba(0, 0, 0, 0.1);
  color: rgba(0, 0, 0, 0.8);
}
</style>
