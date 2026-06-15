import request from '../utils/request'

const adminRequest = (options) => {
    const token = localStorage.getItem('adminToken')
    return request({
        ...options,
        headers: {
            ...options.headers,
            Authorization: `Bearer ${token}`
        }
    })
}

export function adminLogin(data) {
    return request({ url: '/api/admin/auth/login', method: 'post', data })
}

export function getAdminStats() {
    return adminRequest({ url: '/api/admin/stats', method: 'get' })
}

export function getAdminShops() {
    return adminRequest({ url: '/api/admin/shops', method: 'get' })
}

export function getAdminUsers() {
    return adminRequest({ url: '/api/admin/users', method: 'get' })
}

export function getShopDailySales(shopId) {
    return adminRequest({ url: `/api/admin/shops/${shopId}/daily-sales`, method: 'get' })
}

export function getShopPurchases(shopId) {
    return adminRequest({ url: `/api/admin/shops/${shopId}/purchases`, method: 'get' })
}

export function getAdminList() {
    return adminRequest({ url: '/api/admin/admins', method: 'get' })
}

export function createAdmin(data) {
    return adminRequest({ url: '/api/admin/admins', method: 'post', data })
}

export function deleteAdmin(id) {
    return adminRequest({ url: `/api/admin/admins/${id}`, method: 'delete' })
}

export function getAiConfig() {
    return adminRequest({ url: '/api/admin/config/ai', method: 'get' })
}

export function updateAiConfig(data) {
    return adminRequest({ url: '/api/admin/config/ai', method: 'put', data })
}
