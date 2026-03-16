# 适时而食 - 餐饮店数据管理系统前端

## 项目简介

"适时而食"是一个面向中小型餐饮店的数据管理及分析 Web 应用。前端使用 Vue 3 + Vite + Element Plus + Tailwind CSS 构建，配合 Spring Boot 后端提供完整的餐饮经营数据管理能力。

## 功能特性

- 用户注册 / 登录（JWT 认证）
- 店铺创建与管理（信息修改、注销）
- 员工管理
- 商品管理
- 供应商管理
- 货物管理
- 采购管理（新增、批量录入、图片 AI 识别、Excel 导入/导出）
- 日销售管理（当日录入、历史补录、Excel 导入/导出）
- 月度支出管理（当月录入、历史补录、记录列表）
- 数据分析（短期 / 月度 / 年度，异步任务 + 轮询，支持离页等待）

## 技术栈

- **框架**: Vue 3 (Composition API)
- **构建工具**: Vite
- **UI 组件库**: Element Plus
- **CSS 框架**: Tailwind CSS v4
- **路由**: Vue Router
- **状态管理**: Pinia
- **HTTP 客户端**: Axios

## 快速开始

### 前置要求

- Node.js 20.19+ 或 22.12+
- npm

### 安装依赖

```bash
npm install
```

### 配置环境变量

复制 `.env.example` 为 `.env`，按需修改：

```bash
cp .env.example .env
```

### 启动开发服务器

```bash
npm run dev
```

访问 http://localhost:5173

### 构建生产版本

```bash
npm run build
```

## 项目结构

```
src/
├── api/              # 各模块 API 封装
│   ├── auth.js
│   ├── shop.js
│   ├── goods.js
│   ├── product.js
│   ├── supplier.js
│   ├── purchase.js       # 含 Excel 导入/导出
│   ├── dailySales.js     # 含 Excel 导入/导出
│   └── monthlyExpense.js
├── components/
│   └── common/           # 通用组件（Toast、MapPicker、AiLoading 等）
├── router/               # 路由配置
├── stores/               # Pinia 状态（auth）
├── utils/
│   ├── request.js        # Axios 实例 + 拦截器
│   ├── tokenValidator.js
│   └── validators.js
└── views/
    ├── auth/             # 登录、注册、添加店铺
    ├── shop/             # 创建店铺
    └── dashboard/        # 所有业务页面
```

## API 配置

后端地址在 `src/utils/request.js` 中配置：

```javascript
const request = axios.create({
    baseURL: 'http://localhost:8081',
    timeout: 10000,
})
```

## 认证

系统使用 JWT Bearer Token 认证，登录后 Token 自动附加到所有请求头：

```
Authorization: Bearer <token>
```

Token 过期时自动跳转登录页。

## 文档

- [API 文档](../API-Document.md)

## 许可证

MIT License
