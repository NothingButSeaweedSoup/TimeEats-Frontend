import axios from 'axios'
import { useAuthStore } from '../stores/auth'
import router from '../router'

// 创建axios实例
const request = axios.create({
    baseURL: 'http://localhost:8081',
    timeout: 10000,
    headers: {
        'Content-Type': 'application/json'
    },
    withCredentials: false, // 根据后端CORS配置决定
    xsrfCookieName: 'XSRF-TOKEN',
    xsrfHeaderName: 'X-XSRF-TOKEN',
})

// 请求拦截器
request.interceptors.request.use(
    (config) => {
        // 如果调用方已设置 Authorization（如管理员请求），不覆盖
        if (!config.headers.Authorization) {
            const authStore = useAuthStore()
            if (authStore.token) {
                config.headers.Authorization = `Bearer ${authStore.token}`
            }
        }
        return config
    },
    (error) => {
        return Promise.reject(error)
    }
)

// 响应拦截器
request.interceptors.response.use(
    (response) => {
        const res = response.data

        // 如果返回的状态码不是200，则认为是错误
        if (res.code !== 200) {
            return Promise.reject(new Error(res.message || '请求失败'))
        }

        return res
    },
    (error) => {
        const authStore = useAuthStore()

        // 处理HTTP错误
        if (error.response) {
            const status = error.response.status
            const message = error.response.data?.message || error.message

            switch (status) {
                case 401:
                    // Token过期或无效，清除本地状态并跳转到登录页
                    // 不调用 authStore.logout() 避免触发API请求造成死循环
                    if (authStore.token) {
                        authStore.token = null
                        authStore.user = null
                        localStorage.removeItem('token')
                        localStorage.removeItem('user')
                    }
                    router.push('/login')
                    return Promise.reject(new Error('登录已过期，请重新登录'))

                case 403:
                    return Promise.reject(new Error('您没有权限执行此操作'))

                case 404:
                    return Promise.reject(new Error('请求的资源不存在'))

                case 409:
                    return Promise.reject(new Error(message || '数据冲突'))

                case 500:
                    return Promise.reject(new Error(message || '服务器错误，请稍后重试'))

                default:
                    return Promise.reject(new Error(message || '请求失败'))
            }
        } else if (error.code === 'ECONNABORTED') {
            return Promise.reject(new Error('请求超时，请检查网络连接'))
        } else if (error.message === 'Network Error') {
            return Promise.reject(new Error('网络连接失败，请检查网络设置'))
        }

        return Promise.reject(error)
    }
)

export default request
