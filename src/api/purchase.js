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

export const getLatestPrice = (shopId, goodId) =>
    request.get(`/api/shops/${shopId}/purchases/by-good/${goodId}/latest-price`)

export const deletePurchase = (shopId, id) =>
    request.delete(`/api/shops/${shopId}/purchases/${id}`)

// Excel 操作
export const downloadPurchaseTemplate = (shopId, yearMonth) => {
    const token = localStorage.getItem('token')
    const qs = yearMonth ? `?yearMonth=${yearMonth}` : ''
    return fetch(`http://localhost:8081/api/excel/purchase-template/${shopId}${qs}`, {
        headers: { Authorization: `Bearer ${token}` }
    })
}

export const importPurchaseExcel = (shopId, operatorId, file) => {
    const token = localStorage.getItem('token')
    const formData = new FormData()
    formData.append('file', file)
    return fetch(`http://localhost:8081/api/excel/purchase-import/${shopId}?operatorId=${operatorId}`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: formData
    }).then(r => r.json())
}
