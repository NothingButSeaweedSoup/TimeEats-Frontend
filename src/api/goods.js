import request from '../utils/request'

/**
 * 获取店铺所有货物
 */
export const getGoods = (shopId) => {
    return request({
        url: `/api/shops/${shopId}/goods`,
        method: 'get'
    })
}

/**
 * 获取货物详情
 */
export const getGoodDetail = (shopId, goodId) => {
    return request({
        url: `/api/shops/${shopId}/goods/${goodId}`,
        method: 'get'
    })
}

/**
 * 创建货物
 */
export const createGood = (shopId, data) => {
    return request({
        url: `/api/shops/${shopId}/goods`,
        method: 'post',
        data
    })
}

/**
 * 更新货物
 */
export const updateGood = (shopId, goodId, data) => {
    return request({
        url: `/api/shops/${shopId}/goods/${goodId}`,
        method: 'put',
        data
    })
}

/**
 * 删除货物
 */
export const deleteGood = (shopId, goodId) => {
    return request({
        url: `/api/shops/${shopId}/goods/${goodId}`,
        method: 'delete'
    })
}

/**
 * 按供应商查询货物
 */
export const getGoodsBySupplier = (shopId, supplierId) => {
    return request({
        url: `/api/shops/${shopId}/goods/by-supplier/${supplierId}`,
        method: 'get'
    })
}

/**
 * 搜索货物
 */
export const searchGoods = (shopId, name) => {
    return request({
        url: `/api/shops/${shopId}/goods/search`,
        method: 'get',
        params: { name }
    })
}
