import request from './request'

export function getMovieList(params = {}) {
  const defaultParams = {
    page: 1,
    limit: 15
  }
  
  // Merge with provided params
  const mergedParams = { ...defaultParams, ...params }
  
  // Map filter keys to API parameter names
  const apiParams = {}
  
  if (mergedParams.key) {
    apiParams.key = mergedParams.key
  }
  
  if (mergedParams.category_id) {
    apiParams.category_name = mergedParams.category_id
  }
  
  if (mergedParams.region_id) {
    apiParams.region_name = mergedParams.region_id
  }
  
  if (mergedParams.year_id) {
    apiParams.year = mergedParams.year_id
  }
  
  if (mergedParams.charge_type === 'vip') {
    apiParams.is_vip = 1
  }
  
  apiParams.page = mergedParams.page
  apiParams.limit = mergedParams.limit
  
  console.log('🔍 API Request params:', apiParams)
  
  return request.get('/api/video/list', { params: apiParams })
}

export function getMovieDetail(contentId) {
  return request.get(`/api/video/detail/${contentId}`)
}

export function getEpisodeDetail(episodeId) {
  return request.get(`/api/video/episodeDetail/${episodeId}`)
}

export function getFilterOptions() {
  return request.get('/api/index/filterOptions')
}
