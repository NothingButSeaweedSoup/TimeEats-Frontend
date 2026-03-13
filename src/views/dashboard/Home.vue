<template>
  <div class="p-6 overflow-auto">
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
          <div v-if="monthlyStats" class="flex gap-4">
            <!-- 左侧：净利润率 -->
            <div class="w-1/3 flex items-center justify-center p-8 bg-gradient-to-br from-purple-50 to-indigo-50 rounded-xl border border-purple-100">
              <div class="text-center">
                <p class="text-sm text-slate-600 mb-3">净利润率</p>
                <p class="text-4xl font-black text-purple-600">
                  {{ animatedProfitMargin }}
                </p>
              </div>
            </div>

            <!-- 右侧：三个数据卡片 -->
            <div class="flex-1 space-y-3">
              <div class="flex items-center justify-between p-4 bg-gradient-to-r from-cyan-50 to-teal-50 rounded-xl border border-cyan-100">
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
              <div class="flex items-center justify-between p-4 bg-gradient-to-r from-orange-50 to-amber-50 rounded-xl border border-orange-100">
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
              <div class="flex items-center justify-between p-4 bg-gradient-to-r from-emerald-50 to-green-50 rounded-xl border border-emerald-100">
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
          @click="handleQuickEntry(entry)"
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
import { ref, reactive, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../../stores/auth'
import Toast from '../../components/common/Toast.vue'
import WeeklyChart from '../../components/common/WeeklyChart.vue'
import request from '../../utils/request'

const router = useRouter()
const authStore = useAuthStore()

const monthlyStats = ref(null)
const weeklyChartData = ref([])
const animatedProfitMarginValue = ref(0)

const toast = reactive({
  show: false,
  message: '',
  type: 'info'
})

// 计算净利润率
const profitMargin = computed(() => {
  if (!monthlyStats.value) return null
  const income = monthlyStats.value.totalIncome || 0
  const profit = monthlyStats.value.totalProfit || 0
  
  // 如果收入为0或利润为负,返回null表示无效
  if (income === 0 || profit < 0) return null
  
  return (profit / income) * 100
})

// 动画显示的净利润率
const animatedProfitMargin = computed(() => {
  if (profitMargin.value === null) return '-'
  return `${animatedProfitMarginValue.value.toFixed(1)}%`
})

// 净利润率动画
const animateProfitMargin = () => {
  if (profitMargin.value === null) {
    animatedProfitMarginValue.value = 0
    return
  }
  
  const targetValue = profitMargin.value
  const duration = 500 // 0.5秒
  const startTime = Date.now()
  
  const animate = () => {
    const elapsed = Date.now() - startTime
    const progress = Math.min(elapsed / duration, 1)
    
    // 使用缓动函数(easeOutCubic)
    const easeProgress = 1 - Math.pow(1 - progress, 3)
    animatedProfitMarginValue.value = targetValue * easeProgress
    
    if (progress < 1) {
      requestAnimationFrame(animate)
    }
  }
  
  requestAnimationFrame(animate)
}

// 快速入口配置（根据用户角色动态生成）
const quickEntries = computed(() => {
  const entries = [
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
    }
  ]
  
  // 只有店主才能看到商铺信息更新按钮
  if (authStore.isOwner) {
    entries.push({
      key: 'shop-info', 
      label: '商铺信息更新',
      icon: 'settings',
      route: '/dashboard/shop-info'
    })
  }
  
  return entries
})

// 显示Toast消息
const showToast = (message, type = 'info') => {
  toast.message = message
  toast.type = type
  toast.show = true
}

// 处理快速入口点击
const handleQuickEntry = (entry) => {
  if (entry.route) {
    router.push(entry.route)
  } else {
    showToast(`${entry.label} 功能开发中`, 'info')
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
      // 触发净利润率动画
      animateProfitMargin()
    }

    // 获取近七日详细数据（用于图表）
    const sevenDaysAgo = new Date(today)
    sevenDaysAgo.setDate(today.getDate() - 6)
    const weekStartDate = sevenDaysAgo.toISOString().split('T')[0]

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
  loadStats()
})
</script>
