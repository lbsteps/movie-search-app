import request from './request'

const fallbackCategories = [
  { id: 1, name: '电影' },
  { id: 2, name: '电视剧' },
  { id: 3, name: '动漫' },
  { id: 4, name: '综艺' }
]

const fallbackTypes = [
  { id: 1, name: '动作' },
  { id: 2, name: '剧情' },
  { id: 3, name: '恐怖' },
  { id: 4, name: '科幻' },
  { id: 5, name: '喜剧' },
  { id: 6, name: '爱情' },
  { id: 7, name: '冒险' }
]

function splitSubCategories(value) {
  return String(value || '')
    .split(/[,/，、]|\s\/\s|\//)
    .map(item => item.trim())
    .filter(Boolean)
}

export async function getFilterOptions() {
  try {
    const res = await request.get('/api/video/list', {
      params: { page: 1, limit: 200 }
    })
    
    const movies = res.items || []
    
    // Use Set to keep unique values
    const categorySet = new Set()
    const typeSet = new Set()
    const regionSet = new Set()
    const yearSet = new Set()
    
    movies.forEach(movie => {
      if (movie.category_name) {
        categorySet.add(movie.category_name)
      }
      splitSubCategories(movie.sub_category_names).forEach(name => {
        typeSet.add(name)
      })
      if (movie.region_name) {
        regionSet.add(movie.region_name)
      }
      if (movie.year_name) {
        yearSet.add(movie.year_name)
      }
    })
    
    // Convert to arrays with sequential IDs
    const categories = Array.from(categorySet).map((name, index) => ({
      id: index + 1,
      name: name
    }))

    const types = Array.from(typeSet).map((name, index) => ({
      id: index + 1,
      name: name
    }))
    
    const regions = Array.from(regionSet).map((name, index) => ({
      id: index + 1,
      name: name
    }))
    
    const years = Array.from(yearSet).sort((a, b) => b.localeCompare(a)).map((name, index) => ({
      id: index + 1,
      name: name
    }))
    
    console.log('✅ Filter options loaded:', {
      categories: categories.map(c => c.name),
      types: types.map(t => t.name),
      regions: regions.map(r => r.name),
      years: years.map(y => y.name)
    })
    
    return {
      categories: categories.length > 0 ? categories : fallbackCategories,
      types: types.length > 0 ? types : fallbackTypes,
      regions: regions.length > 0 ? regions : [],
      years: years.length > 0 ? years : []
    }
  } catch (error) {
    console.error('❌ getFilterOptions error:', error)
    
    // Fallback to hardcoded values
    return {
      categories: fallbackCategories,
      types: fallbackTypes,
      regions: [
        { id: 1, name: '哈萨克斯坦' },
        { id: 2, name: '美国' },
        { id: 3, name: '韩国' },
        { id: 4, name: '日本' },
        { id: 5, name: '吉尔吉斯坦' },
        { id: 6, name: '其他' }
      ],
      years: [
        { id: 1, name: '2026' },
        { id: 2, name: '2025' },
        { id: 3, name: '2024' },
        { id: 4, name: '2023' },
        { id: 5, name: '2022' },
        { id: 6, name: '2021' }
      ]
    }
  }
}
