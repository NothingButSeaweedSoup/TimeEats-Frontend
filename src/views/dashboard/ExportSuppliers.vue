<template>
  <div class="xp">
    <div class="xp-hd"><h2>供应商列表导出</h2></div>
    <el-card shadow="never" class="xp-card">
      <div class="xp-bar">
        <div class="flex gap-2 items-center">
          <span class="xp-label">供应商名</span>
          <el-input v-model="keyword" placeholder="输入搜索" clearable style="width:180px" @input="filterData" />
        </div>
        <div class="xp-acts">
          <el-button type="primary" :disabled="selected.length === 0" @click="exportSelected">导出选中 ({{ selected.length }})</el-button>
          <el-button @click="exportAll">导出全部</el-button>
        </div>
      </div>
      <el-table :data="displayList" stripe v-loading="loading" @selection-change="onSelect" empty-text="暂无供应商" :header-cell-style="{ background: '#f8fafc', color: '#475569', fontWeight: 600 }">
        <el-table-column type="selection" width="40" />
        <el-table-column prop="id" label="ID" width="60" align="center" />
        <el-table-column prop="name" label="供应商名" width="180" />
        <el-table-column prop="phone" label="电话" width="140" />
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
const keyword = ref('')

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
    const res = await request({ url: `/api/shops/${authStore.user.shopId}/suppliers`, method: 'get' })
    if (res.code === 200) { list.value = res.data || []; displayList.value = list.value }
  } catch (e) { ElMessage.error('加载失败') }
  finally { loading.value = false }
})

function filterData() {
  const kw = keyword.value.toLowerCase()
  displayList.value = kw ? list.value.filter(s => s.name?.toLowerCase().includes(kw)) : list.value
}
function onSelect(rows) { selected.value = rows }
function exportSelected() {
  const fn = fileName('供应商列表')
  downloadExcel(selected.value.map(s => ({ ID: s.id, 供应商名: s.name, 电话: s.phone || '' })), fn); logExport(authStore.user.shopId, '导出供应商列表')
}
function exportAll() {
  const fn = fileName('供应商列表')
  downloadExcel(displayList.value.map(s => ({ ID: s.id, 供应商名: s.name, 电话: s.phone || '' })), fn); logExport(authStore.user.shopId, '导出全部供应商列表')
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
