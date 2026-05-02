<template>
  <div class="home-page">
    <div class="home-grid">

      <!-- 左侧：统计 + 图表 -->
      <div class="home-left">

        <!-- 本月营收 -->
        <el-card class="stat-card" shadow="never">
          <template #header>
            <div class="card-header">
              <span class="card-title">本月营收情况</span>
              <span class="card-sub">截止到昨日的收入与支出统计</span>
            </div>
          </template>
          <div v-if="monthlyStats" class="stat-body">
            <div class="profit-rate-box">
              <p class="stat-label">净利润率</p>
              <p class="profit-rate-value" :style="{ color: profitMarginColor }">{{ animatedProfitMargin }}</p>
            </div>
            <div class="stat-items">
              <div class="stat-item stat-income">
                <div class="stat-icon-wrap" style="background:#ecfeff">
                  <svg class="stat-icon" style="color:#0891b2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                </div>
                <span class="stat-name">总收入</span>
                <span class="stat-value" style="color:#0891b2">¥{{ animatedTotalIncome.toFixed(2) }}</span>
              </div>
              <div class="stat-item stat-expense">
                <div class="stat-icon-wrap" style="background:#fff7ed">
                  <svg class="stat-icon" style="color:#ea580c" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" /></svg>
                </div>
                <span class="stat-name">总支出</span>
                <span class="stat-value" style="color:#ea580c">¥{{ animatedTotalExpenditure.toFixed(2) }}</span>
              </div>
              <div class="stat-item stat-profit">
                <div class="stat-icon-wrap" style="background:#f0fdf4">
                  <svg class="stat-icon" style="color:#16a34a" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" /></svg>
                </div>
                <span class="stat-name">净利润</span>
                <span class="stat-value" style="color:#16a34a">¥{{ animatedTotalProfit.toFixed(2) }}</span>
              </div>
            </div>
          </div>
          <div v-else class="loading-placeholder"><el-skeleton :rows="3" animated /></div>
        </el-card>

        <!-- 近七日图表 -->
        <el-card class="stat-card" shadow="never">
          <template #header>
            <div class="card-header">
              <span class="card-title">近七日营收情况</span>
              <span class="card-sub">可在每日入账、支出、净利润之间切换</span>
            </div>
          </template>
          <WeeklyChart :data="weeklyChartData" />
        </el-card>

      </div>

      <!-- 右侧：天气 + 快速入口 -->
      <div class="home-right">
        <!-- 天气卡片 -->
        <div class="weather-location" v-if="weatherLocation">{{ weatherLocation }} · 天气</div>
        <div class="weather-row" v-if="weatherDays.length">
          <div class="weather-day" v-for="(w, idx) in weatherDays" :key="idx">
            <div class="weather-date">{{ w.label }}</div>
            <img class="weather-icon" :src="'/weather/' + w.icon + '.svg'" :alt="w.desc" />
            <div class="weather-desc">{{ w.desc }}</div>
            <div class="weather-temp">{{ w.high }}° / {{ w.low }}°</div>
          </div>
        </div>
        <div class="weather-row weather-empty" v-else-if="weatherEmpty">
          <span>缺少店铺经纬度，</span>
          <el-link type="primary" @click="router.push('/dashboard/shop-info-update')">去设置</el-link>
        </div>
        <div class="weather-row weather-loading" v-else>
          <el-skeleton :rows="2" animated />
        </div>

        <!-- 快速入口 -->
        <div class="quick-entries">
        <el-card
          v-for="entry in quickEntries"
          :key="entry.key"
          class="quick-item"
          shadow="never"
          @click="handleQuickEntry(entry)"
        >
          <div class="quick-icon-wrap" :style="{ background: entry.iconBg }">
            <svg class="quick-icon" :style="{ color: entry.iconColor }" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" :d="entry.iconPath" />
            </svg>
          </div>
          <span class="quick-label">{{ entry.label }}</span>
          <svg class="quick-arrow" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
          </svg>
        </el-card>
        </div>
      </div>

    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../../stores/auth'
import { ElMessage } from 'element-plus'
import WeeklyChart from '../../components/common/WeeklyChart.vue'
import request from '../../utils/request'

const router = useRouter()
const authStore = useAuthStore()
const monthlyStats = ref(null)
const weeklyChartData = ref([])
const weatherDays = ref([])
const weatherEmpty = ref(false)
const weatherLocation = ref('')
const animatedProfitMarginValue = ref(0)
const animatedTotalIncome = ref(0)
const animatedTotalExpenditure = ref(0)
const animatedTotalProfit = ref(0)

const profitMargin = computed(() => {
  if (!monthlyStats.value) return null
  const income = monthlyStats.value.totalIncome || 0
  const profit = monthlyStats.value.totalProfit || 0
  if (income === 0) return null
  return (profit / income) * 100
})

const profitMarginColor = computed(() => {
  if (profitMargin.value === null) return '#94a3b8'
  return profitMargin.value >= 0 ? '#0891b2' : '#ef4444'
})

const animatedProfitMargin = computed(() => {
  if (profitMargin.value === null) return '-'
  return `${animatedProfitMarginValue.value.toFixed(1)}%`
})

const runAnimation = (setter, target, duration = 500) => {
  const start = Date.now()
  const tick = () => {
    const p = Math.min((Date.now() - start) / duration, 1)
    setter(target * (1 - Math.pow(1 - p, 3)))
    if (p < 1) requestAnimationFrame(tick)
  }
  requestAnimationFrame(tick)
}

const loadStats = async () => {
  if (!authStore.user?.shopId) return
  try {
    const today = new Date()
    const yesterday = new Date(today.getFullYear(), today.getMonth(), today.getDate() - 1)
    const fmt = d => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`
    const endDate = fmt(yesterday)
    const startDate = fmt(new Date(yesterday.getFullYear(), yesterday.getMonth(), 1))

    const monthly = await request({ url: `/api/shops/${authStore.user.shopId}/analysis/quick-stats`, method: 'get', params: { start: startDate, end: endDate } })
    if (monthly.code === 200) {
      // 额外获取本月月度支出，加入总支出
      let monthlyExpenseTotal = 0
      try {
        const thisMonthStr = `${yesterday.getFullYear()}-${String(yesterday.getMonth()+1).padStart(2,'0')}`
        const expenseResult = await request({ url: `/api/shops/${authStore.user.shopId}/monthly-expenses/${thisMonthStr}`, method: 'get' })
        if (expenseResult.code === 200 && expenseResult.data) {
          monthlyExpenseTotal = expenseResult.data.totalExpense || 0
        }
      } catch { /* 本月无月度支出记录，忽略 */ }

      const totalExpenditure = (monthly.data.totalExpenditure || 0) + monthlyExpenseTotal
      const totalProfit = (monthly.data.totalIncome || 0) - totalExpenditure
      monthlyStats.value = { ...monthly.data, totalExpenditure, totalProfit }
      runAnimation(v => animatedProfitMarginValue.value = v, profitMargin.value || 0)
      runAnimation(v => animatedTotalIncome.value = v, monthly.data.totalIncome || 0)
      runAnimation(v => animatedTotalExpenditure.value = v, totalExpenditure)
      runAnimation(v => animatedTotalProfit.value = v, totalProfit)
    }

    const weekStart = fmt(new Date(yesterday.getFullYear(), yesterday.getMonth(), yesterday.getDate() - 6))
    const daily = await request({ url: `/api/shops/${authStore.user.shopId}/daily-sales`, method: 'get', params: { start: weekStart, end: endDate } })

    const chartData = []
    for (let i = 6; i >= 0; i--) {
      const d = new Date(yesterday.getFullYear(), yesterday.getMonth(), yesterday.getDate() - i)
      const dateStr = fmt(d)
      const found = daily.data?.find(item => item.salesDate === dateStr)
      chartData.push({ salesDate: dateStr, totalIncome: found?.totalIncome || 0, expenditure: found?.totalExpenditure || found?.expenditure || 0 })
    }
    weeklyChartData.value = chartData
  } catch (e) {
    console.error(e)
    const today = new Date()
    const yesterday = new Date(today.getFullYear(), today.getMonth(), today.getDate() - 1)
    const fmt = d => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`
    weeklyChartData.value = Array.from({ length: 7 }, (_, i) => {
      const d = new Date(yesterday.getFullYear(), yesterday.getMonth(), yesterday.getDate() - (6 - i))
      return { salesDate: fmt(d), totalIncome: 0, expenditure: 0 }
    })
  }
}

const quickEntries = computed(() => {
  const entries = [
    { key: 'daily-sales',    label: '本日销售情况',  route: '/dashboard/daily-sales-record', iconBg: '#ecfeff', iconColor: '#0891b2', iconPath: 'M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z' },
    { key: 'monthly-expense', label: '上传本月支出', route: '/dashboard/monthly-expense-record', iconBg: '#fff7ed', iconColor: '#ea580c', iconPath: 'M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z' },
    { key: 'purchase',       label: '上传进货情况',  route: '/dashboard/procurement-records', iconBg: '#faf5ff', iconColor: '#7c3aed', iconPath: 'M13 16V6a1 1 0 00-1-1H4a1 1 0 00-1 1v10a1 1 0 001 1h1m8-1a1 1 0 01-1 1H9m4-1V8a1 1 0 011-1h2.586a1 1 0 01.707.293l3.414 3.414a1 1 0 01.293.707V16a1 1 0 01-1 1h-1m-6-1a1 1 0 001 1h1M5 17a2 2 0 104 0m-4 0a2 2 0 114 0m6 0a2 2 0 104 0m-4 0a2 2 0 114 0' },
    { key: 'analysis',       label: '数据分析',      route: '/dashboard/data-analysis', iconBg: '#f0fdf4', iconColor: '#16a34a', iconPath: 'M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z' },
  ]
  if (authStore.isOwner) {
    entries.push({ key: 'shop-info', label: '商铺信息更新', route: '/dashboard/shop-info-update', iconBg: '#f8fafc', iconColor: '#475569', iconPath: 'M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065zM15 12a3 3 0 11-6 0 3 3 0 016 0z' })
  }
  return entries
})

const handleQuickEntry = (entry) => {
  if (entry.route) router.push(entry.route)
  else ElMessage.info(`${entry.label} 功能开发中`)
}

const loadWeather = async () => {
  try {
    const res = await request({ url: '/api/weather/daily', method: 'get', params: { shopId: authStore.user.shopId } })
    if (res.code === 200 && res.data?.days?.length) {
      weatherLocation.value = res.data.location || ''
      weatherDays.value = res.data.days
    } else {
      weatherEmpty.value = true
    }
  } catch (e) {
    console.error('[天气] 获取失败:', e)
    weatherEmpty.value = true
  }
}

onMounted(() => { loadStats(); loadWeather() })
</script>

<style scoped>
.home-page {
  padding: 1.5rem;
  max-width: 100%;
}

.stat-card {
  border: 1px solid #e2e8f0 !important;
  border-radius: 0.875rem !important;
}

.card-header {
  display: flex;
  align-items: baseline;
  gap: 0.75rem;
  flex-wrap: wrap;
}

.card-title {
  font-size: 1rem;
  font-weight: 600;
  color: #0f172a;
}

.card-sub {
  font-size: 0.8rem;
  color: #94a3b8;
}

.stat-body {
  display: flex;
  gap: 1rem;
  align-items: stretch;
}

.profit-rate-box {
  width: 160px;
  flex-shrink: 0;
  background: linear-gradient(135deg, #ecfeff, #cffafe);
  border: 1px solid #a5f3fc;
  border-radius: 0.75rem;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 1.5rem 1rem;
  gap: 0.5rem;
}

.stat-label {
  font-size: 0.8rem;
  color: #0891b2;
  margin: 0;
}

.profit-rate-value {
  font-size: 2.25rem;
  font-weight: 800;
  margin: 0;
  line-height: 1;
}

.stat-items {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 0.625rem;
}

.stat-item {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.875rem 1rem;
  border-radius: 0.625rem;
  border: 1px solid transparent;
}

.stat-income { background: #ecfeff; border-color: #a5f3fc; }
.stat-expense { background: #fff7ed; border-color: #fed7aa; }
.stat-profit  { background: #f0fdf4; border-color: #bbf7d0; }

.stat-icon-wrap {
  width: 36px; height: 36px;
  border-radius: 0.5rem;
  display: flex; align-items: center; justify-content: center;
  flex-shrink: 0;
}

.stat-icon { width: 18px; height: 18px; }

.stat-name {
  flex: 1;
  font-size: 0.875rem;
  font-weight: 500;
  color: #334155;
}

.stat-value {
  font-size: 1.25rem;
  font-weight: 700;
}

.loading-placeholder {
  padding: 1rem 0;
}

.home-grid {
  display: grid;
  grid-template-columns: 3fr 2fr;
  gap: 1.25rem;
  align-items: stretch;
}

.home-left {
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
  min-width: 0;
}

.home-right {
  display: flex;
  flex-direction: column;
  gap: 0.875rem;
}

/* ====== 天气卡片 ====== */
.weather-row {
  display: flex;
  gap: 0.5rem;
  flex-shrink: 0;
}
.weather-location { font-size: 0.8rem; color: #64748b; font-weight: 500; margin-bottom: -0.25rem; }
.weather-loading { padding: 0.5rem 0; }
.weather-empty {
  padding: 0.75rem 1rem;
  font-size: 0.8rem;
  color: #64748b;
  background: #f8fafc;
  border: 1px dashed #e2e8f0;
  border-radius: 0.75rem;
  align-items: center;
  justify-content: center;
}
.weather-day {
  flex: 1;
  text-align: center;
  background: #fff;
  border: 1px solid #e2e8f0;
  border-radius: 0.875rem;
  padding: 0.75rem 0.25rem;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.2rem;
}
.weather-date { font-size: 0.72rem; color: #64748b; font-weight: 500; }
.weather-icon { width: 2.2rem; height: 2.2rem; }
.weather-desc { font-size: 0.78rem; color: #334155; font-weight: 500; }
.weather-temp { font-size: 0.72rem; color: #94a3b8; }

/* ====== 快速入口 ====== */
.quick-entries {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 0.875rem;
  min-height: 0;
}

.quick-item {
  flex: 1;
  cursor: pointer;
  transition: all 0.15s;
  border: 1px solid #e2e8f0 !important;
  border-radius: 0.875rem !important;
}

.quick-item:hover {
  border-color: #a5f3fc !important;
  box-shadow: 0 4px 12px rgba(6,182,212,0.1) !important;
}

.quick-item :deep(.el-card__body) {
  display: flex;
  align-items: center;
  justify-content: flex-start;
  gap: 0.875rem;
  padding: 0 2rem 0 3rem;
  height: 100%;
}

.quick-icon-wrap {
  width: 48px; height: 48px;
  border-radius: 0.625rem;
  display: flex; align-items: center; justify-content: center;
  flex-shrink: 0;
}

.quick-icon { width: 26px; height: 26px; }

.quick-label {
  font-size: 1rem;
  font-weight: 500;
  color: #334155;
  white-space: nowrap;
  flex: 1;
}

.quick-arrow {
  width: 14px; height: 14px;
  color: #cbd5e1;
  flex-shrink: 0;
  margin-left: 0.25rem;
}

/* ====== Pad (≤1024px) ====== */
@media (max-width: 1024px) {
  .home-grid {
    grid-template-columns: 1fr;
  }
  .home-right {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 0.75rem;
  }
  .quick-item :deep(.el-card__body) {
    padding: 0.75rem 1rem;
  }
  .quick-label { font-size: 0.9rem; }
  .quick-icon-wrap { width: 40px; height: 40px; }
  .quick-icon { width: 22px; height: 22px; }
}

/* ====== 手机 (≤640px) ====== */
@media (max-width: 640px) {
  .home-page {
    padding: 0.75rem;
  }
  .stat-body {
    flex-direction: column;
  }
  .profit-rate-box {
    width: 100%;
    flex-direction: row;
    padding: 1rem;
    gap: 1rem;
  }
  .profit-rate-value { font-size: 1.75rem; }
  .stat-value { font-size: 1rem; }
  .stat-item { padding: 0.65rem 0.75rem; }
  .stat-icon-wrap { width: 30px; height: 30px; }
  .stat-icon { width: 15px; height: 15px; }
  .stat-name { font-size: 0.8rem; }

  .home-right {
    grid-template-columns: 1fr;
    gap: 0.5rem;
  }
  .quick-item :deep(.el-card__body) {
    padding: 0.6rem 1rem;
    gap: 0.6rem;
  }
  .quick-label { font-size: 0.85rem; }
  .quick-icon-wrap { width: 36px; height: 36px; }
  .quick-icon { width: 20px; height: 20px; }
  .quick-arrow { width: 12px; height: 12px; }
}
</style>
