import { useAuthStore } from '../stores/auth'
import router from '../router'

/**
 * 解析JWT Token
 * @param {string} token - JWT Token
 * @returns {Object|null} 解析后的payload或null
 */
export function parseJWT(token) {
    try {
        if (!token) return null

        const parts = token.split('.')
        if (parts.length !== 3) return null

        const payload = parts[1]
        const decoded = atob(payload.replace(/-/g, '+').replace(/_/g, '/'))
        return JSON.parse(decoded)
    } catch (error) {
        console.error('Failed to parse JWT:', error)
        return null
    }
}

/**
 * 检查Token是否过期
 * @param {string} token - JWT Token
 * @returns {boolean} 是否过期
 */
export function isTokenExpired(token) {
    const payload = parseJWT(token)
    if (!payload || !payload.exp) return true

    // exp是秒级时间戳，需要转换为毫秒
    const expirationTime = payload.exp * 1000
    const currentTime = Date.now()

    // 如果Token在5分钟内过期，也认为已过期（提前刷新）
    const bufferTime = 5 * 60 * 1000 // 5分钟
    return currentTime >= (expirationTime - bufferTime)
}

/**
 * 验证Token有效性
 * @param {string} token - JWT Token
 * @returns {boolean} 是否有效
 */
export function validateToken(token) {
    if (!token) return false

    // 检查Token格式
    const parts = token.split('.')
    if (parts.length !== 3) return false

    // 检查Token是否过期
    if (isTokenExpired(token)) return false

    return true
}

/**
 * 自动检查并清理无效Token
 * @returns {boolean} Token是否有效
 */
export function autoValidateToken() {
    const authStore = useAuthStore()
    const token = authStore.token

    if (!token) return false

    if (!validateToken(token)) {
        console.warn('Token is invalid or expired, clearing local state...')
        // 直接清理本地状态，不发起API请求（Token已过期，API会返回401导致死循环）
        authStore.token = null
        authStore.user = null
        localStorage.removeItem('token')
        localStorage.removeItem('user')
        router.push('/login')
        return false
    }

    return true
}

/**
 * 获取Token剩余有效时间（毫秒）
 * @param {string} token - JWT Token
 * @returns {number} 剩余时间（毫秒），如果已过期返回0
 */
export function getTokenRemainingTime(token) {
    const payload = parseJWT(token)
    if (!payload || !payload.exp) return 0

    const expirationTime = payload.exp * 1000
    const currentTime = Date.now()
    const remaining = expirationTime - currentTime

    return remaining > 0 ? remaining : 0
}

/**
 * 格式化剩余时间
 * @param {number} milliseconds - 毫秒数
 * @returns {string} 格式化后的时间字符串
 */
export function formatRemainingTime(milliseconds) {
    if (milliseconds <= 0) return '已过期'

    const seconds = Math.floor(milliseconds / 1000)
    const minutes = Math.floor(seconds / 60)
    const hours = Math.floor(minutes / 60)
    const days = Math.floor(hours / 24)

    if (days > 0) return `${days}天`
    if (hours > 0) return `${hours}小时`
    if (minutes > 0) return `${minutes}分钟`
    return `${seconds}秒`
}
