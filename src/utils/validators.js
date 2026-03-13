/**
 * 验证手机号格式
 * @param {string} phone - 手机号
 * @returns {boolean} 是否有效
 */
export function validatePhone(phone) {
    if (!phone || typeof phone !== 'string') return false
    const phoneRegex = /^1\d{10}$/
    return phoneRegex.test(phone)
}

/**
 * 验证密码长度
 * @param {string} password - 密码
 * @returns {boolean} 是否有效
 */
export function validatePassword(password) {
    if (!password || typeof password !== 'string') return false
    return password.length >= 6 && password.length <= 20
}

/**
 * 验证必填字段
 * @param {any} value - 字段值
 * @returns {boolean} 是否有效
 */
export function validateRequired(value) {
    if (value === null || value === undefined) return false
    if (typeof value === 'string') return value.trim().length > 0
    return true
}

/**
 * 获取手机号验证错误信息
 * @param {string} phone - 手机号
 * @returns {string} 错误信息
 */
export function getPhoneError(phone) {
    if (!validateRequired(phone)) return '请输入手机号'
    if (!validatePhone(phone)) return '请输入正确的11位手机号'
    return ''
}

/**
 * 获取密码验证错误信息
 * @param {string} password - 密码
 * @returns {string} 错误信息
 */
export function getPasswordError(password) {
    if (!validateRequired(password)) return '请输入密码'
    if (!validatePassword(password)) return '密码长度应为6-20位'
    return ''
}

/**
 * 获取必填字段验证错误信息
 * @param {any} value - 字段值
 * @param {string} fieldName - 字段名称
 * @returns {string} 错误信息
 */
export function getRequiredError(value, fieldName = '此字段') {
    if (!validateRequired(value)) return `${fieldName}不能为空`
    return ''
}
