<template>
  <div class="dashboard-layout">
    <header class="dashboard-header">
      <div class="flex items-center gap-3">
        <button class="menu-toggle" @click="sidebarOpen = !sidebarOpen" aria-label="菜单">
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path v-if="!sidebarOpen" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16" />
            <path v-else stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
        <img src="/Logo_Cyan.png" alt="适时而食" class="logo-img" />
        <span class="shop-name">平台管理</span>
      </div>
      <div class="flex items-center gap-2 md:gap-3">
        <span class="user-name">{{ adminAuthStore.admin?.name }}</span>
        <el-tag v-if="adminAuthStore.isSuperAdmin" type="warning" size="small">超级管理员</el-tag>
        <el-button size="small" @click="handleLogout" plain class="logout-btn">退出</el-button>
      </div>
    </header>

    <div v-if="sidebarOpen" class="sidebar-overlay" @click="sidebarOpen = false" />

    <div class="dashboard-body">
      <aside :class="['dashboard-sidebar', sidebarOpen ? 'sidebar-open' : '']">
        <div class="sidebar-user">
          <div class="sidebar-avatar">
            <svg class="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
            </svg>
          </div>
          <div class="min-w-0">
            <p class="text-sm font-semibold text-slate-800 truncate">{{ adminAuthStore.admin?.name }}</p>
            <p class="text-xs text-slate-500 truncate">{{ adminAuthStore.isSuperAdmin ? '超级管理员' : '管理员' }}</p>
          </div>
        </div>

        <nav class="sidebar-nav">
          <button @click="handleHomeClick" :class="['nav-item', currentMenu === 'home' ? 'nav-item-active' : '']">主页</button>
          <div v-for="menu in menuItems" :key="menu.key"
            @mouseenter="hoveredMenu = menu.key" @mouseleave="hoveredMenu = null">
            <button :class="['nav-item', (hoveredMenu === menu.key || selectedParentMenu === menu.key) ? 'nav-item-hover' : '']">
              {{ menu.label }}
            </button>
            <div :class="['nav-children', (hoveredMenu === menu.key || selectedParentMenu === menu.key) ? 'nav-children-open' : '']">
              <button v-for="child in menu.children" :key="child.key"
                @click="handleMenuClick(child.key, child.route, menu.key)"
                :class="['nav-child-item', currentMenu === child.key ? 'nav-child-active' : '']">
                {{ child.label }}
              </button>
            </div>
          </div>
        </nav>
      </aside>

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
import { useAdminAuthStore } from '../../stores/adminAuth'

const router = useRouter()
const route = useRoute()
const adminAuthStore = useAdminAuthStore()

const currentMenu = ref('admin-dashboard')
const hoveredMenu = ref(null)
const selectedParentMenu = ref('platform')
const sidebarOpen = ref(false)

const menuItems = computed(() => {
  const items = [{
    key: 'platform', label: '平台管理',
    children: [
      { key: 'admin-dashboard', label: '统计面板', route: '/admin/dashboard' },
      { key: 'admin-shops', label: '店铺管理', route: '/admin/shops' },
      { key: 'admin-users', label: '用户管理', route: '/admin/users' },
      { key: 'admin-admins', label: '管理员管理', route: '/admin/admins' },
      { key: 'admin-config', label: '模型配置', route: '/admin/config' }
    ]
  }]
  return items
})

const handleHomeClick = () => {
  currentMenu.value = 'home'
  selectedParentMenu.value = null
  router.push('/admin/dashboard')
}

const handleMenuClick = (key, routePath, parentKey) => {
  currentMenu.value = key
  selectedParentMenu.value = parentKey
  if (routePath) router.push(routePath)
}

const handleLogout = () => {
  adminAuthStore.logout()
  router.push('/admin/login')
}

const updateMenuFromRoute = () => {
  const path = route.path
  if (path === '/admin' || path === '/admin/dashboard') {
    currentMenu.value = 'admin-dashboard'
    selectedParentMenu.value = 'platform'
    return
  }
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

watch(() => route.path, () => { updateMenuFromRoute(); sidebarOpen.value = false })

onMounted(() => {
  updateMenuFromRoute()
})
</script>

<style scoped>
@import '../../assets/dashboard.css';
</style>
