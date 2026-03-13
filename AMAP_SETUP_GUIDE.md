# 高德地图API配置指南

## 1. 申请高德地图API密钥

### 步骤1：注册高德开放平台账号

访问 [高德开放平台](https://console.amap.com/) 并注册账号。

### 步骤2：创建应用

1. 登录后进入控制台
2. 点击"应用管理" → "我的应用"
3. 点击"创建新应用"
4. 填写应用信息：
   - 应用名称：适时而食餐饮管理系统
   - 应用类型：Web端（JS API）

### 步骤3：添加Key

1. 在应用列表中找到刚创建的应用
2. 点击"添加Key"
3. 填写Key信息：
   - Key名称：Web端Key
   - 服务平台：Web端（JS API）
   - 提交

### 步骤4：获取Key和安全密钥

创建成功后，你会得到：
- **Key（必需）**：用于API调用
- **安全密钥（必需）**：用于增强安全性

**重要：** 高德地图JS API 2.0要求必须配置安全密钥（securityJsCode），否则会报错 `INVALID_USER_SCODE`。

获取安全密钥的步骤：
1. 在应用管理页面，找到你的Key
2. 点击"设置"或"安全密钥"
3. 如果没有安全密钥，点击"申请"
4. 复制生成的安全密钥（securityJsCode）

## 2. 配置项目

### 步骤1：复制环境变量文件

```bash
cd restaurant-frontend
copy .env.example .env
```

### 步骤2：编辑.env文件

打开 `.env` 文件，填入你的API密钥：

```env
# 高德地图API配置
VITE_AMAP_KEY=你的高德地图Key
VITE_AMAP_SECRET=你的安全密钥（必需）
```

示例：
```env
VITE_AMAP_KEY=a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6
VITE_AMAP_SECRET=q1w2e3r4t5y6u7i8o9p0a1s2d3f4g5h6
```

**注意：** 
- `VITE_AMAP_SECRET` 是必需的，不配置会导致 `INVALID_USER_SCODE` 错误
- 安全密钥在高德控制台的"应用管理" → "Key设置" → "安全密钥"中获取

### 步骤3：重启开发服务器

修改 `.env` 文件后，需要重启开发服务器才能生效：

```bash
# 停止当前服务器（Ctrl+C）
# 重新启动
npm run dev
```

## 3. 功能说明

### MapPicker组件

位置：`src/components/common/MapPicker.vue`

功能：
- 地图展示和交互
- 点击地图选择位置
- 拖拽标记调整位置
- 搜索地址定位
- 自动获取地址信息（逆地理编码）
- 返回经纬度坐标

使用示例：
```vue
<template>
  <MapPicker
    v-model="location"
    @addressChange="handleAddressChange"
  />
</template>

<script setup>
import { ref } from 'vue'
import MapPicker from '@/components/common/MapPicker.vue'

const location = ref({ lng: 116.397428, lat: 39.90923 })

const handleAddressChange = ({ address, location }) => {
  console.log('地址:', address)
  console.log('经纬度:', location)
}
</script>
```

### CreateShop页面集成

位置：`src/views/shop/CreateShop.vue`

布局：
- 左侧：商铺信息表单
- 右侧：地图选择器

流程：
1. 用户在地图上选择店铺位置
2. 系统自动解析地址信息（省、市、区、详细地址）
3. 自动填充到表单中
4. 用户可以手动调整地址信息
5. 提交时包含经纬度坐标

## 4. API使用说明

### 使用的高德地图API

1. **JS API 2.0**
   - 地图展示
   - 标记（Marker）
   - 地图事件

2. **地理编码插件（Geocoder）**
   - 逆地理编码：经纬度 → 地址

3. **输入提示插件（AutoComplete）**
   - 地址搜索建议

4. **地点搜索插件（PlaceSearch）**
   - 地点搜索和定位

### 配额说明

高德地图免费版配额：
- 个人开发者：每日30万次调用
- 企业开发者：每日100万次调用

对于中小型餐饮管理系统，免费配额完全够用。

## 5. 常见问题

### Q1: 地图无法显示

**原因**：
- API Key未配置或配置错误
- .env文件修改后未重启服务器
- 网络问题

**解决方法**：
1. 检查 `.env` 文件中的 `VITE_AMAP_KEY` 是否正确
2. 重启开发服务器
3. 打开浏览器控制台查看错误信息

### Q2: 地址解析不准确

**原因**：
- 地址解析算法较简单
- 特殊地址格式

**解决方法**：
- 用户可以手动修改自动填充的地址信息
- 优化 `parseAddress` 函数的解析逻辑

### Q3: 搜索功能不工作

**原因**：
- 插件未正确加载
- API Key权限不足

**解决方法**：
1. 检查控制台是否有插件加载错误
2. 确认API Key已启用所需服务
3. 检查高德控制台的服务配置

## 6. 安全建议

### 开发环境

- `.env` 文件已添加到 `.gitignore`，不会提交到版本控制
- 使用 `.env.example` 作为配置模板

### 生产环境

1. **使用环境变量**
   - 在服务器上设置环境变量
   - 不要在代码中硬编码API密钥

2. **启用安全密钥**
   - 在高德控制台配置安全密钥
   - 限制API调用来源（域名白名单）

3. **监控使用量**
   - 定期检查API调用量
   - 设置用量告警

## 7. 后续优化建议

1. **地址解析优化**
   - 使用高德地图返回的结构化地址数据
   - 减少手动解析逻辑

2. **用户体验优化**
   - 添加定位到当前位置功能
   - 地图加载状态提示
   - 地址选择历史记录

3. **性能优化**
   - 地图懒加载
   - 减少不必要的API调用
   - 缓存地址解析结果

4. **功能扩展**
   - 周边搜索（附近的餐饮店）
   - 路线规划
   - 商圈分析
