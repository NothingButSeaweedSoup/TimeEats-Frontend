<template>
  <div class="xp">
    <div class="xp-hd"><h2>月度支出数据导出</h2></div>
    <el-card shadow="never" class="xp-card">
      <div class="xp-bar">
        <div class="flex gap-2 items-center">
          <span class="xp-label">月份</span>
          <el-date-picker v-model="dateRange" type="monthrange" range-separator="~" start-placeholder="开始月份" end-placeholder="结束月份" format="YYYY-MM" value-format="YYYY-MM" @change="loadData" />
        </div>
        <div class="xp-acts">
          <el-button type="primary" :disabled="selected.length === 0" @click="exportSelected">导出选中 ({{ selected.length }})</el-button>
          <el-button @click="exportAll">导出全部</el-button>
        </div>
      </div>
      <el-table :data="displayList" stripe v-loading="loading" @selection-change="onSelect" empty-text="暂无记录" :header-cell-style="{ background: '#f8fafc', color: '#475569', fontWeight: 600 }">
        <el-table-column type="selection" width="40" />
        <el-table-column prop="expenseMonth" label="月份" width="110" />
        <el-table-column prop="rent" label="租金" width="90" align="right">
          <template #default="{ row }">¥{{ Number(row.rent || 0).toFixed(2) }}</template>
        </el-table-column>
        <el-table-column prop="waterFee" label="水费" width="85" align="right">
          <template #default="{ row }">¥{{ Number(row.waterFee || 0).toFixed(2) }}</template>
        </el-table-column>
        <el-table-column prop="electricFee" label="电费" width="85" align="right">
          <template #default="{ row }">¥{{ Number(row.electricFee || 0).toFixed(2) }}</template>
        </el-table-column>
        <el-table-column prop="salaryTotal" label="工资" width="90" align="right">
          <template #default="{ row }">¥{{ Number(row.salaryTotal || 0).toFixed(2) }}</template>
        </el-table-column>
        <el-table-column prop="taxesFee" label="税费" width="85" align="right">
          <template #default="{ row }">¥{{ Number(row.taxesFee || 0).toFixed(2) }}</template>
        </el-table-column>
        <el-table-column prop="otherFee" label="其他" width="95" align="right">
          <template #default="{ row }">¥{{ Number(row.otherFee || 0).toFixed(2) }}</template>
        </el-table-column>
        <el-table-column prop="totalExpense" label="合计" width="110" align="right">
          <template #default="{ row }"><b>¥{{ Number(row.totalExpense || 0).toFixed(2) }}</b></template>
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

function fileName(name) {
  const ts = new Date().toISOString().replace(/[-:]/g,'').substring(0,15)
  return shopName.value + '_' + name + '_' + ts
}

onMounted(async () => {
  try {
    const sRes = await request({ url: `/api/shops/${authStore.user.shopId}`, method: 'get' })
    if (sRes.code === 200 && sRes.data) shopName.value = sRes.data.shopName || '店铺'
  } catch {}

  if (!dateRange.value) {
    const now = new Date()
    const fmt = d => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}`
    dateRange.value = [fmt(new Date(now.getFullYear(), 0, 1)), fmt(now)]
    loadData()
  }
})

async function loadData() {
  if (!dateRange.value) return
  loading.value = true
  try {
    const [s, e] = dateRange.value
    const res = await request({ url: `/api/shops/${authStore.user.shopId}/monthly-expenses`, method: 'get', params: { startMonth: s + '-01', endMonth: e + '-01' } })
    if (res.code === 200) { list.value = res.data || []; displayList.value = list.value }
  } catch (e) { ElMessage.error('加载失败') }
  finally { loading.value = false }
}
function onSelect(rows) { selected.value = rows }
function exportSelected() {
  const fn = fileName('月度支出')
  downloadExcel(selected.value.map(e => ({ 月份: e.expenseMonth, 租金: e.rent, 水费: e.waterFee, 电费: e.electricFee, 工资: e.salaryTotal, 税费: e.taxesFee, 其他: e.otherFee, 合计: e.totalExpense })), fn); logExport(authStore.user.shopId, '导出月度支出')
}
function exportAll() {
  const fn = fileName('月度支出')
  downloadExcel(displayList.value.map(e => ({ 月份: e.expenseMonth, 租金: e.rent, 水费: e.waterFee, 电费: e.electricFee, 工资: e.salaryTotal, 税费: e.taxesFee, 其他: e.otherFee, 合计: e.totalExpense })), fn); logExport(authStore.user.shopId, '导出全部月度支出')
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
