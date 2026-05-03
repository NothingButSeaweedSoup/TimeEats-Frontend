<template>
  <div class="xp">
    <div class="xp-hd"><h2>日销数据导出</h2></div>
    <el-card shadow="never" class="xp-card">
      <div class="xp-bar">
        <div class="flex gap-2 items-center">
          <span class="xp-label">日期</span>
          <el-date-picker v-model="dateRange" type="daterange" range-separator="~" start-placeholder="开始" end-placeholder="结束" format="YYYY-MM-DD" value-format="YYYY-MM-DD" @change="loadData" />
          <span class="xp-label">结余</span>
          <el-select v-model="balanceFilter" placeholder="全部" clearable style="width:100px" @change="filterData">
            <el-option label="全部" :value="null" />
            <el-option label="盈余" value="profit" />
            <el-option label="亏损" value="loss" />
          </el-select>
        </div>
        <div class="xp-acts">
          <el-button type="primary" :disabled="selected.length === 0" @click="exportSelected">导出选中 ({{ selected.length }})</el-button>
          <el-button @click="exportAll">导出全部</el-button>
        </div>
      </div>
      <el-table :data="displayList" stripe v-loading="loading" @selection-change="onSelect" empty-text="暂无记录" :header-cell-style="{ background: '#f8fafc', color: '#475569', fontWeight: 600 }">
        <el-table-column type="selection" width="40" />
        <el-table-column prop="salesDate" label="日期" width="110" />
        <el-table-column prop="cash" label="现金" width="100" align="right">
          <template #default="{ row }">¥{{ Number(row.cash || 0).toFixed(2) }}</template>
        </el-table-column>
        <el-table-column prop="onlinePayment" label="线上" width="100" align="right">
          <template #default="{ row }">¥{{ Number(row.onlinePayment || 0).toFixed(2) }}</template>
        </el-table-column>
        <el-table-column prop="totalIncome" label="总收入" width="110" align="right">
          <template #default="{ row }"><b>¥{{ Number(row.totalIncome || 0).toFixed(2) }}</b></template>
        </el-table-column>
        <el-table-column label="总支出" width="110" align="right">
          <template #default="{ row }">¥{{ Number(row.totalExpenditure || row.expenditure || 0).toFixed(2) }}</template>
        </el-table-column>
        <el-table-column prop="balance" label="结余" width="100" align="right">
          <template #default="{ row }">
            <span :style="{ color: Number(row.balance || 0) >= 0 ? '#16a34a' : '#dc2626' }">¥{{ Number(row.balance || 0).toFixed(2) }}</span>
          </template>
        </el-table-column>
      </el-table>
    </el-card>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { useAuthStore } from '../../stores/auth'
import request from '../../utils/request'
import { downloadExcel, logExport } from '../../utils/exportExcel'

const authStore = useAuthStore()
const shopName = ref('店铺')
const loading = ref(false)
const list = ref([])
const displayList = ref([])
const selected = ref([])
const dateRange = ref(null)
const balanceFilter = ref(null)

function filterData() {
  let arr = list.value
  if (balanceFilter.value === 'profit') arr = arr.filter(s => (s.balance || 0) >= 0)
  else if (balanceFilter.value === 'loss') arr = arr.filter(s => (s.balance || 0) < 0)
  displayList.value = arr
}

function fileName(name) {
  const ts = new Date().toISOString().replace(/[-:]/g,'').substring(0,15)
  return shopName.value + '_' + name + '_' + ts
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

async function loadData() {
  if (!dateRange.value) return
  loading.value = true
  try {
    const [s, e] = dateRange.value
    const res = await request({ url: `/api/shops/${authStore.user.shopId}/daily-sales`, method: 'get', params: { start: s, end: e } })
    if (res.code === 200) { list.value = res.data || []; filterData() }
  } catch (e) { ElMessage.error('加载失败') }
  finally { loading.value = false }
}
function onSelect(rows) { selected.value = rows }
function exportSelected() {
  const fn = fileName('日销数据')
  downloadExcel(selected.value.map(s => ({ 日期: s.salesDate, 现金: s.cash, 线上: s.onlinePayment, 总收入: s.totalIncome, 总支出: (s.totalExpenditure || s.expenditure), 结余: s.balance })), fn); logExport(authStore.user.shopId, '导出日销数据')
}
function exportAll() {
  const fn = fileName('日销数据')
  downloadExcel(displayList.value.map(s => ({ 日期: s.salesDate, 现金: s.cash, 线上: s.onlinePayment, 总收入: s.totalIncome, 总支出: (s.totalExpenditure || s.expenditure), 结余: s.balance })), fn); logExport(authStore.user.shopId, '导出全部日销数据')
}
</script>

<style scoped>
.xp { padding: 1.5rem 2.5rem; display: flex; flex-direction: column; align-items: center; }
.xp-hd { text-align: center; }
.xp-card { width: fit-content !important; max-width: 100%; margin: 0 auto; border: 1px solid #e2e8f0 !important; border-radius: 0.875rem !important; }
.xp-label { font-size: 0.8rem; color: #64748b; white-space: nowrap; }
.xp-card :deep(.el-card__body) { display: flex; flex-direction: column; align-items: center; }
.xp-card :deep(.el-table) { width: auto !important; }
.xp :deep(.el-table th) { text-align: center; }
.xp :deep(.el-table td) { text-align: center; }
.xp :deep(.el-table .el-table__cell[class*="right"]) { text-align: right; }
.xp-hd h2 { font-size: 1.25rem; font-weight: 600; margin: 0 0 1rem; }
.xp-card { border: 1px solid #e2e8f0 !important; border-radius: 0.875rem !important; }
.xp-bar { display: flex; align-items: center; justify-content: space-between; margin-bottom: 1rem; gap: 0.5rem; flex-wrap: wrap; }
.xp-acts { display: flex; gap: 0.5rem; }
</style>
