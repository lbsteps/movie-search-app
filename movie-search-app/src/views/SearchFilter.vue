<template>
  <div class="search-filter-page">
    <div class="search-header">
      <button class="back-btn" @click="router.back()">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="m15 18-6-6 6-6"/>
        </svg>
      </button>
      <div class="search-box">
        <input
          v-model="searchInput"
          type="text"
          placeholder="搜索电影..."
          @keyup.enter="handleSearch"
        >
        <button class="search-icon-btn" @click="handleSearch">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="11" cy="11" r="8"/>
            <path d="m21 21-4.35-4.35"/>
          </svg>
        </button>
      </div>
      <button 
        class="theme-btn" 
        @click="toggleTheme"
        :title="themeStore.isDarkMode ? '切换到浅色模式' : '切换到深色模式'"
      >
        <svg v-if="themeStore.isDarkMode" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <circle cx="12" cy="12" r="5"/>
          <path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/>
        </svg>
        <svg v-else width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>
        </svg>
      </button>
    </div>

    <div class="filter-sections">
      <!-- 频道筛选 -->
      <div class="filter-section">
        <div class="filter-row">
          <span class="filter-label">频道</span>
          <div class="filter-tags">
            <button
              v-for="cat in categories"
              :key="cat.id"
              :class="['filter-tag', { active: activeCategory === cat.name }]"
              @click="selectCategory(cat.name)"
            >
              {{ cat.name }}
            </button>
          </div>
          <button class="reset-btn" @click="resetCategory">
            全部
          </button>
        </div>
      </div>

      <!-- 类型筛选 -->
      <div class="filter-section" v-if="types.length > 0">
        <div class="filter-row">
          <span class="filter-label">类型</span>
          <div class="filter-tags">
            <button
              v-for="type in types"
              :key="type.id"
              :class="['filter-tag', { active: activeType === type.name }]"
              @click="selectType(type.name)"
            >
              {{ type.name }}
            </button>
          </div>
          <button class="reset-btn" @click="resetType">
            全部
          </button>
        </div>
      </div>

      <!-- 地区筛选 -->
      <div class="filter-section" v-if="regions.length > 0">
        <div class="filter-row">
          <span class="filter-label">地区</span>
          <div class="filter-tags">
            <button
              v-for="region in regions"
              :key="region.id"
              :class="['filter-tag', { active: activeRegion === region.name }]"
              @click="selectRegion(region.name)"
            >
              {{ region.name }}
            </button>
          </div>
          <button class="reset-btn" @click="resetRegion">
            全部
          </button>
        </div>
      </div>

      <!-- 年份筛选 -->
      <div class="filter-section" v-if="years.length > 0">
        <div class="filter-row">
          <span class="filter-label">年份</span>
          <div class="filter-tags">
            <button
              v-for="year in years"
              :key="year.id"
              :class="['filter-tag', { active: activeYear === year.name }]"
              @click="selectYear(year.name)"
            >
              {{ year.name }}
            </button>
          </div>
          <button class="reset-btn" @click="resetYear">
            全部
          </button>
        </div>
      </div>

      <!-- 可播放筛选 -->
      <div class="filter-section">
        <div class="filter-row">
          <span class="filter-label">播放</span>
          <div class="filter-tags">
            <button
              :class="['filter-tag', 'playable-tag', { active: activePlayable }]"
              @click="togglePlayable"
            >
              可播放
            </button>
          </div>
          <button class="reset-btn" @click="resetPlayable">
            全部
          </button>
        </div>
      </div>
    </div>

    <div class="results-section">
      <div class="results-header">
        <span class="results-count">共 {{ store.displayMovies.length }} 部</span>
        <button v-if="hasActiveFilters" class="clear-all-btn" @click="resetAll">
          清除全部
        </button>
      </div>

      <div v-if="loadingOptions" class="loading-options">
        <div class="loading-spinner"></div>
        <p>加载中...</p>
      </div>

        <div v-else>
          <div class="movie-grid">
            <MovieCard
              v-for="movie in store.displayMovies"
              :key="movie.id"
              :movie="movie"
              :playable="store.playableMovieIds.has(movie.id)"
            />
          </div>

          <div v-if="store.checkingPlayable" class="loading-more">
            <div class="loading-spinner small"></div>
            <p>正在筛选可播放影片 ({{ store.playableCheckedMovieIds.size }}/{{ store.movies.length }})...</p>
          </div>

          <div v-if="store.loading && store.movies.length > 0" class="loading-more">
            <div class="loading-spinner small"></div>
            <p>加载中...</p>
          </div>

          <div v-if="!store.hasMore && store.movies.length > 0" class="no-more">
            <span class="divider"></span>
            <p>没有更多了</p>
            <span class="divider"></span>
          </div>

          <div v-if="store.displayMovies.length === 0 && !store.loading && !store.checkingPlayable" class="empty-results">
            <p>{{ store.checkPlayableOnly ? '暂无可播放影片' : '暂无搜索结果' }}</p>
          </div>
        </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { useMovieStore } from '@/stores/movie'
import { useThemeStore } from '@/stores/theme'
import { getFilterOptions } from '@/api/filter'
import MovieCard from '@/components/MovieCard.vue'

const router = useRouter()
const store = useMovieStore()
const themeStore = useThemeStore()

const searchInput = ref('')
const categories = ref([
  { id: 1, name: '电影' },
  { id: 2, name: '电视剧' },
  { id: 3, name: '动漫' },
  { id: 4, name: '综艺' }
])
const types = ref([])
const regions = ref([])
const years = ref([])
const loadingOptions = ref(true)

const activeCategory = computed(() => store.filters.category_id)
const activeType = computed(() => store.filters.type_id)
const activeRegion = computed(() => store.filters.region_id)
const activeYear = computed(() => store.filters.year_id)
const activePlayable = computed(() => store.checkPlayableOnly)

const hasActiveFilters = computed(() => {
  return activeCategory.value || activeType.value || activeRegion.value || activeYear.value || activePlayable.value
})

async function loadFilterOptions() {
  try {
    loadingOptions.value = true
    console.log('🔄 Loading filter options...')
    const options = await getFilterOptions()
    
    categories.value = options.categories?.length ? options.categories : categories.value
    types.value = options.types || []
    regions.value = options.regions || []
    years.value = options.years || []
    
    console.log('✅ Filter options loaded:', {
      categories: categories.value.length,
      types: types.value.length,
      regions: regions.value.length,
      years: years.value.length
    })
  } catch (error) {
    console.error('❌ Failed to load filter options:', error)
  } finally {
    loadingOptions.value = false
    console.log('🏁 loadingOptions set to false')
  }
}

const handleSearch = () => {
  store.setKeyword(searchInput.value.trim())
  store.fetchMovies(true)
}

const selectCategory = (name) => {
  const newValue = activeCategory.value === name ? '' : name
  store.setFilters({ category_id: newValue })
}

const resetCategory = () => {
  store.setFilters({ category_id: '' })
}

const selectType = (name) => {
  const newValue = activeType.value === name ? '' : name
  store.setFilters({ type_id: newValue })
}

const resetType = () => {
  store.setFilters({ type_id: '' })
}

const selectRegion = (name) => {
  const newValue = activeRegion.value === name ? '' : name
  store.setFilters({ region_id: newValue })
}

const resetRegion = () => {
  store.setFilters({ region_id: '' })
}

const selectYear = (name) => {
  const newValue = activeYear.value === name ? '' : name
  store.setFilters({ year_id: newValue })
}

const resetYear = () => {
  store.setFilters({ year_id: '' })
}

const togglePlayable = () => {
  store.setPlayableFilter(!store.checkPlayableOnly)
}

const resetPlayable = () => {
  store.setPlayableFilter(false)
}

const resetAll = () => {
  store.clearFilters()
  store.setPlayableFilter(false)
  searchInput.value = ''
  store.setKeyword('')
  store.fetchMovies(true)
}

const toggleTheme = () => {
  themeStore.toggleTheme()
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

onMounted(async () => {
  await loadFilterOptions()
  store.fetchMovies(true)
  window.addEventListener('scroll', handleScroll)
})

onUnmounted(() => {
  window.removeEventListener('scroll', handleScroll)
  // 不清空数据，保持缓存
})
</script>

<style scoped>
:root {
  --filter-bg: #141414;
  --filter-bg-secondary: #1f1f1f;
  --filter-text: #ffffff;
  --filter-text-primary: #111827;
  --filter-text-secondary: #9ca3af;
  --filter-border: rgba(255, 255, 255, 0.1);
  --filter-input-bg: rgba(255, 255, 255, 0.1);
  --filter-tag-bg: rgba(255, 255, 255, 0.1);
  --filter-tag-text: rgba(255, 255, 255, 0.8);
  --filter-tag-active-bg: rgba(74, 222, 128, 0.9);
  --filter-tag-active-text: #064e3b;
  --filter-shadow: rgba(0, 0, 0, 0.1);
}

.light-mode {
  --filter-bg: #f8f9fa;
  --filter-bg-secondary: #ffffff;
  --filter-text: #141414;
  --filter-input-bg: #f5f6f8;
  --filter-tag-bg: #f0f1f3;
  --filter-tag-text: #1f2937;
  --filter-tag-active-bg: rgba(74, 222, 128, 0.9);
  --filter-tag-active-text: #064e3b;
  --filter-border: #e5e7eb;
  --filter-shadow: rgba(15, 23, 42, 0.06);
}

.search-filter-page {
  min-height: 100vh;
  background: var(--filter-bg);
  padding-bottom: 20px;
  transition: all 0.3s ease;
}

.search-header {
  position: sticky;
  top: 0;
  z-index: 100;
  background: var(--filter-bg-secondary);
  padding: 10px 14px;
  display: flex;
  align-items: center;
  gap: 10px;
  box-shadow: 0 1px 8px var(--filter-shadow);
}

.back-btn {
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--filter-text);
  flex-shrink: 0;
}

button {
  border: 0;
  appearance: none;
  -webkit-tap-highlight-color: transparent;
}

.search-box {
  flex: 1;
  display: flex;
  align-items: center;
  background: var(--filter-input-bg);
  border-radius: 999px;
  padding: 3px 10px 3px 4px;
  box-shadow: none;
  transition: background 0.2s ease;
}

.search-box:focus-within {
  background: var(--filter-bg-secondary);
  box-shadow: inset 0 0 0 1px var(--filter-border);
}

.search-box input {
  flex: 1;
  min-width: 0;
  border: 0;
  outline: 0;
  background: transparent;
  color: var(--filter-text);
  font-size: 14px;
  padding: 0 10px;
}

.search-box input::placeholder {
  color: var(--filter-text-secondary);
}

.search-icon-btn {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: #ff8a00;
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  transition: opacity 0.2s ease;
}

.theme-btn {
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--filter-input-bg);
  color: var(--filter-text);
  border-radius: 50%;
  flex-shrink: 0;
  transition: all 0.2s ease;
}

.theme-btn:hover {
  background: var(--filter-input-focus);
}

.filter-sections {
  background: var(--filter-bg-secondary);
  padding: 6px 12px;
  margin: 10px 0 12px;
}

.filter-section {
  border-bottom: 1px solid var(--filter-border);
  padding: 9px 0;
}

.filter-section:last-child {
  border-bottom: none;
}

.filter-row {
  display: flex;
  align-items: flex-start;
  gap: 8px;
}

.filter-label {
  width: 42px;
  font-size: 13px;
  color: var(--filter-text);
  font-weight: 600;
  flex-shrink: 0;
  padding-top: 6px;
}

.filter-tags {
  flex: 1;
  display: flex;
  flex-wrap: wrap;
  gap: 7px;
}

.filter-tag {
  min-height: 28px;
  padding: 5px 12px;
  background: var(--filter-tag-bg);
  color: var(--filter-tag-text);
  border-radius: 999px;
  font-size: 12px;
  font-weight: 500;
  line-height: 1;
  transition: background 0.2s ease, color 0.2s ease;
  border: 1px solid transparent;
  cursor: pointer;
}

.filter-tag:active {
  transform: scale(0.96);
}

.filter-tag.active {
  background: var(--filter-tag-active-bg) !important;
  color: var(--filter-tag-active-text) !important;
  font-weight: 600;
  border-color: rgba(74, 222, 128, 0.3);
  box-shadow: 0 2px 8px rgba(74, 222, 128, 0.4);
}

.playable-tag.active {
  background: #16a34a;
}

.reset-btn {
  min-height: 28px;
  padding: 5px 13px;
  background: #ff8a00;
  color: #fff;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 600;
  flex-shrink: 0;
  line-height: 1;
  cursor: pointer;
  transition: all 0.2s ease;
}

.reset-btn:active {
  transform: scale(0.96);
  opacity: 0.9;
}

.results-section {
  padding: 12px;
}

.results-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.results-count {
  font-size: 14px;
  color: #6b7280;
  font-weight: 500;
}

.clear-all-btn {
  padding: 5px 14px;
  background: transparent;
  color: #ff8a00;
  border: 1px solid #ff8a00;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 600;
}

.clear-all-btn:hover {
  background: #fff7ed;
}

.loading-options {
  padding: 40px 20px;
  text-align: center;
  color: #9ca3af;
}

.movie-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 12px;
}

@media (min-width: 640px) {
  .movie-grid {
    grid-template-columns: repeat(4, 1fr);
  }
}

@media (min-width: 768px) {
  .movie-grid {
    grid-template-columns: repeat(6, 1fr);
  }
}

.loading-more {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 24px;
  gap: 12px;
  color: #6b7280;
}

.loading-spinner {
  width: 32px;
  height: 32px;
  border: 3px solid #e5e7eb;
  border-top-color: #ff8a00;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

.loading-spinner.small {
  width: 24px;
  height: 24px;
  border-width: 2px;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

.no-more {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 24px;
  color: #9ca3af;
  font-size: 14px;
}

.divider {
  flex: 1;
  height: 1px;
  background: linear-gradient(90deg, transparent, #e5e7eb, transparent);
}

.empty-results {
  padding: 60px 20px;
  text-align: center;
  color: #9ca3af;
}
</style>
