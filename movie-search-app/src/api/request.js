import axios from 'axios'

const baseURL = 'https://mlv83m.zinet.top'

const request = axios.create({
  baseURL,
  timeout: 15000
})

request.interceptors.request.use(
  (config) => {
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

request.interceptors.response.use(
  (response) => {
    const res = response.data
    console.log('Raw API response:', res)
    
    if (res.code !== 1) {
      return Promise.reject(new Error(res.message || 'Request failed'))
    }
    
    let data = res.data || res
    let items = []
    let total = 0
    
    if (Array.isArray(data)) {
      items = data
      total = data.length
    } else if (data.items) {
      items = data.items
      total = data.total || data.items.length
    } else if (data.data) {
      if (Array.isArray(data.data)) {
        items = data.data
        total = data.total || data.data.length
      } else if (data.data.items) {
        items = data.data.items
        total = data.total || data.data.total || data.data.items.length
      } else if (data.data.data) {
        if (Array.isArray(data.data.data)) {
          items = data.data.data
          total = data.data.total || data.data.data.length
        } else {
          items = data.data.data.data || []
          total = data.data.data.total || 0
        }
      } else {
        items = data.data.data || []
        total = data.total || data.data.total || 0
      }
    }
    
    console.log('Parsed items:', items)
    console.log('Raw data stored:', res.data)
    
    return {
      items,
      total,
      raw: res  // Store the complete response data
    }
  },
  (error) => {
    console.error('Request error:', error.message)
    return Promise.reject(error)
  }
)

export default request
