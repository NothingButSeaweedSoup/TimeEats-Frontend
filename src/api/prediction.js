import request from '../utils/request'

const adminRequest = (options) => {
  const token = localStorage.getItem('adminToken')
  return request({
    ...options,
    headers: { ...options.headers, Authorization: `Bearer ${token}` }
  })
}

export function predictSingle(shopId, data) {
  return request({ url: `/api/shops/${shopId}/prediction/single`, method: 'post', data })
}

export function predictBatch(shopId, data) {
  return request({ url: `/api/shops/${shopId}/prediction/batch`, method: 'post', data })
}

export function getPredictionHistory(shopId, params) {
  return request({ url: `/api/shops/${shopId}/prediction/history`, method: 'get', params })
}

export function recordActual(shopId, data) {
  return request({ url: `/api/shops/${shopId}/prediction/actual`, method: 'post', data })
}

export function getAdminConfidence() {
  return adminRequest({ url: '/api/admin/prediction/confidence', method: 'get' })
}

export function getAdminComparisons(params) {
  return adminRequest({ url: '/api/admin/prediction/comparisons', method: 'get', params })
}

export function triggerRetrain() {
  return adminRequest({ url: '/api/admin/prediction/retrain', method: 'post' })
}
