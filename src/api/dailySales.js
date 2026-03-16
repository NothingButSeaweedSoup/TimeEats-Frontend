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

// Excel 操作
export const downloadDailySalesTemplate = (shopId, yearMonth) => {
    const token = localStorage.getItem('token')
    const qs = yearMonth ? `?yearMonth=${yearMonth}` : ''
    return fetch(`http://localhost:8081/api/excel/daily-sales-template/${shopId}${qs}`, {
        headers: { Authorization: `Bearer ${token}` }
    })
}

export const importDailySalesExcel = (shopId, recorderId, file) => {
    const token = localStorage.getItem('token')
    const formData = new FormData()
    formData.append('file', file)
    return fetch(`http://localhost:8081/api/excel/daily-sales-import/${shopId}?recorderId=${recorderId}`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: formData
    }).then(r => r.json())
}
