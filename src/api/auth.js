import request from '../utils/request'

/**
 * 用户注册
 * @param {Object} data - 注册数据
 * @param {string} data.phone - 手机号
 * @param {string} data.password - 密码
 * @param {string} data.name - 姓名
 * @param {string} data.role - 角色
 * @param {boolean} data.isOwner - 是否店主
 * @returns {Promise}
 */
export function register(data) {
    return request({
        url: '/api/auth/register',
        method: 'post',
        data
    })
}

/**
 * 用户登录
 * @param {Object} data - 登录数据
 * @param {string} data.phone - 手机号
 * @param {string} data.password - 密码
 * @returns {Promise}
 */
export function login(data) {
    return request({
        url: '/api/auth/login',
        method: 'post',
        data
    })
}

/**
 * 获取当前用户信息
 * @returns {Promise}
 */
export function getProfile() {
    return request({
        url: '/api/auth/profile',
        method: 'get'
    })
}

/**
 * 用户登出
 * @returns {Promise}
 */
export function logout() {
    return request({
        url: '/api/auth/logout',
        method: 'post'
    })
}
