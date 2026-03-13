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
                @click="currentMenu = 'home'"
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

            <!-- 功能菜单（下拉） -->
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
                  hoveredMenu === menu.key || currentMenu === menu.key
                    ? 'bg-cyan-50 text-cyan-700' 
                    : 'text-slate-700 hover:bg-slate-100'
                ]"
              >
                {{ menu.label }}
              </button>
              
              <!-- 下拉子菜单（在下方展开，流畅动画） -->
              <div
                :class="[
                  'ml-4 overflow-hidden transition-all duration-300 ease-in-out',
                  hoveredMenu === menu.key ? 'max-h-40 opacity-100 mt-1' : 'max-h-0 opacity-0'
                ]"
              >
                <div class="py-1 space-y-1">
                  <button
                    v-for="child in menu.children"
                    :key="child.key"
                    @click="handleMenuClick(child.key)"
                    class="w-full text-left px-4 py-2 text-sm text-slate-600 hover:text-cyan-700 transition-colors rounded-lg hover:bg-cyan-50"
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
        <!-- 内容区域 -->
        <main class="p-6 overflow-auto">
          <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <!-- 左侧和中间：统计卡片和图表 -->
            <div class="lg:col-span-2 space-y-6">
            <!-- 本月营收情况 -->
            <div class="bg-white rounded-2xl shadow-lg p-8 border border-slate-200">
              <h3 class="text-xl font-bold text-slate-800 mb-2">
                本月营收情况
              </h3>
              <p class="text-sm text-slate-500 mb-6">
                截止到今日的收入与支出统计
              </p>
              <div v-if="monthlyStats" class="space-y-4">
                <div class="flex items-center justify-between p-5 bg-gradient-to-r from-cyan-50 to-teal-50 rounded-xl border border-cyan-100">
                  <div class="flex items-center space-x-3">
                    <div class="w-10 h-10 bg-cyan-500 rounded-lg flex items-center justify-center">
                      <svg class="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                    </div>
                    <span class="text-slate-700 font-semibold">总收入</span>
                  </div>
                  <span class="text-2xl font-bold text-cyan-600">
                    ¥{{ monthlyStats.totalIncome?.toFixed(2) || '0.00' }}
                  </span>
                </div>
                <div class="flex items-center justify-between p-5 bg-gradient-to-r from-orange-50 to-amber-50 rounded-xl border border-orange-100">
                  <div class="flex items-center space-x-3">
                    <div class="w-10 h-10 bg-orange-500 rounded-lg flex items-center justify-center">
                      <svg class="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
                      </svg>
                    </div>
                    <span class="text-slate-700 font-semibold">总支出</span>
                  </div>
                  <span class="text-2xl font-bold text-orange-600">
                    ¥{{ monthlyStats.totalExpenditure?.toFixed(2) || '0.00' }}
                  </span>
                </div>
                <div class="flex items-center justify-between p-5 bg-gradient-to-r from-emerald-50 to-green-50 rounded-xl border border-emerald-100">
                  <div class="flex items-center space-x-3">
                    <div class="w-10 h-10 bg-emerald-500 rounded-lg flex items-center justify-center">
                      <svg class="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                      </svg>
                    </div>
                    <span class="text-slate-700 font-semibold">净利润</span>
                  </div>
                  <span class="text-2xl font-bold text-emerald-600">
                    ¥{{ monthlyStats.totalProfit?.toFixed(2) || '0.00' }}
                  </span>
                </div>
              </div>
              <div v-else class="text-center py-8 text-slate-400">
                <div class="animate-pulse">加载中...</div>
              </div>
            </div>

            <!-- 七日营收情况 -->
            <div class="bg-white rounded-2xl shadow-lg p-8 border border-slate-200">
              <h3 class="text-xl font-bold text-slate-800 mb-2">
                近七日营收情况
              </h3>
              <p class="text-sm text-slate-500 mb-6">
                曲线图形式呈现：可在每日入账、支出、净利润之间切换
              </p>
              <WeeklyChart :data="weeklyChartData" />
            </div>
          </div>

          <!-- 右侧：快速入口 -->
          <div class="flex flex-col h-full">
            <button
              v-for="(entry, index) in quickEntries"
              :key="entry.key"
              @click="handleQuickEntry(entry.key)"
              :class="[
                'w-full flex-1 bg-white hover:bg-gradient-to-r hover:from-cyan-50 hover:to-teal-50 border border-slate-200 hover:border-cyan-300 rounded-xl transition-all duration-200 shadow-md hover:shadow-xl cursor-pointer group',
                index < quickEntries.length - 1 ? 'mb-4' : ''
              ]"
            >
              <div class="flex items-center space-x-4 px-5 h-full">
                <!-- 日历图标 - 上传本日销量 -->
                <div v-if="entry.icon === 'calendar'" class="w-12 h-12 bg-cyan-100 group-hover:bg-cyan-500 rounded-xl flex items-center justify-center transition-colors flex-shrink-0">
                  <svg class="w-6 h-6 text-cyan-600 group-hover:text-white transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                </div>
                
                <!-- 收据图标 - 上传本月消耗 -->
                <div v-else-if="entry.icon === 'receipt'" class="w-12 h-12 bg-orange-100 group-hover:bg-orange-500 rounded-xl flex items-center justify-center transition-colors flex-shrink-0">
                  <svg class="w-6 h-6 text-orange-600 group-hover:text-white transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                </div>
                
                <!-- 卡车图标 - 上传进货情况 -->
                <div v-else-if="entry.icon === 'truck'" class="w-12 h-12 bg-purple-100 group-hover:bg-purple-500 rounded-xl flex items-center justify-center transition-colors flex-shrink-0">
                  <svg class="w-6 h-6 text-purple-600 group-hover:text-white transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16V6a1 1 0 00-1-1H4a1 1 0 00-1 1v10a1 1 0 001 1h1m8-1a1 1 0 01-1 1H9m4-1V8a1 1 0 011-1h2.586a1 1 0 01.707.293l3.414 3.414a1 1 0 01.293.707V16a1 1 0 01-1 1h-1m-6-1a1 1 0 001 1h1M5 17a2 2 0 104 0m-4 0a2 2 0 114 0m6 0a2 2 0 104 0m-4 0a2 2 0 114 0" />
                  </svg>
                </div>
                
                <!-- 图表图标 - 数据分析 -->
                <div v-else-if="entry.icon === 'chart'" class="w-12 h-12 bg-emerald-100 group-hover:bg-emerald-500 rounded-xl flex items-center justify-center transition-colors flex-shrink-0">
                  <svg class="w-6 h-6 text-emerald-600 group-hover:text-white transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                  </svg>
                </div>
                
                <!-- 设置图标 - 商铺信息修改 -->
                <div v-else-if="entry.icon === 'settings'" class="w-12 h-12 bg-slate-100 group-hover:bg-slate-500 rounded-xl flex items-center justify-center transition-colors flex-shrink-0">
                  <svg class="w-6 h-6 text-slate-600 group-hover:text-white transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                </div>
                
                <p class="text-slate-700 font-semibold group-hover:text-cyan-700 transition-colors text-left flex-1 text-base">
                  {{ entry.label }}
                </p>
              </div>
            </button>
          </div>
        </div>
      </main>
    </div>
  </div>

    <!-- Toast消息 -->
    <Toast
      :show="toast.show"
      :message="toast.message"
      :type="toast.type"
      @close="toast.show = false"
    />
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth'
import Toast from '../components/common/Toast.vue'
import WeeklyChart from '../components/common/WeeklyChart.vue'
import { getShopDetail } from '../api/shop'
import request from '../utils/request'

const router = useRouter()
const authStore = useAuthStore()

const currentMenu = ref('home')
const hoveredMenu = ref(null)
const shopInfo = ref(null)
const monthlyStats = ref(null)
const weeklyStats = ref(null)
const weeklyChartData = ref([])

const toast = reactive({
  show: false,
  message: '',
  type: 'info'
})

// 菜单项配置
const menuItems = [
  {
    key: 'function1',
    label: '功能1',
    children: [
      { key: 'func1-1', label: '子功能1-1' },
      { key: 'func1-2', label: '子功能1-2' }
    ]
  },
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
]

// 快速入口配置
const quickEntries = [
  { 
    key: 'daily-sales', 
    label: '上传本日销量',
    icon: 'calendar'
  },
  { 
    key: 'monthly-expense', 
    label: '上传本月消耗',
    icon: 'receipt'
  },
  { 
    key: 'purchase', 
    label: '上传进货情况',
    icon: 'truck'
  },
  { 
    key: 'analysis', 
    label: '数据分析',
    icon: 'chart'
  },
  { 
    key: 'shop-info', 
    label: '商铺信息修改',
    icon: 'settings'
  }
]

// 显示Toast消息
const showToast = (message, type = 'info') => {
  toast.message = message
  toast.type = type
  toast.show = true
}

// 处理菜单点击
const handleMenuClick = (key) => {
  currentMenu.value = key
  showToast(`功能 ${key} 开发中`, 'info')
}

// 处理快速入口点击
const handleQuickEntry = (key) => {
  showToast(`${key} 功能开发中`, 'info')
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

// 加载统计数据
const loadStats = async () => {
  if (!authStore.user?.shopId) {
    return
  }

  try {
    // 获取本月统计数据
    const today = new Date()
    const firstDayOfMonth = new Date(today.getFullYear(), today.getMonth(), 1)
    const startDate = firstDayOfMonth.toISOString().split('T')[0]
    const endDate = today.toISOString().split('T')[0]

    const monthlyResult = await request({
      url: `/api/shops/${authStore.user.shopId}/analysis/quick-stats`,
      method: 'get',
      params: { start: startDate, end: endDate }
    })

    if (monthlyResult.code === 200) {
      monthlyStats.value = monthlyResult.data
    }

    // 获取近七日统计数据
    const sevenDaysAgo = new Date(today)
    sevenDaysAgo.setDate(today.getDate() - 6)
    const weekStartDate = sevenDaysAgo.toISOString().split('T')[0]

    const weeklyResult = await request({
      url: `/api/shops/${authStore.user.shopId}/analysis/quick-stats`,
      method: 'get',
      params: { start: weekStartDate, end: endDate }
    })

    if (weeklyResult.code === 200) {
      weeklyStats.value = weeklyResult.data
    }

    // 获取近七日详细数据（用于图表）
    const dailySalesResult = await request({
      url: `/api/shops/${authStore.user.shopId}/daily-sales`,
      method: 'get',
      params: { start: weekStartDate, end: endDate }
    })

    // 生成完整的7天数据，缺失的日期填充为0
    const chartData = []
    for (let i = 6; i >= 0; i--) {
      const date = new Date(today)
      date.setDate(today.getDate() - i)
      const dateStr = date.toISOString().split('T')[0]
      
      // 查找该日期的数据
      const dayData = dailySalesResult.data?.find(item => item.salesDate === dateStr)
      
      chartData.push({
        salesDate: dateStr,
        totalIncome: dayData?.totalIncome || 0,
        expenditure: dayData?.expenditure || 0
      })
    }
    
    weeklyChartData.value = chartData
  } catch (error) {
    console.error('加载统计数据失败:', error)
    showToast('加载统计数据失败', 'error')
    
    // 即使出错也生成7天的空数据
    const today = new Date()
    const chartData = []
    for (let i = 6; i >= 0; i--) {
      const date = new Date(today)
      date.setDate(today.getDate() - i)
      const dateStr = date.toISOString().split('T')[0]
      
      chartData.push({
        salesDate: dateStr,
        totalIncome: 0,
        expenditure: 0
      })
    }
    weeklyChartData.value = chartData
  }
}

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
  loadStats()
})
</script>
