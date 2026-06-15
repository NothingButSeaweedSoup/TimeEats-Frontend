<template>
  <div class="page-container">
    <h1 class="page-title">用户管理</h1>
    <el-card shadow="never" class="table-card">
      <el-table :data="users" stripe style="width: 100%" v-loading="loading">
        <el-table-column prop="id" label="ID" width="60" />
        <el-table-column prop="name" label="姓名" width="100" />
        <el-table-column prop="phone" label="手机号" width="130" />
        <el-table-column prop="role" label="角色" width="80" />
        <el-table-column label="店主" width="80">
          <template #default="{ row }">
            <el-tag :type="row.isOwner ? 'warning' : 'info'" size="small">
              {{ row.isOwner ? '店主' : '员工' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="shopId" label="店铺ID" width="80" />
      </el-table>
    </el-card>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { getAdminUsers } from '../../api/admin'

const users = ref([])
const loading = ref(true)

onMounted(async () => {
  try {
    const result = await getAdminUsers()
    if (result.code === 200) users.value = result.data
  } catch (e) { console.error(e) }
  finally { loading.value = false }
})
</script>

<style scoped>
.page-container { padding: 1.5rem; }
.page-title { font-size: 1.25rem; font-weight: 700; color: #0f172a; margin: 0 0 1.5rem; }
.table-card { border: 1px solid #e2e8f0; border-radius: 0.875rem; }
</style>
