import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import axios from 'axios'

const useAuthStore = create(
  persist(
    (set, get) => ({
      // 状态
      isAuthenticated: false,
      admin: null,
      token: null,
      
      // 登录
      login: async (credentials) => {
        try {
          const response = await axios.post('/api/admin/login', credentials)
          const { token, admin } = response.data.data
          
          // 设置axios默认header
          axios.defaults.headers.common['Authorization'] = `Bearer ${token}`
          
          set({
            isAuthenticated: true,
            admin,
            token
          })
          
          return { success: true }
        } catch (error) {
          const message = error.response?.data?.message || '登录失败'
          return { success: false, message }
        }
      },
      
      // 登出
      logout: () => {
        // 清除axios默认header
        delete axios.defaults.headers.common['Authorization']
        
        set({
          isAuthenticated: false,
          admin: null,
          token: null
        })
      },
      
      // 初始化
      initialize: () => {
        const { token } = get()
        if (token) {
          axios.defaults.headers.common['Authorization'] = `Bearer ${token}`
        }
      }
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({
        isAuthenticated: state.isAuthenticated,
        admin: state.admin,
        token: state.token
      })
    }
  )
)

// 初始化axios拦截器
axios.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      useAuthStore.getState().logout()
    }
    return Promise.reject(error)
  }
)

export { useAuthStore }