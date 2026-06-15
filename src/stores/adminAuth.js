import { defineStore } from 'pinia'
import { adminLogin } from '../api/admin'

export const useAdminAuthStore = defineStore('adminAuth', {
    state: () => ({
        token: localStorage.getItem('adminToken') || null,
        admin: JSON.parse(localStorage.getItem('admin') || 'null'),
    }),

    getters: {
        isAuthenticated: (state) => !!state.token,
        isSuperAdmin: (state) => state.admin?.adminLevel === 1,
        adminLevel: (state) => state.admin?.adminLevel,
    },

    actions: {
        async login(credentials) {
            try {
                const response = await adminLogin(credentials)
                const { token, admin } = response.data
                this.token = token
                this.admin = admin
                localStorage.setItem('adminToken', token)
                localStorage.setItem('admin', JSON.stringify(admin))
                return { success: true }
            } catch (error) {
                return { success: false, message: error.message }
            }
        },

        logout() {
            this.token = null
            this.admin = null
            localStorage.removeItem('adminToken')
            localStorage.removeItem('admin')
        },

        loadFromStorage() {
            const token = localStorage.getItem('adminToken')
            const admin = localStorage.getItem('admin')
            if (token && admin) {
                this.token = token
                this.admin = JSON.parse(admin)
            }
        },
    },
})
