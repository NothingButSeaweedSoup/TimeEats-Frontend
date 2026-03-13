import request from '../utils/request'

/**
 * 创建产品
 * @param {number} shopId - 店铺ID
 * @param {Object} data - 产品数据
 * @param {string} data.name - 产品名称
 * @returns {Promise}
 */
export function createProduct(shopId, data) {
    return request({
        url: `/api/shops/${shopId}/products`,
        method: 'post',
        data
    })
}

/**
 * 获取店铺所有产品
 * @param {number} shopId - 店铺ID
 * @returns {Promise}
 */
export function getProductList(shopId) {
    return request({
        url: `/api/shops/${shopId}/products`,
        method: 'get'
    })
}

/**
 * 获取产品详情
 * @param {number} shopId - 店铺ID
 * @param {number} productId - 产品ID
 * @returns {Promise}
 */
export function getProductDetail(shopId, productId) {
    return request({
        url: `/api/shops/${shopId}/products/${productId}`,
        method: 'get'
    })
}

/**
 * 更新产品
 * @param {number} shopId - 店铺ID
 * @param {number} productId - 产品ID
 * @param {Object} data - 产品数据
 * @returns {Promise}
 */
export function updateProduct(shopId, productId, data) {
    return request({
        url: `/api/shops/${shopId}/products/${productId}`,
        method: 'put',
        data
    })
}

/**
 * 删除产品
 * @param {number} shopId - 店铺ID
 * @param {number} productId - 产品ID
 * @returns {Promise}
 */
export function deleteProduct(shopId, productId) {
    return request({
        url: `/api/shops/${shopId}/products/${productId}`,
        method: 'delete'
    })
}

/**
 * 搜索产品
 * @param {number} shopId - 店铺ID
 * @param {string} keyword - 搜索关键词
 * @returns {Promise}
 */
export function searchProducts(shopId, keyword) {
    return request({
        url: `/api/shops/${shopId}/products/search`,
        method: 'get',
        params: { keyword }
    })
}

/**
 * 创建产品规格
 * @param {number} productId - 产品ID
 * @param {Object} data - 规格数据
 * @returns {Promise}
 */
export function createProductSpec(productId, data) {
    return request({
        url: `/api/products/${productId}/specs`,
        method: 'post',
        data
    })
}

/**
 * 获取产品所有规格
 * @param {number} productId - 产品ID
 * @returns {Promise}
 */
export function getProductSpecs(productId) {
    return request({
        url: `/api/products/${productId}/specs`,
        method: 'get'
    })
}

/**
 * 获取规格详情
 * @param {number} productId - 产品ID
 * @param {number} specId - 规格ID
 * @returns {Promise}
 */
export function getSpecDetail(productId, specId) {
    return request({
        url: `/api/products/${productId}/specs/${specId}`,
        method: 'get'
    })
}

/**
 * 更新产品规格
 * @param {number} productId - 产品ID
 * @param {number} specId - 规格ID
 * @param {Object} data - 规格数据
 * @returns {Promise}
 */
export function updateProductSpec(productId, specId, data) {
    return request({
        url: `/api/products/${productId}/specs/${specId}`,
        method: 'put',
        data
    })
}

/**
 * 删除产品规格
 * @param {number} productId - 产品ID
 * @param {number} specId - 规格ID
 * @returns {Promise}
 */
export function deleteProductSpec(productId, specId) {
    return request({
        url: `/api/products/${productId}/specs/${specId}`,
        method: 'delete'
    })
}

/**
 * 获取价格历史记录
 * @param {number} productId - 产品ID
 * @param {number} specId - 规格ID
 * @returns {Promise}
 */
export function getPriceHistory(productId, specId) {
    return request({
        url: `/api/products/${productId}/specs/${specId}/price-history`,
        method: 'get'
    })
}
