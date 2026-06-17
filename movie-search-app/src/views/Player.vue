<template>
  <div class="player-page">
    <div v-if="store.loading" class="loading-container">
      <div class="loading-spinner"></div>
      <p>正在获取播放地址...</p>
    </div>

    <div v-else-if="store.error && !videoUrl" class="error-container">
      <div class="error-icon">!</div>
      <p>{{ store.error }}</p>
      <div class="error-actions">
        <button @click="router.back()">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="m15 18-6-6 6-6"/>
          </svg>
          返回
        </button>
        <button @click="retry" class="primary">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M23 4v6h-6"/>
            <path d="M1 20v-6h6"/>
            <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/>
          </svg>
          重试
        </button>
      </div>
    </div>

    <div v-else-if="!videoUrl" class="no-url-container">
      <div class="no-url-icon">
        <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
          <rect x="2" y="2" width="20" height="20" rx="2.18" ry="2.18"/>
          <line x1="7" y1="2" x2="7" y2="22"/>
          <line x1="17" y1="2" x2="17" y2="22"/>
          <line x1="2" y1="12" x2="22" y2="12"/>
          <line x1="2" y1="7" x2="7" y2="7"/>
          <line x1="2" y1="17" x2="7" y2="17"/>
          <line x1="17" y1="12" x2="22" y2="12"/>
          <line x1="17" y1="7" x2="22" y2="7"/>
          <line x1="17" y1="17" x2="22" y2="17"/>
        </svg>
      </div>
      <p>暂无播放地址</p>
      <button @click="router.back()">返回上一页</button>
    </div>

    <div v-else class="player-container">
      <div class="video-wrapper">
        <video
          ref="videoPlayer"
          :key="videoKey"
          class="video-player"
          controls
          playsinline
          webkit-playsinline
          preload="auto"
          @loadstart="handleLoadStart"
          @loadedmetadata="handleLoadedMetadata"
          @canplay="handleCanPlay"
          @error="handleError"
          @click="togglePlay"
        >
          <source :src="videoUrl" type="video/mp4">
          您的浏览器不支持视频播放
        </video>
        <div v-if="playError" class="video-error-overlay">
          <div class="error-content">
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
              <circle cx="12" cy="12" r="10"/>
              <line x1="15" y1="9" x2="9" y2="15"/>
              <line x1="9" y1="9" x2="15" y2="15"/>
            </svg>
            <p>视频加载失败</p>
            <p class="error-detail">{{ errorDetail }}</p>
            <div class="error-actions-inline">
              <button @click="retry">重试</button>
              <a :href="videoUrl" target="_blank" class="action-btn external">在新标签页打开</a>
            </div>
          </div>
        </div>
        <div v-if="videoLoading && !playError" class="video-loading-overlay">
          <div class="loading-spinner small"></div>
          <p>视频加载中...</p>
          <p class="loading-hint">由于浏览器安全限制，视频可能无法在此页面播放</p>
          <div class="action-buttons">
            <a :href="videoUrl" target="_blank" class="open-external-btn">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>
                <polyline points="15 3 21 3 21 9"/>
                <line x1="10" y1="14" x2="21" y2="3"/>
              </svg>
              在新标签页播放视频
            </a>
            <button @click="retry" class="retry-btn">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M23 4v6h-6"/>
                <path d="M1 20v-6h6"/>
                <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/>
              </svg>
              重新加载
            </button>
          </div>
        </div>
      </div>

      <div class="episode-info-bar">
        <div class="info-content">
          <div class="episode-header">
            <h1 class="current-episode-title">
              <span class="episode-badge">{{ store.currentEpisode?.play_type === 'wxv' ? '腾讯视频' : '播放中' }}</span>
              {{ getKazakhTitle(store.currentEpisode, `第 ${store.currentEpisode?.display_no || '--'} 集`) }}
            </h1>
            <div class="episode-actions">
              <button
                class="action-btn"
                :disabled="!prevEpisodeItem"
                @click="prevEpisode"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="m15 18-6-6 6-6"/>
                </svg>
                <span>上一集</span>
              </button>
              <button
                class="action-btn"
                :disabled="!nextEpisodeItem"
                @click="nextEpisode"
              >
                <span>下一集</span>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="m9 18 6-6-6-6"/>
                </svg>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, watch, computed, onUnmounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useMovieStore } from '@/stores/movie'
import { getKazakhTitle } from '@/utils/title'

const route = useRoute()
const router = useRouter()
const store = useMovieStore()
const videoPlayer = ref(null)
const playError = ref(false)
const videoLoading = ref(true)
const videoLoaded = ref(false)
const errorDetail = ref('')
const videoKey = ref(0)

const videoUrl = computed(() => {
  if (!store.playUrl) return ''
  const url = store.playUrl.split('\\').join('/')
  console.log('Final video URL:', url)
  return url
})

const episodeList = computed(() => store.currentMovie?.episode_list || [])

const currentEpisodeIndex = computed(() => {
  const currentId = String(route.params.episodeId || '')
  return episodeList.value.findIndex(episode => String(episode.id) === currentId)
})

const prevEpisodeItem = computed(() => {
  const index = currentEpisodeIndex.value
  return index > 0 ? episodeList.value[index - 1] : null
})

const nextEpisodeItem = computed(() => {
  const index = currentEpisodeIndex.value
  return index >= 0 && index < episodeList.value.length - 1 ? episodeList.value[index + 1] : null
})

const ensureMovieContext = async () => {
  const movieId = localStorage.getItem('currentMovieId')
  if (!movieId) return

  if (String(store.currentMovie?.id || '') !== String(movieId)) {
    await store.fetchMovieDetail(movieId)
  }
}

watch(() => route.params.episodeId, async (newEpisodeId) => {
  if (newEpisodeId) {
    playError.value = false
    videoLoading.value = true
    videoLoaded.value = false
    videoKey.value++
    await ensureMovieContext()
    store.fetchEpisodeDetail(newEpisodeId)
  }
}, { immediate: true })

const retry = () => {
  playError.value = false
  videoLoading.value = true
  videoLoaded.value = false
  videoKey.value++
  store.fetchEpisodeDetail(route.params.episodeId)
}

const handleLoadStart = () => {
  console.log('Video load started')
  videoLoading.value = true
}

const handleLoadedMetadata = () => {
  console.log('Video metadata loaded')
  videoLoading.value = false
  videoLoaded.value = true
  playError.value = false
  if (videoPlayer.value) {
    videoPlayer.value.play().catch(err => {
      console.log('Autoplay prevented:', err)
    })
  }
}

const handleCanPlay = () => {
  console.log('Video can play')
  videoLoading.value = false
}

const handleError = (e) => {
  videoLoading.value = false
  playError.value = true
  console.error('Video playback error:', e)
  console.log('Current URL:', videoUrl.value)
  
  if (e.target && e.target.error) {
    const error = e.target.error
    switch (error.code) {
      case error.MEDIA_ERR_ABORTED:
        errorDetail.value = '视频加载被中止'
        break
      case error.MEDIA_ERR_NETWORK:
        errorDetail.value = '网络错误，视频资源可能无法访问'
        break
      case error.MEDIA_ERR_DECODE:
        errorDetail.value = '视频解码失败，格式可能不支持'
        break
      case error.MEDIA_ERR_SRC_NOT_SUPPORTED:
        errorDetail.value = '视频源不支持或已失效'
        break
      default:
        errorDetail.value = '未知错误'
    }
  }
}

const togglePlay = () => {
  if (videoPlayer.value) {
    if (videoPlayer.value.paused) {
      videoPlayer.value.play()
    } else {
      videoPlayer.value.pause()
    }
  }
}

const prevEpisode = () => {
  if (prevEpisodeItem.value?.id) {
    router.replace(`/play/${prevEpisodeItem.value.id}`)
  }
}

const nextEpisode = () => {
  if (nextEpisodeItem.value?.id) {
    router.replace(`/play/${nextEpisodeItem.value.id}`)
  }
}

onUnmounted(() => {
  if (videoPlayer.value) {
    videoPlayer.value.pause()
    videoPlayer.value = null
  }
})
</script>

<style scoped>
:root {
  --player-bg: #0a0a0a;
  --player-text: #ffffff;
  --player-text-secondary: #9ca3af;
  --player-bg-secondary: #1a1a1a;
  --player-bg-tertiary: #2d2d2d;
  --player-input-bg: rgba(255, 255, 255, 0.1);
  --player-input-focus: rgba(255, 255, 255, 0.15);
  --player-border: rgba(255, 255, 255, 0.1);
}

.light-mode {
  --player-bg: #f5f5f5;
  --player-text: #141414;
  --player-text-secondary: #6b7280;
  --player-bg-secondary: #ffffff;
  --player-bg-tertiary: #e5e5e5;
  --player-input-bg: rgba(0, 0, 0, 0.05);
  --player-input-focus: rgba(0, 0, 0, 0.08);
  --player-border: rgba(0, 0, 0, 0.1);
}

.player-page {
  min-height: 100vh;
  background: var(--player-bg);
  color: var(--player-text);
  transition: all 0.3s ease;
}

.loading-container,
.error-container,
.no-url-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 100vh;
  gap: 24px;
  color: #fff;
  padding: 40px 20px;
  text-align: center;
}

.loading-spinner {
  width: 48px;
  height: 48px;
  border: 3px solid var(--player-bg-tertiary);
  border-top-color: #667eea;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

.loading-spinner.small {
  width: 32px;
  height: 32px;
  border-width: 2px;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

.loading-container p {
  color: var(--player-text-secondary);
  font-size: 15px;
}

.error-icon {
  width: 64px;
  height: 64px;
  background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
  color: #fff;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 32px;
  font-weight: bold;
}

.error-container p,
.no-url-container p {
  font-size: 16px;
  color: var(--player-text-secondary);
}

.no-url-icon {
  color: #4b5563;
}

.error-actions {
  display: flex;
  gap: 12px;
  margin-top: 8px;
}

.error-actions button {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 28px;
  background: var(--player-bg-tertiary);
  color: var(--player-text);
  border-radius: 12px;
  font-size: 15px;
  font-weight: 600;
  transition: all 0.2s ease;
}

.error-actions button:hover:not(:disabled) {
  background: var(--player-input-focus);
  transform: translateY(-2px);
}

.error-actions button.primary {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.error-actions button.primary:hover {
  box-shadow: 0 6px 20px rgba(102, 126, 234, 0.4);
}

.no-url-container button {
  padding: 12px 32px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: #fff;
  border-radius: 12px;
  font-size: 15px;
  font-weight: 600;
  transition: all 0.2s ease;
  margin-top: 8px;
}

.no-url-container button:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(102, 126, 234, 0.4);
}

.player-container {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

.video-wrapper {
  width: 100%;
  background: #000;
  aspect-ratio: 16 / 9;
  position: relative;
}

@media (min-width: 768px) {
  .video-wrapper {
    max-width: 1200px;
    margin: 0 auto;
    width: 100%;
    box-shadow: 0 8px 32px rgba(0, 0, 0, 0.4);
  }
}

.video-player {
  width: 100%;
  height: 100%;
  display: block;
  background: #000;
}

.video-error-overlay,
.video-loading-overlay {
  position: absolute;
  inset: 0;
  background: rgba(0, 0, 0, 0.9);
  display: flex;
  align-items: center;
  justify-content: center;
}

.video-loading-overlay {
  flex-direction: column;
  gap: 16px;
}

.video-loading-overlay p {
  color: #d1d5db;
  font-size: 15px;
}

.loading-hint {
  font-size: 13px !important;
  color: #6b7280 !important;
}

.error-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
  color: #fff;
  padding: 20px;
  text-align: center;
}

.error-content svg {
  color: #f5576c;
}

.error-content p {
  font-size: 16px;
}

.error-detail {
  font-size: 14px !important;
  color: #9ca3af !important;
}

.error-actions-inline {
  display: flex;
  gap: 12px;
  margin-top: 8px;
}

.error-actions-inline button,
.error-actions-inline .external {
  padding: 10px 24px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: #fff;
  border-radius: 10px;
  font-size: 14px;
  font-weight: 600;
  text-decoration: none;
}

.error-actions-inline button:hover,
.error-actions-inline .external:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(102, 126, 234, 0.4);
}

.open-external-btn {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 12px 28px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: #fff;
  border-radius: 12px;
  font-size: 15px;
  font-weight: 600;
  text-decoration: none;
  margin-top: 8px;
  transition: all 0.2s ease;
}

.open-external-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(102, 126, 234, 0.4);
}

.action-buttons {
  display: flex;
  gap: 12px;
  margin-top: 16px;
  flex-wrap: wrap;
  justify-content: center;
}

.retry-btn {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 12px 28px;
  background: rgba(255, 255, 255, 0.1);
  color: #fff;
  border-radius: 12px;
  font-size: 15px;
  font-weight: 600;
  transition: all 0.2s ease;
}

.retry-btn:hover {
  background: rgba(255, 255, 255, 0.15);
  transform: translateY(-2px);
}

.episode-info-bar {
  background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%);
  padding: 20px 16px;
  border-top: 1px solid #2d2d3f;
}

@media (min-width: 768px) {
  .episode-info-bar {
    max-width: 1200px;
    margin: 0 auto;
    width: 100%;
    border-radius: 0 0 16px 16px;
  }
}

.info-content {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.episode-header {
  display: flex;
  flex-direction: column;
  gap: 16px;
  align-items: center;
}

@media (min-width: 640px) {
  .episode-header {
    flex-direction: row;
    justify-content: space-between;
  }
}

.current-episode-title {
  color: #fff;
  font-size: 17px;
  font-weight: 600;
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
  justify-content: center;
}

@media (min-width: 640px) {
  .current-episode-title {
    justify-content: flex-start;
  }
}

.episode-badge {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: #fff;
  padding: 4px 12px;
  border-radius: 8px;
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.5px;
}

.episode-actions {
  display: flex;
  gap: 10px;
}

.action-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 10px 18px;
  background: rgba(255, 255, 255, 0.1);
  color: #fff;
  border-radius: 10px;
  font-size: 14px;
  font-weight: 600;
  transition: all 0.2s ease;
}

.action-btn:hover:not(:disabled) {
  background: rgba(255, 255, 255, 0.15);
  transform: translateY(-2px);
}

.action-btn:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.action-btn svg {
  flex-shrink: 0;
}
</style>
