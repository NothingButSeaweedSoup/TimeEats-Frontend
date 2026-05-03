import request from '../utils/request'

/**
 * 创建店铺（address 后端自动生成，经纬度通过 PUT /api/shops/{id}/location 单独设置）
 * @param {Object} data - 店铺数据
 * @param {string} data.shopName - 店铺名称
 * @param {string} data.contactPerson - 联系人
 * @param {string} data.province - 省份
 * @param {string} data.city - 城市
 * @param {string} data.district - 区域
 * @param {string} data.detailAddress - 详细地址
 * @returns {Promise}
 */
export function createShop(data) {
    return request({
        url: '/api/shops',
        method: 'post',
        data
    })
}

/**
 * 获取店铺列表
 * @returns {Promise}
 */
export function getShopList() {
    return request({
        url: '/api/shops',
        method: 'get'
    })
}

/**
 * 获取店铺详情
 * @param {number} shopId - 店铺ID
 * @returns {Promise}
 */
export function getShopDetail(shopId) {
    return request({
        url: `/api/shops/${shopId}/detail`,
        method: 'get'
    })
}

/**
 * 更新店铺信息
 * @param {number} shopId - 店铺ID
 * @param {Object} data - 店铺数据
 * @returns {Promise}
 */
export function updateShop(shopId, data) {
    return request({
        url: `/api/shops/${shopId}`,
        method: 'put',
        data: {
            shopName: data.shopName,
            contactPerson: data.contactPerson,
            province: data.province,
            city: data.city,
            district: data.district,
            detailAddress: data.detailAddress
        }
    }).then(async (result) => {
        // 如果有经纬度，再更新位置
        if (data.longitude && data.latitude) {
            await request({
                url: `/api/shops/${shopId}/location`,
                method: 'put',
                data: {
                    longitude: data.longitude,
                    latitude: data.latitude
                }
            })
        }
        return result
    })
}

/**
 * 更新用户所属商铺（员工加入商铺）
 * @param {number} shopId - 店铺ID
 * @param {string} shopPhone - 店铺联系电话
 * @returns {Promise}
 */
export function updateUserShop(shopId, shopPhone) {
    return request({
        url: '/api/auth/join-shop',
        method: 'post',
        data: { shopId, shopPhone }
    })
}

/**
 * 获取店铺所有员工
 * @param {number} shopId - 店铺ID
 * @returns {Promise}
 */
export function getShopEmployees(shopId) {
    return request({
        url: `/api/shops/${shopId}/employees`,
        method: 'get'
    })
}

/**
 * 删除店铺
 * @param {number} shopId - 店铺ID
 * @returns {Promise}
 */
export function deleteShop(shopId) {
    return request({
        url: `/api/shops/${shopId}`,
        method: 'delete'
    })
}
