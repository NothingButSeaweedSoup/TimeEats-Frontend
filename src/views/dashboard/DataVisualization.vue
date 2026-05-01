<template>
  <div class="page-container" style="max-width: 1400px">
    <div class="page-header">数据可视化</div>

    <el-tabs v-model="activeTab" class="mb-4" @tab-change="onTabChange">
      <el-tab-pane label="短期 (≤30天)" name="short" />
      <el-tab-pane label="月度 (≤24月)" name="monthly" />
      <el-tab-pane label="年度 (≤5年)" name="yearly" />
    </el-tabs>

    <!-- 日期选择区 -->
    <el-card shadow="never" class="mb-4">
      <div class="flex items-center gap-3 flex-wrap">
        <span class="text-sm text-slate-600 font-medium whitespace-nowrap">时间</span>

        <!-- 短期：两个日期选择器 -->
        <div v-if="activeTab === 'short'" class="date-range-group">
          <el-date-picker v-model="shortStart" type="date" value-format="YYYY-MM-DD"
            :disabled-date="shortStartDisabled" placeholder="开始" size="small"
            class="range-half-picker" @change="onShortStartChange" />
          <span class="range-sep">-</span>
          <el-date-picker v-model="shortEnd" type="date" value-format="YYYY-MM-DD"
            :disabled-date="shortEndDisabled" placeholder="结束" size="small"
            class="range-half-picker range-half-end" @change="onShortEndChange" />
        </div>

        <!-- 月度：两个月份选择器 -->
        <div v-else-if="activeTab === 'monthly'" class="date-range-group">
          <el-date-picker v-model="monthStart" type="month" value-format="YYYY-MM"
            :disabled-date="monthStartDisabled" placeholder="开始" size="small"
            class="range-half-picker" @change="onMonthStartChange" />
          <span class="range-sep">-</span>
          <el-date-picker v-model="monthEnd" type="month" value-format="YYYY-MM"
            :disabled-date="monthEndDisabled" placeholder="结束" size="small"
            class="range-half-picker range-half-end" @change="onMonthEndChange" />
        </div>

        <!-- 年度：两个年份选择器 -->
        <div v-else class="date-range-group">
          <el-date-picker v-model="yearStart" type="year" value-format="YYYY"
            :disabled-date="yearStartDisabled" placeholder="开始" size="small"
            class="range-half-picker" @change="onYearStartChange" />
          <span class="range-sep">-</span>
          <el-date-picker v-model="yearEnd" type="year" value-format="YYYY"
            :disabled-date="yearEndDisabled" placeholder="结束" size="small"
            class="range-half-picker range-half-end" @change="onYearEndChange" />
        </div>

        <el-button type="primary" :loading="loading" @click="fetchData">
          <el-icon class="mr-1"><Search /></el-icon>查询
        </el-button>
        <span class="text-xs text-slate-400">
          {{ activeTab === 'short' ? '范围不超过 30 天' : activeTab === 'monthly' ? '范围不超过 24 个月' : '范围不超过 5 年' }}
        </span>
      </div>
    </el-card>

    <!-- 统计卡片 -->
    <div class="stats-grid mb-4">
      <div class="stat-card">
        <span class="stat-label">总收入</span>
        <span class="stat-value" style="color:#0891b2">¥{{ fmt(stats.totalIncome) }}</span>
      </div>
      <div class="stat-card">
        <span class="stat-label">总支出</span>
        <span class="stat-value" style="color:#ea580c">¥{{ fmt(stats.totalExpenditure) }}</span>
      </div>
      <div class="stat-card">
        <span class="stat-label">净利润</span>
        <span class="stat-value" :style="{ color: (stats.totalProfit ?? 0) >= 0 ? '#16a34a' : '#ef4444' }">
          ¥{{ fmt(stats.totalProfit) }}
        </span>
      </div>
      <div class="stat-card">
        <span class="stat-label">利润率</span>
        <span class="stat-value" :style="{ color: (stats.profitRate ?? 0) >= 0 ? '#0891b2' : '#ef4444' }">
          {{ stats.profitRate != null ? Number(stats.profitRate).toFixed(1) + '%' : '-' }}
        </span>
      </div>
      <div class="stat-card">
        <span class="stat-label">日均收入</span>
        <span class="stat-value" style="color:#7c3aed">¥{{ fmt(stats.averageDailyIncome) }}</span>
      </div>
      <div class="stat-card">
        <span class="stat-label">{{ activeTab === 'short' ? '统计天数' : activeTab === 'monthly' ? '统计月数' : '统计年数' }}</span>
        <span class="stat-value" style="color:#475569">{{ stats.periodCount ?? '-' }}</span>
      </div>
    </div>

    <!-- 图表区域 2x2 -->
    <div class="charts-grid mb-4">
      <!-- 1. 收支趋势 -->
      <el-card shadow="never">
        <template #header>
          <span class="text-sm font-semibold text-slate-700">收支与利润趋势</span>
        </template>
        <div ref="trendChartRef" class="chart-box"></div>
        <el-empty v-if="!hasData" description="暂无数据" :image-size="60" />
      </el-card>

      <!-- 2. 收入构成（可切换堆叠柱状/饼图） -->
      <el-card shadow="never">
        <template #header>
          <div class="flex items-center justify-between">
            <span class="text-sm font-semibold text-slate-700">
              {{ activeTab === 'short' ? '收入构成' : '各期收入支出对比' }}
            </span>
            <div class="chart-toggle" v-if="activeTab === 'short'">
              <button v-for="opt in compositionTypes" :key="opt.value"
                :class="['toggle-btn', compositionType === opt.value ? 'toggle-btn-active' : '']"
                @click="compositionType = opt.value; renderCompositionChart()">{{ opt.label }}</button>
            </div>
          </div>
        </template>
        <div ref="compositionChartRef" class="chart-box"></div>
        <el-empty v-if="!hasData" description="暂无数据" :image-size="60" />
      </el-card>

      <!-- 3. 固定支出构成（环形饼图） -->
      <el-card shadow="never" v-if="monthlyExpenses.length > 0 || activeTab !== 'short'">
        <template #header>
          <span class="text-sm font-semibold text-slate-700">固定支出构成</span>
        </template>
        <div ref="expensePieChartRef" class="chart-box"></div>
        <el-empty v-if="monthlyExpenses.length === 0" description="暂无月度支出数据" :image-size="60" />
      </el-card>

      <!-- 4. 采购金额分布 -->
      <el-card shadow="never" v-if="purchaseData.length > 0">
        <template #header>
          <div class="flex items-center justify-between">
            <span class="text-sm font-semibold text-slate-700">采购金额分布</span>
            <div class="chart-toggle">
              <button v-for="opt in purchaseChartTypes" :key="opt.value"
                :class="['toggle-btn', purchaseChartType === opt.value ? 'toggle-btn-active' : '']"
                @click="purchaseChartType = opt.value; renderPurchaseChart()">{{ opt.label }}</button>
            </div>
          </div>
        </template>
        <div ref="purchaseChartRef" class="chart-box"></div>
      </el-card>


      <!-- 5. 供应商供货金额（环形饼图，可切换为柱状图/折线图） -->
      <el-card shadow="never" v-if="supplierData.length > 0">
        <template #header>
          <div class="flex items-center justify-between">
            <span class="text-sm font-semibold text-slate-700">供应商供货金额</span>
            <div class="chart-toggle">
              <button v-for="opt in supplierChartTypes" :key="opt.value"
                :class="['toggle-btn', supplierChartType === opt.value ? 'toggle-btn-active' : '']"
                @click="supplierChartType = opt.value; renderSupplierChart()">{{ opt.label }}</button>
            </div>
          </div>
        </template>
        <div ref="supplierChartRef" class="chart-box"></div>
      </el-card>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, onUnmounted, nextTick } from 'vue'
import { ElMessage } from 'element-plus'
import { Search } from '@element-plus/icons-vue'
import * as echarts from 'echarts'
import { useAuthStore } from '../../stores/auth'
import request from '../../utils/request'

const authStore = useAuthStore()
const activeTab = ref('short')
const loading = ref(false)
const hasData = ref(false)

// 图表类型切换
const compositionType = ref('stacked-bar')
const compositionTypes = [
  { label: '堆叠柱状', value: 'stacked-bar' },
  { label: '饼图', value: 'pie' }
]
const supplierChartType = ref('pie')
const supplierChartTypes = [
  { label: '饼图', value: 'pie' },
  { label: '柱状图', value: 'bar' },
  { label: '折线图', value: 'line' }
]
const purchaseChartType = ref('pie')
const purchaseChartTypes = [
  { label: '饼图', value: 'pie' },
  { label: '柱状图', value: 'bar' }
]

// 日期范围
const today = new Date().toISOString().slice(0, 10)
const thisMonth = today.slice(0, 7)
const thisYear = today.slice(0, 4)

const shortStart = ref('')
const shortEnd = ref(today)
const monthStart = ref('')
const monthEnd = ref(thisMonth)

const yearStart = ref('')
const yearEnd = ref(thisYear)

// 统计数据
const stats = reactive({
  totalIncome: null, totalExpenditure: null, totalProfit: null,
  profitRate: null, averageDailyIncome: null, periodCount: 0
})

// 图表数据
const dailySalesData = ref([])
const monthlyExpenses = ref([])
const purchaseData = ref([])
const supplierData = ref([])
const goodMap = ref({})           // goodId → name
const goodSupplierMap = ref({})   // goodId → supplierId
const supplierMap = ref({})       // supplierId → name

// ECharts 实例
let trendChart = null
let compositionChart = null
let expensePieChart = null
let purchaseChart = null
let supplierChart = null

// DOM refs
const trendChartRef = ref(null)
const compositionChartRef = ref(null)
const expensePieChartRef = ref(null)
const purchaseChartRef = ref(null)
const supplierChartRef = ref(null)

const fmt = (v) => v != null ? Number(v).toFixed(2) : '-'

// ==================== 颜色调色板 ====================
const COLORS = ['#06b6d4', '#f97316', '#10b981', '#8b5cf6', '#f59e0b', '#ef4444', '#ec4899', '#6366f1', '#14b8a6', '#84cc16']
const PIE_COLORS = ['#06b6d4', '#f97316', '#a78bfa', '#facc15', '#ef4444', '#10b981', '#ec4899', '#6366f1', '#14b8a6', '#f59e0b']

// ==================== 选择联动：超范围时自动纠偏 ====================

const fmtDate = (d) => {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}
const fmtMonth = (y, m) => `${y}-${String(m).padStart(2, '0')}`

// 短期：不限制日期，超范围自动纠偏
const shortStartDisabled = () => false
const shortEndDisabled = () => false

const onShortStartChange = () => {
  if (!shortStart.value || !shortEnd.value) return
  const maxEnd = new Date(new Date(shortStart.value).getTime() + 29 * 86400000)
  if (new Date(shortEnd.value) > maxEnd) shortEnd.value = fmtDate(maxEnd)
}
const onShortEndChange = () => {
  if (!shortStart.value || !shortEnd.value) return
  const minStart = new Date(new Date(shortEnd.value).getTime() - 29 * 86400000)
  if (new Date(shortStart.value) < minStart) shortStart.value = fmtDate(minStart)
}

// 月度
const monthStartDisabled = () => false
const monthEndDisabled = () => false

const onMonthStartChange = () => {
  if (!monthStart.value || !monthEnd.value) return
  const [sy, sm] = monthStart.value.split('-').map(Number)
  const maxEnd = new Date(sy, sm - 1 + 23, 1)
  const [ey, em] = monthEnd.value.split('-').map(Number)
  if (new Date(ey, em - 1, 1) > maxEnd) monthEnd.value = fmtMonth(maxEnd.getFullYear(), maxEnd.getMonth() + 1)
}
const onMonthEndChange = () => {
  if (!monthStart.value || !monthEnd.value) return
  const [ey, em] = monthEnd.value.split('-').map(Number)
  const minStart = new Date(ey, em - 1 - 23, 1)
  const [sy, sm] = monthStart.value.split('-').map(Number)
  if (new Date(sy, sm - 1, 1) < minStart) monthStart.value = fmtMonth(minStart.getFullYear(), minStart.getMonth() + 1)
}

// 年度
const yearStartDisabled = () => false
const yearEndDisabled = () => false

const onYearStartChange = () => {
  if (!yearStart.value || !yearEnd.value) return
  const sy = Number(yearStart.value)
  if (Number(yearEnd.value) - sy > 4) yearEnd.value = String(sy + 4)
}
const onYearEndChange = () => {
  if (!yearStart.value || !yearEnd.value) return
  const ey = Number(yearEnd.value)
  if (ey - Number(yearStart.value) > 4) yearStart.value = String(ey - 4)
}

// ==================== 数据获取 ====================

const fetchData = async () => {
  const shopId = authStore.user?.shopId
  if (!shopId) {
    ElMessage.warning('请先加入店铺')
    return
  }

  loading.value = true
  try {
    // 获取货物和供应商映射
    const [goodsRes, suppliersRes] = await Promise.all([
      request.get(`/api/shops/${shopId}/goods`).catch(() => ({ data: [] })),
      request.get(`/api/shops/${shopId}/suppliers`).catch(() => ({ data: [] }))
    ])
    const goodsList = goodsRes.data || goodsRes || []
    const suppliersList = suppliersRes.data || suppliersRes || []

    goodMap.value = {}
    goodSupplierMap.value = {}
    if (Array.isArray(goodsList)) {
      goodsList.forEach(g => {
        goodMap.value[g.id] = g.name
        goodSupplierMap.value[g.id] = g.supplierId
      })
    }
    supplierMap.value = {}
    if (Array.isArray(suppliersList)) {
      suppliersList.forEach(s => { supplierMap.value[s.id] = s.name })
    }

    if (activeTab.value === 'short') {
      await fetchShortTermData(shopId)
    } else if (activeTab.value === 'monthly') {
      await fetchMonthlyData(shopId)
    } else {
      await fetchYearlyData(shopId)
    }
  } catch (e) {
    ElMessage.error(e?.message || '数据获取失败')
  } finally {
    loading.value = false
  }
}

const fetchShortTermData = async (shopId) => {
  const start = shortStart.value
  const end = shortEnd.value
  if (!start || !end) return

  const days = (new Date(end) - new Date(start)) / 86400000
  if (days > 30) { ElMessage.warning('短期分析范围不能超过 30 天'); return }

  const [salesRes, statsRes, purchaseRes] = await Promise.all([
    request.get(`/api/shops/${shopId}/daily-sales`, { params: { start, end } }),
    request.get(`/api/shops/${shopId}/daily-sales/stats`, { params: { start, end } }),
    request.get(`/api/shops/${shopId}/purchases/by-date`, { params: { start, end } }).catch(() => ({ data: [] }))
  ])

  dailySalesData.value = salesRes.data || salesRes || []
  hasData.value = dailySalesData.value.length > 0

  const st = statsRes.data || statsRes
  if (st) {
    stats.totalIncome = st.totalIncome
    stats.totalExpenditure = st.totalExpenditure
    stats.totalProfit = st.totalProfit
    stats.averageDailyIncome = st.averageDailyIncome
    stats.profitRate = st.profitRate
    stats.periodCount = st.dayCount
  }

  const rawPurchases = purchaseRes.data || purchaseRes || []
  purchaseData.value = aggregatePurchases(rawPurchases)
  supplierData.value = aggregateBySupplier(rawPurchases)
  monthlyExpenses.value = []

  compositionType.value = 'stacked-bar'
  supplierChartType.value = 'pie'
  purchaseChartType.value = 'pie'
  nextTick(() => renderAllCharts())
}

const fetchMonthlyData = async (shopId) => {
  const start = monthStart.value
  const end = monthEnd.value
  if (!start || !end) return

  const [sy, sm] = start.split('-').map(Number)
  const [ey, em] = end.split('-').map(Number)
  const months = (ey - sy) * 12 + (em - sm)
  if (months > 23) { ElMessage.warning('月度分析范围不能超过 24 个月'); return }

  const startDate = `${start}-01`
  const endYm = end.split('-').map(Number)
  const lastDay = new Date(endYm[0], endYm[1], 0).getDate()
  const endDate = `${end}-${String(lastDay).padStart(2, '0')}`

  const [salesRes, statsRes, expenseRes, purchaseRes] = await Promise.all([
    request.get(`/api/shops/${shopId}/daily-sales`, { params: { start: startDate, end: endDate } }),
    request.get(`/api/shops/${shopId}/daily-sales/stats`, { params: { start: startDate, end: endDate } }),
    request.get(`/api/shops/${shopId}/monthly-expenses`, { params: { start, end } }).catch(() => ({ data: [] })),
    request.get(`/api/shops/${shopId}/purchases/by-date`, { params: { start: startDate, end: endDate } }).catch(() => ({ data: [] }))
  ])

  dailySalesData.value = aggregateByMonth(salesRes.data || salesRes || [])
  hasData.value = dailySalesData.value.length > 0

  const st = statsRes.data || statsRes
  if (st) {
    stats.totalIncome = st.totalIncome
    stats.totalExpenditure = st.totalExpenditure
    stats.totalProfit = st.totalProfit
    stats.averageDailyIncome = st.averageDailyIncome
    stats.profitRate = st.profitRate
    stats.periodCount = months + 1
  }

  monthlyExpenses.value = expenseRes.data || expenseRes || []

  const rawPurchases = purchaseRes.data || purchaseRes || []
  purchaseData.value = aggregatePurchases(rawPurchases)
  supplierData.value = aggregateBySupplier(rawPurchases)

  compositionType.value = 'stacked-bar'
  supplierChartType.value = 'pie'
  purchaseChartType.value = 'pie'
  nextTick(() => renderAllCharts())
}

const fetchYearlyData = async (shopId) => {
  const start = yearStart.value
  const end = yearEnd.value
  if (!start || !end) return

  const years = Number(end) - Number(start)
  if (years > 4) { ElMessage.warning('年度分析范围不能超过 5 年'); return }

  const startDate = `${start}-01-01`
  const endDate = `${end}-12-31`

  const [salesRes, statsRes, expenseRes, purchaseRes] = await Promise.all([
    request.get(`/api/shops/${shopId}/daily-sales`, { params: { start: startDate, end: endDate } }),
    request.get(`/api/shops/${shopId}/daily-sales/stats`, { params: { start: startDate, end: endDate } }),
    request.get(`/api/shops/${shopId}/monthly-expenses`, { params: { start: `${start}-01`, end: `${end}-12` } }).catch(() => ({ data: [] })),
    request.get(`/api/shops/${shopId}/purchases/by-date`, { params: { start: startDate, end: endDate } }).catch(() => ({ data: [] }))
  ])

  dailySalesData.value = aggregateByYear(salesRes.data || salesRes || [])
  hasData.value = dailySalesData.value.length > 0

  const st = statsRes.data || statsRes
  if (st) {
    stats.totalIncome = st.totalIncome
    stats.totalExpenditure = st.totalExpenditure
    stats.totalProfit = st.totalProfit
    stats.averageDailyIncome = st.averageDailyIncome
    stats.profitRate = st.profitRate
    stats.periodCount = years + 1
  }

  monthlyExpenses.value = aggregateExpensesByYear(expenseRes.data || expenseRes || [])

  const rawPurchases = purchaseRes.data || purchaseRes || []
  purchaseData.value = aggregatePurchases(rawPurchases)
  supplierData.value = aggregateBySupplier(rawPurchases)

  compositionType.value = 'stacked-bar'
  supplierChartType.value = 'pie'
  purchaseChartType.value = 'pie'
  nextTick(() => renderAllCharts())
}

// ==================== 数据聚合 ====================

const aggregateByMonth = (salesList) => {
  const map = {}
  salesList.forEach(s => {
    const m = s.salesDate?.slice(0, 7) || s.salesDate
    if (!map[m]) map[m] = { period: m, totalIncome: 0, totalExpenditure: 0, balance: 0, cash: 0, onlinePayment: 0 }
    map[m].totalIncome += Number(s.totalIncome || 0)
    map[m].totalExpenditure += Number(s.totalExpenditure || 0)
    map[m].balance += Number(s.balance || 0)
    map[m].cash += Number(s.cash || 0)
    map[m].onlinePayment += Number(s.onlinePayment || 0)
  })
  return Object.values(map).sort((a, b) => a.period.localeCompare(b.period))
}

const aggregateByYear = (salesList) => {
  const map = {}
  salesList.forEach(s => {
    const y = s.salesDate?.slice(0, 4) || String(new Date(s.salesDate).getFullYear())
    if (!map[y]) map[y] = { period: y, totalIncome: 0, totalExpenditure: 0, balance: 0, cash: 0, onlinePayment: 0 }
    map[y].totalIncome += Number(s.totalIncome || 0)
    map[y].totalExpenditure += Number(s.totalExpenditure || 0)
    map[y].balance += Number(s.balance || 0)
    map[y].cash += Number(s.cash || 0)
    map[y].onlinePayment += Number(s.onlinePayment || 0)
  })
  return Object.values(map).sort((a, b) => a.period.localeCompare(b.period))
}

const aggregatePurchases = (list) => {
  const map = {}
  list.forEach(p => {
    const gid = p.goodId
    if (!map[gid]) map[gid] = { goodId: gid, name: goodMap.value[gid] || `商品#${gid}`, total: 0 }
    map[gid].total += Number(p.totalPrice || 0)
  })
  return Object.values(map).sort((a, b) => b.total - a.total)
}

const aggregateBySupplier = (list) => {
  const map = {}
  list.forEach(p => {
    const gid = p.goodId
    const sid = goodSupplierMap.value[gid]
    if (!sid) return
    const sname = supplierMap.value[sid] || `供应商#${sid}`
    if (!map[sid]) map[sid] = { supplierId: sid, name: sname, total: 0 }
    map[sid].total += Number(p.totalPrice || 0)
  })
  return Object.values(map).sort((a, b) => b.total - a.total)
}

const aggregateExpensesByYear = (list) => {
  const map = {}
  list.forEach(e => {
    const y = e.expenseMonth?.slice(0, 4) || ''
    if (!map[y]) {
      map[y] = { period: y, rent: 0, waterFee: 0, electricFee: 0, salaryTotal: 0, taxesFee: 0, otherFee: 0, totalExpense: 0 }
    }
    map[y].rent += Number(e.rent || 0)
    map[y].waterFee += Number(e.waterFee || 0)
    map[y].electricFee += Number(e.electricFee || 0)
    map[y].salaryTotal += Number(e.salaryTotal || 0)
    map[y].taxesFee += Number(e.taxesFee || 0)
    map[y].otherFee += Number(e.otherFee || 0)
    map[y].totalExpense += Number(e.totalExpense || 0)
  })
  return Object.values(map).sort((a, b) => a.period.localeCompare(b.period))
}

// ==================== 图表渲染 ====================

const renderAllCharts = () => {
  renderTrendChart()
  renderCompositionChart()
  if (monthlyExpenses.value.length > 0 || activeTab.value !== 'short') {
    renderExpensePieChart()
  }
  if (purchaseData.value.length > 0) {
    renderPurchaseChart()
  }
  if (supplierData.value.length > 0) {
    renderSupplierChart()
  }
}

const makeChart = (ref) => {
  if (!ref.value) return null
  let instance = echarts.getInstanceByDom(ref.value)
  if (instance) instance.clear()
  else instance = echarts.init(ref.value)
  return instance
}

// ---- 收支趋势 ----
const renderTrendChart = () => {
  trendChart = makeChart(trendChartRef)
  if (!trendChart) return

  const data = dailySalesData.value
  if (data.length === 0) { trendChart.clear(); return }

  const periods = data.map(d => d.period || d.salesDate)
  const incomes = data.map(d => Number(d.totalIncome || 0))
  const expenditures = data.map(d => Number(d.totalExpenditure || 0))
  const balances = data.map(d => Number(d.balance || 0))

  trendChart.setOption({
    tooltip: {
      trigger: 'axis',
      backgroundColor: 'rgba(255,255,255,0.95)',
      borderColor: '#e2e8f0',
      textStyle: { color: '#334155' },
      formatter: (params) => {
        let s = `<b>${params[0].axisValue}</b>`
        params.forEach(p => { s += `<br/>${p.marker} ${p.seriesName}: ¥${Number(p.value).toFixed(2)}` })
        return s
      }
    },
    legend: { bottom: 0, textStyle: { color: '#64748b', fontSize: 12 } },
    grid: { left: '3%', right: '4%', bottom: '12%', top: '8%', containLabel: true },
    xAxis: {
      type: 'category', data: periods, boundaryGap: false,
      axisLine: { lineStyle: { color: '#e2e8f0' } },
      axisLabel: { color: '#64748b', fontSize: 11 }
    },
    yAxis: {
      type: 'value',
      axisLabel: { color: '#64748b', formatter: v => '¥' + v },
      splitLine: { lineStyle: { color: '#f1f5f9', type: 'dashed' } }
    },
    series: [
      {
        name: '收入', type: 'line', smooth: true, data: incomes,
        lineStyle: { color: COLORS[0], width: 2 }, itemStyle: { color: COLORS[0] },
        areaStyle: { color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
          { offset: 0, color: 'rgba(6,182,212,0.25)' }, { offset: 1, color: 'rgba(6,182,212,0)' }
        ])}
      },
      {
        name: '支出', type: 'line', smooth: true, data: expenditures,
        lineStyle: { color: COLORS[1], width: 2 }, itemStyle: { color: COLORS[1] },
        areaStyle: { color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
          { offset: 0, color: 'rgba(249,115,22,0.2)' }, { offset: 1, color: 'rgba(249,115,22,0)' }
        ])}
      },
      {
        name: '结余', type: 'line', smooth: true, data: balances,
        lineStyle: { color: COLORS[2], width: 2.5 }, itemStyle: { color: COLORS[2] },
        areaStyle: { color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
          { offset: 0, color: 'rgba(16,185,129,0.2)' }, { offset: 1, color: 'rgba(16,185,129,0)' }
        ])}
      }
    ]
  })
}

// ---- 收入构成（堆叠柱状 / 饼图） ----
const renderCompositionChart = () => {
  compositionChart = makeChart(compositionChartRef)
  if (!compositionChart) return

  const data = dailySalesData.value
  if (data.length === 0) { compositionChart.clear(); return }

  const periods = data.map(d => d.period || d.salesDate)

  if (activeTab.value === 'short') {
    if (compositionType.value === 'pie') {
      // 饼图：汇总所有天的现金 vs 线上
      const totalCash = data.reduce((s, d) => s + Number(d.cash || 0), 0)
      const totalOnline = data.reduce((s, d) => s + Number(d.onlinePayment || 0), 0)
      compositionChart.setOption({
        tooltip: {
          trigger: 'item',
          backgroundColor: 'rgba(255,255,255,0.95)',
          borderColor: '#e2e8f0',
          textStyle: { color: '#334155' },
          formatter: (p) => `${p.marker} ${p.name}: ¥${Number(p.value).toFixed(2)} (${p.percent}%)`
        },
        legend: { bottom: 0, textStyle: { color: '#64748b', fontSize: 12 } },
        series: [{
          type: 'pie',
          radius: ['50%', '78%'],
          center: ['50%', '45%'],
          avoidLabelOverlap: false,
          itemStyle: { borderRadius: 6, borderColor: '#fff', borderWidth: 3 },
          label: { show: false },
          emphasis: { label: { show: true, fontSize: 16, fontWeight: 'bold' } },
          data: [
            { name: '现金', value: totalCash, itemStyle: { color: '#06b6d4' } },
            { name: '线上', value: totalOnline, itemStyle: { color: '#a78bfa' } }
          ]
        }]
      })
    } else {
      // 堆叠柱状图
      const cashData = data.map(d => Number(d.cash || 0))
      const onlineData = data.map(d => Number(d.onlinePayment || 0))
      compositionChart.setOption({
        tooltip: {
          trigger: 'axis',
          backgroundColor: 'rgba(255,255,255,0.95)',
          borderColor: '#e2e8f0',
          textStyle: { color: '#334155' },
          formatter: (params) => {
            let s = `<b>${params[0].axisValue}</b>`
            let total = 0
            params.forEach(p => { total += Number(p.value) })
            params.forEach(p => { s += `<br/>${p.marker} ${p.seriesName}: ¥${Number(p.value).toFixed(2)}` })
            s += `<br/><b>合计: ¥${total.toFixed(2)}</b>`
            return s
          }
        },
        legend: { bottom: 0, textStyle: { color: '#64748b', fontSize: 12 } },
        grid: { left: '3%', right: '4%', bottom: '12%', top: '8%', containLabel: true },
        xAxis: {
          type: 'category', data: periods,
          axisLine: { lineStyle: { color: '#e2e8f0' } },
          axisLabel: { color: '#64748b', fontSize: 11 }
        },
        yAxis: {
          type: 'value',
          axisLabel: { color: '#64748b', formatter: v => '¥' + v },
          splitLine: { lineStyle: { color: '#f1f5f9', type: 'dashed' } }
        },
        series: [
          {
            name: '现金', type: 'bar', stack: 'total', data: cashData,
            itemStyle: { color: '#06b6d4', borderRadius: [4, 4, 0, 0] }
          },
          {
            name: '线上', type: 'bar', stack: 'total', data: onlineData,
            itemStyle: { color: '#a78bfa', borderRadius: [4, 4, 0, 0] }
          }
        ]
      })
    }
  } else {
    // 月度/年度：分组柱状
    const incomes = data.map(d => Number(d.totalIncome || 0))
    const expenditures = data.map(d => Number(d.totalExpenditure || 0))
    compositionChart.setOption({
      tooltip: {
        trigger: 'axis',
        backgroundColor: 'rgba(255,255,255,0.95)',
        borderColor: '#e2e8f0',
        textStyle: { color: '#334155' }
      },
      legend: { bottom: 0, textStyle: { color: '#64748b', fontSize: 12 } },
      grid: { left: '3%', right: '4%', bottom: '12%', top: '8%', containLabel: true },
      xAxis: {
        type: 'category', data: periods,
        axisLine: { lineStyle: { color: '#e2e8f0' } },
        axisLabel: { color: '#64748b', fontSize: 11 }
      },
      yAxis: {
        type: 'value',
        axisLabel: { color: '#64748b', formatter: v => '¥' + v },
        splitLine: { lineStyle: { color: '#f1f5f9', type: 'dashed' } }
      },
      series: [
        { name: '收入', type: 'bar', data: incomes, itemStyle: { color: '#06b6d4', borderRadius: [4, 4, 0, 0] } },
        { name: '支出', type: 'bar', data: expenditures, itemStyle: { color: '#f97316', borderRadius: [4, 4, 0, 0] } }
      ]
    })
  }
}

// ---- 固定支出构成（环形饼图） ----
const renderExpensePieChart = () => {
  expensePieChart = makeChart(expensePieChartRef)
  if (!expensePieChart) return

  const expenses = monthlyExpenses.value
  if (expenses.length === 0) { expensePieChart.clear(); return }

  const totals = { 租金: 0, 水费: 0, 电费: 0, 工资: 0, 税费: 0, 其他: 0 }
  expenses.forEach(e => {
    totals.租金 += Number(e.rent || 0)
    totals.水费 += Number(e.waterFee || 0)
    totals.电费 += Number(e.electricFee || 0)
    totals.工资 += Number(e.salaryTotal || 0)
    totals.税费 += Number(e.taxesFee || 0)
    totals.其他 += Number(e.otherFee || 0)
  })

  const pieData = Object.entries(totals)
    .filter(([, v]) => v > 0)
    .map(([name, value]) => ({ name, value }))

  if (pieData.length === 0) { expensePieChart.clear(); return }

  expensePieChart.setOption({
    tooltip: {
      trigger: 'item',
      backgroundColor: 'rgba(255,255,255,0.95)',
      borderColor: '#e2e8f0',
      textStyle: { color: '#334155' },
      formatter: (p) => `${p.marker} ${p.name}: ¥${Number(p.value).toFixed(2)} (${p.percent}%)`
    },
    legend: {
      orient: 'vertical', right: '5%', top: 'center',
      textStyle: { color: '#64748b', fontSize: 11 }
    },
    series: [{
      type: 'pie',
      radius: ['48%', '78%'],
      center: ['40%', '50%'],
      avoidLabelOverlap: false,
      itemStyle: { borderRadius: 4, borderColor: '#fff', borderWidth: 2 },
      label: { show: false },
      emphasis: { label: { show: true, fontSize: 14, fontWeight: 'bold' } },
      data: pieData,
      color: PIE_COLORS
    }]
  })
}

// ---- 采购金额分布（环形饼图） ----
const renderPurchaseChart = () => {
  purchaseChart = makeChart(purchaseChartRef)
  if (!purchaseChart) return

  const data = purchaseData.value
  if (data.length === 0) { purchaseChart.clear(); return }

  if (purchaseChartType.value === 'pie') {
    const top10 = data.slice(0, 10)
    const others = data.slice(10).reduce((s, d) => s + d.total, 0)
    const pieData = top10.map((d, i) => ({ name: d.name, value: d.total, itemStyle: { color: PIE_COLORS[i] } }))
    if (others > 0) pieData.push({ name: '其他', value: others, itemStyle: { color: '#94a3b8' } })

    purchaseChart.setOption({
      tooltip: {
        trigger: 'item',
        backgroundColor: 'rgba(255,255,255,0.95)',
        borderColor: '#e2e8f0',
        textStyle: { color: '#334155' },
        formatter: (p) => `${p.marker} ${p.name}: ¥${Number(p.value).toFixed(2)} (${p.percent}%)`
      },
      legend: {
        orient: 'vertical', right: '5%', top: 'center',
        textStyle: { color: '#64748b', fontSize: 10 },
        formatter: (name) => name.length > 6 ? name.slice(0, 6) + '…' : name
      },
      series: [{
        type: 'pie',
        radius: ['48%', '78%'],
        center: ['40%', '50%'],
        avoidLabelOverlap: false,
        itemStyle: { borderRadius: 4, borderColor: '#fff', borderWidth: 2 },
        label: { show: false },
        emphasis: { label: { show: true, fontSize: 14, fontWeight: 'bold' } },
        data: pieData
      }]
    })
  } else {
    // 横向柱状图
    const top15 = data.slice(0, 15)
    const names = top15.map(d => d.name).reverse()
    const totals = top15.map(d => d.total).reverse()

    purchaseChart.setOption({
      tooltip: {
        trigger: 'axis',
        backgroundColor: 'rgba(255,255,255,0.95)',
        borderColor: '#e2e8f0',
        textStyle: { color: '#334155' },
        formatter: (p) => `${p[0].marker} ${p[0].name}: ¥${Number(p[0].value).toFixed(2)}`
      },
      grid: { left: '3%', right: '10%', bottom: '3%', top: '5%', containLabel: true },
      xAxis: {
        type: 'value',
        axisLabel: { color: '#64748b', formatter: v => '¥' + v, fontSize: 11 },
        splitLine: { lineStyle: { color: '#f1f5f9', type: 'dashed' } }
      },
      yAxis: {
        type: 'category', data: names,
        axisLine: { lineStyle: { color: '#e2e8f0' } },
        axisLabel: { color: '#64748b', fontSize: 10 }
      },
      series: [{
        type: 'bar', data: totals,
        itemStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 1, 0, [
            { offset: 0, color: '#06b6d4' }, { offset: 1, color: '#0891b2' }
          ]),
          borderRadius: [0, 4, 4, 0]
        }
      }]
    })
  }
}

// ---- 供应商供货金额（饼图 / 柱状图 / 折线图） ----
const renderSupplierChart = () => {
  supplierChart = makeChart(supplierChartRef)
  if (!supplierChart) return

  const data = supplierData.value
  if (data.length === 0) { supplierChart.clear(); return }

  if (supplierChartType.value === 'pie') {
    const top10 = data.slice(0, 10)
    const others = data.slice(10).reduce((s, d) => s + d.total, 0)
    const pieData = top10.map((d, i) => ({ name: d.name, value: d.total, itemStyle: { color: PIE_COLORS[i] } }))
    if (others > 0) pieData.push({ name: '其他', value: others, itemStyle: { color: '#94a3b8' } })

    supplierChart.setOption({
      tooltip: {
        trigger: 'item',
        backgroundColor: 'rgba(255,255,255,0.95)',
        borderColor: '#e2e8f0',
        textStyle: { color: '#334155' },
        formatter: (p) => `${p.marker} ${p.name}: ¥${Number(p.value).toFixed(2)} (${p.percent}%)`
      },
      legend: {
        orient: 'vertical', right: '5%', top: 'center',
        textStyle: { color: '#64748b', fontSize: 11 },
        formatter: (name) => name.length > 8 ? name.slice(0, 8) + '…' : name
      },
      series: [{
        type: 'pie',
        radius: ['48%', '78%'],
        center: ['40%', '50%'],
        avoidLabelOverlap: false,
        itemStyle: { borderRadius: 4, borderColor: '#fff', borderWidth: 2 },
        label: { show: false },
        emphasis: { label: { show: true, fontSize: 14, fontWeight: 'bold' } },
        data: pieData
      }]
    })
  } else if (supplierChartType.value === 'bar') {
    // 横向柱状图 Top 15
    const top15 = data.slice(0, 15)
    const names = top15.map(d => d.name).reverse()
    const totals = top15.map(d => d.total).reverse()

    supplierChart.setOption({
      tooltip: {
        trigger: 'axis',
        backgroundColor: 'rgba(255,255,255,0.95)',
        borderColor: '#e2e8f0',
        textStyle: { color: '#334155' },
        formatter: (p) => `${p[0].marker} ${p[0].name}: ¥${Number(p[0].value).toFixed(2)}`
      },
      grid: { left: '3%', right: '10%', bottom: '3%', top: '5%', containLabel: true },
      xAxis: {
        type: 'value',
        axisLabel: { color: '#64748b', formatter: v => '¥' + v, fontSize: 11 },
        splitLine: { lineStyle: { color: '#f1f5f9', type: 'dashed' } }
      },
      yAxis: {
        type: 'category', data: names,
        axisLine: { lineStyle: { color: '#e2e8f0' } },
        axisLabel: { color: '#64748b', fontSize: 11 }
      },
      series: [{
        type: 'bar', data: totals,
        itemStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 1, 0, [
            { offset: 0, color: '#8b5cf6' }, { offset: 1, color: '#6366f1' }
          ]),
          borderRadius: [0, 4, 4, 0]
        }
      }]
    })
  } else {
    // 折线图
    const top20 = data.slice(0, 20)
    const names = top20.map(d => d.name)
    const totals = top20.map(d => d.total)

    supplierChart.setOption({
      tooltip: {
        trigger: 'axis',
        backgroundColor: 'rgba(255,255,255,0.95)',
        borderColor: '#e2e8f0',
        textStyle: { color: '#334155' },
        formatter: (p) => `${p[0].marker} ${p[0].name}: ¥${Number(p[0].value).toFixed(2)}`
      },
      grid: { left: '3%', right: '4%', bottom: '5%', top: '8%', containLabel: true },
      xAxis: {
        type: 'category', data: names, boundaryGap: false,
        axisLine: { lineStyle: { color: '#e2e8f0' } },
        axisLabel: { color: '#64748b', fontSize: 10, rotate: 30 }
      },
      yAxis: {
        type: 'value',
        axisLabel: { color: '#64748b', formatter: v => '¥' + v },
        splitLine: { lineStyle: { color: '#f1f5f9', type: 'dashed' } }
      },
      series: [{
        type: 'line', smooth: true, data: totals,
        lineStyle: { color: '#8b5cf6', width: 3 },
        itemStyle: { color: '#8b5cf6' },
        areaStyle: { color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
          { offset: 0, color: 'rgba(139,92,246,0.3)' }, { offset: 1, color: 'rgba(139,92,246,0)' }
        ])}
      }]
    })
  }
}

// ==================== 生命周期 & Tab 切换 ====================

const onTabChange = () => {
  disposeCharts()
  resetStats()
}

const resetStats = () => {
  stats.totalIncome = null
  stats.totalExpenditure = null
  stats.totalProfit = null
  stats.profitRate = null
  stats.averageDailyIncome = null
  stats.periodCount = 0
  dailySalesData.value = []
  monthlyExpenses.value = []
  purchaseData.value = []
  supplierData.value = []
  hasData.value = false
}

const disposeCharts = () => {
  [trendChart, compositionChart, expensePieChart, purchaseChart, supplierChart].forEach(c => {
    if (c) { c.dispose() }
  })
  trendChart = compositionChart = expensePieChart = purchaseChart = supplierChart = null
}

onMounted(() => {
  const d = new Date()
  shortStart.value = new Date(d.getTime() - 6 * 86400000).toISOString().slice(0, 10)
  shortEnd.value = today
  monthStart.value = new Date(d.getFullYear(), d.getMonth() - 2, 1).toISOString().slice(0, 7)
  monthEnd.value = thisMonth
  yearStart.value = String(d.getFullYear() - 1)
  yearEnd.value = thisYear
  nextTick(() => fetchData())
})

onUnmounted(() => { disposeCharts() })

window.addEventListener('resize', () => {
  [trendChart, compositionChart, expensePieChart, purchaseChart, supplierChart].forEach(c => {
    if (c) c.resize()
  })
})
</script>

<style scoped>
.stats-grid {
  display: grid;
  grid-template-columns: repeat(6, 1fr);
  gap: 0.75rem;
}
@media (max-width: 900px) {
  .stats-grid { grid-template-columns: repeat(3, 1fr); }
}
.stat-card {
  background: white;
  border: 1px solid #e2e8f0;
  border-radius: 0.75rem;
  padding: 1rem 0.75rem;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.4rem;
}
.stat-label { font-size: 0.75rem; color: #94a3b8; }
.stat-value { font-size: 1.35rem; font-weight: 700; line-height: 1.1; }

.charts-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 0.875rem;
}
@media (max-width: 900px) {
  .charts-grid { grid-template-columns: 1fr; }
}

.chart-box {
  width: 100%;
  height: 320px;
}

/* 时间选择器宽度强制覆盖 */
/* 合并时间选择器组 */
.date-range-group {
  display: inline-flex;
  align-items: center;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  overflow: hidden;
}
.range-sep {
  padding: 0 3px;
  font-size: 0.8rem;
  color: #9ca3af;
  background: #f9fafb;
  line-height: 26px;
  flex-shrink: 0;
}

/* 图表切换按钮组 */
.chart-toggle {
  display: flex;
  gap: 3px;
  background: #f1f5f9;
  border-radius: 0.4rem;
  padding: 2px;
}
.toggle-btn {
  padding: 0.25rem 0.6rem;
  border-radius: 0.3rem;
  font-size: 0.72rem;
  font-weight: 500;
  color: #64748b;
  border: none;
  background: transparent;
  cursor: pointer;
  transition: all 0.15s;
  white-space: nowrap;
}
.toggle-btn:hover { color: #0891b2; }
.toggle-btn-active {
  background: white;
  color: #0891b2;
  box-shadow: 0 1px 3px rgba(0,0,0,0.1);
}
</style>

<style>
/* 时间选择器视觉合并 — unscoped 强制覆盖 Element Plus 内部样式 */
.date-range-group .el-input__wrapper {
  border: none !important;
  box-shadow: none !important;
  border-radius: 0 !important;
  width: 88px !important;
  min-width: 0 !important;
}
.date-range-group .el-input__inner {
  min-width: 0 !important;
  text-align: center !important;
}
.range-half-end .el-input__prefix,
.range-half-end .el-input__suffix,
.range-half-end .el-input__suffix-inner {
  display: none !important;
}
</style>
