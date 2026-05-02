import request from '../utils/request'

/**
 * 上传知识库文件
 * @param {FormData} formData - 包含 file、shopId、name、description
 * @returns {Promise}
 */
export function uploadKnowledgeBase(formData) {
    return request({
        url: '/api/knowledge-base/upload',
        method: 'post',
        data: formData,
        headers: { 'Content-Type': 'multipart/form-data' }
    })
}

/**
 * 获取店铺知识库列表
 * @param {number} shopId - 店铺ID
 * @returns {Promise}
 */
export function getKnowledgeBaseList(shopId) {
    return request({
        url: `/api/knowledge-base/shop/${shopId}`,
        method: 'get'
    })
}

/**
 * 获取知识库详情
 * @param {number} id - 知识库ID
 * @returns {Promise}
 */
export function getKnowledgeBaseDetail(id) {
    return request({
        url: `/api/knowledge-base/${id}`,
        method: 'get'
    })
}

/**
 * 删除知识库
 * @param {number} id - 知识库ID
 * @returns {Promise}
 */
export function deleteKnowledgeBase(id) {
    return request({
        url: `/api/knowledge-base/${id}`,
        method: 'delete'
    })
}

/**
 * 重新索引知识库
 * @param {number} id - 知识库ID
 * @returns {Promise}
 */
export function reindexKnowledgeBase(id) {
    return request({
        url: `/api/knowledge-base/${id}/reindex`,
        method: 'post'
    })
}

/**
 * 搜索知识库
 * @param {number} shopId - 店铺ID
 * @param {string} query - 搜索关键词
 * @param {number} topK - 返回结果数
 * @returns {Promise}
 */
export function searchKnowledge(shopId, query, topK = 5) {
    return request({
        url: '/api/knowledge-base/search',
        method: 'get',
        params: { shopId, query, topK }
    })
}

/**
 * 获取知识库文本片段
 * @param {number} id - 知识库ID
 * @returns {Promise}
 */
export function getKnowledgeBaseChunks(id) {
    return request({
        url: `/api/knowledge-base/${id}/chunks`,
        method: 'get'
    })
}
