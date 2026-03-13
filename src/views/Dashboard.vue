<template>
  <div class="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 flex flex-col">
    <!-- 固定顶部栏 -->
    <header class="fixed top-0 left-0 right-0 bg-white/80 backdrop-blur-sm border-b border-slate-200 px-6 py-4 shadow-sm z-50">
      <div class="flex justify-between items-center">
        <div class="flex items-center space-x-4">
          <img src="/Logo_Cyan.png" alt="适时而食" class="w-10 h-10" />
          <div class="text-slate-700 font-semibold">
            <span v-if="shopInfo">店铺：{{ shopInfo.shopName }}</span>
            <span v-else class="text-slate-400">加载中...</span>
          </div>
        </div>
        <div class="flex items-center space-x-4">
          <span class="text-sm text-slate-600">{{ authStore.user?.name }}</span>
          <button
            @click="handleLogout"
            class="text-sm text-slate-600 hover:text-red-600 transition-colors px-4 py-2 rounded-lg hover:bg-red-50 font-medium border border-slate-300 hover:border-red-300"
          >
            退出账号
          </button>
        </div>
      </div>
    </header>

    <!-- 主体内容区域（添加顶部padding以避免被固定头部遮挡） -->
    <div class="flex flex-1 pt-20">
      <!-- 左侧边栏 -->
      <aside class="w-64 bg-white shadow-xl flex-shrink-0 border-r border-slate-200 fixed left-0 top-20 bottom-0 overflow-y-auto">
        <!-- 用户信息 -->
        <div class="p-6 border-b border-slate-100">
          <div class="flex items-center space-x-3">
            <div class="w-12 h-12 bg-gradient-to-br from-cyan-500 to-teal-600 rounded-full flex items-center justify-center">
              <svg class="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
            </div>
            <div class="flex-1 min-w-0">
              <p class="text-sm font-semibold text-slate-800 truncate">{{ authStore.user?.name }}</p>
              <p class="text-xs text-slate-500 truncate">{{ authStore.user?.role }}</p>
            </div>
          </div>
        </div>

        <!-- 导航菜单 -->
        <nav class="p-4">
          <div class="space-y-1">
            <!-- 主页 -->
            <div>
              <button
                @click="handleHomeClick"
                :class="[
                  'w-full text-left px-4 py-3 rounded-lg transition-all duration-200 font-medium',
                  currentMenu === 'home' 
                    ? 'bg-gradient-to-r from-cyan-600 to-teal-600 text-white shadow-lg shadow-cyan-500/30' 
                    : 'text-slate-700 hover:bg-slate-100'
                ]"
              >
                主页
              </button>
            </div>

            <!-- 功能菜单（悬停展开，选择后保持） -->
            <div
              v-for="menu in menuItems"
              :key="menu.key"
              @mouseenter="hoveredMenu = menu.key"
              @mouseleave="hoveredMenu = null"
              class="overflow-hidden"
            >
              <button
                :class="[
                  'w-full text-left px-4 py-3 rounded-lg transition-all duration-200 font-medium',
                  hoveredMenu === menu.key || selectedParentMenu === menu.key
                    ? 'bg-cyan-50 text-cyan-700' 
                    : 'text-slate-700 hover:bg-slate-100'
                ]"
              >
                {{ menu.label }}
              </button>
              
              <!-- 下拉子菜单（悬停展开或选中时保持展开） -->
              <div
                :class="[
                  'ml-4 overflow-hidden transition-all duration-300 ease-in-out',
                  (hoveredMenu === menu.key || selectedParentMenu === menu.key) ? 'max-h-40 opacity-100 mt-1' : 'max-h-0 opacity-0'
                ]"
              >
                <div class="py-1 space-y-1">
                  <button
                    v-for="child in menu.children"
                    :key="child.key"
                    @click="handleMenuClick(child.key, child.route, menu.key)"
                    :class="[
                      'w-full text-left px-4 py-2 text-sm transition-all duration-200 rounded-lg font-medium',
                      currentMenu === child.key
                        ? 'bg-gradient-to-r from-cyan-600 to-teal-600 text-white shadow-lg shadow-cyan-500/30'
                        : 'text-slate-600 hover:text-cyan-700 hover:bg-cyan-50'
                    ]"
                  >
                    {{ child.label }}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </nav>
      </aside>

      <!-- 主内容区 -->
      <div class="flex-1 ml-64">
        <!-- 内容区域 - 使用router-view显示子路由 -->
        <router-view v-slot="{ Component }">
          <transition name="fade" mode="out-in">
            <component :is="Component" />
          </transition>
        </router-view>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, computed, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useAuthStore } from '../stores/auth'
import { getShopDetail } from '../api/shop'

const router = useRouter()
const route = useRoute()
const authStore = useAuthStore()

const currentMenu = ref('home')
const hoveredMenu = ref(null) // 鼠标悬停的菜单
const selectedParentMenu = ref(null) // 选中的父菜单（保持展开）
const shopInfo = ref(null)

// 菜单项配置（根据用户角色动态生成）
const menuItems = computed(() => {
  const items = []
  
  // 商铺管理
  const shopManagementChildren = [
    { key: 'shop-info-view', label: '商铺信息', route: '/dashboard/shop-info' }
  ]
  
  // 店主可以看到更多功能
  if (authStore.isOwner) {
    shopManagementChildren.push(
      { key: 'shop-info-update', label: '商铺信息更新', route: '/dashboard/shop-info-update' },
      { key: 'employee-management', label: '商铺员工管理', route: '/dashboard/employee-management' },
      { key: 'shop-delete', label: '商铺注销', route: '/dashboard/shop-delete' }
    )
  }
  
  items.push({
    key: 'shop-management',
    label: '商铺管理',
    children: shopManagementChildren
  })
  
  // 商品管理
  const productChildren = []
  
  // 店主可以新增商品
  if (authStore.isOwner) {
    productChildren.push({ key: 'add-product', label: '新增商品', route: '/dashboard/add-product' })
  }
  
  // 所有用户都可以查看商品列表
  productChildren.push({ key: 'product-list', label: '商品列表', route: '/dashboard/products' })
  
  items.push({
    key: 'product-management',
    label: '商品管理',
    children: productChildren
  })
  
  // 进货策略（所有用户可见）
  items.push({
    key: 'procurement-strategy',
    label: '进货策略',
    children: [
      { key: 'suppliers', label: '供应商', route: '/dashboard/suppliers' },
      { key: 'goods-supply', label: '货物供应', route: '/dashboard/goods-supply' },
      { key: 'procurement-records', label: '进货情况', route: '/dashboard/procurement-records' }
    ]
  })
  
  // 其他功能菜单
  items.push(
    {
      key: 'function2',
      label: '功能2',
      children: [
        { key: 'func2-1', label: '子功能2-1' },
        { key: 'func2-2', label: '子功能2-2' }
      ]
    },
    {
      key: 'function3',
      label: '功能3',
      children: [
        { key: 'func3-1', label: '子功能3-1' },
        { key: 'func3-2', label: '子功能3-2' }
      ]
    },
    {
      key: 'function4',
      label: '功能4',
      children: [
        { key: 'func4-1', label: '子功能4-1' },
        { key: 'func4-2', label: '子功能4-2' }
      ]
    }
  )
  
  return items
})

// 处理主页点击
const handleHomeClick = () => {
  currentMenu.value = 'home'
  selectedParentMenu.value = null // 清除选中的父菜单，所有菜单缩回
  router.push('/dashboard')
}

// 处理菜单点击
const handleMenuClick = (key, route, parentKey) => {
  currentMenu.value = key
  selectedParentMenu.value = parentKey // 记住选中的父菜单，保持展开
  
  if (route) {
    router.push(route)
  }
}

// 处理登出
const handleLogout = async () => {
  await authStore.logout()
  router.push('/login')
}

// 加载店铺信息
const loadShopInfo = async () => {
  if (!authStore.user?.shopId) {
    return
  }

  try {
    const result = await getShopDetail(authStore.user.shopId)
    if (result.code === 200) {
      shopInfo.value = result.data
    }
  } catch (error) {
    console.error('加载店铺信息失败:', error)
  }
}

// 根据当前路由更新菜单状态
const updateMenuFromRoute = () => {
  const path = route.path
  
  if (path === '/dashboard') {
    currentMenu.value = 'home'
    selectedParentMenu.value = null
    return
  }
  
  // 查找匹配的菜单项
  for (const menu of menuItems.value) {
    for (const child of menu.children) {
      if (child.route === path) {
        currentMenu.value = child.key
        selectedParentMenu.value = menu.key
        return
      }
    }
  }
}

// 监听路由变化
watch(() => route.path, () => {
  updateMenuFromRoute()
})

onMounted(() => {
  // 检查用户是否有店铺
  if (!authStore.user?.shopId) {
    if (authStore.isOwner) {
      router.push('/create-shop')
    } else {
      router.push('/add-shop')
    }
    return
  }

  loadShopInfo()
  updateMenuFromRoute()
})
</script>

<style scoped>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
