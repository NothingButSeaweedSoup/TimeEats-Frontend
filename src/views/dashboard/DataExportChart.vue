<template>
  <div class="page">
    <div class="page-header">
      <h2>数据趋势图导出</h2>
      <div class="btn-group">
        <el-button type="primary" @click="exportPDF">导出 PDF</el-button>
        <el-button type="success" @click="exportPNG">导出 PNG</el-button>
      </div>
    </div>
    <el-card shadow="never" class="chart-card">
      <div class="chart-bar">
        <div class="flex gap-2 items-center">
          <span class="bar-label">日期</span>
          <el-date-picker v-model="dateRange" type="daterange" range-separator="~"
            start-placeholder="开始" end-placeholder="结束"
            format="YYYY-MM-DD" value-format="YYYY-MM-DD"
            @change="loadData" />
        </div>
      </div>
      <div ref="chartRef" class="chart-box"></div>
    </el-card>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, nextTick } from 'vue'
import { useAuthStore } from '../../stores/auth'
import * as echarts from 'echarts'
import request from '../../utils/request'

const authStore = useAuthStore()
const shopName = ref('店铺')
const chartRef = ref(null)
const dateRange = ref(null)
let chartInstance = null

function fileName(ext) {
  const ts = new Date().toISOString().replace(/[-:]/g,'').substring(0,15)
  return shopName.value + '_趋势图_' + ts + '.' + ext
}

onMounted(async () => {
  try {
    const sRes = await request({ url: `/api/shops/${authStore.user.shopId}`, method: 'get' })
    if (sRes.code === 200 && sRes.data) shopName.value = sRes.data.shopName || '店铺'
  } catch {}
  const now = new Date()
  const fmt = d => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`
  dateRange.value = [fmt(new Date(now.getFullYear(), now.getMonth(), 1)), fmt(now)]
  loadData()
})
onUnmounted(() => { if (chartInstance) { chartInstance.dispose(); chartInstance = null } })

async function loadData() {
  if (!dateRange.value) return
  const [start, end] = dateRange.value
  try {
    const sRes = await request({ url: `/api/shops/${authStore.user.shopId}/daily-sales`, method: 'get', params: { start: start, end: end } })
    const sales = sRes.code === 200 ? (sRes.data || []) : []
    console.log('[趋势图] 日期:', start, end, '数据条数:', sales.length)
    await nextTick()
    if (chartRef.value) {
      if (chartInstance) chartInstance.dispose()
      chartInstance = echarts.init(chartRef.value)
      chartInstance.setOption({
        tooltip: { trigger: 'axis' },
        legend: { data: ['日收入', '日支出'], orient: 'vertical', right: 10, top: 'center' },
        grid: { left: 50, right: 80, top: 20, bottom: 40 },
        xAxis: { type: 'category', data: sales.map(s => s.salesDate), axisLabel: { rotate: 45, fontSize: 10 } },
        yAxis: { type: 'value', axisLabel: { formatter: v => '¥' + (v/1000).toFixed(1)+'k' } },
        series: [
          { name: '日收入', type: 'line', data: sales.map(s => s.totalIncome || 0), smooth: true, itemStyle: { color: '#22c55e' } },
          { name: '日支出', type: 'line', data: sales.map(s => s.totalExpenditure || 0), smooth: true, itemStyle: { color: '#ef4444' } }
        ]
      })
    }
  } catch (e) { console.error('[趋势图] 加载失败:', e) }
}

function exportPNG() {
  if (!chartInstance) return
  const a = document.createElement('a')
  a.href = chartInstance.getDataURL({ type: 'png', pixelRatio: 2, backgroundColor: '#fff' })
  a.download = fileName('png')
  a.click()
}

async function exportPDF() {
  if (!chartInstance) return
  const png = chartInstance.getDataURL({ type: 'png', pixelRatio: 2, backgroundColor: '#fff' })
  const img = await new Promise(r => { const i = new Image(); i.onload = () => r(i); i.src = png })
  const c = document.createElement('canvas'); c.width = img.width; c.height = img.height
  c.getContext('2d').drawImage(img, 0, 0)
  const jpg = c.toDataURL('image/jpeg', 0.92)
  const jpgBytes = Uint8Array.from(atob(jpg.split(',')[1]), c => c.charCodeAt(0))

  const pw = img.width, ph = img.height
  const enc = s => new TextEncoder().encode(s)
  const nl = () => new Uint8Array([0x0a])

  const parts = []
  parts.push(enc('%PDF-1.4\n'))
  let pos = 0; pos += parts[0].length

  const objs = [
    `1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj`,
    `2 0 obj<</Type/Pages/Kids[3 0 R]/Count 1>>endobj`,
    `3 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${pw} ${ph}]/Contents 4 0 R/Resources<</XObject<</Img 5 0 R>>>>>>endobj`,
    `4 0 obj<</Length 45>>stream\nq\n${pw} 0 0 ${ph} 0 0 cm\n/Img Do\nQ\nendstream\nendobj`,
    `5 0 obj<</Type/XObject/Subtype/Image/Width ${pw}/Height ${ph}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${jpgBytes.length}>>stream`
  ]

  const offsets = []
  for (let i = 0; i < objs.length - 1; i++) {
    const s = objs[i]; offsets.push(pos); const e = enc(s); parts.push(e); parts.push(nl()); pos += e.length + 1
  }
  offsets.push(pos); const last = enc(objs[4]); parts.push(last); parts.push(nl()); pos += last.length + 1
  parts.push(jpgBytes); pos += jpgBytes.length
  const end = enc('\nendstream\nendobj\n'); parts.push(end); pos += end.length

  let xrefStr = `\nxref\n0 ${objs.length + 1}\n0000000000 65535 f \n`
  for (let i = 0; i < offsets.length; i++) xrefStr += String(offsets[i]).padStart(10, '0') + ' 00000 n \n'
  const xref = enc(xrefStr); parts.push(xref); pos += xref.length
  const trailer = enc(`trailer\n<</Size ${objs.length + 1}/Root 1 0 R>>\nstartxref\n${pos}\n%%EOF`); parts.push(trailer)

  const blob = new Blob(parts, { type: 'application/pdf' })
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = fileName('pdf'); a.click()
}
</script>

<style scoped>
.page { padding: 1.5rem 2.5rem; }
.page-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem; }
.page-header h2 { font-size: 1.25rem; font-weight: 600; }
.btn-group { display: flex; gap: 0.5rem; }
.chart-card { border: 1px solid #e2e8f0 !important; border-radius: 0.875rem !important; }
.chart-card :deep(.el-card__body) { display: flex; flex-direction: column; align-items: center; }
.chart-bar { width: 100%; display: flex; align-items: center; margin-bottom: 0.75rem; }
.bar-label { font-size: 0.8rem; color: #64748b; white-space: nowrap; }
.chart-box { width: 100%; height: 480px; }
</style>
