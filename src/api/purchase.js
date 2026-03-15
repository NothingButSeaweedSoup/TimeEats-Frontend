import request from '../utils/request'

export const getPurchases = (shopId) =>
    request.get(`/api/shops/${shopId}/purchases`)

export const getPurchasesByDate = (shopId, start, end) =>
    request.get(`/api/shops/${shopId}/purchases/by-date`, { params: { start, end } })

export const getPurchasesByGood = (shopId, goodId) =>
    request.get(`/api/shops/${shopId}/purchases/by-good/${goodId}`)

export const createPurchase = (shopId, data) =>
    request.post(`/api/shops/${shopId}/purchases`, data)

export const createPurchaseBatch = (shopId, data) =>
    request.post(`/api/shops/${shopId}/purchases/batch`, data)

export const updatePurchase = (shopId, id, data) =>
    request.put(`/api/shops/${shopId}/purchases/${id}`, data)

export const deletePurchase = (shopId, id) =>
    request.delete(`/api/shops/${shopId}/purchases/${id}`)
