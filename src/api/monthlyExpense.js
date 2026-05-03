import request from '../utils/request'

export const getMonthlyExpenses = (shopId, params) =>
    request.get(`/api/shops/${shopId}/monthly-expenses`, { params })

export const getMonthlyExpenseByMonth = (shopId, month) =>
    request.get(`/api/shops/${shopId}/monthly-expenses/${month}`)

export const createMonthlyExpense = (shopId, data) =>
    request.post(`/api/shops/${shopId}/monthly-expenses`, data)

export const updateMonthlyExpense = (shopId, month, data) =>
    request.put(`/api/shops/${shopId}/monthly-expenses/${month}`, data)

export const deleteMonthlyExpense = (shopId, month) =>
    request.delete(`/api/shops/${shopId}/monthly-expenses/${month}`)

export const getMonthlyExpenseStats = (shopId, params) =>
    request.get(`/api/shops/${shopId}/monthly-expenses/stats`, { params })
