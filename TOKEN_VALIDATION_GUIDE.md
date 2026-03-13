# Token自动验证功能说明

## 功能概述

系统已集成自动Token验证功能，确保用户的登录状态始终有效。当Token过期或无效时，系统会自动清理并退出登录。

## 实现方式

### 1. Token验证工具 (`src/utils/tokenValidator.js`)

提供以下核心功能：

- **parseJWT()** - 解析JWT Token
- **isTokenExpired()** - 检查Token是否过期（提前5分钟判定为过期）
- **validateToken()** - 验证Token格式和有效性
- **autoValidateToken()** - 自动检查并清理无效Token
- **getTokenRemainingTime()** - 获取Token剩余有效时间
- **formatRemainingTime()** - 格式化剩余时间显示

### 2. 路由守卫集成 (`src/router/index.js`)

每次路由切换时自动验证Token：

```javascript
// 在路由守卫中
if (authStore.isAuthenticated) {
    const isValid = autoValidateToken()
    if (!isValid) {
        // Token已失效，自动logout并跳转到登录页
        return
    }
}
```

### 3. 定期检查 (`src/App.vue`)

应用启动后每60秒自动检查一次Token有效性：

```javascript
// 每分钟检查一次
setInterval(() => {
    if (authStore.isAuthenticated) {
        autoValidateToken()
    }
}, 60 * 1000)
```

### 4. API响应拦截 (`src/utils/request.js`)

当API返回401错误时自动logout：

```javascript
// 响应拦截器
if (error.response?.status === 401) {
    authStore.logout()
    router.push('/login')
}
```

## 工作流程

1. **用户登录** → Token存储到localStorage
2. **路由切换** → 自动验证Token有效性
3. **定期检查** → 每60秒检查一次Token
4. **API请求** → 401错误时自动logout
5. **Token失效** → 自动清理并跳转登录页

## Token过期策略

- JWT Token的过期时间由后端设置（exp字段）
- 前端提前5分钟判定Token为过期，避免请求时才发现过期
- Token过期后自动清理localStorage中的token和user信息

## 测试方法

### 方法1：修改localStorage中的Token

```javascript
// 在浏览器控制台执行
localStorage.setItem('token', 'invalid.token.here')
// 然后切换路由或等待60秒，系统会自动logout
```

### 方法2：等待Token自然过期

如果后端Token有效期较短（如30分钟），可以登录后等待过期时间，系统会自动检测并logout。

### 方法3：手动触发验证

```javascript
// 在浏览器控制台执行
import { autoValidateToken } from './utils/tokenValidator'
autoValidateToken()
```

## 注意事项

1. Token验证在以下情况触发：
   - 每次路由切换
   - 每60秒定期检查
   - API返回401错误

2. Token失效后的行为：
   - 清除localStorage中的认证信息
   - 调用authStore.logout()
   - 自动跳转到登录页
   - 控制台输出警告信息

3. 用户体验优化：
   - 创建/加入商铺页面提供"退出账号"按钮
   - Token失效时自动处理，无需用户手动操作
   - 提前5分钟判定过期，避免请求失败

## 相关文件

- `src/utils/tokenValidator.js` - Token验证工具
- `src/router/index.js` - 路由守卫集成
- `src/App.vue` - 定期检查逻辑
- `src/utils/request.js` - API拦截器
- `src/stores/auth.js` - 认证状态管理
