import { defineStore } from 'pinia'
import { login as loginAPI, register as registerAPI, logout as logoutAPI } from '../api/auth'

export const useAuthStore = defineStore('auth', {
    state: () => ({
        token: localStorage.getItem('token') || null,
        user: JSON.parse(localStorage.getItem('user') || 'null'),
    }),

    getters: {
        isAuthenticated: (state) => !!state.token,
        isOwner: (state) => state.user?.isOwner || false,
        hasShop: (state) => !!state.user?.shopId,
    },

    actions: {
        /**
         * 用户登录
         */
        async login(credentials) {
            try {
                const response = await loginAPI(credentials)
                const { token, user } = response.data

                this.token = token
                this.user = user

                // 持久化到localStorage
                localStorage.setItem('token', token)
                localStorage.setItem('user', JSON.stringify(user))

                return { success: true }
            } catch (error) {
                return { success: false, message: error.message }
            }
        },

        /**
         * 用户注册
         */
        async register(userData) {
            try {
                const response = await registerAPI(userData)
                // 注册成功后不自动登录，返回成功信息
                return { success: true, data: response.data }
            } catch (error) {
                return { success: false, message: error.message }
            }
        },

        /**
         * 用户登出
         */
        async logout() {
            try {
                await logoutAPI()
            } catch (error) {
                console.error('Logout API error:', error)
            } finally {
                // 无论API调用是否成功，都清除本地状态
                this.token = null
                this.user = null
                localStorage.removeItem('token')
                localStorage.removeItem('user')
            }
        },

        /**
         * 从localStorage恢复认证状态
         */
        loadUserFromStorage() {
            const token = localStorage.getItem('token')
            const user = localStorage.getItem('user')

            if (token && user) {
                this.token = token
                this.user = JSON.parse(user)
            }
        },

        /**
         * 更新用户信息
         */
        updateUser(userData) {
            this.user = { ...this.user, ...userData }
            localStorage.setItem('user', JSON.stringify(this.user))
        },
    },
})
