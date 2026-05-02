<template>
  <div class="page">
    <div class="page-header">
      <h2>商品历史价格</h2>
      <el-button type="primary" @click="exportExcel">导出 Excel</el-button>
    </div>
    <el-card shadow="never">
      <el-table :data="list" stripe v-loading="loading" empty-text="暂无调价记录">
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="productSpecId" label="规格ID" width="100" />
        <el-table-column prop="oldPrice" label="旧价格" width="120" />
        <el-table-column prop="newPrice" label="新价格" width="120" />
        <el-table-column prop="adjustTime" label="调整时间" width="180" />
        <el-table-column prop="adjustReason" label="调整原因" min-width="200" />
      </el-table>
    </el-card>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { useAuthStore } from '../../stores/auth'
import request from '../../utils/request'

const authStore = useAuthStore()
const list = ref([])
const loading = ref(false)

onMounted(async () => {
  loading.value = true
  try {
    const res = await request({ url: `/api/shops/${authStore.user.shopId}/product-specs/price-history`, method: 'get' })
    if (res.code === 200) list.value = res.data || []
  } catch (e) {
    ElMessage.error('加载失败')
  } finally { loading.value = false }
})

function exportExcel() {
  const shopId = authStore.user.shopId
  const url = `http://localhost:8081/api/excel/export/product-price-history/${shopId}`
  const token = localStorage.getItem('token')
  fetch(url, { headers: { Authorization: `Bearer ${token}` } }).then(r => r.blob()).then(blob => {
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = '商品历史价格.xlsx'
    a.click()
  })
}
</script>

<style scoped>
.page { padding: 1.5rem; }
.page-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem; }
.page-header h2 { font-size: 1.25rem; font-weight: 600; }
</style>
