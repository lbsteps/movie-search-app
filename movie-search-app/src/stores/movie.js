import { defineStore } from 'pinia'
import { getMovieList, getMovieDetail, getEpisodeDetail } from '@/api/movie'

export const useMovieStore = defineStore('movie', {
  state: () => ({
    keyword: '',
    movies: [],
    page: 1,
    lastPage: 1,
    hasMore: true,
    total: 0,
    loading: false,
    checkingPlayable: false,
    error: null,
    currentMovie: null,
    currentEpisode: null,
    playUrl: '',
    playableMovieIds: new Set(), // 缓存可播放的电影 ID
    playableCheckedMovieIds: new Set(), // 缓存已检查过的电影 ID
    checkPlayableOnly: false, // 是否只看可播放
    filters: {
      category_id: '',
      type_id: '',
      region_id: '',
      year_id: '',
      charge_type: ''
    }
  }),

  getters: {
    displayMovies(state) {
      return state.movies.filter(movie => {
        const movieId = movie.id || movie.content_id || movie.video_id
        const keyword = state.keyword.trim().toLowerCase()

        if (keyword) {
          const title = `${movie.title || ''} ${movie.title_kk || ''}`.toLowerCase()
          if (!title.includes(keyword)) return false
        }

        if (state.filters.category_id && movie.category_name !== state.filters.category_id) {
          return false
        }

        if (state.filters.type_id) {
          const subCategories = String(movie.sub_category_names || '')
            .split(/[,/，、]|\s\/\s|\//)
            .map(item => item.trim())
            .filter(Boolean)
          if (!subCategories.includes(state.filters.type_id)) return false
        }

        if (state.filters.region_id && movie.region_name !== state.filters.region_id) {
          return false
        }

        if (state.filters.year_id && movie.year_name !== state.filters.year_id) {
          return false
        }

        if (state.checkPlayableOnly && !state.playableMovieIds.has(movieId)) {
          return false
        }

        return true
      })
    },
    getMoviesForPage(state) {
      // 返回当前页的电影 (每页 15 个)
      const start = (state.page - 1) * 15
      const end = start + 15
      return state.movies.slice(start, end)
    }
  },

  actions: {
    async fetchMovies(reset = false) {
      if (reset) {
        this.page = 1
        this.movies = []
        this.hasMore = true
        this.total = 0
      }
      
      if (this.loading) {
        console.log('Already loading, skip')
        return
      }
      
      if (!this.hasMore) {
        console.log('No more data, skip')
        return
      }
      
      this.loading = true
      this.error = null
      
      try {
        const params = {
          page: this.page,
          limit: 20
        }
        
        if (this.keyword) {
          params.key = this.keyword
        }
        
        if (this.filters.category_id) {
          params.category_name = this.filters.category_id
        }
        if (this.filters.region_id) {
          params.region_name = this.filters.region_id
        }
        if (this.filters.year_id) {
          params.year = this.filters.year_id
        }
        if (this.filters.charge_type === 'vip') {
          params.is_vip = 1
        }
        
        console.log('📥 Fetching movies, page:', this.page, 'params:', params)
        
        const res = await getMovieList(params)
        
        console.log('📦 API response:', {
          items: res.items ? res.items.length : 0,
          total: res.total
        })
        
        if (res.items && res.items.length > 0) {
          this.movies = reset ? res.items : [...this.movies, ...res.items]
          this.total = res.total
          
          this.hasMore = this.movies.length < res.total
          this.lastPage = Math.ceil(res.total / 20)
          
          console.log('✅ Movies loaded:', this.movies.length, 'hasMore:', this.hasMore)

          if (this.checkPlayableOnly) {
            await this.checkPlayableMovies(res.items)
          }
        } else {
          console.log('⚠️ No movies in response')
          this.movies = reset ? [] : this.movies
          this.hasMore = false
        }
        
        this.page++
      } catch (err) {
        console.error('❌ fetchMovies error:', err)
        this.error = err.message
      } finally {
        this.loading = false
      }
    },

    async checkPlayableMovies(movieList = this.movies) {
      if (this.checkingPlayable) return

      const pendingMovies = movieList.filter(movie => {
        const movieId = movie.id || movie.content_id || movie.video_id
        return movieId && !this.playableCheckedMovieIds.has(movieId)
      })

      if (pendingMovies.length === 0) return

      this.checkingPlayable = true
      this.error = null
      
      try {
        console.log('🔍 Checking playable movies, count:', pendingMovies.length)
        
        for (const movie of pendingMovies) {
          const movieId = movie.id || movie.content_id || movie.video_id
          
          try {
            const detail = await getMovieDetail(movieId)
            const episodes = detail.raw?.data?.episode_list || detail.items || []
            let hasPlayable = false
            
            if (episodes && episodes.length > 0) {
              for (const episode of episodes) {
                if (!episode.id) continue

                const episodeDetail = await getEpisodeDetail(episode.id)
                const playUrl = episodeDetail.raw?.data?.play_url || ''

                if (typeof playUrl === 'string' && playUrl.trim()) {
                  hasPlayable = true
                  break
                }

                await new Promise(resolve => setTimeout(resolve, 50))
              }
            }

            if (hasPlayable) {
              this.playableMovieIds.add(movieId)
              console.log('✅ Playable:', movie.title)
            } else {
              console.log('❌ Not playable:', movie.title)
            }

            this.playableCheckedMovieIds.add(movieId)
          } catch (err) {
            console.log('❌ Error checking movie:', movie.title, err.message)
            this.playableCheckedMovieIds.add(movieId)
          }
          
          await new Promise(resolve => setTimeout(resolve, 100))
        }
        
        console.log('✅ Playable check done, count:', this.playableMovieIds.size)
      } catch (err) {
        console.error('❌ checkPlayableMovies error:', err)
        this.error = err.message
      } finally {
        this.checkingPlayable = false
      }
    },

    async setPlayableFilter(enabled) {
      this.checkPlayableOnly = enabled
      if (enabled) {
        await this.checkPlayableMovies(this.movies)
      }
    },

    applyFilters() {
      this.fetchMovies(true)
    },

    setKeyword(keyword) {
      this.keyword = keyword
    },

    setFilters(filters) {
      if (filters.category_id !== undefined) {
        this.filters.category_id = filters.category_id
      }
      if (filters.type_id !== undefined) {
        this.filters.type_id = filters.type_id
      }
      if (filters.region_id !== undefined) {
        this.filters.region_id = filters.region_id
      }
      if (filters.year_id !== undefined) {
        this.filters.year_id = filters.year_id
      }
      if (filters.charge_type !== undefined) {
        this.filters.charge_type = filters.charge_type
      }
      this.fetchMovies(true)
    },

    clearFilters() {
      this.filters.category_id = ''
      this.filters.type_id = ''
      this.filters.region_id = ''
      this.filters.year_id = ''
      this.filters.charge_type = ''
      this.fetchMovies(true)
    },

    resetBrowseFilters() {
      this.filters.category_id = ''
      this.filters.type_id = ''
      this.filters.region_id = ''
      this.filters.year_id = ''
      this.filters.charge_type = ''
      this.checkPlayableOnly = false
    },

    clearCurrentMovie() {
      this.currentMovie = null
    },

    clearPlayUrl() {
      this.playUrl = ''
      this.currentEpisode = null
    },

    async fetchMovieDetail(contentId) {
      this.loading = true
      this.error = null
      
      try {
        console.log('Fetching movie detail for:', contentId)
        const res = await getMovieDetail(contentId)
        this.currentMovie = res.raw.data || {}
        console.log('Current movie:', this.currentMovie)
      } catch (err) {
        console.error('fetchMovieDetail error:', err)
        this.error = err.message
        this.currentMovie = null
      } finally {
        this.loading = false
      }
    },

    async fetchEpisodeDetail(episodeId) {
      this.loading = true
      this.error = null
      
      try {
        console.log('Fetching episode detail for:', episodeId)
        const res = await getEpisodeDetail(episodeId)
        const episode = res.raw.data || {}
        
        this.currentEpisode = episode
        this.playUrl = episode.play_url || ''
        
        console.log('Play URL:', this.playUrl ? 'Exists' : 'Empty')
        
        if (!this.playUrl) {
          this.error = '该剧集暂无播放地址'
        }
      } catch (err) {
        console.error('fetchEpisodeDetail error:', err)
        this.error = err.message || '获取播放地址失败'
        this.currentEpisode = null
        this.playUrl = ''
      } finally {
        this.loading = false
      }
    }
  }
})
