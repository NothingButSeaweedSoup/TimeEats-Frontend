import request from '../utils/request'

export const getDailySales = (shopId, params) =>
    request.get(`/api/shops/${shopId}/daily-sales`, { params })

export const getDailySalesByDate = (shopId, date) =>
    request.get(`/api/shops/${shopId}/daily-sales/${date}`)

export const createDailySales = (shopId, data) =>
    request.post(`/api/shops/${shopId}/daily-sales`, data)

export const updateDailySales = (shopId, date, data) =>
    request.put(`/api/shops/${shopId}/daily-sales/${date}`, data)

export const deleteDailySales = (shopId, date) =>
    request.delete(`/api/shops/${shopId}/daily-sales/${date}`)

export const getDailySalesStats = (shopId, params) =>
    request.get(`/api/shops/${shopId}/daily-sales/stats`, { params })
