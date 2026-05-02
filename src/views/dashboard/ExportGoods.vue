<template>
  <div class="xp">
    <div class="xp-hd"><h2>货物列表导出</h2></div>
    <el-card shadow="never" class="xp-card">
      <div class="xp-bar">
        <el-input v-model="keyword" placeholder="搜索货物" clearable style="width:220px" @input="filterData" />
        <div class="xp-acts">
          <el-button type="primary" :disabled="selected.length === 0" @click="exportSelected">导出选中 ({{ selected.length }})</el-button>
          <el-button @click="exportAll">导出全部</el-button>
        </div>
      </div>
      <el-table :data="displayList" stripe v-loading="loading" @selection-change="onSelect" empty-text="暂无货物" :header-cell-style="{ background: '#f8fafc', color: '#475569', fontWeight: 600 }">
        <el-table-column type="selection" width="40" />
        <el-table-column prop="id" label="ID" width="60" align="center" />
        <el-table-column prop="name" label="货物名" width="180" />
        <el-table-column prop="supplierName" label="供应商" width="160" />
      </el-table>
    </el-card>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { useAuthStore } from '../../stores/auth'
import request from '../../utils/request'
import { downloadExcel } from '../../utils/exportExcel'

const authStore = useAuthStore()
const shopName = ref('店铺')
const loading = ref(false)
const list = ref([])
const displayList = ref([])
const selected = ref([])
const keyword = ref('')
const supplierMap = ref({})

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
    const [gRes, sRes] = await Promise.all([
      request({ url: `/api/shops/${authStore.user.shopId}/goods`, method: 'get' }),
      request({ url: `/api/shops/${authStore.user.shopId}/suppliers`, method: 'get' })
    ])
    if (sRes.code === 200) {
      (sRes.data || []).forEach(s => { supplierMap.value[s.id] = s.name || `供应商#${s.id}` })
    }
    if (gRes.code === 200) {
      list.value = (gRes.data || []).map(g => ({ ...g, supplierName: supplierMap.value[g.supplierId] || `ID:${g.supplierId}` }))
      displayList.value = list.value
    }
  } catch (e) { ElMessage.error('加载失败') }
  finally { loading.value = false }
})

function filterData() {
  const kw = keyword.value.toLowerCase()
  displayList.value = kw ? list.value.filter(g => g.name?.toLowerCase().includes(kw)) : list.value
}
function onSelect(rows) { selected.value = rows }
function exportSelected() {
  const fn = fileName('货物列表')
  downloadExcel(selected.value.map(g => ({ ID: g.id, 货物名: g.name, 供应商: g.supplierName })), fn)
}
function exportAll() {
  const fn = fileName('货物列表')
  downloadExcel(displayList.value.map(g => ({ ID: g.id, 货物名: g.name, 供应商: g.supplierName })), fn)
}
</script>

<style scoped>
.xp { padding: 1.5rem 2.5rem; display: flex; flex-direction: column; align-items: center; }
.xp-card { width: fit-content; margin: 0 auto; }
.xp :deep(.el-table th) { text-align: center; }
.xp :deep(.el-table td) { text-align: center; }
.xp :deep(.el-table .el-table__cell[class*="right"]) { text-align: right; }
.xp-hd h2 { font-size: 1.25rem; font-weight: 600; margin: 0 0 1rem; }
.xp-card { border: 1px solid #e2e8f0 !important; border-radius: 0.875rem !important; }
.xp-bar { display: flex; align-items: center; justify-content: space-between; margin-bottom: 1rem; gap: 0.5rem; flex-wrap: wrap; }
.xp-acts { display: flex; gap: 0.5rem; }
</style>
