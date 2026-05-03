<template>
  <div class="bea-page">
    <!-- 头部 -->
    <div class="bea-header">
      <div>
        <h2>盈亏平衡分析</h2>
        <p class="bea-sub">（固定支出 + 进货成本）÷ 天数 = 每日保本线，低于红线即亏损</p>
      </div>
      <div class="bea-toolbar">
        <el-date-picker v-model="selectedMonth" type="month" placeholder="选择月份"
          format="YYYY年M月" value-format="YYYY-MM" :clearable="false"
          @change="loadData" />
        <el-button type="primary" @click="loadData" :loading="loading">查询</el-button>
      </div>
    </div>

    <!-- 汇总卡片 -->
    <div class="bea-summary" v-if="summary">
      <div class="bea-card bea-card-expense">
        <div class="bea-card-icon" style="background:#fff7ed">
          <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" style="color:#ea580c;width:20px;height:20px"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2z" /></svg>
        </div>
        <div>
          <div class="bea-card-label">月度总支出（固定+进货）</div>
          <div class="bea-card-value">¥{{ fmt(summary.totalFixedExpense) }}</div>
        </div>
      </div>
      <div class="bea-card bea-card-line">
        <div class="bea-card-icon" style="background:#fffbeb">
          <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" style="color:#d97706;width:20px;height:20px"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" /></svg>
        </div>
        <div>
          <div class="bea-card-label">每日保本线</div>
          <div class="bea-card-value">¥{{ fmt(summary.dailyBreakeven) }}</div>
        </div>
      </div>
      <div class="bea-card" :class="summary.lossDays > 0 ? 'bea-card-loss' : 'bea-card-ok'">
        <div class="bea-card-icon" :style="summary.lossDays > 0 ? 'background:#fef2f2' : 'background:#f0fdf4'">
          <svg v-if="summary.lossDays > 0" fill="none" stroke="currentColor" viewBox="0 0 24 24" style="color:#dc2626;width:20px;height:20px"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 17h8m0 0v-8m0 8l-8-8-4 4-6-6" /></svg>
          <svg v-else fill="none" stroke="currentColor" viewBox="0 0 24 24" style="color:#16a34a;width:20px;height:20px"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" /></svg>
        </div>
        <div>
          <div class="bea-card-label">亏损天数 / 总天数</div>
          <div class="bea-card-value" :class="summary.lossDays > 0 ? 'text-red-600' : 'text-green-600'">
            {{ summary.lossDays }} <span class="bea-card-unit">/ {{ summary.totalDays }} 天</span>
          </div>
        </div>
      </div>
    </div>

    <!-- 图表 -->
    <el-card v-if="hasData" class="bea-chart-card" shadow="never">
      <div ref="chartRef" class="bea-chart"></div>
    </el-card>
    <el-empty v-else-if="!loading" description="该月份无销售数据" />
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, nextTick } from 'vue'
import { ElMessage } from 'element-plus'
import * as echarts from 'echarts'
import { useAuthStore } from '../../stores/auth'
import { getDailySales } from '../../api/dailySales'
import { getMonthlyExpenses } from '../../api/monthlyExpense'

const authStore = useAuthStore()
const selectedMonth = ref(new Date().toISOString().substring(0, 7))
const loading = ref(false)
const hasData = ref(false)
const summary = ref(null)
const chartRef = ref(null)
let chartInstance = null

function fmt(n) { return Number(n).toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) }

async function loadData() {
  if (!selectedMonth.value) return
  loading.value = true
  hasData.value = false
  summary.value = null

  try {
    const shopId = authStore.user.shopId
    const [ymStart, ymEnd] = monthRange(selectedMonth.value)

    const [expRes, salesRes] = await Promise.all([
      getMonthlyExpenses(shopId, { start: selectedMonth.value, end: selectedMonth.value }),
      getDailySales(shopId, { start: ymStart, end: ymEnd })
    ])

    const expenses = Array.isArray(expRes.data) ? expRes.data : []
    const sales = Array.isArray(salesRes.data) ? salesRes.data : []

    const totalFixedExpense = expenses.reduce((sum, e) => sum + (e.totalExpense || 0), 0)
    const totalPurchaseExpense = sales.reduce((sum, s) => sum + (s.totalExpenditure || s.expenditure || 0), 0)
    const totalExpense = totalFixedExpense + totalPurchaseExpense
    const daysInMonth = daysIn(selectedMonth.value)
    const dailyBreakeven = daysInMonth > 0 ? (totalExpense / daysInMonth) : 0

    summary.value = { totalFixedExpense: totalExpense, dailyBreakeven, totalDays: daysInMonth, lossDays: 0 }

    if (sales.length > 0) {
      hasData.value = true
      const sorted = [...sales].sort((a, b) => a.salesDate.localeCompare(b.salesDate))
      const dates = sorted.map(s => s.salesDate)
      const revenues = sorted.map(s => s.totalIncome || 0)
      const lossDays = revenues.filter(r => r < dailyBreakeven).length
      summary.value.lossDays = lossDays

      await nextTick()
      renderChart(dates, revenues, dailyBreakeven, daysInMonth)
    }
  } catch (e) {
    ElMessage.error('加载数据失败: ' + (e.message || '未知错误'))
  } finally {
    loading.value = false
  }
}

function daysIn(ym) {
  const [y, m] = ym.split('-').map(Number)
  return new Date(y, m, 0).getDate()
}

function monthRange(ym) {
  const [y, m] = ym.split('-').map(Number)
  const pad = v => String(v).padStart(2, '0')
  const start = `${y}-${pad(m)}-01`
  const ny = m === 12 ? y + 1 : y
  const nm = m === 12 ? 1 : m + 1
  return [start, `${ny}-${pad(nm)}-01`]
}

function renderChart(dates, revenues, breakeven, totalDays) {
  if (chartInstance) chartInstance.dispose()

  const lossColor = '#ef4444'
  const profitColor = '#22c55e'
  const warnColor = '#f59e0b'

  // 填充完整月份日期（补0）
  const allDates = []
  const revMap = {}
  const [y, m] = selectedMonth.value.split('-').map(Number)
  for (let d = 1; d <= totalDays; d++) {
    const ds = `${y}-${String(m).padStart(2,'0')}-${String(d).padStart(2,'0')}`
    allDates.push(ds)
    revMap[ds] = 0
  }
  dates.forEach((d, i) => { revMap[d] = revenues[i] })
  const revArr = allDates.map(d => revMap[d])

  const breakevenArr = allDates.map(() => breakeven)
  // 标出亏损区域
  const lossZone = revArr.map((v, i) => v < breakeven ? v : null)

  chartInstance = echarts.init(chartRef.value)
  chartInstance.setOption({
    tooltip: {
      trigger: 'axis',
      backgroundColor: '#fff',
      borderColor: '#e2e8f0',
      textStyle: { color: '#334155', fontSize: 12 },
      formatter: params => {
        const date = params[0].axisValue
        const rev = params.find(p => p.seriesName === '日收入')?.value || 0
        const diff = rev - breakeven
        const abs = Math.abs(diff)
        const status = diff >= 0 ? `<span style="color:${profitColor}">盈余 ¥${fmt(abs)}</span>`
          : `<span style="color:${lossColor}">亏损 ¥${fmt(abs)}</span>`
        return `<b>${date}</b><br/>日收入: <b>¥${fmt(rev)}</b><br/>
          保本线: ¥${fmt(breakeven)}<br/>${status}`
      }
    },
    legend: {
      data: ['日收入', '保本线'],
      orient: 'vertical', right: 10, top: 'center',
      textStyle: { color: '#64748b', fontSize: 12 }
    },
    grid: { left: 18, right: 80, top: 24, bottom: 32 },
    xAxis: {
      type: 'category', data: allDates,
      axisLine: { lineStyle: { color: '#e2e8f0' } },
      axisTick: { show: false },
      axisLabel: { color: '#94a3b8', fontSize: 10, rotate: 45, formatter: v => v.substring(5) },
      splitLine: { show: false }
    },
    yAxis: {
      type: 'value',
      axisLine: { show: false },
      axisTick: { show: false },
      axisLabel: { color: '#94a3b8', fontSize: 10, formatter: v => '¥' + (v / 1000).toFixed(1) + 'k' },
      splitLine: { lineStyle: { color: '#f1f5f9' } }
    },
    series: [
      {
        name: '日收入', type: 'bar',
        barWidth: '60%',
        emphasis: { itemStyle: { opacity: 0.8 } },
        data: revArr.map(v => ({
          value: v,
          itemStyle: {
            color: v < breakeven ? lossColor : profitColor,
            borderRadius: [4, 4, 0, 0]
          }
        }))
      },
      {
        name: '保本线', type: 'line', data: breakevenArr,
        lineStyle: { color: warnColor, width: 2, type: 'dashed' },
        symbol: 'none',
        markArea: {
          silent: true,
          data: [[
            { yAxis: 0, itemStyle: { color: 'rgba(239,68,68,0.06)' } },
            { yAxis: breakeven }
          ]]
        }
      }
    ]
  })

  const handler = () => chartInstance?.resize()
  window.addEventListener('resize', handler)
}

onMounted(() => { loadData() })
onUnmounted(() => {
  if (chartInstance) { chartInstance.dispose(); chartInstance = null }
})
</script>

<style scoped>
.bea-page { padding: 1.5rem; max-width: 90%; margin: 0 auto; }

/* 头部 */
.bea-header {
  display: flex; align-items: center; justify-content: space-between;
  flex-wrap: wrap; gap: 0.75rem; margin-bottom: 1.25rem;
}
.bea-header h2 { font-size: 1.25rem; font-weight: 600; margin: 0; color: #0f172a; }
.bea-sub { font-size: 0.8rem; color: #94a3b8; margin: 0.25rem 0 0; }
.bea-toolbar { display: flex; align-items: center; gap: 0.5rem; }

/* 汇总卡片 */
.bea-summary {
  display: grid; grid-template-columns: repeat(3, 1fr); gap: 0.875rem;
  margin-bottom: 1.25rem;
}
.bea-card {
  display: flex; align-items: center; gap: 0.875rem;
  padding: 1rem 1.25rem;
  background: #fff; border: 1px solid #e2e8f0; border-radius: 0.875rem;
}
.bea-card-expense { border-left: 3px solid #ea580c; }
.bea-card-line { border-left: 3px solid #d97706; }
.bea-card-loss { border-left: 3px solid #ef4444; }
.bea-card-ok { border-left: 3px solid #22c55e; }
.bea-card-icon {
  width: 40px; height: 40px; border-radius: 0.625rem;
  display: flex; align-items: center; justify-content: center; flex-shrink: 0;
}
.bea-card-label { font-size: 0.78rem; color: #64748b; margin-bottom: 0.15rem; }
.bea-card-value { font-size: 1.3rem; font-weight: 700; color: #0f172a; }
.bea-card-unit { font-size: 0.8rem; font-weight: 400; color: #94a3b8; }

/* 图表 */
.bea-chart-card {
  border: 1px solid #e2e8f0 !important;
  border-radius: 0.875rem !important;
}
.bea-chart { width: 100%; height: 550px; }

@media (max-width: 768px) {
  .bea-summary { grid-template-columns: 1fr; }
  .bea-header { flex-direction: column; align-items: flex-start; }
}
</style>
