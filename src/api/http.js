import axios from 'axios'

const http = axios.create({
  baseURL: '/api',
  timeout: 30000
})

http.interceptors.request.use((config) => {
  const token = localStorage.getItem('recruitment_token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

http.interceptors.response.use(
  (response) => {
    if (response.config.responseType === 'blob') {
      return response
    }
    if (response.data?.code !== 0) {
      return Promise.reject(new Error(response.data?.message || '请求失败'))
    }
    return response.data.data
  },
  (error) => {
    const status = error.response?.status
    const message = error.response?.data?.message || (status === 500 ? '系统处理失败，请稍后重试' : '网络连接失败')
    if (status === 401) {
      localStorage.removeItem('recruitment_token')
      localStorage.removeItem('recruitment_user')
      if (window.location.pathname !== '/login') {
        window.location.replace('/login')
      }
    }
    return Promise.reject(new Error(message))
  }
)

export default http

