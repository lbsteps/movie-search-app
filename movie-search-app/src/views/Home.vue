<template>
  <div class="home">
    <header class="hero-header">
      <div class="hero-gradient"></div>
      
      <div class="search-container">
        <div class="logo">
          <span class="logo-icon">🎬</span>
          <span class="logo-text">电影搜索</span>
        </div>
        
        <div class="search-box">
          <svg class="search-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="11" cy="11" r="8"/>
            <path d="m21 21-4.35-4.35"/>
          </svg>
          <input
            v-model="searchInput"
            type="text"
            placeholder="搜索电影、电视剧、动漫..."
            @keyup.enter="handleSearch"
          >
          <button class="search-btn" @click="handleSearch">
            搜索
          </button>
        </div>
        
        <div class="header-actions">
          <button 
            class="theme-btn" 
            @click="toggleTheme"
            :title="themeStore.isDarkMode ? '切换到浅色模式' : '切换到深色模式'"
          >
            <svg v-if="themeStore.isDarkMode" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="12" cy="12" r="5"/>
              <path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/>
            </svg>
            <svg v-else width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>
            </svg>
          </button>
          <button 
            class="filter-btn" 
            :class="{ active: activeFilter }"
            @click="toggleFilter"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/>
            </svg>
            筛选
          </button>
          <button 
            class="playable-btn" 
            :class="{ active: store.checkPlayableOnly }"
            @click="togglePlayable"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
              <path d="M8 5v14l11-7z"/>
            </svg>
            可播放
          </button>
        </div>
      </div>
      
      <div v-if="store.checkingPlayable" class="checking-playable">
        <div class="progress-bar">
          <div class="progress-fill" :style="{ width: progressBarWidth }"></div>
        </div>
        <p>正在检查可播放影片 ({{ store.playableCheckedMovieIds.size }}/{{ store.movies.length }})</p>
      </div>
    </header>

    <main class="content">
      <!-- 继续观看横幅 (如果有观看历史) -->
      <section v-if="recentlyWatched.length > 0" class="continue-watching">
        <h2 class="section-title">继续观看</h2>
        <div class="horizontal-scroll">
          <MovieCard
            v-for="movie in recentlyWatched"
            :key="movie.id"
            :movie="movie"
            size="small"
          />
        </div>
      </section>

      <!-- 热门内容 -->
      <section class="content-section">
        <div class="section-header">
          <h2 class="section-title">
            {{ store.keyword ? '搜索结果' : '热门推荐' }}
          </h2>
          <span class="movie-count">{{ store.displayMovies.length }} 部影片</span>
        </div>

        <div v-if="store.loading && store.movies.length === 0" class="loading-container">
          <div class="netflix-spinner"></div>
          <p>正在加载精彩内容...</p>
        </div>

        <div v-else-if="store.error" class="error-container">
          <div class="error-icon">⚠️</div>
          <p>{{ store.error }}</p>
          <button class="retry-btn" @click="handleSearch">重试</button>
        </div>

        <div v-else-if="!store.checkingPlayable && store.displayMovies.length === 0" class="empty-container">
          <div class="empty-icon">🎬</div>
          <p>{{ store.checkPlayableOnly ? '暂无可播放影片' : '暂无搜索结果' }}</p>
          <p class="empty-hint">{{ store.checkPlayableOnly ? '当前加载的影片都没有有效播放链接' : '试试其他关键词吧' }}</p>
        </div>

        <div v-else class="movie-grid">
          <MovieCard
            v-for="movie in store.displayMovies"
            :key="movie.id"
            :movie="movie"
            :playable="store.playableMovieIds.has(movie.id)"
          />
        </div>

        <div v-if="store.loading && store.movies.length > 0" class="loading-more">
          <div class="netflix-spinner small"></div>
        </div>

        <div v-if="!store.hasMore && store.movies.length > 0" class="end-message">
          <span>已经到底了</span>
        </div>
      </section>
    </main>

    <footer class="footer">
      <p>© 2026 电影搜索 - 用心发现好电影</p>
    </footer>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useMovieStore } from '@/stores/movie'
import { useThemeStore } from '@/stores/theme'
import { useRouter } from 'vue-router'
import MovieCard from '@/components/MovieCard.vue'

const store = useMovieStore()
const themeStore = useThemeStore()
const router = useRouter()
const searchInput = ref('')
const activeFilter = ref(false)
const recentlyWatched = ref([])

const progressBarWidth = computed(() => {
  if (store.movies.length === 0) return '0%'
  return `${Math.round((store.playableCheckedMovieIds.size / store.movies.length) * 100)}%`
})

const handleSearch = () => {
  store.setKeyword(searchInput.value.trim())
  store.fetchMovies(true)
}

const toggleTheme = () => {
  themeStore.toggleTheme()
}

const toggleFilter = () => {
  activeFilter.value = !activeFilter.value
  if (activeFilter.value) {
    router.push('/search')
  }
}

const togglePlayable = () => {
  store.setPlayableFilter(!store.checkPlayableOnly)
}

const handleScroll = () => {
  const scrollTop = window.scrollY
  const windowHeight = window.innerHeight
  const documentHeight = document.documentElement.scrollHeight

  if (scrollTop + windowHeight >= documentHeight - 100) {
    if (!store.loading && store.hasMore) {
      store.fetchMovies(false)
    }
  }
}

onMounted(() => {
  store.resetBrowseFilters()
  store.fetchMovies(true)
  window.addEventListener('scroll', handleScroll)
})

onUnmounted(() => {
  window.removeEventListener('scroll', handleScroll)
  store.clearCurrentMovie()
})
</script>

<style scoped>
:root {
  --bg-primary: #141414;
  --text-primary: #ffffff;
  --text-secondary: rgba(255, 255, 255, 0.8);
  --text-tertiary: rgba(255, 255, 255, 0.5);
  --border-color: rgba(255, 255, 255, 0.1);
  --search-bg: rgba(255, 255, 255, 0.1);
  --search-hover: rgba(255, 255, 255, 0.15);
  --btn-bg: rgba(255, 255, 255, 0.1);
  --btn-hover: rgba(255, 255, 255, 0.2);
}

.light-mode {
  --bg-primary: #ffffff;
  --text-primary: #141414;
  --text-secondary: rgba(0, 0, 0, 0.8);
  --text-tertiary: rgba(0, 0, 0, 0.5);
  --border-color: rgba(0, 0, 0, 0.1);
  --search-bg: rgba(0, 0, 0, 0.05);
  --search-hover: rgba(0, 0, 0, 0.08);
  --btn-bg: rgba(0, 0, 0, 0.05);
  --btn-hover: rgba(0, 0, 0, 0.08);
}

.home {
  min-height: 100vh;
  background: var(--bg-primary);
  color: var(--text-primary);
  transition: all 0.3s ease;
}

.hero-header {
  position: relative;
  background: var(--bg-primary);
  padding: 1.5rem 2rem;
  overflow: hidden;
  transition: all 0.3s ease;
}

.hero-gradient {
  position: absolute;
  inset: 0;
  background: radial-gradient(ellipse at top, rgba(20, 20, 20, 0.8) 0%, var(--bg-primary) 100%);
  pointer-events: none;
}

.light-mode .hero-gradient {
  background: radial-gradient(ellipse at top, rgba(0, 0, 0, 0.05) 0%, var(--bg-primary) 100%);
}

.search-container {
  position: relative;
  max-width: 1200px;
  margin: 0 auto;
  display: flex;
  align-items: center;
  gap: 2rem;
}

.logo {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 1.5rem;
  font-weight: 700;
  flex-shrink: 0;
}

.logo-icon {
  font-size: 2rem;
}

.search-box {
  flex: 1;
  max-width: 600px;
  display: flex;
  align-items: center;
  background: var(--search-bg);
  backdrop-filter: blur(10px);
  border: 1px solid var(--border-color);
  border-radius: 12px;
  padding: 0.75rem 1rem;
  transition: all 0.3s ease;
}

.search-box:hover,
.search-box:focus-within {
  background: var(--search-hover);
  border-color: rgba(128, 128, 128, 0.4);
  transform: translateY(-2px);
}

.search-icon {
  color: var(--text-secondary);
  flex-shrink: 0;
}

.search-box input {
  flex: 1;
  background: transparent;
  border: none;
  outline: none;
  color: var(--text-primary);
  font-size: 1rem;
  padding: 0 0.75rem;
}

.search-box input::placeholder {
  color: var(--text-tertiary);
}

.search-btn {
  background: var(--btn-bg);
  color: var(--text-primary);
  border: none;
  padding: 0.5rem 1.25rem;
  border-radius: 8px;
  font-size: 0.9rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
}

.search-btn:hover {
  background: var(--btn-hover);
}

.theme-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0.6rem;
  background: var(--btn-bg);
  color: var(--text-primary);
  border: 1px solid var(--border-color);
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s;
}

.theme-btn:hover {
  background: var(--btn-hover);
  transform: translateY(-2px);
}

.filter-btn,
.playable-btn {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.6rem 1rem;
  background: var(--btn-bg);
  color: var(--text-primary);
  border: 1px solid var(--border-color);
  border-radius: 8px;
  font-size: 0.9rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
}

.filter-btn:hover,
.playable-btn:hover {
  background: var(--btn-hover);
  transform: translateY(-2px);
}

.header-actions {
  display: flex;
  gap: 0.75rem;
  flex-shrink: 0;
}

.filter-btn.active,
.playable-btn.active {
  background: rgba(74, 222, 128, 0.9);
  border-color: rgba(74, 222, 128, 0.9);
  color: #064e3b;
}

.checking-playable {
  margin-top: 1rem;
  text-align: center;
}

.progress-bar {
  height: 4px;
  background: var(--border-color);
  border-radius: 2px;
  overflow: hidden;
  max-width: 400px;
  margin: 0 auto 0.5rem;
}

.progress-fill {
  height: 100%;
  background: linear-gradient(90deg, #4ade80, #22d3ee);
  transition: width 0.3s ease;
}

.checking-playable p {
  font-size: 0.85rem;
  color: var(--text-secondary);
}

.content {
  max-width: 1200px;
  margin: 0 auto;
  padding: 2rem;
}

.continue-watching {
  margin-bottom: 2.5rem;
}

.section-title {
  font-size: 1.5rem;
  font-weight: 700;
  margin-bottom: 1rem;
  color: var(--text-primary);
}

.horizontal-scroll {
  display: flex;
  gap: 1rem;
  overflow-x: auto;
  padding-bottom: 1rem;
  scrollbar-width: thin;
  scrollbar-color: var(--text-tertiary) transparent;
}

.horizontal-scroll::-webkit-scrollbar {
  height: 6px;
}

.horizontal-scroll::-webkit-scrollbar-thumb {
  background: var(--text-tertiary);
  border-radius: 3px;
}

.content-section {
  padding: 1rem 0;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.5rem;
}

.movie-count {
  font-size: 0.9rem;
  color: var(--text-tertiary);
}

.loading-container,
.error-container,
.empty-container {
  text-align: center;
  padding: 4rem 2rem;
}

.netflix-spinner {
  width: 50px;
  height: 50px;
  border: 3px solid var(--border-color);
  border-top-color: #e50914;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
  margin: 0 auto 1.5rem;
}

.netflix-spinner.small {
  width: 30px;
  height: 30px;
  border-width: 2px;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.error-icon {
  font-size: 3rem;
  margin-bottom: 1rem;
}

.retry-btn {
  margin-top: 1.5rem;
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

.empty-icon {
  font-size: 4rem;
  margin-bottom: 1rem;
  opacity: 0.5;
}

.empty-hint {
  color: var(--text-tertiary);
  font-size: 0.9rem;
  margin-top: 0.5rem;
}

.movie-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(160px, 1fr));
  gap: 1.25rem;
}

@media (min-width: 768px) {
  .movie-grid {
    grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
    gap: 1.5rem;
  }
}

@media (min-width: 1024px) {
  .movie-grid {
    grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
    gap: 1.75rem;
  }
}

.loading-more {
  text-align: center;
  padding: 2rem;
}

.end-message {
  text-align: center;
  padding: 2rem;
  color: var(--text-tertiary);
  font-size: 0.9rem;
}

.footer {
  text-align: center;
  padding: 2rem;
  color: var(--text-tertiary);
  font-size: 0.85rem;
  border-top: 1px solid var(--border-color);
}

@media (max-width: 768px) {
  .hero-header {
    padding: 1rem;
  }
  
  .search-container {
    flex-wrap: wrap;
    gap: 1rem;
  }
  
  .logo {
    width: 100%;
    justify-content: center;
  }
  
  .search-box {
    width: 100%;
    max-width: none;
  }
  
  .header-actions {
    width: 100%;
    justify-content: center;
  }
  
  .content {
    padding: 1rem;
  }
  
  .movie-grid {
    grid-template-columns: repeat(2, 1fr);
    gap: 0.75rem;
  }
}
</style>
