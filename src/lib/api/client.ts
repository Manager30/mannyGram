import axios from 'axios'

const apiClient = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || '/api',
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true,
})

// Request interceptor
apiClient.interceptors.request.use(
  (config) => {
    // Add auth token if available
    const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// Response interceptor
apiClient.interceptors.response.use(
  (response) => {
    return response
  },
  (error) => {
    if (error.response?.status === 401) {
      // Handle unauthorized - redirect to login
      if (typeof window !== 'undefined') {
        window.location.href = '/login'
      }
    }
    return Promise.reject(error)
  }
)

// API methods
export const api = {
  // Posts
  posts: {
    getAll: (params?: { cursor?: string; limit?: number }) =>
      apiClient.get('/posts', { params }),
    getById: (id: string) => apiClient.get(`/posts/${id}`),
    create: (data: any) => apiClient.post('/posts', data),
    update: (id: string, data: any) => apiClient.put(`/posts/${id}`, data),
    delete: (id: string) => apiClient.delete(`/posts/${id}`),
    like: (id: string) => apiClient.post(`/posts/${id}/like`),
    comment: (id: string, content: string) =>
      apiClient.post(`/posts/${id}/comment`, { content }),
  },

  // Users
  users: {
    search: (query: string) => apiClient.get('/users', { params: { q: query } }),
    getById: (id: string) => apiClient.get(`/users/${id}`),
    create: (data: any) => apiClient.post('/users', data),
    update: (id: string, data: any) => apiClient.put(`/users/${id}`, data),
    follow: (id: string) => apiClient.post(`/users/${id}/follow`),
  },

  // Auth
  auth: {
    login: (email: string, password: string) =>
      apiClient.post('/auth', { email, password }),
    logout: () => apiClient.delete('/auth'),
    me: () => apiClient.get('/auth'),
  },

  // Upload
  upload: {
    file: (file: File, type: 'image' | 'video') => {
      const formData = new FormData()
      formData.append('file', file)
      formData.append('type', type)
      return apiClient.post('/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
    },
    delete: (url: string) => apiClient.delete('/upload', { params: { url } }),
  },
}

export default apiClient