<template>
  <div class="xp">
    <div class="xp-hd"><h2>商品数据导出</h2></div>
    <el-card shadow="never" class="xp-card">
      <div class="xp-bar">
        <div class="flex gap-2 items-center">
          <span class="xp-label">商品名</span>
          <el-input v-model="keyword" placeholder="输入搜索" clearable style="width:180px" @input="filterData" />
        </div>
        <div class="xp-acts">
          <el-button type="primary" :disabled="selected.length === 0" @click="exportSelected">导出选中 ({{ selected.length }})</el-button>
          <el-button @click="exportAll">导出全部</el-button>
        </div>
      </div>
      <el-table :data="displayList" stripe v-loading="loading" @selection-change="onSelect" empty-text="暂无商品" max-height="500" :header-cell-style="{ background: '#f8fafc', color: '#475569', fontWeight: 600 }">
        <el-table-column type="selection" width="40" />
        <el-table-column prop="id" label="ID" width="60" align="center" />
        <el-table-column prop="name" label="商品名" width="160" />
        <el-table-column label="规格" width="220">
          <template #default="{ row }">
            <span v-if="row.specs?.length">{{ row.specs.map(s => s.name + '(¥' + s.price + ')').join('、') }}</span>
            <span v-else class="text-gray-400">无规格</span>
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
const keyword = ref('')

onMounted(async () => {
  loading.value = true
  try {
    const sRes = await request({ url: `/api/shops/${authStore.user.shopId}`, method: 'get' })
    if (sRes.code === 200 && sRes.data) shopName.value = sRes.data.shopName || '店铺'
  } catch {}
  try {
    const [pRes] = await Promise.all([
      request({ url: `/api/shops/${authStore.user.shopId}/products`, method: 'get' })
    ])
    if (pRes.code === 200) {
      const products = pRes.data || []
      // 加载每个商品的规格
      for (const p of products) {
        try {
          const sRes = await request({ url: `/api/products/${p.id}/specs`, method: 'get' })
          p.specs = sRes.code === 200 ? (sRes.data || []) : []
        } catch { p.specs = [] }
      }
      list.value = products
      displayList.value = list.value
    }
  } catch (e) { ElMessage.error('加载失败') }
  finally { loading.value = false }
})

function filterData() {
  const kw = keyword.value.toLowerCase()
  displayList.value = kw ? list.value.filter(p => p.name?.toLowerCase().includes(kw)) : list.value
}
function onSelect(rows) { selected.value = rows }
function exportSelected() {
  const fn = fileName('商品数据')
  downloadExcel(selected.value.map(p => ({ ID: p.id, 商品名: p.name, 规格: (p.specs || []).map(s => s.name + ' ¥' + s.price).join('; ') })), fn)
  logExport(authStore.user.shopId, '导出商品数据')
}
function exportAll() {
  const fn = fileName('商品数据')
  downloadExcel(displayList.value.map(p => ({ ID: p.id, 商品名: p.name, 规格: (p.specs || []).map(s => s.name + ' ¥' + s.price).join('; ') })), fn)
  logExport(authStore.user.shopId, '导出全部商品数据')
}

function fileName(name) {
  const ts = new Date().toISOString().replace(/[-:]/g,'').substring(0,15)
  return shopName.value + '_' + name + '_' + ts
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
