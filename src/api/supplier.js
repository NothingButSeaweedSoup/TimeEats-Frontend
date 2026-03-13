import request from '../utils/request'

/**
 * 获取店铺所有供应商
 */
export const getSuppliers = (shopId) => {
    return request({
        url: `/api/shops/${shopId}/suppliers`,
        method: 'get'
    })
}

/**
 * 获取供应商详情
 */
export const getSupplierDetail = (shopId, supplierId) => {
    return request({
        url: `/api/shops/${shopId}/suppliers/${supplierId}`,
        method: 'get'
    })
}

/**
 * 创建供应商
 */
export const createSupplier = (shopId, data) => {
    return request({
        url: `/api/shops/${shopId}/suppliers`,
        method: 'post',
        data
    })
}

/**
 * 更新供应商
 */
export const updateSupplier = (shopId, supplierId, data) => {
    return request({
        url: `/api/shops/${shopId}/suppliers/${supplierId}`,
        method: 'put',
        data
    })
}

/**
 * 删除供应商
 */
export const deleteSupplier = (shopId, supplierId) => {
    return request({
        url: `/api/shops/${shopId}/suppliers/${supplierId}`,
        method: 'delete'
    })
}

/**
 * 搜索供应商
 */
export const searchSuppliers = (shopId, name) => {
    return request({
        url: `/api/shops/${shopId}/suppliers/search`,
        method: 'get',
        params: { name }
    })
}
