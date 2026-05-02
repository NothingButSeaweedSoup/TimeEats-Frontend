<template>
  <div class="xp">
    <div class="xp-hd"><h2>操作日志</h2></div>
    <el-card shadow="never" class="xp-card">
      <div class="xp-bar">
        <div class="flex gap-2 items-center flex-wrap">
          <span class="xp-label">日期</span>
          <el-date-picker v-model="dateRange" type="daterange" range-separator="~"
            start-placeholder="开始" end-placeholder="结束" format="YYYY-MM-DD" value-format="YYYY-MM-DD"
            @change="loadData" style="width:240px" />
          <span class="xp-label">操作人</span>
          <el-select v-model="userIdFilter" placeholder="全部" clearable style="width:130px" @change="loadData">
            <el-option v-for="u in users" :key="u.id" :label="u.name" :value="u.id" />
          </el-select>
          <span class="xp-label">类型</span>
          <el-select v-model="actionFilter" placeholder="全部" clearable style="width:90px" @change="loadData">
            <el-option label="新增" value="INSERT" />
            <el-option label="修改" value="UPDATE" />
            <el-option label="删除" value="DELETE" />
            <el-option label="登录" value="LOGIN" />
            <el-option label="导出" value="EXPORT" />
            <el-option label="AI" value="AI" />
          </el-select>
          <el-button type="primary" @click="loadData" :loading="loading">查询</el-button>
        </div>
      </div>
      <el-table :data="list" stripe v-loading="loading" empty-text="暂无记录"
        :header-cell-style="{ background: '#f8fafc', color: '#475569', fontWeight: 600 }">
        <el-table-column prop="userName" label="操作人" width="110" />
        <el-table-column prop="action" label="类型" width="70" align="center">
          <template #default="{ row }">
            <el-tag :type="tagType(row.action)" size="small">{{ actionLabel(row.action) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="target" label="目标" width="120" />
        <el-table-column prop="detail" label="详情" width="280" show-overflow-tooltip />
        <el-table-column prop="createdAt" label="时间" width="170" />
      </el-table>
      <div class="pager" v-if="total > 0">
        <el-pagination v-model:current-page="page" :page-size="size" :total="total"
          layout="prev, pager, next" @current-change="loadData" />
      </div>
    </el-card>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useAuthStore } from '../../stores/auth'
import request from '../../utils/request'

const authStore = useAuthStore()
const loading = ref(false)
const list = ref([])
const users = ref([])
const dateRange = ref(null)
const userIdFilter = ref(null)
const actionFilter = ref(null)
const page = ref(1)
const size = 20
const total = ref(0)

function tagType(action) {
  return { INSERT: 'success', UPDATE: 'warning', DELETE: 'danger', LOGIN: 'info', EXPORT: '', AI: '' }[action] || ''
}
function actionLabel(action) {
  return { INSERT: '新增', UPDATE: '修改', DELETE: '删除', LOGIN: '登录', EXPORT: '导出', AI: 'AI' }[action] || action
}

onMounted(async () => {
  try {
    const res = await request({ url: `/api/shops/${authStore.user.shopId}/employees`, method: 'get' })
    if (res.code === 200) users.value = res.data || []
  } catch {}
  loadData()
})

async function loadData() {
  loading.value = true
  try {
    const params = { page: page.value, size }
    if (dateRange.value) { params.startDate = dateRange.value[0]; params.endDate = dateRange.value[1] }
    if (userIdFilter.value) params.userId = userIdFilter.value
    if (actionFilter.value) params.action = actionFilter.value
    const res = await request({ url: `/api/shops/${authStore.user.shopId}/operation-logs`, method: 'get', params })
    if (res.code === 200) {
      list.value = res.data.records || []
      total.value = res.data.total || 0
    }
  } catch {} finally { loading.value = false }
}
</script>

<style scoped>
.xp { padding: 1.5rem 2.5rem; display: flex; flex-direction: column; align-items: center; }
.xp-hd { text-align: center; margin-bottom: 1.25rem; }
.xp-hd h2 { font-size: 1.25rem; font-weight: 600; color: #0f172a; }
.xp-card { border: 1px solid #e2e8f0 !important; border-radius: 0.875rem !important; }
.xp-card :deep(.el-card__body) { display: flex; flex-direction: column; align-items: center; }
.xp-card :deep(.el-table) { width: auto !important; }
.xp-bar { width: 100%; display: flex; align-items: center; justify-content: space-between; margin-bottom: 1rem; gap: 0.5rem; flex-wrap: wrap; }
.xp-label { font-size: 0.8rem; color: #64748b; white-space: nowrap; }
.xp :deep(.el-table th) { text-align: center; }
.xp :deep(.el-table td) { text-align: center; }
.pager { display: flex; justify-content: center; margin-top: 1rem; }
</style>
