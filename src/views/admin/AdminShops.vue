<template>
  <div class="page-container">
    <h1 class="page-title">店铺管理</h1>
    <el-card shadow="never" class="table-card">
      <el-table :data="shops" stripe style="width: 100%" v-loading="loading">
        <el-table-column prop="id" label="ID" width="60" />
        <el-table-column prop="shopName" label="店铺名称" />
        <el-table-column prop="contactPerson" label="联系人" width="100" />
        <el-table-column prop="phone" label="电话" width="130" />
        <el-table-column prop="city" label="城市" width="100" />
        <el-table-column prop="district" label="区域" width="100" />
        <el-table-column label="操作" width="100">
          <template #default="{ row }">
            <el-button size="small" type="primary" link @click="viewDetail(row.id)">查看数据</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { getAdminShops } from '../../api/admin'
import { useRouter } from 'vue-router'

const shops = ref([])
const loading = ref(true)
const router = useRouter()

const viewDetail = (shopId) => {
  router.push(`/admin/shops/${shopId}`)
}

onMounted(async () => {
  try {
    const result = await getAdminShops()
    if (result.code === 200) shops.value = result.data
  } catch (e) { console.error(e) }
  finally { loading.value = false }
})
</script>

<style scoped>
.page-container { padding: 1.5rem; }
.page-title { font-size: 1.25rem; font-weight: 700; color: #0f172a; margin: 0 0 1.5rem; }
.table-card { border: 1px solid #e2e8f0; border-radius: 0.875rem; }
</style>
