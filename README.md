# 适时而食 - 餐饮店数据管理系统前端

## 项目简介

"适时而食"是一个面向中小型餐饮店的数据管理及分析Web应用程序。本项目是前端部分，使用Vue 3 + Vite + Tailwind CSS构建。

## 功能特性

- 用户注册和登录
- 店铺管理
- 产品管理
- 供应商管理
- 货物管理
- 采购管理
- 日销售管理
- 月度支出管理
- 图片识别
- 数据分析

## 技术栈

- **框架**: Vue 3 (Composition API)
- **构建工具**: Vite
- **路由**: Vue Router
- **状态管理**: Pinia
- **HTTP客户端**: Axios
- **UI组件库**: 自定义组件（基于Tailwind CSS）
- **CSS框架**: Tailwind CSS v4
- **图标**: Heroicons

## 快速开始

### 前置要求

- Node.js 20.19+ 或 22.12+
- npm 或 yarn

### 安装依赖

```bash
npm install
```

### 启动开发服务器

```bash
npm run dev
```

访问 http://localhost:5173 查看应用。

### 构建生产版本

```bash
npm run build
```

### 预览生产版本

```bash
npm run preview
```

## 项目结构

```
src/
├── api/              # API接口封装
├── assets/           # 静态资源
├── components/       # 可复用组件
├── composables/      # 组合式函数
├── router/           # 路由配置
├── stores/           # Pinia状态管理
├── utils/            # 工具函数
├── views/            # 页面组件
├── App.vue
├── main.js
└── style.css
```

## API配置

后端API地址配置在 `src/utils/request.js` 中：

```javascript
const request = axios.create({
    baseURL: 'http://localhost:8081',
    timeout: 10000,
    headers: {
        'Content-Type': 'application/json'
    }
})
```

请根据实际情况修改 `baseURL`。

## 认证

系统使用JWT Bearer Token进行认证。除注册和登录接口外，所有接口都需要在请求头中携带Token：

```
Authorization: Bearer <your_jwt_token>
```

## 设计系统

### 颜色

- Primary: #2563EB (蓝色)
- Secondary: #3B82F6 (浅蓝色)
- CTA: #F97316 (橙色)
- Background: #F8FAFC (浅灰色)
- Text: #1E293B (深灰色)

### 字体

- Inter (Google Fonts)

## 后端CORS配置

如果遇到CORS问题，请参考 `backend-cors-configuration.md` 文件配置后端CORS。

## 文档

- [API文档](../API-Document.md)
- [后端CORS配置指引](../backend-cors-configuration.md)
- [需求文档](../.kiro/specs/restaurant-management-frontend/requirements.md)
- [设计文档](../.kiro/specs/restaurant-management-frontend/design.md)
- [实现计划](../.kiro/specs/restaurant-management-frontend/tasks.md)
- [实现总结](./IMPLEMENTATION_SUMMARY.md)

## 开发

### 代码规范

- 使用ESLint进行代码检查
- 使用Prettier进行代码格式化

### 测试

- 单元测试: 使用Vitest
- E2E测试: 使用Playwright

## 贡献

欢迎提交Issue和Pull Request。

## 许可证

MIT License

## 联系方式

如有问题，请联系开发团队。