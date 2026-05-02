<template>
  <div class="dashboard-layout">

    <!-- 顶部栏 -->
    <header class="dashboard-header">
      <div class="flex items-center gap-3">
        <!-- 汉堡菜单按钮（Pad/手机可见） -->
        <button class="menu-toggle" @click="sidebarOpen = !sidebarOpen" aria-label="菜单">
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path v-if="!sidebarOpen" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16" />
            <path v-else stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
        <img src="/Logo_Cyan.png" alt="适时而食" class="logo-img" />
        <span class="shop-name">
          <span v-if="shopInfo">{{ shopInfo.shopName }}</span>
          <span v-else class="text-slate-400">加载中...</span>
        </span>
      </div>
      <div class="flex items-center gap-2 md:gap-3">
        <span class="user-name">{{ authStore.user?.name }}</span>
        <el-button size="small" @click="handleLogout" plain class="logout-btn">退出</el-button>
      </div>
    </header>

    <!-- 移动端侧边栏遮罩 -->
    <div v-if="sidebarOpen" class="sidebar-overlay" @click="sidebarOpen = false" />

    <div class="dashboard-body">
      <!-- 侧边栏 -->
      <aside :class="['dashboard-sidebar', sidebarOpen ? 'sidebar-open' : '']">
        <!-- 用户信息 -->
        <div class="sidebar-user">
          <div class="sidebar-avatar">
            <svg class="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
            </svg>
          </div>
          <div class="min-w-0">
            <p class="text-sm font-semibold text-slate-800 truncate">{{ authStore.user?.name }}</p>
            <p class="text-xs text-slate-500 truncate">{{ authStore.user?.role }}</p>
          </div>
        </div>

        <!-- 导航 -->
        <nav class="sidebar-nav">
          <!-- 主页 -->
          <button
            @click="handleHomeClick"
            :class="['nav-item', currentMenu === 'home' ? 'nav-item-active' : '']"
          >主页</button>

          <!-- 功能菜单 -->
          <div
            v-for="menu in menuItems"
            :key="menu.key"
            @mouseenter="hoveredMenu = menu.key"
            @mouseleave="hoveredMenu = null"
          >
            <button
              :class="['nav-item', (hoveredMenu === menu.key || selectedParentMenu === menu.key) ? 'nav-item-hover' : '']"
            >{{ menu.label }}</button>

            <div :class="['nav-children', (hoveredMenu === menu.key || selectedParentMenu === menu.key) ? 'nav-children-open' : '']">
              <button
                v-for="child in menu.children"
                :key="child.key"
                @click="handleMenuClick(child.key, child.route, menu.key)"
                :class="['nav-child-item', currentMenu === child.key ? 'nav-child-active' : '']"
              >{{ child.label }}</button>
            </div>
          </div>
        </nav>
      </aside>

      <!-- 主内容 -->
      <main class="dashboard-main">
        <router-view v-slot="{ Component }">
          <transition name="fade" mode="out-in">
            <component :is="Component" />
          </transition>
        </router-view>
      </main>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useAuthStore } from '../stores/auth'
import { getShopDetail } from '../api/shop'

const router = useRouter()
const route = useRoute()
const authStore = useAuthStore()

const currentMenu = ref('home')
const hoveredMenu = ref(null)
const selectedParentMenu = ref(null)
const shopInfo = ref(null)
const sidebarOpen = ref(false)

const menuItems = computed(() => {
  const items = []

  const shopChildren = [{ key: 'shop-info-view', label: '商铺信息', route: '/dashboard/shop-info' }]
  if (authStore.isOwner) {
    shopChildren.push(
      { key: 'shop-info-update', label: '商铺信息更新', route: '/dashboard/shop-info-update' },
      { key: 'employee-management', label: '商铺员工管理', route: '/dashboard/employee-management' },
      { key: 'shop-delete', label: '商铺注销', route: '/dashboard/shop-delete' }
    )
  }
  items.push({ key: 'shop-management', label: '商铺管理', children: shopChildren })

  const productChildren = []
  if (authStore.isOwner) productChildren.push({ key: 'add-product', label: '新增商品', route: '/dashboard/add-product' })
  productChildren.push({ key: 'product-list', label: '商品列表', route: '/dashboard/products' })
  items.push({ key: 'product-management', label: '商品管理', children: productChildren })

  items.push({
    key: 'procurement-strategy', label: '进货策略',
    children: [
      { key: 'suppliers', label: '供应商', route: '/dashboard/suppliers' },
      { key: 'goods-supply', label: '货物供应', route: '/dashboard/goods-supply' },
      { key: 'procurement-records', label: '进货情况', route: '/dashboard/procurement-records' }
    ]
  })

  items.push({
    key: 'daily-sales-management', label: '日销情况',
    children: [
      { key: 'daily-sales-record', label: '本日销售情况', route: '/dashboard/daily-sales-record' },
      { key: 'daily-sales-history', label: '历史日销售情况', route: '/dashboard/daily-sales-history' },
      { key: 'daily-sales-list', label: '销售记录', route: '/dashboard/daily-sales-list' }
    ]
  })

  items.push({
    key: 'monthly-expense', label: '月度支出',
    children: [
      { key: 'monthly-expense-record', label: '本月支出', route: '/dashboard/monthly-expense-record' },
      { key: 'monthly-expense-history', label: '历史月度支出', route: '/dashboard/monthly-expense-history' },
      { key: 'monthly-expense-list', label: '月度支出记录', route: '/dashboard/monthly-expense-list' }
    ]
  })

  items.push(
    { key: 'smart-data', label: '智能数据', children: [
      { key: 'data-analysis-main', label: '数据分析', route: '/dashboard/data-analysis' },
      { key: 'smart-assistant', label: '智能助手', route: '/dashboard/smart-assistant' },
      { key: 'data-visualization', label: '数据可视化', route: '/dashboard/data-visualization' },
      { key: 'breakeven-analysis', label: '盈亏平衡分析', route: '/dashboard/breakeven-analysis' },
      { key: 'knowledge-base', label: '知识库管理', route: '/dashboard/knowledge-base' }
    ]}
  )

  items.push({
    key: 'data-export', label: '数据导出', children: [
      { key: 'export-products', label: '商品数据', route: '/dashboard/export-products' },
      { key: 'export-suppliers', label: '供应商列表', route: '/dashboard/export-suppliers' },
      { key: 'export-goods', label: '货物列表', route: '/dashboard/export-goods' },
      { key: 'export-procurement', label: '进货记录', route: '/dashboard/export-procurement' },
      { key: 'export-daily-sales', label: '日销数据', route: '/dashboard/export-daily-sales' },
      { key: 'export-monthly', label: '月度数据', route: '/dashboard/export-monthly-expense' },
      { key: 'export-chart', label: '数据趋势图', route: '/dashboard/data-export-chart' }
    ]}
  )

  if (authStore.isOwner) {
    items.push({
      key: 'operation-log', label: '操作日志', children: [
        { key: 'operation-log-view', label: '操作记录', route: '/dashboard/operation-log' }
      ]
    })
  }

  items.push({
    key: 'account-management', label: '账号管理', children: [
      { key: 'account-profile', label: '修改信息', route: '/dashboard/account-profile' },
      { key: 'account-password', label: '修改密码', route: '/dashboard/account-password' },
      ...(authStore.isOwner ? [] : [{ key: 'account-leave-shop', label: '退出店铺', route: '/dashboard/account-leave-shop' }])
    ]}
  )

  return items
})

const handleHomeClick = () => {
  currentMenu.value = 'home'
  selectedParentMenu.value = null
  router.push('/dashboard')
}

const handleMenuClick = (key, routePath, parentKey) => {
  currentMenu.value = key
  selectedParentMenu.value = parentKey
  if (routePath) router.push(routePath)
}

const handleLogout = async () => {
  await authStore.logout()
  router.push('/login')
}

const loadShopInfo = async () => {
  if (!authStore.user?.shopId) return
  try {
    const result = await getShopDetail(authStore.user.shopId)
    if (result.code === 200) shopInfo.value = result.data
  } catch (e) { console.error(e) }
}

const updateMenuFromRoute = () => {
  const path = route.path
  if (path === '/dashboard') { currentMenu.value = 'home'; selectedParentMenu.value = null; return }
  for (const menu of menuItems.value) {
    for (const child of menu.children) {
      if (child.route === path) { currentMenu.value = child.key; selectedParentMenu.value = menu.key; return }
    }
  }
}

watch(() => route.path, (val) => { updateMenuFromRoute(); sidebarOpen.value = false })

onMounted(() => {
  if (!authStore.user?.shopId) {
    router.push(authStore.isOwner ? '/create-shop' : '/add-shop')
    return
  }
  loadShopInfo()
  updateMenuFromRoute()
})
</script>

<style scoped>
.dashboard-layout {
  min-height: 100vh;
  background: #f1f5f9;
  display: flex;
  flex-direction: column;
}

/* ====== Header ====== */
.dashboard-header {
  position: fixed;
  top: 0; left: 0; right: 0;
  height: 60px;
  background: white;
  border-bottom: 1px solid #e2e8f0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 1.5rem;
  z-index: 100;
  box-shadow: 0 1px 4px rgba(0,0,0,0.06);
}
.menu-toggle {
  display: none;
  background: none; border: none;
  padding: 4px; cursor: pointer;
  color: #475569; border-radius: 6px;
}
.menu-toggle:hover { background: #f1f5f9; }
.logo-img { width: 36px; height: 36px; }
.shop-name { font-size: 0.95rem; font-weight: 600; color: #1e293b; }
.user-name { font-size: 0.875rem; color: #64748b; }
.logout-btn { font-size: 0.8rem; }

/* ====== Body ====== */
.dashboard-body {
  display: flex;
  flex: 1;
  padding-top: 60px;
}

/* ====== Sidebar ====== */
.dashboard-sidebar {
  width: 220px;
  background: white;
  border-right: 1px solid #e2e8f0;
  position: fixed;
  top: 60px; left: 0; bottom: 0;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  z-index: 90;
  transition: transform 0.25s ease;
}
.sidebar-overlay {
  display: none;
}
.sidebar-user {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 1.25rem 1rem;
  border-bottom: 1px solid #f1f5f9;
}
.sidebar-avatar {
  width: 40px; height: 40px;
  background: linear-gradient(135deg, #0891b2, #06b6d4);
  border-radius: 50%;
  display: flex; align-items: center; justify-content: center;
  flex-shrink: 0;
}
.sidebar-nav {
  padding: 0.75rem 0.625rem;
  display: flex;
  flex-direction: column;
  gap: 2px;
  flex: 1;
  overflow-y: auto;
}

/* Nav items */
.nav-item {
  width: 100%;
  text-align: center;
  padding: 0.6rem 0.75rem;
  border-radius: 0.5rem;
  font-size: 0.875rem;
  font-weight: 500;
  color: #475569;
  transition: all 0.15s;
  cursor: pointer;
  border: none;
  background: transparent;
}
.nav-item:hover { background: #f8fafc; color: #0f172a; }
.nav-item-active {
  background: linear-gradient(135deg, #0891b2, #06b6d4) !important;
  color: white !important;
  box-shadow: 0 2px 8px rgba(6,182,212,0.3);
}
.nav-item-hover { background: #f0f9ff; color: #0891b2; }
.nav-children {
  overflow: hidden;
  max-height: 0;
  opacity: 0;
  transition: max-height 0.25s ease, opacity 0.2s ease, margin 0.2s;
}
.nav-children-open {
  max-height: 300px;
  opacity: 1;
  margin-top: 2px;
  margin-bottom: 2px;
}
.nav-child-item {
  width: 100%;
  text-align: center;
  padding: 0.45rem 0.75rem;
  border-radius: 0.375rem;
  font-size: 0.8rem;
  font-weight: 400;
  color: #64748b;
  background: #f8fafc;
  border: none;
  cursor: pointer;
  transition: all 0.15s;
  display: block;
  margin-bottom: 2px;
}
.nav-child-item:hover { background: #e0f2fe; color: #0891b2; }
.nav-child-active {
  background: linear-gradient(135deg, #0891b2, #06b6d4) !important;
  color: white !important;
  font-weight: 500;
  box-shadow: 0 2px 8px rgba(6,182,212,0.3);
}

/* ====== Main content ====== */
.dashboard-main {
  flex: 1;
  margin-left: 220px;
  min-height: calc(100vh - 60px);
  max-width: 100%;
}

.fade-enter-active, .fade-leave-active { transition: opacity 0.15s ease; }
.fade-enter-from, .fade-leave-to { opacity: 0; }

/* ====== Pad (≤1024px) ====== */
@media (max-width: 1024px) {
  .menu-toggle { display: flex; align-items: center; justify-content: center; }
  .user-name { display: none; }
  .logout-btn { font-size: 0.75rem; padding: 4px 10px; }
  .shop-name { font-size: 0.85rem; }
  .logo-img { width: 30px; height: 30px; }

  .dashboard-sidebar {
    transform: translateX(-100%);
    box-shadow: 4px 0 16px rgba(0,0,0,0.1);
  }
  .dashboard-sidebar.sidebar-open {
    transform: translateX(0);
  }
  .sidebar-overlay {
    display: block;
    position: fixed;
    inset: 0;
    background: rgba(0,0,0,0.35);
    z-index: 85;
    top: 60px;
  }
  .dashboard-main {
    margin-left: 0;
  }
}

/* ====== 手机 (≤640px) ====== */
@media (max-width: 640px) {
  .dashboard-header {
    padding: 0 0.75rem;
    height: 52px;
  }
  .dashboard-body { padding-top: 52px; }
  .dashboard-sidebar {
    width: 240px;
    top: 52px;
    font-size: 0.85rem;
  }
  .sidebar-overlay { top: 52px; }
  .shop-name { font-size: 0.8rem; }
  .logo-img { width: 26px; height: 26px; }
  .logout-btn { padding: 3px 8px; font-size: 0.7rem; }
  .dashboard-main { min-height: calc(100vh - 52px); }
}
</style>
