<template>
  <div class="xp">
    <div class="xp-hd"><h2>进货记录导出</h2></div>
    <el-card shadow="never" class="xp-card">
      <div class="xp-bar">
        <div class="flex gap-2 items-center">
          <span class="xp-label">日期</span>
          <el-date-picker v-model="dateRange" type="daterange" range-separator="~" start-placeholder="开始" end-placeholder="结束" format="YYYY-MM-DD" value-format="YYYY-MM-DD" @change="filterData" />
          <span class="xp-label">货物</span>
          <el-input v-model="keyword" placeholder="输入搜索" clearable style="width:140px" @input="filterData" />
          <span class="xp-label">供应商</span>
          <el-select v-model="supplierFilter" placeholder="全部" clearable filterable style="width:160px" @change="filterData">
            <el-option v-for="s in suppliers" :key="s.id" :label="s.name" :value="s.id" />
          </el-select>
        </div>
        <div class="xp-acts">
          <el-button type="primary" :disabled="selected.length === 0" @click="exportSelected">导出选中 ({{ selected.length }})</el-button>
          <el-button @click="exportAll">导出全部</el-button>
        </div>
      </div>
      <el-table :data="displayList" stripe v-loading="loading" @selection-change="onSelect" empty-text="暂无进货记录" :header-cell-style="{ background: '#f8fafc', color: '#475569', fontWeight: 600 }">
        <el-table-column type="selection" width="40" />
        <el-table-column prop="id" label="ID" width="60" align="center" />
        <el-table-column prop="purchaseDate" label="日期" width="110" />
        <el-table-column prop="goodName" label="货物" width="160" />
        <el-table-column prop="num" label="数量" width="80" align="right" />
        <el-table-column prop="perPrice" label="单价" width="90" align="right">
          <template #default="{ row }">¥{{ Number(row.perPrice || 0).toFixed(2) }}</template>
        </el-table-column>
        <el-table-column prop="totalPrice" label="总价" width="100" align="right">
          <template #default="{ row }">¥{{ Number(row.totalPrice || 0).toFixed(2) }}</template>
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
const keyword = ref('')
const goodMap = ref({})
const goodSupplierMap = ref({})
const suppliers = ref([])
const supplierFilter = ref(null)

function fileName(name) {
  const ts = new Date().toISOString().replace(/[-:]/g,'').substring(0,15)
  return shopName.value + '_' + name + '_' + ts
}

onMounted(async () => {
  loading.value = true
  try {
    const sRes = await request({ url: `/api/shops/${authStore.user.shopId}`, method: 'get' })
    if (sRes.code === 200 && sRes.data) shopName.value = sRes.data.shopName || '店铺'
  } catch {}
  try {
    const [pRes, gRes, supRes] = await Promise.all([
      request({ url: `/api/shops/${authStore.user.shopId}/purchases`, method: 'get' }),
      request({ url: `/api/shops/${authStore.user.shopId}/goods`, method: 'get' }),
      request({ url: `/api/shops/${authStore.user.shopId}/suppliers`, method: 'get' })
    ])
    if (supRes.code === 200) suppliers.value = supRes.data || []
    if (gRes.code === 200) {
      (gRes.data || []).forEach(g => {
        goodMap.value[g.id] = g.name || `货物#${g.id}`
        goodSupplierMap.value[g.id] = g.supplierId
      })
    }
    if (pRes.code === 200) {
      list.value = (pRes.data || []).map(p => ({ ...p, goodName: goodMap.value[p.goodId] || `ID:${p.goodId}` }))
      displayList.value = list.value
    }
  } catch (e) { ElMessage.error('加载失败') }
  finally { loading.value = false }
})

function filterData() {
  let arr = list.value
  if (dateRange.value) {
    const [s, e] = dateRange.value
    arr = arr.filter(p => p.purchaseDate >= s && p.purchaseDate <= e)
  }
  if (supplierFilter.value) {
    arr = arr.filter(p => goodSupplierMap.value[p.goodId] === supplierFilter.value)
  }
  const kw = keyword.value.toLowerCase()
  if (kw) arr = arr.filter(p => (p.goodName || '').toLowerCase().includes(kw))
  displayList.value = arr
}
function onSelect(rows) { selected.value = rows }
function exportSelected() {
  const fn = fileName('进货记录')
  downloadExcel(selected.value.map(p => ({ ID: p.id, 货物: p.goodName, 数量: p.num, 单价: p.perPrice, 总价: p.totalPrice, 日期: p.purchaseDate })), fn); logExport(authStore.user.shopId, '导出进货记录')
}
function exportAll() {
  const fn = fileName('进货记录')
  downloadExcel(displayList.value.map(p => ({ ID: p.id, 货物: p.goodName, 数量: p.num, 单价: p.perPrice, 总价: p.totalPrice, 日期: p.purchaseDate })), fn); logExport(authStore.user.shopId, '导出全部进货记录')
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
