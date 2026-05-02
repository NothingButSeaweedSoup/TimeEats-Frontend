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
const shopName = ref('店铺')
const chartRef = ref(null)
let chartInstance = null

function fileName(ext) {
  const ts = new Date().toISOString().replace(/[-:]/g,'').substring(0,15)
  return shopName.value + '_趋势图_' + ts + '.' + ext
}

onMounted(async () => {
  const shopId = authStore.user.shopId
  try {
    const sRes = await request({ url: `/api/shops/${shopId}`, method: 'get' })
    if (sRes.code === 200 && sRes.data) shopName.value = sRes.data.shopName || '店铺'
  } catch {}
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
  } catch (e) { /* ignore */ }
})
onUnmounted(() => { if (chartInstance) { chartInstance.dispose(); chartInstance = null } })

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
  const add = (s) => { parts.push(enc(s)); parts.push(nl()) }
  const addRaw = (arr) => { parts.push(arr); parts.push(nl()) }

  const objs = []
  objs.push(`1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj`)
  objs.push(`2 0 obj<</Type/Pages/Kids[3 0 R]/Count 1>>endobj`)
  objs.push(`3 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${pw} ${ph}]/Contents 4 0 R/Resources<</XObject<</Img 5 0 R>>>>>>endobj`)
  objs.push(`4 0 obj<</Length 45>>stream\nq\n${pw} 0 0 ${ph} 0 0 cm\n/Img Do\nQ\nendstream\nendobj`)
  objs.push(`5 0 obj<</Type/XObject/Subtype/Image/Width ${pw}/Height ${ph}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${jpgBytes.length}>>stream`)

  const offsets = []
  let pos = 0
  const header = enc('%PDF-1.4\n')
  parts.length = 0; parts.push(header)
  pos += header.length

  for (let i = 0; i < objs.length - 1; i++) {
    const s = objs[i]; offsets.push(pos); const e = enc(s); parts.push(e); parts.push(nl()); pos += e.length + 1
  }
  // last obj + raw image + end markers
  offsets.push(pos); const last = enc(objs[4]); parts.push(last); parts.push(nl()); pos += last.length + 1
  parts.push(jpgBytes); pos += jpgBytes.length
  const end = enc('\nendstream\nendobj\n'); parts.push(end); pos += end.length

  // xref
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
</style>
