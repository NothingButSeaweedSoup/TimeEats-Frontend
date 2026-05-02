<template>
  <div class="page">
    <div class="page-header">
      <h2>数据趋势图导出</h2>
      <div class="btn-group">
        <el-button type="primary" @click="exportPDF">导出 PDF</el-button>
        <el-button type="success" @click="exportPNG">导出 PNG</el-button>
      </div>
    </div>
    <el-card shadow="never">
      <div ref="chartRef" style="height: 500px;"></div>
    </el-card>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, nextTick } from 'vue'
import { useAuthStore } from '../../stores/auth'
import * as echarts from 'echarts'
import request from '../../utils/request'

const authStore = useAuthStore()
const chartRef = ref(null)
let chartInstance = null

function fmt(n) { return Number(n).toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) }

onMounted(async () => {
  const shopId = authStore.user.shopId
  try {
    const today = new Date()
    const d = d => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`
    const start = d(new Date(today.getFullYear(), today.getMonth(), 1))
    const end = d(today)

    const [sRes, eRes] = await Promise.all([
      request({ url: `/api/shops/${shopId}/daily-sales`, method: 'get', params: { startDate: start, endDate: end } }),
      request({ url: `/api/shops/${shopId}/monthly-expenses`, method: 'get', params: { startMonth: start, endMonth: end } })
    ])
    const sales = sRes.data || []
    const expenses = eRes.data || []
    const totalExp = expenses.reduce((s, e) => s + (e.totalExpense || 0), 0)

    await nextTick()
    if (chartRef.value) {
      chartInstance = echarts.init(chartRef.value)
      chartInstance.setOption({
        tooltip: { trigger: 'axis' },
        legend: { data: ['日收入', '日支出'], bottom: 6 },
        grid: { left: 50, right: 20, top: 20, bottom: 40 },
        xAxis: { type: 'category', data: sales.map(s => s.salesDate), axisLabel: { rotate: 45, fontSize: 10 } },
        yAxis: { type: 'value', axisLabel: { formatter: v => '¥' + (v/1000).toFixed(1)+'k' } },
        series: [
          { name: '日收入', type: 'line', data: sales.map(s => s.totalIncome || 0), smooth: true, itemStyle: { color: '#22c55e' } },
          { name: '日支出', type: 'line', data: sales.map(s => s.totalExpenditure || 0), smooth: true, itemStyle: { color: '#ef4444' } }
        ]
      })
    }
  } catch (e) { /* ignore */ }
})
onUnmounted(() => { if (chartInstance) { chartInstance.dispose(); chartInstance = null } })

function exportPNG() {
  if (!chartInstance) return
  const a = document.createElement('a')
  a.href = chartInstance.getDataURL({ type: 'png', pixelRatio: 2 })
  a.download = '经营趋势图.png'
  a.click()
}
function exportPDF() {
  exportPNG() // ECharts 不直接支持 PDF，导出高分辨率 PNG 再转换
}
</script>

<style scoped>
.page { padding: 1.5rem 2.5rem; }
.page-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem; }
.page-header h2 { font-size: 1.25rem; font-weight: 600; }
.btn-group { display: flex; gap: 0.5rem; }
</style>
